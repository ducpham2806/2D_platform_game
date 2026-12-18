"""Independent ST74 media/plot audit. REPO STUDY FRESH_EXTERNAL_OUTPUT.
Raw GLB sampler/FK and pixel-decoding utility adapted from independent73 reviewer,
with pinned provenance; new .08/.12 media, pose/control and plot assertions.
"""
from pathlib import Path
import csv,gzip,hashlib,io,json,math,struct,subprocess,sys,collections
import numpy as np
from PIL import Image
R,S=map(lambda x:Path(x).resolve(),sys.argv[1:3]);O=Path(sys.argv[3]).absolute();assert O!=Path('/') and O!=R and R not in O.parents and O not in R.parents
assert not O.exists() and not any(p.is_symlink() for p in [O,*O.parents]);O.mkdir(parents=True)
pins=json.loads(Path(__file__).with_name('input-pins.json').read_text());hashes={};groups=[];stats={}
def read(p):
 b=p.read_bytes();n=str(p.relative_to(R));h=hashlib.sha256(b).hexdigest();assert pins[n]==h, 'Changed pin '+n;hashes[n]=h;return b
def js(p):return json.loads(read(p))
def check(name,f):
 d=f();groups.append(dict(name=name,status='PASS',detail=d));print('PASS',name,flush=True)
c70=js(R/'05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-carry-study/single-rig-velocity-carry-scenarios.json');Q=R/'04-Dev-Plan/qa';
for p in ['ST-22-74/render-short-bridge.mjs','ST-22-74/audit-media.py','ST-22-74/plot-tradeoff.py','ST-22-73/reviewer/review_raw.py']:read(Q/p)
# Direct glTF JSON + binary accessor oracle; never uses parent caches for native rotations.
b=read(R/c70['sourceRelative']); jn=struct.unpack_from('<I',b,12)[0]; gltf=json.loads(b[20:20+jn]); binary=b[28+jn:]; nodes=gltf['nodes']; parents={c:i for i,n in enumerate(nodes) for c in n.get('children',[])}
def acc(i):
 a=gltf['accessors'][i];v=gltf['bufferViews'][a['bufferView']]; n={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];assert a['componentType']==5126
 return np.frombuffer(binary,dtype='<f4',count=a['count']*n,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape((-1,n)).astype(float)
clips={}
for animation in gltf['animations']:
 tracks={}
 for channel in animation['channels']:
  s=animation['samplers'][channel['sampler']];tracks[channel['target']['node'],channel['target']['path']]=(acc(s['input'])[:,0],acc(s['output']),s.get('interpolation','LINEAR'))
 clips[animation['name']]=tracks
run_duration=max(t[-1] for t,v,mode in clips['Run'].values()); shoot_duration=max(t[-1] for t,v,mode in clips['Shoot'].values())
def slerp(a,b,u):
 a,b=np.array(a),np.array(b)
 if u==0:return a.copy()
 if u==1:return b.copy()
 if np.array_equal(a,b):return a.copy()
 dot=np.dot(a,b);direction=1 if dot>=0 else -1;sq=1-dot*dot
 if sq>np.finfo(float).eps:
  sine=math.sqrt(sq);angle=math.atan2(sine,abs(dot));return (math.sin((1-u)*angle)*a+math.sin(u*angle)*direction*b)/sine
 c=(1-u)*a+u*direction*b;return c/np.linalg.norm(c)

def sample(clip,i,path,t):
 if (i,path) not in clips[clip]:return np.array(nodes[i].get(path,{'translation':[0,0,0],'rotation':[0,0,0,1],'scale':[1,1,1]}[path]))
 ts,vs,mode=clips[clip][i,path]
 if mode=='CUBICSPLINE':vs=vs.reshape(len(ts),3,-1)
 if t<=ts[0]:return vs[0,1] if mode=='CUBICSPLINE' else vs[0]
 if t>=ts[-1]:return vs[-1,1] if mode=='CUBICSPLINE' else vs[-1]
 k=np.searchsorted(ts,t,side='right')-1;dt=ts[k+1]-ts[k];u=(t-ts[k])/dt
 if mode=='STEP':return vs[k]
 if mode=='CUBICSPLINE':
  v=(2*u**3-3*u*u+1)*vs[k,1]+(u**3-2*u*u+u)*dt*vs[k,2]+(-2*u**3+3*u*u)*vs[k+1,1]+(u**3-u*u)*dt*vs[k+1,0]
  return v/np.linalg.norm(v) if path=='rotation' else v
 return slerp(vs[k],vs[k+1],u) if path=='rotation' else vs[k]*(1-u)+vs[k+1]*u

def compose(p,q,s):
 x,y,z,w=q; m=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),p[0]],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),p[1]],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),p[2]],[0,0,0,1]],float);m[:3,:3]*=s;return m
