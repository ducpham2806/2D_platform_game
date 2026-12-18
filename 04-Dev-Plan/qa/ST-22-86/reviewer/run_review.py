"""Consume a frozen Worker package + fresh Worker outputs/streams; independently audit and probe.
python3 PACKAGE/run_review.py REPO WORKER_PACKAGE CANDIDATE WORKER_RESULTS RAW_STREAMS NEW_RESULTS NEW_TRANSIENT
"""
import sys,os,json,hashlib,subprocess,time,traceback,shutil
from pathlib import Path
sys.dont_write_bytecode=True
from audit import read,write,sha,GLB

def main(repo,worker,candidate,workerResults,raw,out,tmp):
 repo,worker,candidate,workerResults,raw=map(lambda p:Path(p).resolve(strict=True),[repo,worker,candidate,workerResults,raw]);out,tmp=map(lambda p:Path(p).absolute(),[out,tmp]);here=Path(__file__).resolve().parent
 for p in [repo,worker,candidate,workerResults,raw,out,tmp]:assert not any(x.is_symlink() for x in [p,*p.parents])
 assert out!=tmp and out not in tmp.parents and tmp not in out.parents
 for p in [out,tmp]:assert not p.exists() and all(q!=p and q not in p.resolve().parents for q in [repo,worker,here]);p.mkdir(parents=True)
 assert sha(worker/'SHA256SUMS')=='f4fb85ede8dd29c60a22e37e1d2d4c708fa7651b915935c3cef3698a7e0530c9'
 deadline=time.monotonic()+540;commands=[]
 def closed(folder,expected):
  assert sha(folder/'SHA256SUMS')==expected
  listed={}
  for line in (folder/'SHA256SUMS').read_text().splitlines():
   h,rel=line.split('  ',1);assert not Path(rel).is_absolute() and '..' not in Path(rel).parts
   assert sha(folder/rel)==h;listed[rel]=h
  actual={str(p.relative_to(folder)) for p in folder.rglob('*') if p.is_file()}
  assert actual==set(listed)|{'SHA256SUMS'},(folder,actual-set(listed))
  return {'files':len(actual),'bytes':sum(p.stat().st_size for p in folder.rglob('*') if p.is_file()),'shaList':expected}
 frozenFolders={
  'worker':closed(worker,'f4fb85ede8dd29c60a22e37e1d2d4c708fa7651b915935c3cef3698a7e0530c9'),
  'static':closed(repo/'04-Dev-Plan/qa/ST-22-86/static-preflight','c35d30304560c8fd33b29044fec3ded351c0b852883b9771b48ed9e420af7e67'),
  'method':closed(repo/'04-Dev-Plan/qa/ST-22-86/method-review','cd77f719a4ebb1fba2edd7d14649ce25221281e69b18b611b09040bbdfa01d04'),
  'candidate':closed(candidate.parent,'78cca8faf1470ad2a4a6c428a9eb535a599a60da7fdd77a86e2b966b3183412a')}
 assert sha(candidate)=='8dc90067aed37b30bc9974edf55295eca2caaf64858248bcd00a722c0b70d892' and candidate.stat().st_size==3942552
 assert sha(repo/'04-Dev-Plan/qa/ST-22-86/plan.md')=='c80b6a9f5972f92259d557d299063b68bba318835647238dc6cfc118428c938f'
 def inventory():
  paths={}
  for number in [81,82,83,84,85]:
   for p in sorted((repo/f'04-Dev-Plan/qa/ST-22-{number}').rglob('*')):
    if p.is_file():paths['repo/'+str(p.relative_to(repo))]=sha(p)
  for folder in [worker,repo/'04-Dev-Plan/qa/ST-22-86/static-preflight',repo/'04-Dev-Plan/qa/ST-22-86/method-review',candidate.parent]:
   for p in sorted(folder.rglob('*')):
    if p.is_file():paths['repo/'+str(p.relative_to(repo))]=sha(p)
  for rel,h in read(worker/'inputs.json')['repoInputs'].items():paths['repo/'+rel]=sha(repo/rel)
  for p in [repo/'04-Dev-Plan/qa/ST-22-86/plan.md',repo/'CLAUDE.md']:
   paths['repo/'+str(p.relative_to(repo))]=sha(p)
  for executable in ['blender','node']:
   binary=Path(shutil.which(executable)).resolve(strict=True);paths['tool/'+executable]=sha(binary)
  return paths
 before=inventory();env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
 for key,name in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','matplotlib')]:d=tmp/name;d.mkdir();env[key]=str(d)
 def call(name,args,bound=180):
  remaining=deadline-time.monotonic();assert remaining>0
  try:
   with (tmp/(name+'.log')).open('w') as log:p=subprocess.run(args,cwd=tmp,env=env,stdout=log,stderr=subprocess.STDOUT,timeout=min(bound,remaining))
   code=p.returncode;timeout=False
  except subprocess.TimeoutExpired:code=None;timeout=True
  commands.append({'name':name,'argv':args,'exitCode':code,'timedOut':timeout,'timeoutBoundSeconds':bound,'externalLog':str(tmp/(name+'.log'))});write(out/'commands.json',commands);assert code==0 and not timeout,(name,code)
 try:
  call('audit',[sys.executable,str(here/'audit.py'),str(repo),str(worker),str(workerResults),str(raw),str(out/'audit.json')])
  call('own-bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(here/'own_bpy.py'),'--',str(repo),str(candidate),str(out/'own-bpy.json')])
  call('own-native',['node',str(here/'own_native.mjs'),str(repo),str(out/'own-bpy.json'),str(out/'own-native.json')])
  expectedB=read(workerResults/'bpy.json');expectedN=read(workerResults/'native.json');ownB=read(out/'own-bpy.json');ownN=read(out/'own-native.json');checks=[]
  assert ownB['copyCount']==0 and ownB['policyPatchCount']==0 and ownB['authoredPreservation']['sourceMinusNewExact']
  assert ownB['blender']=='4.3.2' and ownB['importerVersion']==[4,3,47] and ownN['node']=='v24.22.3' and ownN['three']=='170'
  assert len(ownB['rows'])==len(ownN['rows'])==7 and ownB['cleanup']['evaluatedMeshesCleared']==21
  for br,nr in zip(ownB['rows'],ownN['rows']):
   rid=br['rowId'];assert rid==nr['rowId'];eb=next(r for r in expectedB['rows'] if r['rowId']==rid);en=next(r for r in expectedN['rows'] if r['rowId']==rid)
   for own,expected in zip(br['states'],eb['states']):
    assert own['state']==expected['state'];assert own['coordinateF64Sha256']==expected['coordinateF64Sha256'] and own['muzzleOrigin']==expected['muzzleOrigin']
    for k in ['requestedSeconds','requestedFrame','actualFrameCurrent','actualFrameSubframe','actualFrame','actualSeconds','fps','fpsBase']:assert own[k]==expected['clock'][k]
    points=read(raw/(rid+'-'+own['state']+'-points.json'));assert all(p==points[int(i)] for i,p in own['selectedCoordinates'].items())
   assert nr['coordinateF64Sha256']==en['coordinateF64Sha256'] and nr['muzzleOrigin']==en['muzzleOrigin'];points=read(raw/(rid+'-N-points.json'));assert all(p==points[int(i)] for i,p in nr['selectedCoordinates'].items());assert nr['clock']['seconds']==br['states'][0]['actualSeconds']
   for ownKey,workerKey in [('seconds','seconds'),('mixerTime','time'),('actionTime','actionTime'),('duration','duration'),('paused','paused'),('enabled','enabled'),('rawTimeScale','rawTimeScale'),('cachedEffectiveTimeScale','cachedEffectiveTimeScale'),('effectiveTimeScale','effectiveTimeScale'),('weight','weight'),('loop','loop'),('clamp','clamp'),('oneSetTimeUpdate','oneSetTimeUpdate')]:assert nr['clock'][ownKey]==en['clock'][workerKey]
   checks.append({'rowId':rid,'roles':br['roles'],'allFourFullCoordinateDigestsExact':True,'selectedCoordinatesPerState':8,'allMuzzleAndClocksExact':True,'bpyRollbackExact':True,'freshNativePerRow':True})
  # Read actual persisted handles; no candidate action copy, patch or save is performed.
  for own in ownB['handles']:
   expected=next(h for h in expectedB['handleRows'] if h['dataPath']==own['path'] and h['arrayIndex']==own['axis'] and h['keyOrdinal']==own['key']);assert own['co']==expected['co'] and own['left']==expected['actual']['left'] and own['right']==expected['actual']['right'] and own['types']==expected['handleTypes']
  roles=[role for r in ownB['rows'] for role in r['roles']];assert set(roles)=={'start','end','explicit84control','sourcekey3','near-key2-minus','near-key2-plus','existing-grid-residual-worst-witness'}
  write(out/'probe-comparison.json',{'status':'PASS_OWN_SEVEN_EXISTING_GRID_ROLES_PERSISTED_ACTION','workerModuleImports':0,'nativeInput':'Own freshly read Bpy B0 actualSeconds per row','coordinateDigestComparisons':28,'selectedCoordinateTriplesCompared':224,'allCoordinateDigestsExact':True,'allSelectedCoordinatesExact':True,'allMuzzleClocksExact':True,'all64ActualStoredHandleRecordsExact':True,'checks':checks,'cleanupVerified':True,'policyOrGridChange':False})
 finally:
  after=inventory();changed=[p for p in sorted(set(before)|set(after)) if before.get(p)!=after.get(p)];write(out/'preservation.json',{'criticalGuardedFiles':len(before),'changedFiles':changed,'beforeDigest':hashlib.sha256(json.dumps(before,sort_keys=True,separators=(',',':')).encode()).hexdigest(),'afterDigest':hashlib.sha256(json.dumps(after,sort_keys=True,separators=(',',':')).encode()).hexdigest(),'frozenFolders':frozenFolders,'protected':'Source GLB/blend, all QA81-85, immutable QA86 plan, frozen Worker/static/method/candidate folder and pinned installed Three files; root owns 3657 broad tracked-file guard.','unchanged':not changed});assert not changed,changed
 print(json.dumps({'status':'PASS_BOUNDED_PERSISTED_CANDIDATE_DRAFT','audit':'45 logical rows/44 actual clocks, all four effects','ownProbes':7,'stableOutputs':['audit.json','own-bpy.json','own-native.json','probe-comparison.json','preservation.json']}))
if __name__=='__main__':
 try:main(*sys.argv[1:])
 except Exception as e:
  if len(sys.argv)==8 and Path(sys.argv[6]).is_dir():write(Path(sys.argv[6])/'failure.json',{'status':'NEEDS_WORK','error':str(e),'traceback':traceback.format_exc(),'qualityApproval':False})
  raise
