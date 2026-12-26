"""One creator or readonly measurement on the same frozen diagnostic GLB. No option search."""
import sys
sys.dont_write_bytecode=True
from pathlib import Path
import hashlib,json,subprocess,os,time,traceback,math,struct
BASE='35b4adbe0d9a57b4c25d9f88e7787b1454e073db';PLAN='0ac0fabc7b762d40314cf3371d9c7bf32156e707';Q='04-Dev-Plan/qa/ST-22-88/';CAND='05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/Unit-K-Shoot-ZeroTangent-draft.blend'
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
read=lambda p:json.loads(Path(p).read_text())
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
def canon(x):return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def kahan(xs):
 total=correction=0.
 for v in xs:y=v-correction;t=total+y;correction=(t-total)-y;total=t
 return total
def ranges(ids):
 r=[]
 for i in ids:
  if r and i==r[-1][1]+1:r[-1][1]=i
  else:r.append([i,i])
 return r
def reduce_results(out,tmp):
 b=read(out/'bpy.json');n=read(out/'native.json');ids=n['vertexMap'];count=len(ids);rows=[]
 assert len(b['rows'])==len(n['rows'])==45 and n['three']=='170' and b['source45B1Exact86']
 for br,nr in zip(b['rows'],n['rows']):
  rid=br['rowId'];assert rid==nr['rowId'];source=read(tmp/(rid+'-B-points.json'));native=read(tmp/(rid+'-N-points.json'));assert len(source)==6832 and len(native)==count
  sq=[];deltas=[];dup={};max_duplicate=0.
  for i,(v,sid) in enumerate(zip(native,ids)):
   assert len(v)==3 and all(math.isfinite(x) for x in v);d=[x-y for x,y in zip(v,source[sid])];deltas.append(d);sq.append(sum(x*x for x in d))
   if sid in dup:max_duplicate=max(max_duplicate,max(abs(x-y) for x,y in zip(v,dup[sid])))
   else:dup[sid]=v
  maximum=max(sq);i=sq.index(maximum);ties=[j for j,v in enumerate(sq) if v==maximum];ss=kahan(sq);primitive=next(p for p in n['primitives'] if p['offset']<=i<p['offset']+p['count']);comp=max(abs(x) for d in deltas for x in d);component_pairs=[(j,a) for j,d in enumerate(deltas) for a,x in enumerate(d) if abs(x)==comp]
  md=[x-y for x,y in zip(nr['muzzleOrigin'],br['muzzleOrigin'])]
  assert nr['clock']['inputSeconds']==nr['clock']['mixerTime']==br['clock']['actualSeconds']
  rows.append({'rowId':rid,'requestedSeconds':br['clock']['requestedSeconds'],'actualBpySeconds':br['clock']['actualSeconds'],'nativeClock':nr['clock'],'validExportedVertexPairs':count,'maxDistanceMeters':math.sqrt(maximum),'rmsMeters':math.sqrt(ss/count),'sumSquaredDistances':ss,'maxAbsoluteComponentMeters':comp,'witness':{'nativeGlobalOrdinal':i,'primitive':primitive['primitive'],'primitiveLocalOrdinal':i-primitive['offset'],'sourceBpyVertexId':ids[i],'nativeC':native[i],'sourceBpy':source[ids[i]],'delta':deltas[i],'exactTies':{'count':len(ties),'inclusiveNativeOrdinalRanges':ranges(ties)}},'componentWitness':{'nativeGlobalOrdinal':component_pairs[0][0],'sourceBpyVertexId':ids[component_pairs[0][0]],'axisIndex':component_pairs[0][1]},'componentTies':{'count':len(component_pairs),'rangesByAxis':{str(a):ranges([j for j,k in component_pairs if k==a]) for a in range(3)}},'muzzle':{'nativeC':nr['muzzleOrigin'],'sourceBpy':br['muzzleOrigin'],'delta':md,'normMeters':math.sqrt(sum(x*x for x in md))},'maximumDuplicateSourceIdCoordinateComponentGap':max_duplicate})
 max_d=max(r['maxDistanceMeters'] for r in rows);max_r=max(r['rmsMeters'] for r in rows);max_c=max(r['maxAbsoluteComponentMeters'] for r in rows);num=kahan(r['sumSquaredDistances'] for r in rows);den=45*count
 summary={'maxDistanceMeters':max_d,'exactMaxDistanceRows':[r['rowId'] for r in rows if r['maxDistanceMeters']==max_d],'maximumPerRowRmsMeters':max_r,'exactMaximumPerRowRmsRows':[r['rowId'] for r in rows if r['rmsMeters']==max_r],'pooledRmsMeters':math.sqrt(num/den),'pooledSumSquared':num,'pooledDenominator':den,'maxAbsoluteComponentMeters':max_c,'maximumMuzzleNormMeters':max(r['muzzle']['normMeters'] for r in rows),'maxDuplicateSourceIdComponentGap':max(r['maximumDuplicateSourceIdCoordinateComponentGap'] for r in rows)}
 groups={}
 for r in rows:groups.setdefault(struct.pack('<d',r['actualBpySeconds']).hex(),[]).append(r['rowId'])
 report={'status':'MEASURED_SHOOT_ONLY_DIAGNOSTIC_DRAFT_STRUCTURAL_SOURCE_CONTROLS_PASS','baseCommit':BASE,'predeclarationCommit':PLAN,'assetSha256':n['assetSha256'],'coordinateConvention':'Native world C(x,y,z)=(x,-z,y), fixed only; no fitting','coverage':{'logicalRows':45,'sourceAliases':47,'actualBpyClockGroups':len(groups),'clockCollisions':[v for v in groups.values() if len(v)>1],'exportedVerticesPerRow':count,'coveredSourceVertexIds':6832,'vertexPairs':den,'muzzlePairs':45,'freshNativeRigs':45,'sourceBpy45Exact86':True},'samplerCounts':n['samplerCounts'],'clipDuration':n['clipDuration'],'summary':summary,'rows':rows,'poseParityAcceptance':'NOT_ESTABLISHED_NO_ART_OR_POSE_THRESHOLD','independentReview':'NOT_VERIFIED_WORKSPACE_AGENT_CREDIT_BLOCKED','profile':'Shoot-only diagnostic with custom ID; not full runtime Kai','humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED','limits':['Finite nonuniform logical-grid statistic; collision counted twice; not time integration or45independent clocks.','No fullcurve/C1/targetaim/socketdirection/PBR/contact/performance/runtime/art/human acceptance.','RebuiltGLBbyteidentitynotclaimed; readonlyverificationusesexactfrozenasset.']}
 write(out/'report.json',report);return report