def mat(a):return np.array(a).reshape(4,4,order='F')
def residual(a,b):return float(np.max(np.abs(np.array(a)-np.array(b))))
def metrics(a,n,L=2):
 a,n=mat(a),mat(n);p,q=a[:3,3],n[:3,3];u,v=a[:3,1],n[:3,1];u=u/np.linalg.norm(u);v=v/np.linalg.norm(v);at,nt=p+L*u,q+L*v
 return {'angle_rad':math.atan2(np.linalg.norm(np.cross(u,v)),np.dot(u,v)),'socket_gap_m':np.linalg.norm(p-q),'tip_gap_m':np.linalg.norm(at-nt),'actual_position_m':p,'native_position_m':q,'actual_forward':u,'native_forward':v,'actual_tip_m':at,'native_tip_m':nt}
chain=[];i=next(i for i,n in enumerate(nodes) if n.get('name')=='Muzzle')
while True:
 chain.insert(0,i)
 if i not in parents:break
 i=parents[i]
mask=[next(i for i,n in enumerate(nodes) if n.get('name')==n2) for n2 in ['Arm.R','Forearm.R']]
def envelope(age):
 smooth=lambda x:x*x*(3-2*x)
 return smooth(age/.06) if age<.06 else smooth((shoot_duration-age)/.08) if age>shoot_duration-.08 else 1.
def oracle_matrix(run_t,age,weight):
 m=np.eye(4);qq=[]
 for i in chain:
  p,q,s=[sample('Run',i,k,run_t) for k in ['translation','rotation','scale']]
  if i in mask:
   q=slerp(q,sample('Shoot',i,'rotation',age),weight);qq.append(q)
  m=m@compose(p,q,s)
 return m,qq

