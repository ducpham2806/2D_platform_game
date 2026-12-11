"""ST82 fixed-case native clock substitution. Read-only reuse of pinned ST81 probes.
Usage: PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_RESULTS NEW_TRANSIENT
Both output directories must be fresh, external to REPO, and not through symlinks.
"""
import sys, os, json, math, hashlib, struct, subprocess, platform
from pathlib import Path
sys.dont_write_bytecode = True
BASE = 'ca801ef089fb22ebac3226fa339ac01e947d2bd4'
PREDECLARE = '2c1e477'
ROOT_ALLOWED = ['04-Dev-Plan/00-Bat-dau.md','04-Dev-Plan/01-Ke-hoach-lam-viec.md','04-Dev-Plan/06-Nhat-ky-phien.md','04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md','05-Assets/prototype-3d/review/kai-unit-k/README.md','canvas/assets.json','canvas/boards/kai-motion-library.json','canvas/documents/unit-k-production.md','game/CONTEXT.md']
PLAN = '04-Dev-Plan/qa/ST-22-82/plan.md'
REVIEW = '04-Dev-Plan/qa/ST-22-81/reviewer/'
DIAG = '05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/'
GLB = '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
BLEND = '05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
PINS = {
 PLAN:'b8dd146c51cd080540f69c655f427ae6c3afc323aa8c323d77b1ec285b498dfb',
 REVIEW+'selected-native.mjs':'5d2d1d32151e322abbec3a28dad409ef643911af8487abad31b635364bb74bd4',
 REVIEW+'selected-bpy.py':'9be805294c30502fe602aa27aebbe5ded2ab10fc4dbf0a678fc401f5be8cfd55',
 REVIEW+'raw.py':'11a42aa384e599efaca100b7ef0d2ad17e7c72bdebce58b71197cd1fae3b5bee',
 DIAG+'results/metrics.jsonl':'453b3f692f8742f6a0773e2193007947a1804d204273655ba2eb546fc4496315',
 DIAG+'results/blender-preflight.json':'98dd4dae8218d4147928a323272b94db7e9fd218844b3685fc868fefdc993aaf',
 GLB:'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971',
 BLEND:'92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad'}
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def canonical(v): return json.dumps(v,sort_keys=True,separators=(',',':'),allow_nan=False).encode()
def digest(v): return hashlib.sha256(canonical(v)).hexdigest()
def read(p): return json.loads(Path(p).read_text())
def write(p,v): Path(p).write_text(json.dumps(v,indent=2,allow_nan=False)+'\n')
def f64sha(points): return hashlib.sha256(b''.join(struct.pack('<d',v) for point in points for v in point)).hexdigest()
def delta(a,b): return [x-y for x,y in zip(a,b)]
def norm(v): return math.sqrt(sum(x*x for x in v))
def kahan(values):
 total=correction=0.
 for x in values:
  y=x-correction;t=total+y;correction=(t-total)-y;total=t
 return total

