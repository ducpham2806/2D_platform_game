"""Independent ST83 audit. Never imports Worker/ST81/ST82 code. NumPy algebra is recomputed from raw snapshots."""
import sys, json, hashlib, struct, math, subprocess
from pathlib import Path
import numpy as np
sys.dont_write_bytecode=True
GLB='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
BLEND='05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
QA='04-Dev-Plan/qa'
PLAN=QA+'/ST-22-83/plan.md'
METHOD=QA+'/ST-22-83/method-review/method-review.json'
TIME=0.08823529879252116
FRAME=2.117647171020508
STABLE=['report.json','native.json','bpy.json','pins.json','preservation.json']
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def read(p):return json.loads(Path(p).read_text())
def write(p,v):Path(p).write_text(json.dumps(v,indent=2,allow_nan=False)+'\n')
def digest(v):return hashlib.sha256(json.dumps(v,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()
def snapshot(repo,package):
 paths=[p for story in ['ST-22-81','ST-22-82'] for p in (repo/QA/story).rglob('*') if p.is_file()]
 paths += [repo/p for p in [GLB,BLEND,PLAN,METHOD]]
 return {'protectedRepoFiles':{str(p.relative_to(repo)):sha(p) for p in sorted(paths)},'workerPackage':{str(p.relative_to(package)):{'sha256':sha(p),'bytes':p.stat().st_size} for p in sorted(package.rglob('*')) if p.is_file()}}
def source_glb(path):
 content=path.read_bytes();magic,version,length=struct.unpack_from('<4sII',content)
 assert magic==b'glTF' and version==2 and length==len(content)
 offset=12;chunks={}
 while offset<len(content):
  size,kind=struct.unpack_from('<II',content,offset);offset+=8;chunks[kind]=content[offset:offset+size];offset+=size
 return json.loads(chunks[0x4e4f534a]),chunks[0x004e4942]
def accessor(j,b,index):
 a=j['accessors'][index];v=j['bufferViews'][a['bufferView']]
 assert not a.get('sparse') and v.get('buffer',0)==0
 widths={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16};components={5126:('f',4),5123:('H',2),5125:('I',4),5121:('B',1)}
 code,unit=components[a['componentType']];n=widths[a['type']];start=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',unit*n)
 return np.array([struct.unpack_from('<'+code*n,b,start+i*stride) for i in range(a['count'])],dtype=float)
def mcol(values):return np.asarray(values,dtype=float).reshape(4,4,order='F')
def frob(v):return float(np.sqrt(np.square(v).sum()))
def close(a,b,label,tol=5e-13):
 a=np.asarray(a,dtype=float);b=np.asarray(b,dtype=float)
 assert a.shape==b.shape and np.allclose(a,b,rtol=tol,atol=tol),label
 return float(np.max(np.abs(a-b))) if a.size else 0.0

def audit(repo,package,worker,native_path,bpy_path,before_path,out):
 before=read(before_path);after=snapshot(repo,package);assert before==after,'preservation'
 assert after==read(Path(__file__).resolve().parent/'source-pins.json'),'frozen reviewer source pins'
 assert subprocess.check_output(['git','show','d5a8477331e71d3bd2f656e50c33e99e67ab7318:'+PLAN],cwd=repo)==(repo/PLAN).read_bytes(),'committed plan'
 for name,h in read(worker/'pins.json')['pinnedRepoInputs'].items():assert sha(repo/name)==h,'pinned input '+name
 assert len(after['workerPackage'])==13 and sum(v['bytes'] for v in after['workerPackage'].values())==268956
 assert sha(package/'SHA256SUMS')=='7b982f8a3dc0f1a8c478a8d3c1ab689c9f84f39e1d62b7c59a24b7f34328c8ee'
 assert sha(package/'manifest.json')=='79ea1adb9fc02da57427b488f469c084fbfe542ce97208c5f338025f5c226e69'
 for line in (package/'SHA256SUMS').read_text().splitlines():
  h,name=line.split(maxsplit=1);assert sha(package/name.strip().lstrip('*'))==h
 for row in read(package/'manifest.json')['files']:
  assert after['workerPackage'][row['path']]=={'sha256':row['sha256'],'bytes':row['bytes']}
 stable={name:{'sha256':sha(worker/name),'equalsFrozenBytes':(worker/name).read_bytes()==(package/'results'/name).read_bytes()} for name in STABLE}
 assert all(x['equalsFrozenBytes'] for x in stable.values()),'fresh Worker stable outputs'
 n=read(worker/'native.json');h=read(worker/'bpy.json');report=read(worker/'report.json');indn=read(native_path);indh=read(bpy_path)
 j,b=source_glb(repo/GLB);joints=j['skins'][0]['joints'];assert len(joints)==13 and len(set(joints))==13
 parent={c:i for i,node in enumerate(j['nodes']) for c in node.get('children',[])}
 assert parent[joints[0]]==15 and j['nodes'][15]['name']=='Unit-K Rig' and 15 not in joints
 assert n['rawJointOrder']==indn['jointOrder']==joints
 ibms=accessor(j,b,j['skins'][0]['inverseBindMatrices']);assert ibms.shape==(13,16)
 C=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1]],dtype=float)
 G0={r['node']:mcol(r['worldColumnMajor']) for r in n['reference']};Gt={r['node']:mcol(r['worldColumnMajor']) for r in n['posed']}
 H0={r['node']:np.array(r['worldRows']) for r in h['reference']};Ht={r['node']:np.array(r['worldRows']) for r in h['posed']}
 G0[15]=mcol(n['parentReference']['worldColumnMajor']);Gt[15]=mcol(n['parentPosed']['worldColumnMajor']);H0[15]=np.array(h['armatureReferenceWorldRows']);Ht[15]=np.array(h['armaturePosedWorldRows'])
 assert np.array_equal(G0[15],Gt[15]) and np.array_equal(H0[15],Ht[15])
 # Source default TRS tree is independent of the retained API snapshot.
 def node_local(node):
  if 'matrix' in node:return mcol(node['matrix'])
  x,y,z,w=node.get('rotation',[0,0,0,1]);xx,yy,zz=x*x,y*y,z*z
  rot=np.array([[1-2*(yy+zz),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(xx+zz),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(xx+yy)]])
  m=np.eye(4);m[:3,:3]=rot@np.diag(node.get('scale',[1,1,1]));m[:3,3]=node.get('translation',[0,0,0]);return m
 rawworld={}
 def default_world(i):
  if i not in rawworld:rawworld[i]=(default_world(parent[i]) if i in parent else np.eye(4))@node_local(j['nodes'][i])
  return rawworld[i]
 raw_default_error=max(close(G0[i],default_world(i),'raw default tree '+str(i)) for i in [15,*joints])
 controls=[]
 def check_matrix(a,label):
  a=np.asarray(a,dtype=float);assert a.shape==(4,4) and np.isfinite(a).all(),label
  close(a[3],[0,0,0,1],label+' affine')
  singular=np.linalg.svd(a[:3,:3],compute_uv=False);assert np.all(singular>0) and np.isfinite(singular).all() and np.linalg.matrix_rank(a)==4,label
  controls.append({'matrix':label,'linearDeterminant':float(np.linalg.det(a[:3,:3])),'linearConditionNumber':float(singular[0]/singular[-1]),'inverseClosureMaxAbs':float(np.max(np.abs(np.linalg.solve(a,np.eye(4))@a-np.eye(4))))})
 for title,group in [('nativeDefault',G0),('nativePosed',Gt),('bpyEditRest',H0),('bpyPosed',Ht)]:
  for i,a in group.items():check_matrix(a,title+':'+str(i))
 # Solve rather than importing the Worker's inverse/multiplication implementation.
 K={i:np.linalg.solve(C@G0[i],H0[i]) for i in [15,*joints]}
 aligned={i:np.linalg.solve(K[i].T,Ht[i].T).T for i in [15,*joints]}
 aligned0={i:np.linalg.solve(K[i].T,H0[i].T).T for i in [15,*joints]}
 def metric(a,b):
  d=a-b;return {'linearFrobenius':frob(d[:3,:3]),'translationComponentNorm':float(np.linalg.norm(d[:3,3])),'translationDelta':d[:3,3].tolist(),'linearDeltaRows':d[:3,:3].tolist()}
 rows=[];row_numeric_errors=[];k_diagnostics=[]
 for ordinal,i in enumerate(joints):
  p=parent[i];r=report['rows'][ordinal];nr=n['reference'][ordinal];nt=n['posed'][ordinal];hr=h['reference'][ordinal];ht=h['posed'][ordinal]
  assert all(x['node']==i and x['name']==j['nodes'][i]['name'] for x in [r,nr,nt,hr,ht])
  assert r['jointOrdinal']==ordinal and r['parentNode']==nr['parentNode']==nt['parentNode']==p
  assert r['parentName']==j['nodes'][p]['name'] and hr['parentBone']==(j['nodes'][p]['name'] if p in joints else None)
  assert (hr['inheritRotation'],hr['inheritScale'],hr['localLocation'],hr['relativeParent'])==(True,'FULL',True,False)
  close(H0[i],H0[15]@np.array(hr['matrixLocalRows']),'edit-rest world')
  native_local=np.linalg.solve(Gt[p],Gt[i]);bpy_local=np.linalg.solve(aligned[p],aligned[i]);native_local0=np.linalg.solve(G0[p],G0[i]);bpy_local0=np.linalg.solve(aligned0[p],aligned0[i])
  ibm=mcol(ibms[ordinal]);check_matrix(ibm,'IBM:'+str(i));resid=G0[i]@ibm-np.eye(4)
  for title,a in [('K',K[i]),('aligned',aligned[i]),('alignedDefault',aligned0[i]),('nativeLocal',native_local),('alignedLocal',bpy_local)]:check_matrix(a,title+':'+str(i))
  errors=[]
  for field,a in [('KRows',K[i]),('alignedBpyWorldRows',aligned[i]),('nativeCommonWorldRows',C@Gt[i]),('nativeLocalRows',native_local),('alignedBpyEffectiveLocalRows',bpy_local),('defaultTimesInverseBindResidualRows',resid)]:errors.append(close(r[field],a,field))
  wm=metric(aligned[i],C@Gt[i]);lm=metric(bpy_local,native_local)
  for space,computed in [('worldResidual',wm),('localResidual',lm)]:
   for key,value in computed.items():errors.append(close(r[space][key],value,space+':'+key))
  for space,computed in [('world',metric(aligned0[i],C@G0[i])),('local',metric(bpy_local0,native_local0))]:
   for key,value in computed.items():errors.append(close(r['referenceReconstructionByConstruction'][space][key],value,'reference:'+key))
  errors.append(close(r['defaultTimesInverseBindResidual']['linearFrobenius'],frob(resid[:3,:3]),'IBM linear'))
  errors.append(close(r['defaultTimesInverseBindResidual']['translationComponentNorm'],np.linalg.norm(resid[:3,3]),'IBM translation'))
  s=np.linalg.svd(K[i][:3,:3],compute_uv=False)
  kd={'linearDeterminant':float(np.linalg.det(K[i][:3,:3])),'linearConditionNumber':float(s[0]/s[-1]),'linearSingularValues':s.tolist(),'linearOrthogonalityResidualFrobenius':frob(K[i][:3,:3].T@K[i][:3,:3]-np.eye(3)),'translationNormNativeJointCoordinates':float(np.linalg.norm(K[i][:3,3]))}
  for key,value in kd.items():errors.append(close(r['KDiagnostics'][key],value,'K diagnostic:'+key))
  assert r['rawNativeLocalTRS']==nt['localTRS'] and r['rawBpyPoseBasisTRS']==ht['rawPoseBasisTRS']
  close(mcol(nt['localTRS']['matrixColumnMajor']),native_local,'native raw local TRS matrix')
  assert r['rotationAngleAndTRSEquality']=='NOT_MEASURED_AFFINE_ALIGNMENT_NOT_PROVEN_BASIS_CONVERSION'
  rows.append({'jointOrdinal':ordinal,'node':i,'name':r['name'],'parentNode':p,'worldResidual':wm,'localResidual':lm,'referenceWorldClosureFrobenius':frob(aligned0[i]-C@G0[i]),'defaultTimesInverseBindResidualFrobenius':frob(resid),'allComparedReportValuesAgree':True,'maxReportNumericDifference':max(errors)})
  k_diagnostics.append({'node':i,'name':r['name'],**kd});row_numeric_errors.extend(errors)
 for title,a in [('virtualParentK',K[15]),('virtualParentAligned',aligned[15]),('virtualParentAlignedDefault',aligned0[15])]:check_matrix(a,title)
 close(report['virtualParent']['KRows'],K[15],'virtual parent K');close(report['virtualParent']['alignedWorldRows'],aligned[15],'virtual parent aligned');close(report['virtualParent']['nativeCommonWorldRows'],C@Gt[15],'virtual parent native')
 rankings={}
 for space in ['world','local']:
  for name in ['linearFrobenius','translationComponentNorm']:
   key=space+'_'+name;declared=report['rankings'][key]
   # Rank and exact-tie bookkeeping are checked using all original report metric values;
   # recomputed floating arithmetic may perturb an exact tie in last bits.
   ordered=sorted(report['rows'],key=lambda r:(-r[space+'Residual'][name],r['jointOrdinal']))
   ranking=[{'jointOrdinal':r['jointOrdinal'],'name':r['name'],'value':r[space+'Residual'][name]} for r in ordered]
   assert declared['ranking']==ranking
   top=ordered[0];ties=[r['jointOrdinal'] for r in report['rows'] if r[space+'Residual'][name]==top[space+'Residual'][name]]
   assert declared['exactTiedMaxJointOrdinals']==ties and declared['lowestOrdinalMaxWitness']=={k:top[k] for k in ['jointOrdinal','node','name']}
   close(declared['maxValue'],top[space+'Residual'][name],'max value')
   recomputed_order=sorted(rows,key=lambda r:(-r[space+'Residual'][name],r['jointOrdinal']))
   assert recomputed_order[0]['jointOrdinal']==top['jointOrdinal'],'independent maximum witness'
   positions={r['jointOrdinal']:k for k,r in enumerate(recomputed_order)}
   reorders=[]
   for ai,a in enumerate(ordered):
    for z in ordered[ai+1:]:
     if positions[a['jointOrdinal']]<positions[z['jointOrdinal']]:continue
     va=a[space+'Residual'][name];vz=z[space+'Residual'][name]
     assert abs(va-vz)<=5e-13*(1+max(abs(va),abs(vz))),'rank disagreement beyond arithmetic tolerance'
     reorders.append({'reportedFirst':a['jointOrdinal'],'reportedSecond':z['jointOrdinal'],'reportedValues':[va,vz],'independentValues':[rows[a['jointOrdinal']][space+'Residual'][name],rows[z['jointOrdinal']][space+'Residual'][name]],'classification':'near-zero order differs within numerical audit tolerance; exact report sort and tie bookkeeping verified separately'})
   rankings[key]={'unit':declared['unit'],'winner':top['name'],'jointOrdinal':top['jointOrdinal'],'value':recomputed_order[0][space+'Residual'][name],'reportedExactRankingOrdinals':[r['jointOrdinal'] for r in ordered],'independentSolverRankingOrdinals':[r['jointOrdinal'] for r in recomputed_order],'roundoffOnlyReorderedPairs':reorders,'exactTiedMaxOrdinals':ties}
 assert 'dimensionless'==rankings['world_linearFrobenius']['unit']==rankings['local_linearFrobenius']['unit']
 assert 'normalized-frame origin' in rankings['world_translationComponentNorm']['unit'] and 'parent-coordinate' in rankings['local_translationComponentNorm']['unit'] and 'not world displacement' in rankings['local_translationComponentNorm']['unit']
 assert 'XYZW' in n['rawTRSBasis'] and 'WXYZ' in h['rawTRSBasis'] and n['rawTRSBasis']!=h['rawTRSBasis']
 # One predeclared clock; no new time grid or posed-data fit.
 assert report['seconds']==TIME and report['bpyFrame']==FRAME and report['phase']=={'n':5,'d':34} and report['rowId']=='Shoot::mid-02'
 assert n['clock']['seconds']==n['clock']['actionTime']==indn['clock']['mixerSeconds']==indn['clock']['actionSeconds']==TIME
 assert h['clock']['actualSeconds']==indh['clock']['actualSeconds']==TIME and h['clock']['actualFrame']==indh['clock']['actualFrame']==FRAME
 assert n['clock']['weight']==n['clock']['timeScale']==n['clock']['activeActions']==1 and n['clock']['enabled'] and not n['clock']['paused'] and n['clock']['clamp'] and n['clock']['loop']==2200
 assert h['clock']['action']=='Shoot_Unit-K Rig' and h['clock']['blend']=='REPLACE' and h['clock']['influence']==1 and h['clock']['allNlaMuted']
 assert indn['clock']['weight']==indn['clock']['timeScale']==indn['clock']['activeActions']==1 and indn['clock']['enabled'] and not indn['clock']['paused'] and indn['clock']['loop']==2200 and indn['clock']['clamp']
 assert indh['clock']['action']=='Shoot_Unit-K Rig' and indh['clock']['blend']=='REPLACE' and indh['clock']['influence']==1 and indh['clock']['allNlaMuted']
 assert n['cleanup']['activeActions']==indn['cleanup']['activeActions']==0 and n['cleanup']['stoppedAndUncached'] and indn['cleanup']['uncached']
 assert h['cleanup']=={'activeAction':None,'allNlaMuted':True,'frame':0,'subframe':0.,'basisIdentity':True,'evaluatedMeshCleared':True,'saved':False}
 assert indh['cleanup']=={'action':None,'frame':0,'subframe':0.,'allNlaMuted':True,'basisIdentity':True,'evaluatedMeshCleared':True,'saved':False}
 old=read(repo/QA/'ST-22-82/worker/results/summary.json')
 assert n['pointControl']['worldAfterC']==indn['pointControl']['worldAfterC']==old['originalWitness3934']['Nactual']
 assert h['pointControl']['world']==indh['pointControl']['world']==old['originalWitness3934']['B']
 assert n['muzzleOriginAfterC']==indn['muzzleOriginAfterC']==old['muzzleOrigin']['Nactual']
 assert h['muzzleOrigin']==indh['muzzleOrigin']==old['muzzleOrigin']['B']
 assert n['pointControl']['sourceGlobalOrdinal']==h['pointControl']['sourceGlobalOrdinal']==indn['pointControl']['ordinal']==indh['pointControl']['ordinal']==3934
 backend=[]
 for a in indn['reference']:
  i=a['node'];paired=next(x for x in indn['posed'] if x['node']==i);br=next(x for x in indh['reference'] if x['name']==a['name']);bp=next(x for x in indh['posed'] if x['name']==a['name']);wr=next(x for x in h['reference'] if x['node']==i)
  # These are actual separately read backend matrices, not regenerated report values.
  error=max(close(mcol(a['world']),G0[i],'independent native reference',tol=0),close(mcol(paired['world']),Gt[i],'independent native posed',tol=0),close(br['world'],H0[i],'independent Bpy editrest',tol=0),close(bp['world'],Ht[i],'independent Bpy posed',tol=0))
  assert br['flags']=={k:wr[k] for k in ['inheritRotation','inheritScale','localLocation','relativeParent']}
  assert br['parent']==wr['parentBone'];backend.append({'name':a['name'],'node':i,'referenceAndPosedExact':error==0,'flagsAndParentExact':True})
 for field,expected in [('parentReference',G0[15]),('parentPosed',Gt[15])]:close(mcol(indn[field]['world']),expected,'independent parent',tol=0)
 close(indh['armatureReference'],H0[15],'independent A0',tol=0);close(indh['armaturePosed'],Ht[15],'independent At',tol=0)
 assert n['node']==indn['node']=='v24.22.3' and n['three']==indn['three']=='170' and h['blender']==indh['blender']=='4.3.2'
 channels=[]
 animation,=[a for a in j['animations'] if a['name']=='Shoot']
 for c in animation['channels']:
  sampler=animation['samplers'][c['sampler']];i=c['target']['node'];assert i in joints
  channels.append({'node':i,'name':j['nodes'][i]['name'],'path':c['target']['path'],'interpolation':sampler.get('interpolation','LINEAR'),'inputAccessor':sampler['input'],'outputAccessor':sampler['output'],'keyCount':j['accessors'][sampler['input']]['count']})
 assert channels==report['sourceChannelInventory'] and len(channels)==39
 assert sum(c['interpolation']=='STEP' for c in channels)==37
 assert {(c['name'],c['path'],c['keyCount']) for c in channels if c['interpolation']=='CUBICSPLINE'}=={('Arm.R','rotation',8),('Forearm.R','rotation',8)}
 curves=h['actionInventory']['rightArmQuaternionCurves'];assert curves==report['savedRightArmQuaternionCurves'] and len(curves)==8
 for c in curves:assert c['keys']==8 and c['interpolationTypes']==['BEZIER'] and c['leftHandleTypes']==c['rightHandleTypes']==['AUTO']
 assert len(indh['rightArmCurves'])==8
 for c in indh['rightArmCurves']:assert c['keys']==8 and c['interpolation']==['BEZIER'] and c['left']==c['right']==['AUTO']
 expected_curve_keys={(f'pose.bones["{name}"].rotation_quaternion',i) for name in ['Arm.R','Forearm.R'] for i in range(4)}
 assert {(c['dataPath'],c['arrayIndex']) for c in curves}=={(c['path'],c['index']) for c in indh['rightArmCurves']}==expected_curve_keys
 method=read(repo/METHOD);source=[]
 for pin in method['staticCurrentImporterObservation']['pins']:
  file=Path('/usr/share/blender/scripts/addons_core/io_scene_gltf2')/pin['relativePath'];assert sha(file)==pin['sha256']
  if pin['relativePath'] in report['currentInstalledImporterBehavior']['fileSha256']:assert sha(file)==report['currentInstalledImporterBehavior']['fileSha256'][pin['relativePath']]
  lines=file.read_text().splitlines()
  for statement,numbers in pin['oneBasedExactStrippedStatementLines'].items():assert [i+1 for i,line in enumerate(lines) if line.strip()==statement]==numbers
  source.append({'relativePath':pin['relativePath'],'sha256':sha(file),'methodReviewStatementsAndLinesReverified':True})
 # Pin exact current installed behavior; historical cause remains unproved.
 root=Path('/usr/share/blender/scripts/addons_core/io_scene_gltf2/blender/imp')
 anim=(root/'animation.py').read_text();node=(root/'animation_node.py').read_text();utils=(root/'animation_utils.py').read_text();vnode=(root/'vnode.py').read_text()
 assert 'BlenderNodeAnim.anim(gltf, anim_idx, vnode_id)' in anim and 'BlenderNodeAnim.do_channel(gltf, anim_idx, node_idx, channel)' in node
 assert 'values = values[1::3]' in node and 'values = vnode.base_rots_to_final_rots(values)' in node and 'edit_rot_inv @ rot' in node and 'make_fcurve(' in node
 assert "'CUBICSPLINE': 'BEZIER'," in utils and "enum_items['AUTO'].value" in utils and 'return [ra @ rot @ rb for rot in base_rots]' in vnode
 assert report['currentInstalledImporterBehavior']['historicalST79ImporterSourceHashRetained'] is False
 assert report['humanArtApprovals']==0 and report['G1']=='OPEN_NOT_ACCEPTED'
 result={'schema':'ST83_INDEPENDENT_RUNTIME_REVIEW_V1','status':'PASS_FINITE_DIAGNOSTIC_WITH_LIMITS','reviewer':'joint_runtime_reviewer83','scope':'One predeclared Shoot5/34 clock only; 13 default-reference-normalized affine joint rows','newWorkerModuleImports':False,'sharedHistoricalProbeImports':False,'freshWorkerStableOutputs':stable,'protectedFiles':{'repoFiles':len(after['protectedRepoFiles']),'repoInventorySha256':digest(after['protectedRepoFiles']),'workerPackageFiles':len(after['workerPackage']),'workerPackageBytes':sum(v['bytes'] for v in after['workerPackage'].values()),'workerPackageInventorySha256':digest(after['workerPackage']),'beforeEqualsAfter':True},'numericAudit':{'comparisonTolerance':{'absolute':5e-13,'relative':5e-13,'meaning':'Arithmetic equivalence tolerance for independent solver versus Worker inverse; no asset quality threshold'},'all13RowsChecked':True,'maxReportNumericDifference':max(row_numeric_errors),'rawDefaultTreeMaxMatrixDifference':raw_default_error,'allInputAndComputedMatricesFiniteAffineInvertible':True,'matrixControls':controls,'rows':rows,'KDiagnostics':k_diagnostics,'fourSeparateRankings':rankings,'exactTiesCheckedByLowestSourceOrdinal':True,'referenceClosure':'By construction only; not independent parity proof','TRSBases':'native XYZW parent coordinates versus Bpy WXYZ pose-basis; angle/TRS equality NOT_MEASURED'},'targetedBackendCorroboration':{'probes':'new independent source code using fresh loaded APIs; no Worker or historical probe module import','selected':backend,'virtualParentAndArmatureMatricesExact':True,'clocksExact':{'seconds':TIME,'bpyFrame':FRAME},'pointControls':'Fresh Worker and independently probed source vertex3934 and Muzzle Nactual/B exactly equal frozen ST82','sourcePointValues':report['pointControlsMatchST82Exactly']},'staticEvidence':{'sourceChannels':{'total':len(channels),'STEP':37,'CUBICSPLINE':2,'cubicTargets':['Arm.R.rotation','Forearm.R.rotation']},'savedQuaternionCurves':{'count':len(curves),'keysEach':8,'interpolation':'BEZIER','handles':'AUTO'},'currentImporterSource':source,'historicalST79ImporterHashKnown':False,'causalAttribution':'NOT_MEASURED: current static source/saved curves do not prove historical implementation identity or quantitative posed cause'},'findings':['All 13 reported matrix rows, K diagnostics, inverse-bind residuals and effective local/world metrics are independently reproduced. Exact report ranks/ties and independent maxima are verified; lower near-zero solver reorderings are retained explicitly.','Fresh separately authored backend probes exactly corroborate four selected joints at static reference and the single posed clock, plus virtual parent and original source point controls.','The observed local linear maximum is Arm.R; world linear and origin maxima are Forearm.R. Residuals are finite diagnostic measurements, not a quality decision.'],'limits':['World origin residual uses normalized frames and may inherit ancestor differences; it is not an anatomical joint-head or mesh-vertex distance.','Local translation is a component norm in reconstructed native parent coordinates, not world displacement under affine/nonuniform parent scale.','K is static default-reference normalization, can carry scale/shear/translation, and is not proven importer-axis/roll correction, original authoring transform or bind identity.','No isolated interpolation/import/skin/FP/backend cause, new time grid, curve ablation, repair, export, full-curve/C1/contact/aim/PBR/neutral/roundtrip/runtime/performance or human/art/G1 acceptance.'],'productWrites':False,'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'}
 write(out,result);return result
if __name__=='__main__':
 repo,package,worker,native_path,bpy_path,before,out=map(Path,sys.argv[1:])
 try:
  result=audit(repo,package,worker,native_path,bpy_path,before,out)
  print(json.dumps({'status':result['status'],'rows':13,'selectedBackendJoints':len(result['targetedBackendCorroboration']['selected']),'maxReportNumericDifference':result['numericAudit']['maxReportNumericDifference']}))
 except Exception as error:
  write(out,{'status':'NEEDS_WORK_REVIEW_FAILURE','exception':type(error).__name__,'message':str(error),'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'})
  raise
