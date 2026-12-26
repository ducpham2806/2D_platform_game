"""Single fixed sign-only copy, or readonly verification, plus paired frozen-grid measurements."""
import sys
sys.dont_write_bytecode=True
from pathlib import Path
import json,hashlib,subprocess,os,time,shutil,traceback
import patch
BASE='be2e7d93a61a36c058b9229d3fd7ad86e6b30e5c';PLAN='8d5d068271dabcf26947f764cc6ae083fe991b99';Q='04-Dev-Plan/qa/ST-22-89';OLD='04-Dev-Plan/qa/ST-22-88/worker';SOURCE='05-Assets/prototype-3d/review/kai-unit-k/shoot-glb-roundtrip-study/Unit-K-Shoot-Roundtrip-draft.glb'
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
read=lambda p:json.loads(Path(p).read_text())
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
def main(mode,repo_arg,asset_arg,out_arg,tmp_arg):
 assert mode in ['CREATE','READONLY'];repo=Path(repo_arg).resolve(strict=True);out=Path(out_arg).absolute();tmp=Path(tmp_arg).absolute();asset_arg=Path(asset_arg).absolute();here=Path(__file__).resolve().parent;source=repo/SOURCE;old=repo/OLD;deadline=time.monotonic()+540
 new=[out,tmp]
 if mode=='CREATE':new=[asset_arg,*new];asset=asset_arg/'Unit-K-Shoot-SignContinuity-draft.glb'
 else:asset=asset_arg.resolve(strict=True)
 for p in [repo,here,asset_arg,out,tmp]:assert not any(a.is_symlink() for a in [p,*p.parents]),p
 for i,p in enumerate(new):
  assert not p.exists() and all(p!=a and a not in p.resolve().parents for a in [repo,here]);assert all(p!=a and p not in a.parents and a not in p.parents for a in new[:i]);p.mkdir(parents=True)
 guard=read(repo/Q/'protected-files.json');assert guard['baseCommit']==BASE and guard['predeclarationCommit']==PLAN and len(guard['files'])==3881
 inventory=lambda:{p['path']:sha(repo/p['path']) for p in guard['files']};before=inventory();assert before=={p['path']:p['sha256'] for p in guard['files']};assert sha(source)==patch.SOURCE_SHA
 code={str(p):sha(p) for p in [here/'run.py',here/'patch.py',old/'export_bpy.py',old/'native.mjs',old/'pipeline.py',old/'settings.json']}
 env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
 for key,name in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','mpl'),('XDG_CACHE_HOME','xdg')]:d=tmp/name;d.mkdir();env[key]=str(d)
 commands=[];writes=0
 def call(name,argv):
  remaining=deadline-time.monotonic();assert remaining>0
  try:
   with (tmp/(name+'.log')).open('w') as log:p=subprocess.run(argv,cwd=tmp,env=env,stdout=log,stderr=subprocess.STDOUT,timeout=min(180,remaining))
   code=p.returncode;timeout=False
  except subprocess.TimeoutExpired:code=None;timeout=True
  commands.append({'name':name,'argv':argv,'exitCode':code,'timedOut':timeout,'backendBudgetSeconds':180});write(out/'commands.json',commands);assert code==0 and not timeout,(name,code)
 try:
  patch_report=patch.create(source,asset) if mode=='CREATE' else patch.verify(source,asset);writes=int(mode=='CREATE');write(out/'intervention.json',patch_report);asset_sha=sha(asset)
  source_out=out/'source';source_out.mkdir();source_tmp=tmp/'source';source_tmp.mkdir()
  call('bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(old/'export_bpy.py'),'--',str(repo),str(source),str(source_out),str(source_tmp),'READONLY'])
  b=read(source_out/'bpy.json');assert b['source45B1Exact86'] and b['exportInvocations']==0 and b['selectedAndActiveObjectRestoredExact']
  sys.path.insert(0,str(old));import pipeline as reducer
  reports={}
  for role,file in [('baseline',source),('counterfactual',asset)]:
   ro=out/role;rt=tmp/role;ro.mkdir();rt.mkdir();shutil.copy2(source_out/'bpy.json',ro/'bpy.json')
   for f in source_tmp.glob('*-B-points.json'):shutil.copy2(f,rt/f.name)
   assert len(list(rt.glob('*-B-points.json')))==45
   call(role,['node',str(old/'native.mjs'),str(repo),str(file),str(ro/'bpy.json'),str(source_tmp/'topology.json'),str(ro/'native.json'),str(rt)])
   report=reducer.reduce_results(ro,rt);report.update(task='ST-22-89',baseCommit=BASE,predeclarationCommit=PLAN,role=role,status='MEASURED_SIGN_COUNTERFACTUAL_DIAGNOSTIC_DRAFT_NOT_QUALITY_APPROVAL');write(ro/'report.json',report);reports[role]=report
  expected=read(repo/'04-Dev-Plan/qa/ST-22-88/worker/results/report.json');keys=['rows','summary','coverage','samplerCounts','clipDuration','coordinateConvention']
  assert all(reports['baseline'][k]==expected[k] for k in keys),'Baseline88 metric/clock control mismatch'
  assert reports['baseline']['assetSha256']==patch.SOURCE_SHA and reports['counterfactual']['assetSha256']==asset_sha
  comparison={'status':'MEASURED_SINGLE_SIGN_COUNTERFACTUAL_DRAFT','baseCommit':BASE,'predeclarationCommit':PLAN,'sourceSha256':patch.SOURCE_SHA,'candidateSha256':asset_sha,'baselineExactFrozen88':True,'source45BpyExact86':True,'coveragePerVariant':reports['baseline']['coverage'],'baseline':reports['baseline']['summary'],'counterfactual':reports['counterfactual']['summary'],'vertexMaxReductionMeters':reports['baseline']['summary']['maxDistanceMeters']-reports['counterfactual']['summary']['maxDistanceMeters'],'noPoseQualityThresholdOrFullcurveApproval':True,'independentReview':'NOT_VERIFIED_WORKSPACE_AGENT_CREDIT_BLOCKED','humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'};write(out/'comparison.json',comparison)
  assert {p:sha(Path(p)) for p in code}==code and sha(asset)==asset_sha and patch.verify(source,asset)==patch_report
  write(out/'pins.json',{'baseCommit':BASE,'predeclarationCommit':PLAN,'codeAndSettingsSha256':{str(Path(p).relative_to(repo)) if Path(p).is_relative_to(repo) else Path(p).name:h for p,h in code.items()},'sourceSha256':sha(source),'candidateSha256':asset_sha,'blender':b['blender'],'exporter':b['gltfVersion'],'embeddedPython':b['embeddedPython'],'orchestratorPython':sys.version.split()[0],'node':read(out/'baseline/native.json')['node'],'three':'170','shared88MeasurementHelpersUnmodified':True,'budgetsSeconds':{'backend':180,'overall':540}})
  write(out/'lifecycle.json',{'mode':mode,'exclusiveCandidateFileWrites':writes,'exportCalls':0,'sourceBlendSaves':0,'sourceReadonlyBpyCaptures':1,'freshNativeRigs':90,'rawStreamsExternal':True,'independentReview':'NOT_VERIFIED'});assert time.monotonic()<deadline
  print(json.dumps(comparison))
 finally:
  after=inventory();write(out/'preservation.json',{'guardedOtherTrackedFiles':3881,'unchanged':before==after,'changedFiles':[p for p in before if before[p]!=after[p]],'beforeDigest':reducer.canon(before) if 'reducer' in locals() else None,'afterDigest':reducer.canon(after) if 'reducer' in locals() else None,'sourceSha256':sha(source),'candidateSha256':sha(asset) if asset.exists() else None,'noSourceSaveOrExport':True});assert before==after
if __name__=='__main__':
 try:main(*sys.argv[1:])
 except Exception as e:
  if len(sys.argv)==6 and Path(sys.argv[4]).is_dir():write(Path(sys.argv[4])/'failure.json',{'status':'NEEDS_WORK','error':str(e),'traceback':traceback.format_exc(),'candidateMustNotBeRewrittenIfAlreadyWritten':True})
  raise