def main():
 repo,out,tmp=[Path(x).absolute() for x in sys.argv[1:]]
 assert repo.is_dir() and not any(p.is_symlink() for p in [repo,*repo.parents]);repo=repo.resolve()
 assert out!=tmp and out not in tmp.parents and tmp not in out.parents
 for p in [out,tmp]:
  assert not p.exists() and repo not in p.resolve().parents and p.resolve()!=repo
  assert not any(a.is_symlink() for a in [p,*p.parents]);p.mkdir(parents=True)
 def git(*args): return subprocess.check_output(['git',*args],cwd=repo)
 assert git('merge-base','--is-ancestor',BASE,'HEAD')==b''
 assert git('show',PREDECLARE+':'+PLAN)==(repo/PLAN).read_bytes()
 for p,h in PINS.items(): assert sha(repo/p)==h,p
 guarded=sorted(set(git('ls-tree','-r','--name-only','-z',BASE).decode().strip('\0').split('\0'))-set(ROOT_ALLOWED)|{PLAN})
 def inventory(): return {p:sha(repo/p) for p in guarded}
 before=inventory()
 row=next(json.loads(s) for s in (repo/(DIAG+'results/metrics.jsonl')).read_text().splitlines() if json.loads(s)['rowId']=='Shoot::mid-02')
 assert row['clip']=='Shoot' and row['phase']=={'id':'mid-02','n':5,'d':34}
 requested=row['sourceSeconds'];assert requested==0.08823529762380264
 primitives=[{'primitive':i,'offset':o,'count':c} for i,(o,c) in enumerate([(0,2158),(2158,1800),(3958,1758),(5716,644),(6360,280),(6640,192)])]
 baseRequest={'glb':GLB,'blend':BLEND,'primitives':primitives,'rows':[{'rowId':'Shoot::mid-02','clip':'Shoot','seconds':requested,'ordinals':list(range(6832))}]}
 write(tmp/'bpy-request.json',baseRequest)
 env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
 for key,d in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','matplotlib')]:
  p=tmp/d;p.mkdir();env[key]=str(p)
 commands=[]
 def execute(name,args):
  with (tmp/(name+'.log')).open('w') as log:result=subprocess.run(args,env=env,cwd=tmp,stdout=log,stderr=subprocess.STDOUT)
  commands.append({'name':name,'argv':args,'exitCode':result.returncode,'logOutsidePackage':str(tmp/(name+'.log'))})
  write(out/'commands.json',commands);assert result.returncode==0,name
 execute('bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(repo/(REVIEW+'selected-bpy.py')),'--',str(repo),str(tmp/'bpy-request.json'),str(tmp/'bpy.json')])
 b=read(tmp/'bpy.json');assert b['blender']=='4.3.2' and b['importerVersion']==[4,3,47]
 assert len(b['rows'])==1 and b['vertices']==6832 and b['triangles']==3626 and b['allWeightsExact']
 actual=b['rows'][0]['clock']['frame']/(b['rows'][0]['clock']['fps']/b['rows'][0]['clock']['fpsBase'])
 assert b['rows'][0]['clock']['frame']==row['blender']['actualFrame'] and b['rows'][0]['clock']['allNlaMuted']
 assert b['cleanup']=={'activeAction':None,'frame':0,'subframe':0.,'allNlaMuted':True,'saved':False,'evaluatedMeshesCleared':True}
 bp=read(repo/(DIAG+'results/blender-preflight.json'))
 assert b['weightsDigest']==bp['correspondence']['weightsDigest'] and b['triangleMultisetDigest']==bp['correspondence']['sourceAndSavedTriangleMultisetDigest']
 nreq=dict(baseRequest);nreq['rows']=[dict(baseRequest['rows'][0],rowId='native-requested'),dict(baseRequest['rows'][0],rowId='native-bpy-actual',seconds=actual)]
 write(tmp/'native-request.json',nreq)
 execute('native',['node',str(repo/(REVIEW+'selected-native.mjs')),str(repo),str(tmp/'native-request.json'),str(tmp/'native.json')])
 n=read(tmp/'native.json');assert n['node']=='v24.22.3' and n['three']=='170' and len(n['rows'])==2
 nr,na=n['rows'];br=b['rows'][0]
 for r,t in [(nr,requested),(na,actual)]:
  c=r['clock'];assert c['time']==t and c['actionTime']==t and c['activeActions']==1 and c['weight']==1 and c['enabled'] and c['clamp'] and c['loop']==2200 and not c['paused']
 def points(r,key):
  assert [p['ordinal'] for p in r['points']]==list(range(6832));v=[p[key] for p in r['points']]
  assert all(len(p)==3 and all(math.isfinite(x) for x in p) for p in v);return v
 N=points(nr,'worldAfterC');A=points(na,'worldAfterC');B=points(br,'world')
 assert f64sha(N)==row['native']['positionSha256'] and f64sha(B)==row['blender']['positionSha256']
 assert nr['muzzleOrigin']==row['native']['muzzleOrigin'] and br['muzzleOrigin']==row['blender']['muzzleOrigin']
 assert all(math.isfinite(x) for v in [nr['muzzleOrigin'],na['muzzleOrigin'],br['muzzleOrigin']] for x in v)
 def metric(name,left,right):
  ds=[delta(a,b) for a,b in zip(left,right)];squares=[sum(x*x for x in v) for v in ds];mx=max(squares);i=squares.index(mx);s=kahan(squares);p=next(p for p in primitives if p['offset']<=i<p['offset']+p['count'])
  return {'name':name,'validVertices':6832,'maxDistanceMeters':math.sqrt(mx),'rmsMeters':math.sqrt(s/6832),'sumSquaredDistances':s,'maxAbsoluteComponentMeters':max(abs(x) for v in ds for x in v),'witness':{'globalOrdinal':i,'primitive':p['primitive'],'localOrdinal':i-p['offset'],'left':left[i],'right':right[i],'delta':ds[i],'exactTiedGlobalOrdinals':[k for k,v in enumerate(squares) if v==mx]}}
 metrics=[metric('baseline_B_minus_Nrequested',B,N),metric('nativeClockResponse_Nactual_minus_Nrequested',A,N),metric('remaining_B_minus_Nactual',B,A)]
 vm=row['vertexMetrics'];assert metrics[0]['maxDistanceMeters']==vm['maxVertexDistanceMeters'] and metrics[0]['rmsMeters']==vm['rmsVertexDistanceMeters']
 def decomposition(index,L,R,S):
  d=delta(L,R);c=delta(S,R);remaining=delta(L,S);reconstructed=[x+y for x,y in zip(c,remaining)];error=delta(d,reconstructed)
  return {'ordinal':index,'B':L,'Nrequested':R,'Nactual':S,'baseline':d,'nativeClockResponse':c,'remaining':remaining,'reconstruction':reconstructed,'reconstructionResidual':error,'maxAbsReconstructionResidualMeters':max(abs(x) for x in error)}
 witness=decomposition(3934,B[3934],N[3934],A[3934])
 reconstruction=max(decomposition(i,B[i],N[i],A[i])['maxAbsReconstructionResidualMeters'] for i in range(6832))
 socket=decomposition(None,br['muzzleOrigin'],nr['muzzleOrigin'],na['muzzleOrigin'])
 socket['normsMeters']={key:norm(socket[key]) for key in ['baseline','nativeClockResponse','remaining']}
 write(out/'summary.json',{'status':'MEASURED_ONE_CASE_CLOCK_SUBSTITUTION_DRAFT','rowId':'Shoot::mid-02','phase':{'n':5,'d':34},'requestedSeconds':requested,'actualBpySeconds':actual,'actualBpyCombinedFrame':br['clock']['frame'],'fps':br['clock']['fps'],'fpsBase':br['clock']['fpsBase'],'clockDeltaSeconds':actual-requested,'nativeClockStates':[nr['clock'],na['clock']],'bpyClockState':br['clock'],'coordinateDigests':{'Nrequested':f64sha(N),'Nactual':f64sha(A),'B':f64sha(B)},'baselineNativeAndBpyDigestsMatchST81':True,'baselineMuzzleOriginsMatchST81':True,'vertexMetrics':metrics,'originalWitness3934':witness,'maxVertexReconstructionResidualMeters':reconstruction,'muzzleOrigin':socket,'limits':['One predeclared sample only; native-clock substitution, not a general clock error bound.','Remaining differences do not isolate interpolation/import/skin/FP/backend causes or prove a source defect.','No acceptance threshold, full curve, C1, aim/contact, art/neutral/PBR/roundtrip/runtime or human/G1 approval.','Muzzle origin only; not aim direction or hit/range.'],'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'})
 write(out/'pins.json',{'baseCommit':BASE,'predeclarationCommit':git('rev-parse',PREDECLARE).decode().strip(),'pinnedRepoInputs':PINS,'runnerSha256':sha(__file__),'reusedSharedProbeCode':'ST81 reviewer probes, not new independent review code','mapping':'All6832 ordinals fixed primitive.offset+local; no nearest neighbor/best fit','actualTools':{'node':n['node'],'three':n['three'],'blender':b['blender'],'importer':b['importerVersion'],'python':platform.python_version()},'freshSharedPreflight':{'allWeightsExact':b['allWeightsExact'],'triangleMultisetDigest':b['triangleMultisetDigest'],'weightsDigest':b['weightsDigest'],'rawToSavedMaxAbsComponentMeters':b['rawToSavedMaxAbsComponentMeters'],'actions':len(b['actions']),'cleanup':b['cleanup']},'rawCoordinatesOutsidePackage':True,'newAssetOrSourceSaveExport':False})
 after=inventory();assert before==after,'protected tracked paths changed'
 write(out/'preservation.json',{'status':'PASS','baseCommit':BASE,'protectedFiles':len(before),'beforeInventorySha256':digest(before),'afterInventorySha256':digest(after),'unchanged':True,'guardedPaths':'All paths tracked at fixed base except explicit root docs/canvas writes, plus immutable QA82 plan','rootWriteExceptions':ROOT_ALLOWED,'newQA82AndStoryNotInBaseInventory':True,'sourceGlbBlendAndAllST81PackagePathsPreserved':True})
 print(json.dumps({'status':'PASS','vertexCounts':6832,'maxMillimeters':[m['maxDistanceMeters']*1000 for m in metrics],'clockDeltaSeconds':actual-requested,'output':str(out),'protectedFiles':len(before)}))
if __name__=='__main__':main()
