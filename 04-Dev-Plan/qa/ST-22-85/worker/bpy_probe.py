"""ST85 finite Shoot sweep. ST84 helper/policy reuse; originals read-only, one memory copy, never saves."""
import sys,math,struct,runpy,json
from pathlib import Path
sys.dont_write_bytecode=True
import bpy,io_scene_gltf2
from mathutils import Matrix
repo,out,transient=map(Path,sys.argv[sys.argv.index('--')+1:]);sys.path.insert(0,str(repo/'04-Dev-Plan/qa/ST-22-81/reviewer'));import raw
# Repeat the phase1 static-only wrapper before any copy/assignment/pose in this process.
here=Path(__file__).resolve().parent
args=sys.argv[:];sys.argv=['static_bpy_preflight.py','--',str(repo),str(transient/'static-bpy-preflight-repeat.json'),str(transient)]
try:replay=runpy.run_path(str(here/'static-preflight/static_bpy_preflight.py'))
finally:sys.argv=args
assert raw.read(transient/'static-bpy-preflight-repeat.json')==raw.read(here/'static-preflight/static-bpy-preflight.json')
ns=replay['ns'];static=ns['result'];s,rig,a,gltf=ns['s'],ns['rig'],ns['a'],ns['gltf']
assert all(x==0 for channel in static['channels'] for key in channel['keyRows'] for kind in ['mappedIncomingTangentWXYZPerSecond','mappedOutgoingTangentWXYZPerSecond'] for x in key[kind])
anim=next(x for x in gltf.data.animations if x.name=='Shoot')
from io_scene_gltf2.io.imp.gltf2_io_binary import BinaryData
assert all(x==0 for ch in anim.channels if anim.samplers[ch.sampler].interpolation=='CUBICSPLINE' for i,v in enumerate(BinaryData.get_data_from_accessor(gltf,anim.samplers[ch.sampler].output)) if i%3!=1 for x in v),'Nonzero source tangent requires a revised plan.'
model,=[o for o in s.objects if o.type=='MESH' and any(m.type=='ARMATURE' and m.object==rig for m in o.modifiers)]
socket=bpy.data.objects['Muzzle'];assert socket.parent==rig and socket.parent_type=='BONE' and socket.parent_bone=='Forearm.R'
assert len(model.data.vertices)==6832 and len(model.data.polygons)==3626 and len(rig.data.bones)==13
assert not rig.constraints and not any(p.constraints for p in rig.pose.bones) and model.data.shape_keys is None
assert len(model.modifiers)==1 and model.modifiers[0].type=='ARMATURE' and not model.modifiers[0].use_deform_preserve_volume
assert all(o.animation_data is None or not o.animation_data.drivers for o in s.objects)
pref=raw.read(repo/'05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/results/blender-preflight.json')
importer=Path(io_scene_gltf2.__file__).parent;sourceFiles={str(p.relative_to(importer)):raw.sha(p) for p in sorted(importer.rglob('*.py'))};assert sourceFiles==pref['importerSourceFiles']
weights=[{model.vertex_groups[g.group].name:g.weight for g in v.groups} for v in model.data.vertices];triangles=sorted((p.material_index,*sorted(p.vertices)) for p in model.data.polygons)
assert raw.digest(weights)==pref['correspondence']['weightsDigest'] and raw.digest(triangles)==pref['correspondence']['sourceAndSavedTriangleMultisetDigest']
j,b=raw.glb(repo/raw.GLB);prims=[];offset=0
from collections import Counter
sourceTriangles=[]
for pi,pr in enumerate(j['meshes'][0]['primitives']):
 pos=raw.acc(j,b,pr['attributes']['POSITION']);ix=[v[0] for v in raw.acc(j,b,pr['indices'])];js=raw.acc(j,b,pr['attributes']['JOINTS_0']);ws=raw.acc(j,b,pr['attributes']['WEIGHTS_0'])
 assert sorted(set(ix))==list(range(len(pos)))
 assert model.material_slots[pi].name==j['materials'][pr['material']]['name']
 for i,(ji,wi) in enumerate(zip(js,ws)):
  expected={j['nodes'][j['skins'][0]['joints'][z]]['name']:w for z,w in zip(ji,wi) if w!=0};assert expected==weights[offset+i]
 sourceTriangles.extend((pi,*sorted(offset+z for z in ix[k:k+3])) for k in range(0,len(ix),3));prims.append({'primitive':pi,'offset':offset,'count':len(pos)});offset+=len(pos)