reports={k:json.loads(gzip.decompress(read(Q/f'ST-22-74/media/{k}/render-report.json.gz'))) for k in ['candidate','control']}
def render():
 errs=collections.defaultdict(float);live=0;checks=[]
 for variant,rep in reports.items():
  assert not rep['errors'] and len(rep['frames'])==81
  old=js(Q/'ST-22-70/media/candidate/render-report.json');assert len(old['frames'])==81
  for f,f70 in zip(rep['frames'],old['frames']):
   if variant=='control':assert f['receipt']==f70['receipt'] and f['frame']==f70['frame'] and f['wallTime']==f70['wallTime']
   if f['raw'] and variant=='control':
    assert f['raw']['nodes']==f70['raw']['nodes'] and f['raw']['characterMatrix']==f70['raw']['characterMatrix'] and f['raw']['effectLocal']==f70['raw']['effectLocal']
   m=f['aimReference']; receipt=f['receipt'];g=f['guideGeometry']
   layout=f['uiLayout'];w,h=f['viewport']['width'],f['viewport']['height'];text=layout['statsText'];assert text['left']>=w-224 and text['top']>=layout['header']['bottom']-1 and text['right']<=w and text['bottom']<layout['footer']['top']
   for button in layout['buttons']:assert button['width']>=44 and button['height']>=44 and button['left']>=0 and button['right']<=w and button['bottom']<=h
   if f['raw']:assert all(abs(x)<=1 for k in ['ndcMin','ndcMax'] for x in f['raw']['visibleBounds'][k])
   if m is None:
    assert receipt['state']=='disposed' and g is None and f['guideNdc'] is None and not f['guides']['visible'];continue
   live+=1;assert f['guides']['visible'] and f['guides']['primitives']==6 and receipt['resources']['totalMixerCount']==2
   raw=f['raw']; rt=next(a['time'] for a in receipt['actions'] if a['clip']=='Run.body'); nm,qq=oracle_matrix(rt,receipt['shot']['ageSeconds'],receipt['shot']['weight']);errs['nativeRawGLB']=max(errs['nativeRawGLB'],residual(nm,mat(m['nativeWorldMatrix'])));errs['nativeQuaternionRawGLB']=max(errs['nativeQuaternionRawGLB'],max(min(residual(a,b),residual(a,-np.array(b))) for a,b in zip(qq,receipt['carry']['nativeLocalQuaternions'])))
   # actual FK from raw local TRS and GLB parent topology, never trusting parent stored world matrices.
   actual=np.eye(4)
   for i in chain:
    name=''.join(c for c in nodes[i]['name'] if c not in '. []:/')
    d=raw['nodes'].get(name)
    if d is None:
     d=dict(position=nodes[i].get('translation',[0,0,0]),quaternion=nodes[i].get('rotation',[0,0,0,1]),scale=nodes[i].get('scale',[1,1,1]))
    actual=actual@compose(d['position'],d['quaternion'],d['scale'])
   errs['actualRawFK']=max(errs['actualRawFK'],residual(actual,mat(m['actualWorldMatrix'])))
   mm=metrics(m['actualWorldMatrix'],m['nativeWorldMatrix']);
   for k,original in [('angle_rad','angleRadians'),('socket_gap_m','socketSeparationM'),('tip_gap_m','tipSeparationM')]:errs['metrics']=max(errs['metrics'],residual(mm[k],m[original]))
   for name,prefix,color in [('actual','actual','45efff'),('native','native','ffc254')]:
    gg=g[name];assert gg['color']==color and gg['depthTest'] is False
    if name=='native':assert gg['dashSize']==.09 and gg['gapSize']==.05
    start,end=m[prefix+'MuzzleM'],m[prefix+'TipM'];errs['float32Buffers']=max(errs['float32Buffers'],residual(gg['positions'],np.array(start+end,dtype=np.float32).astype(float)));errs['bufferEndpointM']=max(errs['bufferEndpointM'],residual(gg['positions'],start+end))
    for point,matrix in zip([start,end],gg['markerWorld']):errs['markersM']=max(errs['markersM'],residual(point,mat(matrix)[:3,3]))
    assert residual(mat(gg['worldMatrix']),np.eye(4))==0
   # Independent camera projection, matching documented review camera/viewport only.
   eye=np.array([3.8,2.3,5.8]);target=np.array([-.2,.25,.5]);z=eye-target;z/=np.linalg.norm(z);x=np.cross([0,1,0],z);x/=np.linalg.norm(x);y=np.cross(z,x);world=np.eye(4);world[:3,:3]=np.array([x,y,z]).T;world[:3,3]=eye
   aspect=(f['viewport']['width']-224)/(f['viewport']['height']-116);a=1/math.tan(math.radians(40)/2);P=np.array([[a/aspect,0,0,0],[0,a,0,0],[0,0,-(40+.05)/(40-.05),-2*40*.05/(40-.05)],[0,0,-1,0]])
   projected=[]
   for point in [m['actualMuzzleM'],m['actualTipM'],m['nativeMuzzleM'],m['nativeTipM']]:
    v=P@np.linalg.inv(world)@np.r_[point,1];projected.append(v[:3]/v[3])
   errs['NDC']=max(errs['NDC'],residual(projected,f['guideNdc']));assert np.max(np.abs(projected))<1
   ann=f['sourceAnnotations'];age=receipt['shot']['ageSeconds'];active=receipt['shot']['active'];assert ann==dict(aimAge=active and .13<=age<.38,flashAge=active and .18<=age<.38,dispatched=False)
  pc=rep['frames'][:79];held=[pc[i] for i in [13,17,19]];assert all(f['paused'] for f in held) and held[0]['aimReference']==held[1]['aimReference']==held[2]['aimReference'];assert held[0]['receipt']['burst']['visible'] and not held[-1]['receipt']['burst']['visible']
  checks.append(dict(variant=variant,rows=len(rep['frames']),liveRows=sum(f['aimReference'] is not None for f in rep['frames']),maxSampledAngleDegrees=max(math.degrees(f['aimReference']['angleRadians']) for f in pc if f['aimReference'])))
 assert live==148 and errs['bufferEndpointM']<2e-7 and max(v for k,v in errs.items() if k!='bufferEndpointM')<1e-11,errs
 stats['74']=dict(rows=162,liveRows=live,maxResiduals=dict(errs),checks=checks);return stats['74']
check('74 raw GLB native, local actual FK, rendered Float32 buffers, markers, style, NDC and frozen70 parity',render)

