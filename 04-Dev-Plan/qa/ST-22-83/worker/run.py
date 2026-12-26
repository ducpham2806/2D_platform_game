"""ST83 one-case default-reference-normalized affine diagnostic.
Usage: PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_RESULTS NEW_TRANSIENT
"""
import sys,os,json,math,hashlib,subprocess,traceback
from pathlib import Path
sys.dont_write_bytecode=True
import numpy as np
BASE='938ae68a36d8596ec9fc67b93319ba68343c0236'
PLANCOMMIT='d5a8477331e71d3bd2f656e50c33e99e67ab7318'
PLAN='04-Dev-Plan/qa/ST-22-83/plan.md'
GLB='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
BLEND='05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
RAW='04-Dev-Plan/qa/ST-22-81/reviewer/raw.py'
CLOCK='04-Dev-Plan/qa/ST-22-82/worker/results/summary.json'
ALLOWED=['04-Dev-Plan/00-Bat-dau.md','04-Dev-Plan/01-Ke-hoach-lam-viec.md','04-Dev-Plan/06-Nhat-ky-phien.md','04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md','05-Assets/prototype-3d/review/kai-unit-k/README.md','canvas/boards/kai-motion-library.json','canvas/documents/unit-k-production.md','game/CONTEXT.md']
SECONDS=0.08823529879252116
INPUTPINS={GLB:'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971',BLEND:'92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad',RAW:'11a42aa384e599efaca100b7ef0d2ad17e7c72bdebce58b71197cd1fae3b5bee',CLOCK:'3feba9320d9ba9417408376253365be5eb233c5abeceb1fd3fd3f0c7895f4e8d'}
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def canonical(v):return json.dumps(v,sort_keys=True,separators=(',',':'),allow_nan=False).encode()
def digest(v):return hashlib.sha256(canonical(v)).hexdigest()
def read(p):return json.loads(Path(p).read_text())
def write(p,v):Path(p).write_text(json.dumps(v,indent=2,allow_nan=False)+'\n')
def rows(m):return np.asarray(m,dtype=np.float64).tolist()
def norm(a):return math.sqrt(math.fsum(float(x)*float(x) for x in np.asarray(a).flat))
def matrix(a):
 a=np.array(a,dtype=np.float64);assert a.shape==(4,4) and np.isfinite(a).all();assert np.array_equal(a[3],[0,0,0,1]);assert float(np.linalg.det(a[:3,:3]))!=0 and math.isfinite(float(np.linalg.cond(a[:3,:3])));return a