assert offset==6832 and Counter(sourceTriangles)==Counter(triangles)
# Authoring RNA fields: excludes computed/read-only evaluation state, includes complete writable key/curve/modifier/group/action properties and ID custom props.
def value(v):
 if isinstance(v,(str,bool,int,float)) or v is None:return v
 if isinstance(v,bpy.types.ID):return {'idType':v.bl_rna.identifier,'name':v.name}
 if hasattr(v,'bl_rna'):return {'structType':v.bl_rna.identifier,'name':getattr(v,'name',None)}
 try:return [value(x) for x in v]
 except TypeError:return str(v)
def props(x,skip=()):
 d={}
 for p in x.bl_rna.properties:
  if p.identifier in skip or p.is_readonly or p.type=='COLLECTION':continue
  d[p.identifier]=value(getattr(x,p.identifier))
 return d
def key(k):
 d=props(k);d['coPackedFloat32']=struct.pack('<2f',*k.co).hex();return d
def curve(f):
 return {'properties':props(f),'groupName':f.group.name if f.group else None,'keys':[key(k) for k in f.keyframe_points],'samples':[list(p.co) for p in f.sampled_points],'modifiers':[props(m) for m in f.modifiers]}
def action(x):return {'properties':props(x,('pose_markers','library','override_library','asset_data','animation_data')),'custom':{k:value(v) for k,v in x.items()},'groups':[props(g) for g in x.groups],'fcurves':[curve(f) for f in x.fcurves]}
originalActions={x.name:action(x) for x in bpy.data.actions};originalDigest=raw.digest(originalActions)
kinds=['objects','actions','armatures','meshes','materials','images','collections','scenes','cameras','lights'];ids=lambda:{k:[(x.name,x.as_pointer()) for x in getattr(bpy.data,k)] for k in kinds};originalIDs=ids()
opening={'frame':s.frame_current,'subframe':s.frame_subframe,'objectAnimation':[{'name':o.name,'action':o.animation_data.action.name if o.animation_data.action else None,'influence':o.animation_data.action_influence,'blend':o.animation_data.action_blend_type,'nlaMutes':[t.mute for t in o.animation_data.nla_tracks]} for o in s.objects if o.animation_data],'basis':{p.name:[list(r) for r in p.matrix_basis] for p in rig.pose.bones}}
ad=rig.animation_data;assert ad.action is None and all(t.mute for t in ad.nla_tracks)
def reset():
 for o in s.objects:
  if o.animation_data:
   o.animation_data.action=None
   for t in o.animation_data.nla_tracks:t.mute=True
 for p in rig.pose.bones:p.matrix_basis.identity()
 s.frame_set(0,subframe=0);bpy.context.view_layer.update()
