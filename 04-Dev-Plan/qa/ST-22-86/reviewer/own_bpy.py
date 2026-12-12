"""Own bounded ST86 (probe adapted from pinned QA85 reviewer) Bpy probe; stdlib + installed Blender importer only. Never saves."""
import sys,json,math,struct,hashlib,collections
from pathlib import Path
sys.dont_write_bytecode=True
import bpy,io_scene_gltf2
from mathutils import Matrix
from io_scene_gltf2.io.imp.gltf2_io_gltf import glTFImporter
from io_scene_gltf2.io.imp.gltf2_io_binary import BinaryData
from io_scene_gltf2.blender.imp.blender_gltf import BlenderGlTF
from io_scene_gltf2.blender.imp.vnode import compute_vnodes
sys.path.insert(0,str(Path(__file__).resolve().parent))
from audit import decode,f64sha,digest,read,write,GLB,GRID
repo,candidate,out=map(Path,sys.argv[sys.argv.index('--')+1:]);blend=repo/'05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
from authored import snapshot,refs
NEW='Unit-K.Shoot.ZeroTangent.DRAFT'
bpy.ops.wm.open_mainfile(filepath=str(blend),load_ui=False,use_scripts=False)
sourceSnapshot=snapshot();sourceRefs=refs();sourceDomainDigests={k:digest(v) for k,v in sourceSnapshot.items()}
bpy.ops.wm.open_mainfile(filepath=str(candidate),load_ui=False,use_scripts=False)
candidateSnapshot=snapshot();candidateRefs=refs();candidateDomainDigests={k:digest(v) for k,v in candidateSnapshot.items()}
assert len(sourceSnapshot['actions'])==11 and len(candidateSnapshot['actions'])==12
assert candidateRefs[NEW]=={'rawUsers':1,'fakeUser':True,'objectActionRefs':[],'nlaStripRefs':[]}
assert sourceRefs=={k:v for k,v in candidateRefs.items() if k!=NEW}
for key in sourceSnapshot:
 if key=='actions':assert sourceSnapshot[key]=={k:v for k,v in candidateSnapshot[key].items() if k!=NEW},key
 elif key=='IDOrder':
  for kind in sourceSnapshot[key]:assert sourceSnapshot[key][kind]==[n for n in candidateSnapshot[key][kind] if kind!='actions' or n!=NEW],kind
 else:assert sourceSnapshot[key]==candidateSnapshot[key],key
newSnapshot=candidateSnapshot['actions'][NEW];oldSnapshot=sourceSnapshot['actions']['Shoot_Unit-K Rig']
assert newSnapshot['p']['name']==NEW and newSnapshot['p']['use_fake_user']
assert {k:v for k,v in newSnapshot['p'].items() if k not in ['name','use_fake_user']}=={k:v for k,v in oldSnapshot['p'].items() if k not in ['name','use_fake_user']}
assert all(newSnapshot[k]==oldSnapshot[k] for k in ['extra','groups','markers'])

scene=bpy.context.scene;rig,=[o for o in scene.objects if o.type=='ARMATURE'];mesh,=[o for o in scene.objects if o.type=='MESH' and any(m.type=='ARMATURE' and m.object==rig for m in o.modifiers)];socket=bpy.data.objects['Muzzle'];original=bpy.data.actions['Shoot_Unit-K Rig'];ad=rig.animation_data
assert len(mesh.data.vertices)==6832 and len(original.fcurves)==130 and scene.render.fps==24 and scene.render.fps_base==1
# Independently identify six fixed logical roles; residual witness is an existing-grid seventh row.
grid=read(repo/GRID)['rows'];selected=[]
for row in grid:
 aliases=row['categoryAliases']
 roles=[]
 if row['requestedSeconds']==0:roles.append('start')
 if row['requestedSeconds']==0.6000000238418579:roles.append('end')
 for a in aliases:
  if a['category']=='ST84_actual_time_control':roles.append('explicit84control')
  if a['category']=='source_cubic_key' and a['keyOrdinal']==3:roles.append('sourcekey3')
  if a['category']=='internal_key_offset' and a['keyOrdinal']==2:roles.append('near-key2-'+a['side'])
 if row['rowId']=='Shoot85::02':roles.append('existing-grid-residual-worst-witness')
 if roles:selected.append((row,roles))
