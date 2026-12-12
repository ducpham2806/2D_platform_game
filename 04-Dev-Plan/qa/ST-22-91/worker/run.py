"""One raw full-bundle export and one fixed sign-only derivative, or readonly verification."""
import sys
sys.dont_write_bytecode=True
from pathlib import Path
import json,hashlib,subprocess,os,time,shutil,traceback
import reduce as metrics
BASE='5121bd4f789f91832d2ae55f2289f6f0a0d509b1';PLAN='f39dd86dd2aba43cf873276ef8693f6ebaa80a8a';Q='04-Dev-Plan/qa/ST-22-91';sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest();read=lambda p:json.loads(Path(p).read_text())
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
def main(mode,repo_arg,artifact_arg,out_arg,tmp_arg):
 assert mode in ['CREATE','READONLY'];repo=Path(repo_arg).resolve(strict=True);folder=Path(artifact_arg).absolute();out=Path(out_arg).absolute();tmp=Path(tmp_arg).absolute();here=Path(__file__).resolve().parent;deadline=time.monotonic()+540
 raw=folder/'Unit-K-AllClips-Raw-draft.glb';guarded=folder/'Unit-K-AllClips-SignGuard-draft.glb';new=[folder,out,tmp] if mode=='CREATE' else [out,tmp]
 for p in [repo,folder,out,tmp,here]:assert not any(a.is_symlink() for a in [p,*p.parents]),p
 for i,p in enumerate(new):
  assert not p.exists() and all(p!=a and a not in p.resolve().parents for a in [repo,here]);assert all(p!=a and p not in a.parents and a not in p.parents for a in new[:i]);p.mkdir(parents=True)
 if mode=='READONLY':assert raw.is_file() and guarded.is_file()
 guard=read(repo/Q/'protected-files.json');assert guard['baseCommit']==BASE and guard['predeclarationCommit']==PLAN and len(guard['files'])==3995
 inventory=lambda:{p['path']:sha(repo/p['path']) for p in guard['files']};before=inventory();assert before=={p['path']:p['sha256'] for p in guard['files']}
 codes={n:sha(here/n) for n in ['run.py','export_bpy.py','native.mjs','reduce.py','sign_guard.mjs','settings.json']};write(tmp/'executed-code-pins.json',codes)
 env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
 for key,name in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','mpl'),('XDG_CACHE_HOME','xdg')]:d=tmp/name;d.mkdir();env[key]=str(d)
 commands=[]
 def call(name,argv):
  remaining=deadline-time.monotonic();assert remaining>0
  try:
   with (tmp/(name+'.log')).open('w') as log:p=subprocess.run(argv,cwd=tmp,env=env,stdout=log,stderr=subprocess.STDOUT,timeout=min(180,remaining))
   code=p.returncode;timeout=False
  except subprocess.TimeoutExpired:code=None;timeout=True
  commands.append({'name':name,'argv':argv,'exitCode':code,'timedOut':timeout,'budgetSeconds':180});write(out/'commands.json',commands);assert code==0 and not timeout,(name,code)
 raw_before=sha(raw) if raw.exists() else None;guarded_before=sha(guarded) if guarded.exists() else None
 try:
  so=out/'source';st=tmp/'source';so.mkdir();st.mkdir()
  call('bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(here/'export_bpy.py'),'--',str(repo),str(raw),str(so),str(st),mode])
  b=read(so/'bpy.json');assert len(b['rows'])==75 and b['shoot45B1Exact86'] and b['exportInvocations']==int(mode=='CREATE')
  call('sign-guard',['node',str(here/'sign_guard.mjs'),'CREATE' if mode=='CREATE' else 'VERIFY',str(repo),str(raw),str(guarded),str(out/'sign-guard.json')])
  reports={}
  for role,file in [('raw',raw),('guarded',guarded)]:
   ro=out/role;rt=tmp/role;ro.mkdir();rt.mkdir();shutil.copy2(so/'bpy.json',ro/'bpy.json')
   for f in st.glob('*-B-points.json'):shutil.copy2(f,rt/f.name)
   assert len(list(rt.glob('*-B-points.json')))==75
   call(role,['node',str(here/'native.mjs'),str(repo),str(file),str(ro/'bpy.json'),str(st/'topology.json'),str(ro/'native.json'),str(rt)])
   report=metrics.reduce_results(ro,rt);report['task']='ST-22-91';report['role']=role;write(ro/'report.json',report);reports[role]=report
  comparison={'status':'MEASURED_FULL_BUNDLE_DRAFT_NOT_QUALITY_ACCEPTANCE','baseCommit':BASE,'predeclarationCommit':PLAN,'rawSha256':sha(raw),'guardedSha256':sha(guarded),'clipNames':[r['clip'] for r in b['clipMap']],'coveragePerVariant':reports['raw']['coverage'],'raw':reports['raw']['summary'],'guarded':reports['guarded']['summary'],'perClip':{clip:{'raw':reports['raw']['perClip'][clip],'guarded':reports['guarded']['perClip'][clip]} for clip in reports['raw']['perClip']},'sampleWeighting':'Shoot45rows,other10clips3rows each;notuniformclipweighting/timeintegration','independentReview':'NOT_VERIFIED','humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'};write(out/'comparison.json',comparison)
  assert all(sha(here/n)==h for n,h in codes.items());assert mode=='CREATE' or (sha(raw)==raw_before and sha(guarded)==guarded_before)
  write(out/'pins.json',{'baseCommit':BASE,'predeclarationCommit':PLAN,'codeAndSettingsSha256':codes,'rawSha256':sha(raw),'guardedSha256':sha(guarded),'candidateSourceSha256':b['candidateSha256'],'blender':b['blender'],'exporter':b['gltfVersion'],'embeddedPython':b['embeddedPython'],'orchestratorPython':sys.version.split()[0],'node':read(out/'raw/native.json')['node'],'three':'170','budgetsSeconds':{'backend':180,'overall':540},'sharedSourceSnapshotHelpers':'Frozen86','numericalMethod':'Adapted88rowcount/clipmetadataonly','rawFullArraysTopologyExternalOnly':True});write(out/'lifecycle.json',{'mode':mode,'exportInvocations':b['exportInvocations'],'exclusiveGuardedFileWrites':int(mode=='CREATE'),'sourceBlendSaves':0,'sourceBpyRows':75,'freshNativeRigs':150,'independentReview':'NOT_VERIFIED'});assert time.monotonic()<deadline
  print(json.dumps({'status':comparison['status'],'rawSha256':comparison['rawSha256'],'guardedSha256':comparison['guardedSha256'],'raw':comparison['raw'],'guarded':comparison['guarded']}))
 finally:
  after=inventory();write(out/'preservation.json',{'guardedOtherTrackedFiles':3995,'unchanged':before==after,'changedFiles':[p for p in before if before[p]!=after[p]],'beforeDigest':metrics.canon(before),'afterDigest':metrics.canon(after),'rawSha256':sha(raw) if raw.exists() else None,'guardedSha256':sha(guarded) if guarded.exists() else None,'sourceBlendSaved':False});assert before==after
if __name__=='__main__':
 try:main(*sys.argv[1:])
 except Exception as e:
  if len(sys.argv)==6 and Path(sys.argv[4]).is_dir():write(Path(sys.argv[4])/'failure.json',{'status':'NEEDS_WORK','error':str(e),'traceback':traceback.format_exc(),'writtenAssetsMustStayImmutableNoExportRetry':True})
  raise