def measure(label,act,row):
 reset();ad.action=act;ad.action_influence=1;ad.action_blend_type='REPLACE'
 seconds=row['requestedSeconds'];fps=s.render.fps;fpsBase=s.render.fps_base;f=seconds*fps/fpsBase
 s.frame_set(math.floor(f),subframe=f-math.floor(f));bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();dg.update()
 actualFrame=s.frame_current+s.frame_subframe;actualSeconds=actualFrame*fpsBase/fps
 e=model.evaluated_get(dg);me=e.to_mesh()
 try:
  assert len(me.vertices)==6832 and sorted((p.material_index,*sorted(p.vertices)) for p in me.polygons)==triangles
  points=[list(e.matrix_world@v.co) for v in me.vertices]
 finally:e.to_mesh_clear()
 muzzle=list(socket.evaluated_get(dg).matrix_world.translation)
 assert all(math.isfinite(v) for p in points+[muzzle] for v in p)
 clock={'requestedSeconds':seconds,'requestedFrame':f,'actualFrameCurrent':s.frame_current,'actualFrameSubframe':s.frame_subframe,'actualFrame':actualFrame,'actualSeconds':actualSeconds,'fps':fps,'fpsBase':fpsBase,'action':act.name,'influence':ad.action_influence,'blend':ad.action_blend_type,'allNlaMuted':all(t.mute for t in ad.nla_tracks)}
 raw.write(transient/(row['rowId']+'-'+label+'-points.json'),points)
 return {'state':label,'clock':clock,'coordinateF64Sha256':raw.f64sha(points),'vertex3934':points[3934],'muzzleOrigin':muzzle}
def savedParameters(row,states):
 c=states[0]['clock'];frame=c['actualFrame'];seconds=c['actualSeconds'];parameters=[];sides=[]
 for channel in static['channels']:
  kr=channel['keyRows'];frames=[k['savedFrame'] for k in kr];i=min(6,max(0,sum(v<=frame for v in frames)-1));f0,f1=frames[i:i+2]
  parameters.append({'name':channel['name'],'savedSegment':i,'savedFrameBracket':[f0,f1],'savedDeltaFrames':f1-f0,'uBpy':(frame-f0)/(f1-f0),'savedFrameOutOfDomain':frame<frames[0] or frame>frames[-1],'requestedKeyHits':[{'keyOrdinal':a['keyOrdinal'],'actualFrameEqualsSavedKey':frame==frames[a['keyOrdinal']],'actualSecondsEqualsSourceKey':seconds==kr[a['keyOrdinal']]['sourceSeconds']} for a in row['categoryAliases'] if a['category']=='source_cubic_key']})
  for alias in row['categoryAliases']:
   if alias['category']=='internal_key_offset':
    k=alias['keyOrdinal'];sign=-1 if alias['side']=='minus' else 1
    assert sign*(seconds-kr[k]['sourceSeconds'])>0 and sign*(frame-frames[k])>0
    sides.append({'name':channel['name'],'keyOrdinal':k,'side':alias['side'],'actualSecondsStrictlyOnIntendedSide':True,'actualFrameStrictlyOnIntendedSide':True})
 return parameters,sides
