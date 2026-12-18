"""Portable ST84 source-zero-tangent counterfactual; external new RESULTS and TRANSIENT only.
PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_RESULTS NEW_TRANSIENT
"""
import sys,os,json,struct,hashlib,math,subprocess,traceback
from pathlib import Path
sys.dont_write_bytecode=True
BASE='3a2818527f14241f6f43ef73bf28d32927e43a24';PLANCOMMIT='9db491f4c78fcc3b88db34316be3ffac9355b7ff';PLAN='04-Dev-Plan/qa/ST-22-84/plan.md';QA='04-Dev-Plan/qa/ST-22-84/';RAW='04-Dev-Plan/qa/ST-22-81/reviewer/raw.py';GLB='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb';BLEND='05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
ALLOWED=['04-Dev-Plan/00-Bat-dau.md','04-Dev-Plan/01-Ke-hoach-lam-viec.md','04-Dev-Plan/06-Nhat-ky-phien.md','04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md','05-Assets/prototype-3d/review/kai-unit-k/README.md','canvas/boards/kai-motion-library.json','canvas/documents/unit-k-production.md','game/CONTEXT.md']
PINS={GLB:'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971',BLEND:'92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad',RAW:'11a42aa384e599efaca100b7ef0d2ad17e7c72bdebce58b71197cd1fae3b5bee',QA+'static-preflight/preflight.py':'87dcfaaff93a510f623b1470516a4a1e6010d0f5aeb5bdf19bbd0c5e3db39fbd',QA+'static-preflight/static-preflight.json':'b76b6dfd3375106112a5d3f74bd9a0dbbdac3a8bed135ad2945251fabacdd2e2',QA+'static-preflight/method-proposal.md':'85826e2109370e28ebb69f3212b39318ed23f399b7e636d1eed4a20559558a76',QA+'method-review/method-review.json':'d58c2b1823e6d18d5122125d85c26532d79a486f70d3dbcc4f4c8888a88dd608'}
PINS.update({'04-Dev-Plan/qa/ST-22-82/worker/results/summary.json': '3feba9320d9ba9417408376253365be5eb233c5abeceb1fd3fd3f0c7895f4e8d', '05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/results/blender-preflight.json': '98dd4dae8218d4147928a323272b94db7e9fd218844b3685fc868fefdc993aaf', 'game/node_modules/three/build/three.module.js': 'ce1fa418de16a19495a9f72495580e3015d7745c296d3ce0485897f902ddedfb', 'game/node_modules/three/examples/jsm/loaders/GLTFLoader.js': '45139faddd5aaf48ed2d62203d976e5cbd703db1a592de40527f9f6cf58abd44', 'game/node_modules/three/examples/jsm/utils/SkeletonUtils.js': 'ee412be1aa05f3051c2bda8ea89612c1ba70c5c87de62b56040282120d5eb991'})
SECONDS=0.08823529879252116
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
read=lambda p:json.loads(Path(p).read_text())
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()
def f64sha(x):return hashlib.sha256(b''.join(struct.pack('<d',v) for p in x for v in p)).hexdigest()
def delta(a,b):return [x-y for x,y in zip(a,b)]
def norm(v):return math.sqrt(sum(x*x for x in v))
def kahan(vs):
 total=correction=0.
 for x in vs:y=x-correction;t=total+y;correction=(t-total)-y;total=t
 return total