def main(mode,repo_arg,asset_arg,out_arg,tmp_arg):
 here=Path(__file__).resolve().parent;repo=Path(repo_arg).resolve(strict=True);out=Path(out_arg).absolute();tmp=Path(tmp_arg).absolute();asset_input=Path(asset_arg).absolute();deadline=time.monotonic()+540
 if mode=='CREATE':asset_dir=asset_input;asset=asset_dir/'Unit-K-Shoot-Roundtrip-draft.glb';new=[asset_dir,out,tmp]
 else:asset=asset_input.resolve(strict=True);asset_dir=asset.parent;new=[out,tmp]
 for p in [repo,here,asset_input,out,tmp]:assert not any(a.is_symlink() for a in [p,*p.parents]),p
 for i,p in enumerate(new):
  assert not p.exists() and all(p!=a and a not in p.resolve().parents for a in [repo,here])
  assert all(p!=a and p not in a.parents and a not in p.parents for a in new[:i]);p.mkdir(parents=True)
 if mode!='CREATE':assert asset.is_file();original_asset_sha=sha(asset)
 guard=read(repo/(Q+'protected-files.json'));assert guard['initialBase']==BASE and guard['predeclarationCommit']==PLAN and len(guard['files'])==3793
 inventory=lambda:{p['path']:sha(repo/p['path']) for p in guard['files']};before=inventory();assert before=={p['path']:p['sha256'] for p in guard['files']}
 assert sha(repo/CAND)=='8dc90067aed37b30bc9974edf55295eca2caaf64858248bcd00a722c0b70d892';assert sha(repo/(Q+'plan.md'))=='9f6863e3f06f719e41551c8603162e3c63050854feb83f61c79678c79a74b542'
 env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
 for key,name in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','mpl'),('XDG_CACHE_HOME','xdg')]:d=tmp/name;d.mkdir();env[key]=str(d)
 commands=[];codes=['pipeline.py','create.py','run.py','export_bpy.py','native.mjs','settings.json'];executed={name:sha(here/name) for name in codes};write(tmp/'executed-code-pins.json',executed)
 def call(name,args):
  remaining=deadline-time.monotonic();assert remaining>0
  try:
   with (tmp/(name+'.log')).open('w') as log:p=subprocess.run(args,cwd=tmp,env=env,stdout=log,stderr=subprocess.STDOUT,timeout=min(180,remaining))
   code=p.returncode;timeout=False
  except subprocess.TimeoutExpired:code=None;timeout=True
  commands.append({'name':name,'argv':args,'exitCode':code,'timedOut':timeout,'timeoutSeconds':180,'externalLog':str(tmp/(name+'.log'))});write(out/'commands.json',commands);assert code==0 and not timeout,(name,code)
 try:
  call('bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(here/'export_bpy.py'),'--',str(repo),str(asset),str(out),str(tmp),mode])
  if mode!='CREATE':assert sha(asset)==original_asset_sha
  call('native',['node',str(here/'native.mjs'),str(repo),str(asset),str(out/'bpy.json'),str(tmp/'topology.json'),str(out/'native.json'),str(tmp)])
  result=reduce_results(out,tmp);assert all(sha(here/name)==h for name,h in executed.items())
  write(out/'pins.json',{'baseCommit':BASE,'predeclarationCommit':PLAN,'candidateSha256':sha(repo/CAND),'assetSha256':sha(asset),'codeAndSettingsSha256':executed,'tools':{'node':read(out/'native.json')['node'],'three':'170','blender':read(out/'bpy.json')['blender'],'embeddedPython':read(out/'bpy.json')['embeddedPython'],'exporter':read(out/'bpy.json')['gltfVersion'],'orchestratorPython':sys.version.split()[0]},'sharedHelpers':'PinnedST86authoring_snapshot/bpy_common;installedexporter/Three;rootserialrolesnotindependent','noNetworkInstallProviderRuntimePromotion':True,'budgetsSeconds':{'backend':180,'overall':540},'rawFullArraysAndTopology':'Externaltransientonly','rebuildByteIdentityClaim':False})
  assert time.monotonic()<deadline
  print(json.dumps({'status':result['status'],'assetSha256':sha(asset),'coverage':result['coverage'],'summary':result['summary'],'samplers':result['samplerCounts']}))
 finally:
  after=inventory();write(out/'preservation.json',{'guardedOtherTrackedFiles':3793,'beforeDigest':canon(before),'afterDigest':canon(after),'unchanged':before==after,'changedFiles':[p for p in before if before[p]!=after[p]],'candidateSha256':sha(repo/CAND),'assetSha256':sha(asset) if asset.exists() else None,'assetCreated':mode=='CREATE','blendSaved':False,'independentReview':'NOT_VERIFIED'});assert before==after
 if mode!='CREATE':assert sha(asset)==original_asset_sha

def entry(mode):
 try:main(mode,*sys.argv[1:])
 except Exception as e:
  if len(sys.argv)==5 and Path(sys.argv[3]).is_dir():write(Path(sys.argv[3])/'failure.json',{'status':'NEEDS_WORK','error':str(e),'traceback':traceback.format_exc(),'noQualityApproval':True,'artifactMustNotBeReexportedIfAlreadyWritten':True})
  raise