owned=None;handleRows=[];rows=[];diff=None;copyCount=0;patchedCount=0
try:
 assert len(originalActions)==11
 reset();owned=a.copy();owned.name='ST85_OWNED_MEMORY_ONLY';copyCount+=1
 beforeCopy=[curve(f) for f in owned.fcurves];assert raw.digest(beforeCopy)==raw.digest([curve(f) for f in a.fcurves])
 eligible={f'pose.bones["{n}"].rotation_quaternion':n for n in ['Arm.R','Forearm.R']}
 for fi,f in enumerate(owned.fcurves):
  if f.data_path not in eligible:continue
  channel=next(r for r in static['channels'] if r['name']==eligible[f.data_path]);keys=f.keyframe_points;assert len(keys)==8
  for k in keys:k.handle_left_type='FREE';k.handle_right_type='FREE'
  requested=[]
  for i,k in enumerate(keys):
   x,y=map(float,k.co);left=[x,y] if i==0 else [x-(x-float(keys[i-1].co.x))/3,y];right=[x,y] if i==7 else [x+(float(keys[i+1].co.x)-x)/3,y]
   k.handle_left=left;k.handle_right=right;requested.append({'left':left,'right':right})
  f.update()
  for i,k in enumerate(keys):
   actual={'left':list(k.handle_left),'right':list(k.handle_right)}
   handleRows.append({'dataPath':f.data_path,'arrayIndex':f.array_index,'keyOrdinal':i,'co':list(k.co),'coPackedFloat32':struct.pack('<2f',*k.co).hex(),'requested':requested[i],'actual':actual,'roundingError':{side:[a-b for a,b in zip(actual[side],requested[i][side])] for side in ['left','right']},'handleTypes':[k.handle_left_type,k.handle_right_type],'interpolation':k.interpolation})
 afterCopy=[curve(f) for f in owned.fcurves];changedCurves=[];otherDigests=[];changedKeys=0;other=0
 allowed={'handle_left','handle_right','handle_left_type','handle_right_type'}
 for i,(old,new) in enumerate(zip(beforeCopy,afterCopy)):
  f=owned.fcurves[i]
  if f.data_path not in eligible:
   assert raw.digest(old)==raw.digest(new);other+=1;otherDigests.append({'dataPath':f.data_path,'arrayIndex':f.array_index,'beforeDigest':raw.digest(old),'afterDigest':raw.digest(new)});continue
  assert raw.digest({k:v for k,v in old.items() if k!='keys'})==raw.digest({k:v for k,v in new.items() if k!='keys'})
  for ko,kn in zip(old['keys'],new['keys']):
   assert raw.digest({k:v for k,v in ko.items() if k not in allowed})==raw.digest({k:v for k,v in kn.items() if k not in allowed})
   assert kn['interpolation']=='BEZIER' and kn['handle_left_type']==kn['handle_right_type']=='FREE'
   changedKeys+=ko!=kn
  changedCurves.append({'dataPath':f.data_path,'arrayIndex':f.array_index,'beforeDigest':raw.digest(old),'afterDigest':raw.digest(new)})
 assert other==122 and len(changedCurves)==8 and changedKeys==64
 diff={'originalActionsBeforeDigest':originalDigest,'copiedCurveCount':130,'eligibleCurves':8,'changedTargetKeys':64,'unchangedOtherCurves':122,'allKeyCoordinatesPackedFloat32Unchanged':True,'onlyChangedFields':sorted(allowed),'BEZIERRetained':True,'changedCurves':changedCurves,'unchangedOtherCurveDigests':otherDigests,'copiedBeforeCurvesDigest':raw.digest(beforeCopy),'copiedAfterCurvesDigest':raw.digest(afterCopy)}
 # Compact complete target key property snapshots substantiate handle-only diff. All122 other curves represented by equality plus digests.
 diff['targetCurveSnapshots']=[{'dataPath':f.data_path,'arrayIndex':f.array_index,'before':beforeCopy[i],'after':afterCopy[i]} for i,f in enumerate(owned.fcurves) if f.data_path in eligible]
 patchedCount+=1;copyFingerprintBefore=raw.digest(action(owned));shootFingerprint=raw.digest(originalActions[a.name])
 old84=raw.read(repo/'04-Dev-Plan/qa/ST-22-84/worker/results/bpy.json')
 assert diff['copiedBeforeCurvesDigest']==old84['curveDiff']['copiedBeforeCurvesDigest'] and diff['copiedAfterCurvesDigest']==old84['curveDiff']['copiedAfterCurvesDigest']
 assert handleRows==old84['handleRows']
 grid=raw.read(repo/'04-Dev-Plan/qa/ST-22-85/sampling-grid.json')
 assert len(grid['rows'])==45
 for row in grid['rows']:
  assert raw.digest(action(a))==shootFingerprint
  states=[measure('B0',a,row),measure('B1',owned,row),measure('B2',a,row)]
  c0=states[0]['clock'];assert all(all(st['clock'][k]==c0[k] for k in ['requestedSeconds','requestedFrame','actualFrameCurrent','actualFrameSubframe','actualFrame','actualSeconds','fps','fpsBase']) for st in states)
  assert states[0]['coordinateF64Sha256']==states[2]['coordinateF64Sha256'] and states[0]['muzzleOrigin']==states[2]['muzzleOrigin']
  assert raw.digest(action(a))==shootFingerprint
  parameters,sides=savedParameters(row,states)
  rows.append({'rowId':row['rowId'],'states':states,'savedParameters':parameters,'nearKeySideControls':sides,'originalShootAuthoringDigestBefore':shootFingerprint,'originalShootAuthoringDigestAfter':raw.digest(action(a)),'rollbackFullCoordinateAndMuzzleExact':True})
  print(json.dumps({'row':row['rowId'],'BpyActualSeconds':c0['actualSeconds'],'rollbackExact':True}),flush=True)
 reset();copyFingerprintAfter=raw.digest(action(owned));assert copyFingerprintBefore==copyFingerprintAfter
 afterActions={x.name:action(x) for x in bpy.data.actions if x!=owned};assert raw.digest(afterActions)==originalDigest
 diff['originalActionsAfterDigest']=raw.digest(afterActions);diff['allOriginalActionsExactAfterRollback']=True