def media():
 results=[];screens=[]
 def run(args):return subprocess.check_output(args,stderr=subprocess.PIPE)
 def decode(p,index):
  return np.array(Image.open(io.BytesIO(run(['ffmpeg','-v','error','-i',str(p),'-vf',f'select=eq(n\\,{index})','-frames:v','1','-f','image2pipe','-c:v','png','-']))).convert('RGB'))
 movies={v:Q/f'ST-22-74/media/{v}/single-rig-preview.mp4' for v in ['candidate','control']};movies['compare']=Q/'ST-22-74/media/compare.mp4'
 for v,p in movies.items():
  read(p);meta=json.loads(run(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames','-of','json',str(p)]))['streams'][0];assert meta==dict(codec_name='h264',width=1920 if v=='compare' else 960,height=576,r_frame_rate='30/1',nb_read_frames='79');results.append(dict(variant=v,**meta))
 labels={11:'early-carry',13:'paused-carry',23:'cut',34:'post-bridge',54:'retry',72:'disposed'}
 for v,indices in [('candidate',[11,13,23,34,54,72]),('control',[11,23])]:
  for n in indices:
   p=Q/f'ST-22-74/media/{v}/pc-{labels[n]}.png';read(p);a=np.array(Image.open(p).convert('RGB'));b=decode(movies[v],n);e=np.abs(a.astype(float)-b);assert a.shape==(576,960,3) and e.mean()<5;screens.append(dict(variant=v,frame=n,MAE=float(e.mean()),p99=float(np.percentile(e,99))));
   if (v,n) in [('candidate',13),('candidate',23),('control',23)]:Image.fromarray(b).save(O/f'decoded-{v}-{n}.png')
 for n in [13,23]:
  both=decode(movies['compare'],n)
  if n==23:Image.fromarray(both).save(O/'decoded-compare-23.png')
  for v,a in [('control',both[:,:960]),('candidate',both[:,960:])]:
   e=float(np.abs(a.astype(float)-decode(movies[v],n)).mean());assert e<5;screens.append(dict(variant=v,frame=n,hstackMAE=e))
 # Count/dimensions for all retained PNG, including touch raster sizes.
 pngs=[]
 for p in sorted((Q/'ST-22-74/media').rglob('*.png')):
  read(p);im=Image.open(p);pngs.append(dict(path=str(p.relative_to(R)),size=list(im.size)))
 assert len(pngs)==11;stats['media']=dict(streams=results,comparisons=screens,pngs=pngs);return dict(streams=3,retainedPNG=11,lossyComparisons=len(screens),maxMAE=max(x.get('MAE',x.get('hstackMAE')) for x in screens))
check('74 encoded media stream/frame/still/hstack correspondence',media)
def paired_render():
 a,b=reports['control'],reports['candidate'];same=0;changed=0;maxarms=0
 assert a['bridgeDurationSeconds']==.12 and b['bridgeDurationSeconds']==.08 and a['sameHelperForBothVariants'] and b['sameHelperForBothVariants']
 assert a['inputHashes']['helper']==b['inputHashes']['helper']=='92c0e60d4abb5ab136b8bbefcaa3eb6924a3961d845f222eb13ecf76ee4eed31'
 for f,g in zip(a['frames'],b['frames']):
  for k in ['frame','wallTime','paused','viewport']:assert f[k]==g[k]
  for k in ['characterMixerTime','effectMixerTime','actions','shot','burst','resources']:assert f['receipt'][k]==g['receipt'][k]
  if f['raw']:
   same+=1
   for n in f['raw']['nodes']:
    if n not in ['ArmR','ForearmR','Muzzle']:assert f['raw']['nodes'][n]==g['raw']['nodes'][n],n
    else:
     for k in ['position','scale']+(['quaternion'] if n=='Muzzle' else []):assert f['raw']['nodes'][n][k]==g['raw']['nodes'][n][k]
   assert f['raw']['characterMatrix']==g['raw']['characterMatrix'];assert f['aimReference']['nativeWorldMatrix']==g['aimReference']['nativeWorldMatrix']
   delta=max(residual(f['raw']['nodes'][n]['quaternion'],g['raw']['nodes'][n]['quaternion']) for n in ['ArmR','ForearmR']);maxarms=max(maxarms,delta);changed+=delta>1e-12
 for v,r in reports.items():
  cuts=[c for f in r['frames'][:79] for c in f['cuts']];assert len(cuts)==4
  for c in cuts:
   # Both native before/after branch snapshots are retained; cut receipt jump is finite pose continuity only.
   assert c['muzzleJumpM']<1e-12
 stats['pairedRender']=dict(livePairs=same,changedArmPairs=changed,maxArmQuaternionComponentDelta=maxarms,frozen70ControlRows=81);return stats['pairedRender']
check('new .08/.12 raw rendered paired body/native/action/FX/clocks and control70 exact reproduction',paired_render)
def plotlineage():
 pm=js(Q/'ST-22-74/plots/plot-manifest.json');rep=js(S/'short-bridge-report.json');packed=read(S/'short-bridge-raw.csv.gz');raw=gzip.decompress(packed);assert pm['reportSha256']==hashlib.sha256(read(S/'short-bridge-report.json')).hexdigest() and pm['rawGzipSha256']==hashlib.sha256(packed).hexdigest() and pm['rawCsvSha256']==hashlib.sha256(raw).hexdigest()
 er=list(csv.DictReader(io.StringIO(raw.decode())));lookup={tuple(e[k] for k in ['record_type','variant','population','record_id']):json.loads(e['payload_json']) for e in er};assert len(er)==19693
 def select(typ,v,pop,sc=None):return [(k,x) for k,x in lookup.items() if k[0]==typ and k[1]==v and k[2]==pop and (sc is None or x['scenario']==sc)]
 def record(k):return dict(zip(['record_type','variant','population','record_id'],k))
 profiles=[p['scenario'] for p in rep['pairedUnpaused']];want=[]
 for v in ['control70','short74']:want.append(('rapid-native-angle-'+v,[k for k,x in select('trace',v,'unpaused-shoot-stream','rapid') if x['angle_rad'] is not None]))
 br=sorted(select('branch-pair','paired','unpaused-branch'),key=lambda z:-z[1]['h_s']);br=[k for k,x in br if x['seam']=='rapid-cut-1' and x['name']=='Muzzle' and x['kind']=='marker'];assert len(br)==5
 for v in ['control70','short74']:want.append(('rapid-cut-finite-gap-'+v,br))
 want.append(('rapid-cut-native-run-baseline',br))
 for kind in ['angle','rate']:
  for v in ['control70','short74']:
   ids=[]
   for sc in profiles:
    sub=select('trace' if kind=='angle' else 'rate',v,'unpaused-shoot-stream' if kind=='angle' else 'unpaused-fixed-grid',sc);field='angle_rad' if kind=='angle' else 'socket_rate_m_s';ids.append(max(sub,key=lambda z:z[1][field])[0])
   want.append(('profile-max-'+kind+'-'+v,ids))
 sub=select('trajectory','paired','unpaused-shoot-stream');want.append(('max-paired-unpaused-socket-deviation',[max(sub,key=lambda z:z[1]['Muzzle_deviation_m'])[0]]))
 assert len(pm['series'])==len(want)==10
 for s,(name,ids) in zip(pm['series'],want):assert s['name']==name and s['records']==[record(k) for k in ids]
 for name,h in pm['outputs'].items():assert hashlib.sha256(read(Q/'ST-22-74/plots'/name)).hexdigest()==h
 maxw=max(sub,key=lambda z:z[1]['Muzzle_deviation_m']);stats['plot']=dict(series=10,references=sum(len(x[1]) for x in want),maxTrajectoryWitness=dict(record=record(maxw[0]),payload=maxw[1]),outputs=pm['outputs']);return stats['plot']
check('all 10 scientific plot series reselected from composite raw IDs, maxima, h and holdout lineage',plotlineage)
result=dict(status='PASS_WITH_LIMITS',groups=groups,stats=stats,inputHashes=hashes,provenance='Raw GLB sampler/FK and pixel-decoding audit adapted from independent73; new ST74 input pins, config pairing/control and plot selection assertions',limits=['Finite raw/retained image/encoded comparisons, no art/physical smoothness/target/performance/human/G1 acceptance','Frame23 wall23/30=.766667 is not exact .75 trigger; raw cut snapshots are separate','Historical independent-review-pending captions describe capture time','Guide dispose hides6 primitives and nulls DTO but retains buffers/materials; no GPU/GC claim'])
(O/'media-report.json').write_text(json.dumps(result,indent=2,default=lambda x:x.item() if isinstance(x,np.generic) else x.tolist())+'\n');print(json.dumps(dict(status=result['status'],groups=len(groups)),indent=2))