assert len(selected)==7
# Source decoder is own audit.py, not Worker; direct installed importer computes source-to-saved keys only.
j,acc=decode(repo/GLB);sourceAnim=next(a for a in j['animations'] if a['name']=='Shoot');sourceC=[]
for ch in sourceAnim['channels']:
 sampler=sourceAnim['samplers'][ch['sampler']]
 if sampler['interpolation']=='CUBICSPLINE':
  ts=[v[0] for v in acc(sampler['input'])];vals=acc(sampler['output']);assert all(x==0 for k,v in enumerate(vals) if k%3!=1 for x in v);sourceC.append((j['nodes'][ch['target']['node']]['name'],ts,vals))
assert len(sourceC)==2
# Own exact ordinal/material/weight/triangle correspondence from raw GLB to opened saved mesh.
offset=0;sourceTriangles=[]
for pi,pr in enumerate(j['meshes'][0]['primitives']):
 positions=acc(pr['attributes']['POSITION']);jointIndices=acc(pr['attributes']['JOINTS_0']);weights=acc(pr['attributes']['WEIGHTS_0']);indices=[v[0] for v in acc(pr['indices'])];assert sorted(set(indices))==list(range(len(positions)));assert mesh.material_slots[pi].name==j['materials'][pr['material']]['name']
 for vi,(js,ws) in enumerate(zip(jointIndices,weights)):
  expected={j['nodes'][j['skins'][0]['joints'][int(ji)]]['name']:w for ji,w in zip(js,ws) if w!=0};saved={mesh.vertex_groups[g.group].name:g.weight for g in mesh.data.vertices[offset+vi].groups};assert expected==saved
 sourceTriangles.extend((pi,*sorted(offset+z for z in indices[k:k+3])) for k in range(0,len(indices),3));offset+=len(positions)