finally:
 reset()
 if owned is not None:
  assert owned.users==0;bpy.data.actions.remove(owned)
 for row in opening['objectAnimation']:
  o=bpy.data.objects[row['name']];o.animation_data.action=bpy.data.actions.get(row['action']) if row['action'] else None;o.animation_data.action_influence=row['influence'];o.animation_data.action_blend_type=row['blend']
  for t,m in zip(o.animation_data.nla_tracks,row['nlaMutes']):t.mute=m
 for p in rig.pose.bones:p.matrix_basis=Matrix(opening['basis'][p.name])
 s.frame_set(opening['frame'],subframe=opening['subframe']);bpy.context.view_layer.update()
 assert ids()==originalIDs
 closing={'frame':s.frame_current,'subframe':s.frame_subframe,'objectAnimation':[{'name':o.name,'action':o.animation_data.action.name if o.animation_data.action else None,'influence':o.animation_data.action_influence,'blend':o.animation_data.action_blend_type,'nlaMutes':[t.mute for t in o.animation_data.nla_tracks]} for o in s.objects if o.animation_data],'basis':{p.name:[list(r) for r in p.matrix_basis] for p in rig.pose.bones}}
 assert raw.digest(closing)==raw.digest(opening) and raw.digest({x.name:action(x) for x in bpy.data.actions})==originalDigest
assert copyCount==patchedCount==1 and len(rows)==45
raw.write(out,{'blender':bpy.app.version_string,'importerVersion':list(io_scene_gltf2.bl_info['version']),'sourceFiles':sourceFiles,'staticPreflightRepeatExact':True,'sourceAll32FourDimensionalTangentsZero':True,'sourceConstantSTEPChannels':37,'originalActionCount':len(originalActions),'originalActionsPerActionDigests':{n:raw.digest(x) for n,x in originalActions.items()},'vertices':6832,'triangles':3626,'primitives':prims,'weightsDigest':raw.digest(weights),'triangleMultisetDigest':raw.digest(triangles),'allOrdinalWeightsMaterialTrianglesExact':True,'logicalRows':len(rows),'rows':rows,'curveDiff':diff,'handleRows':handleRows,'ownedCopyCount':copyCount,'policyPatchCount':patchedCount,'copyAuthoringFingerprintBeforeSweep':copyFingerprintBefore,'copyAuthoringFingerprintAfterSweep':copyFingerprintAfter,'openingStateDigest':raw.digest(opening),'closingStateDigest':raw.digest(closing),'sharedST84Implementation':'04-Dev-Plan/qa/ST-22-84/worker/bpy_probe.py: correspondence/RNA/reset/handle policy reused and extended, not independent implementation','cleanup':{'exactOpeningStateRestored':True,'allOriginalActionsExactAfterCleanup':True,'bpyDatablockIdentityInventoryUnchanged':True,'ownedCopyRemoved':True,'evaluatedMeshesCleared':True,'saved':False}})