def main(repo,out,tmp):
 here=Path(__file__).resolve().parent;repo=repo.resolve(strict=True)
 assert not any(p.is_symlink() for p in [repo,*repo.parents]);assert out!=tmp and out not in tmp.parents and tmp not in out.parents
 for p in [out,tmp]:
  assert not p.exists() and repo not in p.resolve().parents and p.resolve()!=repo and here not in p.resolve().parents
  assert not any(a.is_symlink() for a in [p,*p.parents]);p.mkdir(parents=True)
 def git(*args):return subprocess.check_output(['git',*args],cwd=repo)
 assert git('merge-base','--is-ancestor',BASE,PLANCOMMIT)==b''
 assert git('show',PLANCOMMIT+':'+PLAN)==(repo/PLAN).read_bytes()
 for p,h in PINS.items():assert sha(repo/p)==h,p
 guarded=sorted((set(git('ls-tree','-r','--name-only','-z',BASE).decode().strip('\0').split('\0'))-set(ALLOWED))|{PLAN})
 inventory=lambda:{p:sha(repo/p) for p in guarded};before=inventory();sys.path.insert(0,str((repo/RAW).parent));import raw
 env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
 for key,d in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','matplotlib')]:p=tmp/d;p.mkdir();env[key]=str(p)
 commands=[]
 for name,args in [('bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(here/'bpy_probe.py'),'--',str(repo),str(out/'bpy.json'),str(tmp)]),('native',['node',str(here/'native.mjs'),str(repo),str(out/'native.json'),str(tmp)])]:
  with (tmp/(name+'.log')).open('w') as log:p=subprocess.run(args,cwd=tmp,env=env,stdout=log,stderr=subprocess.STDOUT)
  commands.append({'name':name,'argv':args,'exitCode':p.returncode,'externalLog':str(tmp/(name+'.log'))});write(out/'commands.json',commands);assert p.returncode==0,name
 n=read(out/'native.json');b=read(out/'bpy.json');old=read(repo/'04-Dev-Plan/qa/ST-22-82/worker/results/summary.json')
 assert n['node']=='v24.22.3' and n['three']=='170' and b['blender']=='4.3.2' and b['importerVersion']==[4,3,47]
 assert n['clock']['time']==n['clock']['actionTime']==n['clock']['seconds']==SECONDS
 assert n['clock']['weight']==n['clock']['effectiveTimeScale']==1 and n['clock']['activeActions']==1 and n['clock']['enabled'] and not n['clock']['paused'] and n['clock']['loop']==2200 and n['clock']['clamp']
 assert n['cleanup']=={'activeActions':0,'stoppedAndUncached':True}
 for st in b['states']:
  c=st['clock'];assert c['actualSeconds']==c['requestedSeconds']==SECONDS and c['actualFrame']==old['actualBpyCombinedFrame']==2.117647171020508 and c['influence']==1 and c['blend']=='REPLACE' and c['allNlaMuted'] and c['fps']==24 and c['fpsBase']==1
 assert b['cleanup']=={'exactOpeningStateRestored':True,'allOriginalActionsExactAfterCleanup':True,'bpyDatablockIdentityInventoryUnchanged':True,'ownedCopyRemoved':True,'evaluatedMeshesCleared':True,'saved':False}
 d=b['curveDiff'];assert d['allOriginalActionsExactAfterRollback'] and d['originalActionsBeforeDigest']==d['originalActionsAfterDigest'] and d['unchangedOtherCurves']==122 and d['eligibleCurves']==8 and d['changedTargetKeys']==64 and d['allKeyCoordinatesPackedFloat32Unchanged'] and d['BEZIERRetained']
 j,blob=raw.glb(repo/GLB)
 for p in n['primitives']:
  pr=j['meshes'][0]['primitives'][p['primitive']];assert p['mesh']==0 and not p['morphAttributes'] and p['materialName']==j['materials'][pr['material']]['name']
  for key in ['POSITION','JOINTS_0','WEIGHTS_0']:assert p['attributeF64Sha256'][key]==raw.f64sha(raw.acc(j,blob,pr['attributes'][key]))
  assert p['indicesF64Sha256']==raw.f64sha(raw.acc(j,blob,pr['indices']))
 prims=[{'primitive':p['primitive'],'offset':p['offset'],'count':p['count']} for p in n['primitives']];assert prims==b['primitives']
 points={state:read(tmp/(state+'-points.json')) for state in ['N','B0','B1','B2']}
 for state,ps in points.items():assert len(ps)==6832 and all(len(p)==3 and all(math.isfinite(v) for v in p) for p in ps)
 assert f64sha(points['N'])==n['coordinateF64Sha256']==old['coordinateDigests']['Nactual']
 for st in b['states']:assert f64sha(points[st['state']])==st['coordinateF64Sha256']
 B0,B1,B2=b['states'];assert B0['coordinateF64Sha256']==old['coordinateDigests']['B'] and B2['coordinateF64Sha256']==B0['coordinateF64Sha256']
 assert n['vertex3934']==old['originalWitness3934']['Nactual'] and B0['vertex3934']==old['originalWitness3934']['B']
 assert n['muzzleOrigin']==old['muzzleOrigin']['Nactual'] and B0['muzzleOrigin']==B2['muzzleOrigin']==old['muzzleOrigin']['B']
 def metric(label,left,right):
  ds=[delta(a,b) for a,b in zip(points[left],points[right])];sq=[sum(v*v for v in p) for p in ds];mx=max(sq);idx=sq.index(mx);s=kahan(sq);pr=next(p for p in prims if p['offset']<=idx<p['offset']+p['count'])
  return {'name':label,'left':left,'right':right,'validVertices':6832,'maxDistanceMeters':math.sqrt(mx),'rmsMeters':math.sqrt(s/6832),'sumSquaredDistances':s,'maxAbsoluteComponentMeters':max(abs(v) for p in ds for v in p),'witness':{'globalOrdinal':idx,'primitive':pr['primitive'],'localOrdinal':idx-pr['offset'],'left':points[left][idx],'right':points[right][idx],'delta':ds[idx],'exactTiedGlobalOrdinals':[i for i,v in enumerate(sq) if v==mx]}}
 metrics=[metric('baseline_B0_minus_N','B0','N'),metric('interventionResidual_B1_minus_N','B1','N'),metric('response_B1_minus_B0','B1','B0'),metric('rollback_B2_minus_B0','B2','B0')]
 mus={'N':n['muzzleOrigin'],**{st['state']:st['muzzleOrigin'] for st in b['states']}}
 fixed={'globalOrdinal':3934,'points':{k:v[3934] for k,v in points.items()},'effects':{m['name']:delta(points[m['left']][3934],points[m['right']][3934]) for m in metrics}}
 muzzle={'points':mus,'effects':{m['name']:{'delta':delta(mus[m['left']],mus[m['right']]),'normMeters':norm(delta(mus[m['left']],mus[m['right']]))} for m in metrics}}
 residuals=[]
 for z,a,c in zip(points['N'],points['B0'],points['B1']):
  left=delta(c,z);right=[x+y for x,y in zip(delta(a,z),delta(c,a))];residuals.extend(x-y for x,y in zip(left,right))
 md=delta(mus['B1'],mus['N']);mr=[x+y for x,y in zip(delta(mus['B0'],mus['N']),delta(mus['B1'],mus['B0']))]
 report={'status':'MEASURED_ONE_CASE_SOURCE_ZERO_TANGENT_HANDLE_COUNTERFACTUAL_DRAFT','baseCommit':BASE,'predeclarationCommit':PLANCOMMIT,'rowId':'Shoot::mid-02','phase':{'n':5,'d':34},'seconds':SECONDS,'bpyFrame':2.117647171020508,'fps':24,'sourceAll32FourDimensionalTangentsZero':True,'policy':'One combined source-zero-tangent handle substitution on both right-arm quaternion channels; key co exact, FREE handles, saved-frame thirds, own-key ordinates, unused endpoint handles=own co.','coordinateDigests':{'N':n['coordinateF64Sha256'],**{st['state']:st['coordinateF64Sha256'] for st in b['states']}},'baselineNativeAndBpyExactlyMatchST82':True,'rollbackExactlyMatchesBaseline':True,'vertexMetrics':metrics,'fixedWitness3934':fixed,'muzzleOrigin':muzzle,'displacementAlgebra':{'formula':'B1-N=(B0-N)+(B1-B0)','maxAbsoluteVertexReconstructionResidualMeters':max(abs(v) for v in residuals),'muzzleReconstructionResidual':delta(md,mr),'maxAbsoluteMuzzleReconstructionResidualMeters':max(abs(v) for v in delta(md,mr))},'descriptiveResidualMetricChanges':{'maxDistanceMeters':metrics[1]['maxDistanceMeters']-metrics[0]['maxDistanceMeters'],'rmsMeters':metrics[1]['rmsMeters']-metrics[0]['rmsMeters']},'sampleParameters':b['sampleParameters'],'curveControls':{k:v for k,v in d.items() if k not in ['targetCurveSnapshots','changedCurves','unchangedOtherCurveDigests']},'nativeClock':n['clock'],'bpyClocks':[st['clock'] for st in b['states']],'limits':['One fixed sample and combined two-channel intervention; no policy search or isolated per-channel contribution.','All target source tangents zero; nonzero-derivative behavior not exercised. Float32 handles and source/saved normalized parameters retained; no exact source-common-time/full-curve parity claim.','Measured response does not prove historical importer identity or isolate all interpolation/import/skin/FP/backend causes.','No quality threshold, whole curve/C1/contact/aim/PBR/neutral/roundtrip/runtime/performance/human/art/G1 acceptance.','Muzzle origin only, not axis/aim/hit/range.'],'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'}
 write(out/'report.json',report);after=inventory();assert before==after
 write(out/'preservation.json',{'baseCommit':BASE,'guardedTrackedFiles':len(before),'planIncluded':PLAN,'allowedRootMutablePaths':ALLOWED,'beforeInventorySha256':digest(before),'afterInventorySha256':digest(after),'unchanged':True,'noSourceSaveReimportExport':True})
 extra=['04-Dev-Plan/qa/ST-22-82/worker/results/summary.json','05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/results/blender-preflight.json','game/node_modules/three/build/three.module.js','game/node_modules/three/examples/jsm/loaders/GLTFLoader.js','game/node_modules/three/examples/jsm/utils/SkeletonUtils.js']
 write(out/'pins.json',{'pinnedRepoInputs':{**PINS,PLAN:sha(repo/PLAN),**{p:sha(repo/p) for p in extra}},'predeclarationCommit':PLANCOMMIT,'sourceCodeSha256':{p:sha(here/p) for p in ['run.py','native.mjs','bpy_probe.py']},'actualTools':{'node':n['node'],'three':n['three'],'blender':b['blender'],'importer':b['importerVersion'],'python':sys.version.split()[0]},'currentImporterAllPythonFiles':b['sourceFiles'],'historicalST79ImporterSourceHashRetained':False,'sharedDecoder':RAW,'fullPointArrays':'Only external transient N/B0/B1/B2-points.json, not committed or retained in packet.','noNetworkInstallProviderJob':True})
 print(json.dumps({'status':report['status'],'guardedFiles':len(before),'vertexMetrics':[{k:m[k] for k in ['name','maxDistanceMeters','rmsMeters']} for m in metrics]}))
if __name__=='__main__':
 repo,out,tmp=[Path(x).absolute() for x in sys.argv[1:]]
 try:main(repo,out,tmp)
 except Exception as e:
  if out.is_dir():write(out/'failure.json',{'status':'NEEDS_WORK_HARNESS_OR_INPUT_FAILURE','exception':type(e).__name__,'message':str(e),'traceback':traceback.format_exc(),'limits':'No quality conclusion.'})
  raise