def main(repo,out,tmp):
 here=Path(__file__).resolve().parent;repo=repo.resolve(strict=True)
 assert not any(p.is_symlink() for p in [repo,*repo.parents])
 assert out!=tmp and out not in tmp.parents and tmp not in out.parents
 for p in [out,tmp]:
  assert not p.exists() and repo not in p.resolve().parents and p.resolve()!=repo and here not in p.resolve().parents
  assert not any(a.is_symlink() for a in [p,*p.parents]);p.mkdir(parents=True)
 def git(*args):return subprocess.check_output(['git',*args],cwd=repo)
 assert git('merge-base','--is-ancestor',BASE,PLANCOMMIT)==b''
 assert git('show',PLANCOMMIT+':'+PLAN)==(repo/PLAN).read_bytes()
 for p,h in INPUTPINS.items():assert sha(repo/p)==h,p
 guarded=sorted((set(git('ls-tree','-r','--name-only','-z',BASE).decode().strip('\0').split('\0'))-set(ALLOWED))|{PLAN})
 def inventory():return {p:sha(repo/p) for p in guarded}
 before=inventory();sys.path.insert(0,str((repo/RAW).parent));import raw
 j,b=raw.glb(repo/GLB);skin=j['skins'][0];joints=skin['joints'];assert len(joints)==13 and len(set(joints))==13
 parents={c:i for i,n in enumerate(j['nodes']) for c in n.get('children',[])}
 assert parents[joints[0]]==15 and j['nodes'][15]['name']=='Unit-K Rig' and 15 not in joints
 animation=next(a for a in j['animations'] if a['name']=='Shoot')
 channels=[]
 for c in animation['channels']:
  s=animation['samplers'][c['sampler']];channels.append({'node':c['target']['node'],'name':j['nodes'][c['target']['node']]['name'],'path':c['target']['path'],'interpolation':s.get('interpolation','LINEAR'),'inputAccessor':s['input'],'outputAccessor':s['output'],'keyCount':j['accessors'][s['input']]['count']})
 assert len(channels)==39 and all(c['node'] in joints and c['path'] in ['translation','rotation','scale'] for c in channels)
 assert sum(c['interpolation']=='CUBICSPLINE' for c in channels)==2 and sum(c['interpolation']=='STEP' for c in channels)==37
 env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
 for key,d in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','matplotlib')]:
  p=tmp/d;p.mkdir();env[key]=str(p)
 commands=[]
 for name,args in [('native',['node',str(here/'native.mjs'),str(repo),str(out/'native.json')]),('bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(here/'bpy_probe.py'),'--',str(repo),str(out/'bpy.json')])]:
  with (tmp/(name+'.log')).open('w') as log:p=subprocess.run(args,cwd=tmp,env=env,stdout=log,stderr=subprocess.STDOUT)
  commands.append({'name':name,'argv':args,'exitCode':p.returncode,'externalLog':str(tmp/(name+'.log'))});write(out/'commands.json',commands);assert p.returncode==0,name
 n=read(out/'native.json');bb=read(out/'bpy.json');old=read(repo/CLOCK)
 assert n['node']=='v24.22.3' and n['three']=='170' and bb['blender']=='4.3.2' and bb['importerVersion']==[4,3,47]
 assert n['rawJointOrder']==joints and n['clock']['seconds']==n['clock']['actionTime']==SECONDS and bb['clock']['actualSeconds']==SECONDS
 assert bb['clock']['actualFrame']==old['actualBpyCombinedFrame']==2.117647171020508 and bb['clock']['requestedSeconds']==SECONDS
 assert n['clock']['weight']==1 and n['clock']['activeActions']==1 and n['clock']['enabled'] and not n['clock']['paused'] and n['clock']['loop']==2200 and n['clock']['clamp']
 assert bb['clock']['influence']==1 and bb['clock']['blend']=='REPLACE' and bb['clock']['allNlaMuted'] and bb['actionInventory']['fcurves']==130
 assert bb['cleanup']=={'activeAction':None,'allNlaMuted':True,'frame':0,'subframe':0.,'basisIdentity':True,'evaluatedMeshCleared':True,'saved':False}
 assert n['cleanup']=={'activeActions':0,'stoppedAndUncached':True}
 assert n['pointControl']['worldAfterC']==old['originalWitness3934']['Nactual']
 assert bb['pointControl']['world']==old['originalWitness3934']['B']
 assert n['muzzleOriginAfterC']==old['muzzleOrigin']['Nactual'] and bb['muzzleOrigin']==old['muzzleOrigin']['B']
 C=np.array([[1.,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1]])
 N0={x['node']:matrix(np.array(x['worldColumnMajor']).reshape(4,4).T) for x in n['reference']}
 Nt={x['node']:matrix(np.array(x['worldColumnMajor']).reshape(4,4).T) for x in n['posed']}
 H0={x['node']:matrix(x['worldRows']) for x in bb['reference']};Ht={x['node']:matrix(x['worldRows']) for x in bb['posed']}
 parentId=15;N0[parentId]=matrix(np.array(n['parentReference']['worldColumnMajor']).reshape(4,4).T);Nt[parentId]=matrix(np.array(n['parentPosed']['worldColumnMajor']).reshape(4,4).T)
 assert np.array_equal(N0[parentId],Nt[parentId])
 A0=matrix(bb['armatureReferenceWorldRows']);At=matrix(bb['armaturePosedWorldRows']);assert np.array_equal(A0,At)
 H0[parentId]=A0;Ht[parentId]=At
 K={id:np.linalg.inv(C@N0[id])@H0[id] for id in [parentId,*joints]}
 aligned={id:Ht[id]@np.linalg.inv(K[id]) for id in [parentId,*joints]}
 aligned0={id:H0[id]@np.linalg.inv(K[id]) for id in [parentId,*joints]}
 for mats in [K,aligned,aligned0]:assert all(np.isfinite(a).all() for a in mats.values())
 ibms=raw.acc(j,b,skin['inverseBindMatrices'])
 def metrics(a,z):
  d=a-z;return {'linearFrobenius':norm(d[:3,:3]),'translationComponentNorm':norm(d[:3,3]),'translationDelta':d[:3,3].tolist(),'linearDeltaRows':d[:3,:3].tolist()}
 output=[]
 for ordinal,id in enumerate(joints):
  p=parents[id];assert p in Nt and p in aligned
  nr=n['reference'][ordinal];np_=n['posed'][ordinal];br=bb['reference'][ordinal];bp=bb['posed'][ordinal]
  assert all(x['node']==id for x in [nr,np_,br,bp]);assert br['parentBone']==(j['nodes'][p]['name'] if p in joints else None)
  assert (br['inheritRotation'],br['inheritScale'],br['localLocation'],br['relativeParent'])==(True,'FULL',True,False)
  localNative=np.linalg.inv(Nt[p])@Nt[id];localAligned=np.linalg.inv(aligned[p])@aligned[id]
  localNative0=np.linalg.inv(N0[p])@N0[id];localAligned0=np.linalg.inv(aligned0[p])@aligned0[id]
  ibm=matrix(np.array(ibms[ordinal]).reshape(4,4).T);identityResidual=N0[id]@ibm-np.eye(4)
  k=K[id];linear=k[:3,:3];singularValues=np.linalg.svd(linear,compute_uv=False);assert np.isfinite(singularValues).all() and all(v>0 for v in singularValues)
  output.append({'jointOrdinal':ordinal,'node':id,'name':j['nodes'][id]['name'],'parentNode':p,'parentName':j['nodes'][p]['name'],'KRows':rows(k),'KDiagnostics':{'linearDeterminant':float(np.linalg.det(linear)),'linearConditionNumber':float(np.linalg.cond(linear)),'linearSingularValues':singularValues.tolist(),'linearOrthogonalityResidualFrobenius':norm(linear.T@linear-np.eye(3)),'translationNormNativeJointCoordinates':norm(k[:3,3])},'alignedBpyWorldRows':rows(aligned[id]),'nativeCommonWorldRows':rows(C@Nt[id]),'nativeLocalRows':rows(localNative),'alignedBpyEffectiveLocalRows':rows(localAligned),'worldResidual':metrics(aligned[id],C@Nt[id]),'localResidual':metrics(localAligned,localNative),'referenceReconstructionByConstruction':{'world':metrics(aligned0[id],C@N0[id]),'local':metrics(localAligned0,localNative0)},'defaultTimesInverseBindResidualRows':rows(identityResidual),'defaultTimesInverseBindResidual':{'linearFrobenius':norm(identityResidual[:3,:3]),'translationComponentNorm':norm(identityResidual[:3,3])},'rawNativeLocalTRS':np_['localTRS'],'rawBpyPoseBasisTRS':bp['rawPoseBasisTRS'],'rotationAngleAndTRSEquality':'NOT_MEASURED_AFFINE_ALIGNMENT_NOT_PROVEN_BASIS_CONVERSION'})
 ranks={}
 for space in ['world','local']:
  for metric in ['linearFrobenius','translationComponentNorm']:
   key=space+'_'+metric;ordered=sorted(output,key=lambda r:(-r[space+'Residual'][metric],r['jointOrdinal']));maximum=ordered[0][space+'Residual'][metric]
   ranks[key]={'unit':'dimensionless' if metric=='linearFrobenius' else ('world-space meters of normalized-frame origin residual' if space=='world' else 'native parent-coordinate source units (numerically meters before parent transform; not world displacement)'),'maxValue':maximum,'lowestOrdinalMaxWitness':{'jointOrdinal':ordered[0]['jointOrdinal'],'node':ordered[0]['node'],'name':ordered[0]['name']},'exactTiedMaxJointOrdinals':[r['jointOrdinal'] for r in output if r[space+'Residual'][metric]==maximum],'ranking':[{'jointOrdinal':r['jointOrdinal'],'name':r['name'],'value':r[space+'Residual'][metric]} for r in ordered]}
 importerRoot=Path('/usr/share/blender/scripts/addons_core/io_scene_gltf2')
 sourceRelative=['blender/imp/animation.py','blender/imp/animation_node.py','blender/imp/animation_utils.py']
 sourcePins={f:sha(importerRoot/f) for f in sourceRelative};assert all(bb['importerSourceFiles'][f]==h for f,h in sourcePins.items())
 def locator(relative,text,following=None):
  lines=(importerRoot/relative).read_text().splitlines();match=[]
  for i,line in enumerate(lines):
   if line.strip()!=text:continue
   significant=next((x.strip() for x in lines[i+1:] if x.strip() and not x.strip().startswith('#')),None)
   if following is None or significant==following:match.append(i+1)
  assert len(match)==1,(relative,text,match);return match[0]
 installedBehavior={'status':'STATIC_CURRENT_INSTALLED_SOURCE_BEHAVIOR_NOT_CAUSAL_MEASUREMENT','fileSha256':sourcePins,'locators':{'nodeDispatch':locator(sourceRelative[0],'BlenderNodeAnim.anim(gltf, anim_idx, vnode_id)'),'discardCubicTangents':locator(sourceRelative[1],'values = values[1::3]'),'bonePoseConversion':locator(sourceRelative[1],"if vnode.type == VNode.Bone:",'group_name = vnode.blender_bone_name'),'makeFcurve':locator(sourceRelative[1],'make_fcurve('),'cubicBezier':locator(sourceRelative[2],"'CUBICSPLINE': 'BEZIER',"),'autoHandles':locator(sourceRelative[2],"if interpolation == 'CUBICSPLINE':")},'observation':'Current path dispatches bone node channels; CUBICSPLINE discards tangent tuples, converts rotations/bone edit-relative basis, and creates BEZIER/AUTO handles. Saved curve properties retained separately.','historicalST79ImporterSourceHashRetained':False,'limit':'Not proof of historical source identity or quantitative cause of this posed mismatch.'}
 report={'status':'MEASURED_ONE_CASE_DEFAULT_REFERENCE_NORMALIZED_AFFINE_DRAFT','baseCommit':BASE,'predeclarationCommit':PLANCOMMIT,'rowId':'Shoot::mid-02','phase':{'n':5,'d':34},'seconds':SECONDS,'bpyFrame':bb['clock']['actualFrame'],'joints':13,'matrixControls':{'allInputReferencePoseAndInverseBindMatricesFiniteAffineInvertible':True,'KLinearSingularValuesPositiveAndFinite':True,'computedAlignedFramesFinite':True,'numericConditionNumbersRetainedForEveryK':True,'noShearPolarRotationOrQualityThresholdSelected':True},'methodLabel':'Default-reference-normalized AFFINE frames; not proven importer basis correction, pure bone-roll/TRS conversion, bind/skin identity or original authoring transforms.','Crows':rows(C),'virtualParent':{'node':parentId,'name':'Unit-K Rig','KRows':rows(K[parentId]),'alignedWorldRows':rows(aligned[parentId]),'nativeCommonWorldRows':rows(C@Nt[parentId]),'nativeParentStatic':True,'armatureObjectStatic':True,'allSourceAnimationTargetsAreJoints':True},'nativeClock':n['clock'],'bpyClock':bb['clock'],'pointControlsMatchST82Exactly':{'vertex3934Native':n['pointControl']['worldAfterC'],'vertex3934Bpy':bb['pointControl']['world'],'muzzleNative':n['muzzleOriginAfterC'],'muzzleBpy':bb['muzzleOrigin']},'rankings':ranks,'rows':output,'sourceChannelInventory':channels,'savedRightArmQuaternionCurves':bb['actionInventory']['rightArmQuaternionCurves'],'currentInstalledImporterBehavior':installedBehavior,'interpretationLimits':['Reference reconstruction is zero up to floating-point residual by construction, not independent posed parity or importer validation.','World residual can inherit ancestor differences; local residual is an effective parent-relative affine frame, not isolated authored pose-basis channels.','World translation is a normalized-frame origin residual, not anatomical jointhead or mesh vertex displacement.','Local translation is a component norm in reconstructed native parent coordinates, not world-space displacement under affine/nonuniform scale.','Four metric rankings have separate meanings/units; no mixed-unit ranking, threshold, rotation angle or TRS equality.','Single matched-time case only; no isolated interpolation/import/skin/FP/backend cause, general curve/contact/aim/PBR/neutral/roundtrip/runtime/performance or human/G1 acceptance.'],'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'}
 write(out/'report.json',report)
 after=inventory();assert before==after
 write(out/'preservation.json',{'baseCommit':BASE,'guardedTrackedFiles':len(before),'planIncluded':PLAN,'allowedRootMutablePaths':ALLOWED,'beforeInventorySha256':digest(before),'afterInventorySha256':digest(after),'unchanged':True,'noSourceSaveReimportExport':True})
 write(out/'pins.json',{'pinnedRepoInputs':{**INPUTPINS,PLAN:sha(repo/PLAN)},'predeclarationCommit':PLANCOMMIT,'sourceCodeSha256':{f:sha(here/f) for f in ['run.py','native.mjs','bpy_probe.py']},'actualTools':{'node':n['node'],'three':n['three'],'blender':bb['blender'],'importer':bb['importerVersion'],'python':sys.version.split()[0],'numpy':np.__version__},'sharedRawDecoder':RAW,'newIndependentReviewCode':False,'rawSnapshots':'native.json and bpy.json are compact matrices/raw basis values; onevertex+Muzzle only, no full coordinate streams','noNetworkInstallProviderJob':True})
 print(json.dumps({'status':report['status'],'joints':13,'rankWitnesses':{k:v['lowestOrdinalMaxWitness']['name'] for k,v in ranks.items()},'guards':len(before)}))

if __name__=='__main__':
 repo,out,tmp=[Path(x).absolute() for x in sys.argv[1:]]
 try:main(repo,out,tmp)
 except Exception as e:
  if out.is_dir():write(out/'failure.json',{'status':'NEEDS_WORK_HARNESS_OR_INPUT_FAILURE','exception':type(e).__name__,'message':str(e),'traceback':traceback.format_exc(),'limits':'No quality conclusion; report failure before freeze.'})
  raise
