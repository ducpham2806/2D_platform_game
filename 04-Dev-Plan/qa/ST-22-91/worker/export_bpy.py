"""One full action-bundle export or readonly source capture; no source save."""
import sys
sys.dont_write_bytecode=True
from pathlib import Path
from types import SimpleNamespace
import json,math,hashlib,struct,copy
import bpy,io_scene_gltf2
repo,artifact,out,tmp=map(Path,sys.argv[sys.argv.index('--')+1:-1]);mode=sys.argv[-1];assert mode in ['CREATE','READONLY'];here=Path(__file__).resolve().parent
sys.path.insert(0,str(repo/'04-Dev-Plan/qa/ST-22-86/worker'));import bpy_common as common,authoring_snapshot as snap
settings=common.read(here/'settings.json');candidate=repo/'05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/Unit-K-Shoot-ZeroTangent-draft.blend';bpy.ops.wm.open_mainfile(filepath=str(candidate),load_ui=False,use_scripts=False)
before=snap.snapshot();opening=common.opening();ids=common.ids();refs=common.references();selected=[o.name for o in bpy.context.selected_objects];active=bpy.context.view_layer.objects.active;assert snap.digest(before)=='1accae94e15b92d4c86763fa224eea1cf23c706796738091dff5b3e7307cfefc'
rig=bpy.data.objects['Unit-K Rig'];model=bpy.data.objects['Unit-K Skin'];socket=bpy.data.objects['Muzzle'];scene=bpy.context.scene;ad=rig.animation_data;original=model.data;owned_mesh=None;owned_actions=[];filter_created=False;export_calls=0
filter_names=['gltf_action_filter','gltf_action_filter_active'];assert len(bpy.data.scenes)==1 and all(not hasattr(bpy.types.Scene,n) and n not in scene.keys() for n in filter_names)
maprows=common.read(repo/'04-Dev-Plan/qa/ST-22-87/preflight/clip-map.json')['fullSourceClipMapping'];probe=common.read(repo/'04-Dev-Plan/qa/ST-22-91/method/report.json');grid=common.read(repo/'04-Dev-Plan/qa/ST-22-85/sampling-grid.json');old86={r['rowId']:r for r in common.read(repo/'04-Dev-Plan/qa/ST-22-86/worker/results/bpy.json')['rows']};fps=scene.render.fps;base=scene.render.fps_base
assert fps==old86['Shoot85::00']['states'][1]['clock']['fps'] and base==old86['Shoot85::00']['states'][1]['clock']['fpsBase']
clipmap=[];samples=[]
for mapping,pr in zip(maprows,probe['mapping']):
 clip=mapping['clip'];action=bpy.data.actions[mapping['action']];assert clip==pr['clip'] and list(action.frame_range)==pr['frameRange'] and action.frame_range[0]==0
 clipmap.append({'clip':clip,'sourceAction':action.name,'frameRange':list(action.frame_range)})
 if clip=='Shoot':samples.extend(dict(r,clipName=clip,sourceAction=action.name) for r in grid['rows'])
 else:
  duration=action.frame_range[1]*base/fps
  for label,time in [('zero',0.),('half',duration/2),('end',duration)]:samples.append({'rowId':f'Full91::{clip}::{label}','clipName':clip,'sourceAction':action.name,'requestedSeconds':time,'categoryAliases':[f'full91|{label}']})
assert len(samples)==75 and len(clipmap)==11
triangles=sorted((model.material_slots[p.material_index].material.name,*sorted(p.vertices)) for p in original.polygons);weights=[[[model.vertex_groups[g.group].name,g.weight] for g in v.groups if g.weight!=0] for v in original.vertices];assert len(original.vertices)==6832 and len(triangles)==3626
common.write(tmp/'topology.json',{'vertices':6832,'triangles':triangles,'weights':weights,'boneNames':[b.name for b in rig.data.bones],'materialNames':[m.name for m in original.materials]})
f64=lambda ps:hashlib.sha256(b''.join(struct.pack('<d',x) for p in ps for x in p)).hexdigest()
def reset():
 for obj in scene.objects:
  if obj.animation_data:
   obj.animation_data.action=None
   for track in obj.animation_data.nla_tracks:track.mute=True
 for bone in rig.pose.bones:bone.matrix_basis.identity()
 scene.frame_set(0,subframe=0);bpy.context.view_layer.update()