assert offset==6832 and collections.Counter(sourceTriangles)==collections.Counter((p.material_index,*sorted(p.vertices)) for p in mesh.data.polygons)
importerRoot=Path(io_scene_gltf2.__file__).parent;importerHashes={str(p.relative_to(importerRoot)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(importerRoot.rglob('*.py'))};assert importerHashes==read(repo/'05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/results/blender-preflight.json')['importerSourceFiles']

# Authoring capture uses all writable noncollection RNA properties plus explicit child collections.
def scalar(v):
 if v is None or isinstance(v,(str,int,float,bool)):return v
 if isinstance(v,bpy.types.ID):return [v.bl_rna.identifier,v.name]
 if hasattr(v,'bl_rna'):return [v.bl_rna.identifier,getattr(v,'name',None)]
 try:return [scalar(x) for x in v]
 except TypeError:return str(v)
def props(obj):return {p.identifier:scalar(getattr(obj,p.identifier)) for p in obj.bl_rna.properties if not p.is_readonly and p.type!='COLLECTION' and p.identifier not in ['rna_type']}
def curve(f):return {'p':props(f),'group':f.group.name if f.group else None,'keys':[props(k) for k in f.keyframe_points],'samples':[list(k.co) for k in f.sampled_points],'mods':[props(m) for m in f.modifiers]}
def action(a):return {'p':props(a),'custom':{k:scalar(v) for k,v in a.items()},'groups':[props(g) for g in a.groups],'curves':[curve(f) for f in a.fcurves]}
def originals():return {a.name:action(a) for a in bpy.data.actions if a!=owned}
owned=bpy.data.actions[NEW]
beforeActions=originals();assert len(beforeActions)==11
beforeAllActions={a.name:action(a) for a in bpy.data.actions}
kinds=['objects','actions','armatures','meshes','materials','images','collections','scenes','cameras','lights'];ids=lambda:{k:[(v.name,v.as_pointer()) for v in getattr(bpy.data,k)] for k in kinds};beforeIDs=ids()
def context():return {'clock':[scene.frame_current,scene.frame_subframe],'animations':[{ 'name':o.name,'action':o.animation_data.action.name if o.animation_data.action else None,'influence':o.animation_data.action_influence,'blend':o.animation_data.action_blend_type,'mutes':[t.mute for t in o.animation_data.nla_tracks]} for o in scene.objects if o.animation_data],'basis':{p.name:[list(row) for row in p.matrix_basis] for p in rig.pose.bones}}
opening=context();assert ad.action is None and len(ad.nla_tracks)==11 and all(t.mute for t in ad.nla_tracks)
assert opening['clock']==[0,0.0] and len(rig.pose.bones)==13 and all(p.matrix_basis==Matrix.Identity(4) for p in rig.pose.bones)
assert len(owned.fcurves)==130
imp=glTFImporter(str(repo/GLB),{'import_user_extensions':[],'bone_heuristic':'BLENDER','guess_original_bind_pose':True});imp.read();imp.checks();BlenderGlTF.set_convert_functions(imp);BlenderGlTF.pre_compute(imp);compute_vnodes(imp);assert beforeIDs==ids() and opening==context()
impAnim=next(a for a in imp.data.animations if a.name=='Shoot');preflight=[]
for ch in impAnim.channels:
 sm=impAnim.samplers[ch.sampler]
 if sm.interpolation!='CUBICSPLINE':continue
 name=imp.data.nodes[ch.target.node].name;node=imp.vnodes[ch.target.node];ts=[v[0] for v in BinaryData.get_data_from_accessor(imp,sm.input)];vals=BinaryData.get_data_from_accessor(imp,sm.output);curves=sorted([f for f in original.fcurves if f.data_path==f'pose.bones["{name}"].rotation_quaternion'],key=lambda f:f.array_index);assert len(curves)==4 and all(len(f.keyframe_points)==8 for f in curves)
 conv=lambda q:node.editbone_rot.conjugated() @ (node.rotation_after @ imp.quaternion_gltf_to_blender(q) @ node.rotation_before)
 prev=None;signs=[]
 for k,t in enumerate(ts):
  q=conv(vals[3*k+1]);sgn=-1 if prev is not None and q.dot(prev)<0 else 1;assert sgn==1;signs.append(sgn);prev=q
  expected=[struct.unpack('<f',struct.pack('<f',x))[0] for x in q];saved=[float(f.keyframe_points[k].co.y) for f in curves];assert struct.pack('<4f',*expected)==struct.pack('<4f',*saved)
  for f in curves:assert struct.pack('<f',f.keyframe_points[k].co.x)==struct.pack('<f',t*24)
  assert all(x==0 for x in conv(vals[3*k])) and all(x==0 for x in conv(vals[3*k+2]))
 preflight.append({'name':name,'keys':8,'scalarValuesAndFramesPackedF32Exact':True,'signs':signs,'mappedTangentsZero':True})
assert beforeIDs==ids() and opening==context()
def reset():
 for o in scene.objects:
  if o.animation_data:
   o.animation_data.action=None
   for t in o.animation_data.nla_tracks:t.mute=True
 for p in rig.pose.bones:p.matrix_basis.identity()
 scene.frame_set(0,subframe=0);bpy.context.view_layer.update()
selectedOrdinals=[0,2158,3879,3934,3958,5698,6358,6831];rows=[];handles=[];cleared=0
try:
 targets=[];untouched=0;changedKeys=0
 for f,prior,stored in zip(owned.fcurves,oldSnapshot['curves'],newSnapshot['curves']):
  if f.data_path not in ['pose.bones["Arm.R"].rotation_quaternion','pose.bones["Forearm.R"].rotation_quaternion']:
   assert prior==stored;untouched+=1;continue
  targets.append(f);assert len(f.keyframe_points)==8
  assert {k:v for k,v in prior.items() if k!='keys'}=={k:v for k,v in stored.items() if k!='keys'}
  for i,(k,a,z) in enumerate(zip(f.keyframe_points,prior['keys'],stored['keys'])):
   assert {n:v for n,v in a.items() if n not in ['handle_left','handle_right','handle_left_type','handle_right_type']}=={n:v for n,v in z.items() if n not in ['handle_left','handle_right','handle_left_type','handle_right_type']}
   assert k.interpolation=='BEZIER' and k.handle_left_type==k.handle_right_type=='FREE'
   x,y=k.co;lo=[x,y] if i==0 else [x-(x-f.keyframe_points[i-1].co.x)/3,y];hi=[x,y] if i==7 else [x+(f.keyframe_points[i+1].co.x-x)/3,y]
   assert struct.pack('<2f',*lo)==struct.pack('<2f',*k.handle_left) and struct.pack('<2f',*hi)==struct.pack('<2f',*k.handle_right)
   handles.append({'path':f.data_path,'axis':f.array_index,'key':i,'co':list(k.co),'left':list(k.handle_left),'right':list(k.handle_right),'types':[k.handle_left_type,k.handle_right_type]});changedKeys+=a!=z
 assert len(targets)==8 and len(handles)==64 and untouched==122 and changedKeys==64
 copyDigest=digest(action(owned))
 for sample,roles in selected:
  states=[]
  for label,act in [('B0',original),('B1',owned),('B2',original)]:
   reset();ad.action=act;ad.action_influence=1;ad.action_blend_type='REPLACE';requested=sample['requestedSeconds'];f=requested*scene.render.fps/scene.render.fps_base;scene.frame_set(math.floor(f),subframe=f-math.floor(f));bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();dg.update();e=mesh.evaluated_get(dg);evaluated=e.to_mesh()
   try:points=[list(e.matrix_world@v.co) for v in evaluated.vertices];assert len(points)==6832
   finally:e.to_mesh_clear();cleared+=1
   muzzle=list(socket.evaluated_get(dg).matrix_world.translation);frame=scene.frame_current+scene.frame_subframe;assert all(math.isfinite(x) for p in points+[muzzle] for x in p)
   states.append({'state':label,'requestedSeconds':requested,'requestedFrame':f,'actualFrameCurrent':scene.frame_current,'actualFrameSubframe':scene.frame_subframe,'actualFrame':frame,'actualSeconds':frame*scene.render.fps_base/scene.render.fps,'fps':scene.render.fps,'fpsBase':scene.render.fps_base,'coordinateF64Sha256':f64sha(points),'selectedCoordinates':{str(i):points[i] for i in selectedOrdinals},'muzzleOrigin':muzzle})
  assert states[0]['coordinateF64Sha256']==states[2]['coordinateF64Sha256'] and states[0]['muzzleOrigin']==states[2]['muzzleOrigin'];assert originals()==beforeActions and digest(action(owned))==copyDigest;rows.append({'rowId':sample['rowId'],'roles':roles,'states':states})
finally:
 reset()
 for entry in opening['animations']:
  a=bpy.data.objects[entry['name']].animation_data;a.action=bpy.data.actions.get(entry['action']) if entry['action'] else None;a.action_influence=entry['influence'];a.action_blend_type=entry['blend']
  for t,mute in zip(a.nla_tracks,entry['mutes']):t.mute=mute
 for p in rig.pose.bones:p.matrix_basis=Matrix(opening['basis'][p.name])
 scene.frame_set(opening['clock'][0],subframe=opening['clock'][1]);bpy.context.view_layer.update();assert context()==opening and originals()==beforeActions and ids()==beforeIDs
 assert snapshot()==candidateSnapshot and refs()==candidateRefs
 assert {a.name:action(a) for a in bpy.data.actions}==beforeAllActions
write(out,{'schema':'ST86_OWN_BPY_PROBE_V1','blender':bpy.app.version_string,'importerVersion':list(io_scene_gltf2.bl_info['version']),'independentImplementation':True,'sourceCorrespondence':{'all6832OrdinalWeightsExact':True,'materialTriangleMultisetExact':True,'sourceImporterPythonFilePinsExact':True},'importerPythonFileHashes':importerHashes,'workerModuleImports':0,'originalActions':11,'targetCurves':8,'changedHandleKeys':64,'unchangedOtherCurves':122,'copyCount':0,'policyPatchCount':0,'persistedAction':NEW,'rawReferences':candidateRefs,'authoredPreservation':{'sourceMinusNewExact':True,'sourceDomainDigests':sourceDomainDigests,'candidateDomainDigests':candidateDomainDigests,'meshVertexCounts':{m.name:len(m.vertices) for m in bpy.data.meshes},'restBoneCounts':{a.name:len(a.bones) for a in bpy.data.armatures},'openingReference':opening,'emptyOrAuthoredCaches':{i.name:{'type':i.type,'source':i.source,'hasData':i.has_data,'size':list(i.size)} for i in bpy.data.images},'domains':list(sourceSnapshot),'sourceCounts':{k:len(sourceSnapshot[k]) for k in ['actions','objects','meshes','armatures','materials','collections','cameras','texts']},'newActionOnlyChangedNameFakeUserAnd64HandleKeyRecords':True,'metadataCustomUIAndPoseMarkersExact':True,'coverage':'Independent writable scalar/array RNA, typed-name pointer stubs; explicit actions/groups/curves/keys/modifiers/posemarkers/custom/UI, meshes/weights/triangles/attributes/UV, object hierarchy/modifiers/constraints/pose/NLA, rest bones, materials/nodes/sockets/links/ramps, collections/scenes/layers/cameras/worlds/guide text. No universal RNA claim; nested unexpanded pointers remain stubs.','knownSourceRNAWarning':'Historical wireframe_color_type raw enum0 reads empty string, retained without waiver.'},'preflight':preflight,'handles':handles,'rows':rows,'cleanup':{'openingContextExact':True,'allOriginalActionsExact':True,'datablockIdentityExact':True,'all12SavedActionsExact':True,'persistedCopyRetained':True,'allBoundedDomainsExact':True,'evaluatedMeshesCleared':cleared,'saved':False}})
