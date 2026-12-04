"""Sparse bounded contact shaping for six C1 quaternion curves, review only."""
import json,sys,time
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
from scipy.spatial import ConvexHull
from scipy.spatial.transform import Rotation

def qmul(a,b):
 av,aw=a[...,:3],a[...,3:];bv,bw=b[...,:3],b[...,3:]
 return np.concatenate((aw*bv+bw*av+np.cross(av,bv),aw*bw-np.sum(av*bv,axis=-1,keepdims=True)),axis=-1)
def normalize(q): return q/np.linalg.norm(q,axis=-1,keepdims=True)
def mats(q,p,s):
 shape=q.shape[:-1];m=np.zeros(shape+(4,4));m[...,3,3]=1;m[...,:3,:3]=Rotation.from_quat(q.reshape(-1,4)).as_matrix().reshape(shape+(3,3))*s[...,None,:];m[...,:3,3]=p;return m

def fit(item):
 t=np.asarray(item['times']);base=np.asarray(item['quaternions']);ts=np.asarray(item['sampleTimes']);n=len(t);nvar=(n-2)*3
 for i in range(1,n):
  for bone in range(3):
   if np.dot(base[i-1,bone],base[i,bone])<0:base[i,bone]*=-1
 parent=np.asarray(item['parentMatrices']).reshape(-1,4,4).transpose(0,2,1)
 positions=np.asarray(item['positions']);scales=np.asarray(item['scales']);ankle=np.asarray(item['sourceAnkle']);footq=np.asarray(item['sourceFootQuaternion'])
 allpoints=np.asarray(item['footPoints']);unique=np.unique(np.round(allpoints,10),axis=0);hull=unique[ConvexHull(unique).vertices];points=np.concatenate((hull,np.ones((len(hull),1))),axis=1)
 ii=np.clip(np.searchsorted(t,ts,side='right')-1,0,n-2);h=t[ii+1]-t[ii];u=(ts-t[ii])/h
 h00=2*u**3-3*u**2+1;h10=u**3-2*u**2+u;h01=-2*u**3+3*u**2;h11=u**3-u**2
 weights=np.array([3.,3.,.5]);m=len(ts);per=len(points)+5
 def curves(x):
  offsets=np.zeros((n,3));offsets[1:-1]=x.reshape(n-2,3)
  delta=np.zeros((n,3,4));delta[...,0]=np.sin(offsets/2);delta[...,3]=np.cos(offsets/2)
  q=normalize(qmul(delta,base));q[0]=base[0];q[-1]=base[-1]
  tangent=np.zeros_like(q);tangent[1:-1]=(q[2:]-q[:-2])/(t[2:]-t[:-2])[:,None,None]
  return offsets,q,tangent
 def evalq(q,tangent):
  z=(h00[:,None,None]*q[ii]+(h10*h)[:,None,None]*tangent[ii]+h01[:,None,None]*q[ii+1]+(h11*h)[:,None,None]*tangent[ii+1]);return normalize(z)
 def spatial(x,details=False):
  offsets,q,tangent=curves(x);qs=evalq(q,tangent);loc=mats(qs,positions,scales);w=parent.copy()
  for k in range(3):w=w@loc[:,k]
  y=np.einsum('ni,pi->np',w[:,1,:],points)
  dxz=w[:,[0,2],3]-ankle[:,[0,2]];horizontal=np.linalg.norm(dxz,axis=1)
  rr=w[:,:3,:3]/np.linalg.norm(w[:,:3,:3],axis=1)[:,None,:]
  fq=Rotation.from_matrix(rr).as_quat();angles=2*np.arccos(np.minimum(1,np.abs(np.sum(normalize(fq)*normalize(footq),axis=1))))
  # Soft regularizers prefer little ankle drift / world-foot bias, with explicit hard experiment bounds.
  residual=np.concatenate((20000*np.maximum(0,-.00002-y),10*dxz,10000*np.maximum(0,horizontal-.0048)[:,None],100*np.maximum(0,angles-np.deg2rad(4.8))[:,None],.12*angles[:,None]),axis=1)
  if details:return offsets,q,tangent,{'minFootY':float(y.min()),'maxAnkleXZ':float(horizontal.max()),'maxFootAngleDeg':float(np.rad2deg(angles.max())),'hullVertices':len(points)}
  regular=(offsets[1:-1]*weights).ravel()
  dt=(t[2:]-t[:-2])/2
  acceleration=(offsets[2:]-2*offsets[1:-1]+offsets[:-2])/dt[:,None]**2
  curvature=(.001*acceleration*np.sqrt(dt[:,None])).ravel()
  return np.concatenate((residual.ravel(),regular,curvature))
 # Cubic values/tangents couple only four neighboring control knots.
 total=m*per+nvar+(n-2)*3;sp=lil_matrix((total,nvar),dtype=int)
 for j,i in enumerate(ii):
  cols=[]
  for k in range(max(1,i-1),min(n-2,i+2)+1):cols.extend(range((k-1)*3,k*3))
  sp[j*per:(j+1)*per,cols]=1
 off=m*per
 for k in range(nvar):sp[off+k,k]=1
 off+=nvar
 for row in range(n-2):
  for axis in range(3):
   for k in [row,row+1,row+2]:
    if 1<=k<=n-2:sp[off+row*3+axis,(k-1)*3+axis]=1
 started=time.time();result=least_squares(spatial,np.zeros(nvar),jac_sparsity=sp.tocsr(),bounds=(-.25,.25),ftol=1e-7,xtol=1e-7,gtol=1e-7,max_nfev=180,verbose=0,tr_solver='lsmr')
 offsets,q,tangent,metrics=spatial(result.x,True)
 print(item['name'],result.message,'evaluations',result.nfev,'seconds',time.time()-started,metrics,flush=True)
 return {'name':item['name'],'times':t.tolist(),'quaternions':q.tolist(),'tangents':tangent.tolist(),'offsetPitchRad':offsets.tolist(),'fitMetrics':metrics,'optimizer':{'success':bool(result.success),'message':result.message,'nfev':result.nfev,'cost':float(result.cost),'optimality':float(result.optimality),'seconds':time.time()-started}}
items=json.loads(Path(sys.argv[1]).read_text());output=[fit(item) for item in items];Path(sys.argv[2]).write_text(json.dumps(output,separators=(',',':'))+'\n')