rows=[]
try:
 for sample in samples:
  reset();ad.action=bpy.data.actions[sample['sourceAction']];ad.action_influence=1;ad.action_blend_type='REPLACE';frame=sample['requestedSeconds']*fps/base;scene.frame_set(math.floor(frame),subframe=frame-math.floor(frame));bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();dg.update();ev=model.evaluated_get(dg);mesh=ev.to_mesh()
  try:
   assert len(mesh.vertices)==6832 and sorted((model.material_slots[p.material_index].material.name,*sorted(p.vertices)) for p in mesh.polygons)==triangles;points=[list(ev.matrix_world@v.co) for v in mesh.vertices]
  finally:ev.to_mesh_clear()
  muzzle=list(socket.evaluated_get(dg).matrix_world.translation);af=scene.frame_current+scene.frame_subframe;clock={'requestedSeconds':sample['requestedSeconds'],'actualFrameCurrent':scene.frame_current,'actualFrameSubframe':scene.frame_subframe,'actualFrame':af,'actualSeconds':af*base/fps,'fps':fps,'fpsBase':base};digest=f64(points)
  if sample['clipName']=='Shoot':
   b1=old86[sample['rowId']]['states'][1];assert digest==b1['coordinateF64Sha256'] and muzzle==b1['muzzleOrigin'] and all(clock[k]==b1['clock'][k] for k in clock)
  common.write(tmp/(sample['rowId']+'-B-points.json'),points);rows.append({'rowId':sample['rowId'],'clipName':sample['clipName'],'sourceAction':sample['sourceAction'],'clock':clock,'coordinateF64Sha256':digest,'muzzleOrigin':muzzle,'categoryAliases':sample['categoryAliases'],'shootFrozen86B1Exact':True if sample['clipName']=='Shoot' else None})
 reset()
 if mode=='CREATE':
  assert not artifact.exists()
  for mapping in maprows:
   assert mapping['clip'] not in bpy.data.actions;src=bpy.data.actions[mapping['action']];a=src.copy();owned_actions.append(a);a.name=mapping['clip'];a.use_fake_user=src.use_fake_user;expected=copy.deepcopy(before['actions'][src.name]);expected['properties']['name']=a.name;common.exact(expected,snap.action(a),tmp/(a.name+'-copy-diff.json'),'Copied action exact except name')
  io_scene_gltf2.on_export_action_filter_changed(SimpleNamespace(export_action_filter=True),bpy.context);filter_created=True
  for item in scene.gltf_action_filter:item.keep=item.action in owned_actions
  assert sorted(i.action.name for i in scene.gltf_action_filter if i.keep)==sorted(r['clip'] for r in maprows) and len(scene.gltf_action_filter)==23
  owned_mesh=original.copy();attr=owned_mesh.attributes.new(name='_ST88_SOURCE_VERTEX',type='FLOAT',domain='POINT');attr.data.foreach_set('value',list(range(6832)));model.data=owned_mesh
  for obj in bpy.context.view_layer.objects:obj.select_set(False)
  for obj in [rig,model,socket]:obj.select_set(True)
  bpy.context.view_layer.objects.active=rig
  rna=bpy.ops.export_scene.gltf.get_rna_type().properties;assert all(k in rna for k in settings)
  export_calls+=1;result=bpy.ops.export_scene.gltf(filepath=str(artifact),check_existing=False,**settings);assert result=={'FINISHED'} and artifact.is_file() and artifact.read_bytes()[:4]==b'glTF'
finally:
 model.data=original
 if owned_mesh is not None:bpy.data.meshes.remove(owned_mesh)
 for row in opening['objectAnimation']:
  obj=bpy.data.objects[row['name']];obj.animation_data.action=bpy.data.actions.get(row['action']) if row['action'] else None;obj.animation_data.action_influence=row['influence'];obj.animation_data.action_blend_type=row['blend']
  for track,mute in zip(obj.animation_data.nla_tracks,row['nlaMutes']):track.mute=mute
 from mathutils import Matrix
 for bone in rig.pose.bones:bone.matrix_basis=Matrix(opening['basis'][bone.name])
 scene.frame_set(opening['frame'],subframe=opening['subframe']);bpy.context.view_layer.update()
 for obj in bpy.context.view_layer.objects:obj.select_set(obj.name in selected)
 bpy.context.view_layer.objects.active=active
 if filter_created:
  io_scene_gltf2.on_export_action_filter_changed(SimpleNamespace(export_action_filter=False),bpy.context)
  for n in filter_names:
   if n in scene.keys():del scene[n]
 for a in owned_actions:bpy.data.actions.remove(a)
 assert [o.name for o in bpy.context.selected_objects]==selected and bpy.context.view_layer.objects.active==active
 assert all(not hasattr(bpy.types.Scene,n) and n not in scene.keys() for n in filter_names)
 assert common.ids()==ids and common.references()==refs and common.opening()==opening
 common.exact(before,snap.snapshot(),tmp/'cleanup-authoring-diff.json','Full source authoring after full bundle cleanup')
common.write(out/'bpy.json',{'status':'PASS_SOURCE_CAPTURE_AND_FULL_BOUNDED_CLEANUP','mode':mode,'rows':rows,'clipMap':clipmap,'sourceLogicalRows':75,'shoot45B1Exact86':True,'sourceVertices':6832,'sourceTriangles':3626,'sourceBoneNames':[b.name for b in rig.data.bones],'sourceMaterialNames':[m.name for m in original.materials],'candidateSha256':common.sha(candidate),'sourceCanonicalDigest':snap.digest(before),'blender':bpy.app.version_string,'embeddedPython':sys.version.split()[0],'gltfVersion':list(io_scene_gltf2.bl_info['version']),'actualSettings':settings,'exportInvocations':export_calls,'blendSaved':False,'ownedMeshActionsFilterRNAIDPropertiesRemoved':True,'all12ActionsOpeningSelectionIdsRefsRestoredExact':True,'evaluatedMeshesCleared':75,'historicalRNAWarningRetained':True,'independentReview':'NOT_VERIFIED_WORKSPACE_AGENT_CREDIT_BLOCKED'})
