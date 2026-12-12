"""One isolated Shoot GLB export; source files never saved, all temporary authoring rolled back."""
import sys
sys.dont_write_bytecode=True
from pathlib import Path
import json,math,hashlib,struct
import bpy
args=sys.argv[sys.argv.index('--')+1:];mode=args.pop();assert mode in ['CREATE','READONLY'];repo,artifact,out,tmp=map(Path,args);here=Path(__file__).resolve().parent
sys.path.insert(0,str(repo/'04-Dev-Plan/qa/ST-22-86/worker'))
import bpy_common as common,authoring_snapshot as snap
write=lambda p,x:Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
f64=lambda points:hashlib.sha256(b''.join(struct.pack('<d',x) for p in points for x in p)).hexdigest()
candidate=repo/'05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/Unit-K-Shoot-ZeroTangent-draft.blend'
assert (not artifact.exists()) if mode=='CREATE' else artifact.is_file();bpy.ops.wm.open_mainfile(filepath=str(candidate),load_ui=False,use_scripts=False)
rig=bpy.data.objects['Unit-K Rig'];model=bpy.data.objects['Unit-K Skin'];socket=bpy.data.objects['Muzzle'];scene=bpy.context.scene;ad=rig.animation_data;action=bpy.data.actions[common.NEW]
settings=json.loads((here/'settings.json').read_text())
before=snap.snapshot();opening=common.opening();ids=common.ids();refs=common.references();selected=[o.name for o in bpy.context.selected_objects];active=bpy.context.view_layer.objects.active;original=model.data;owned=None;rows=[];export_calls=0
assert snap.digest(before)=='1accae94e15b92d4c86763fa224eea1cf23c706796738091dff5b3e7307cfefc'
grid=json.loads((repo/'04-Dev-Plan/qa/ST-22-85/sampling-grid.json').read_text());old=json.loads((repo/'04-Dev-Plan/qa/ST-22-86/worker/results/bpy.json').read_text())
triangles=sorted((model.material_slots[p.material_index].material.name,*sorted(p.vertices)) for p in original.polygons)
weights=[[[model.vertex_groups[g.group].name,g.weight] for g in v.groups if g.weight!=0] for v in original.vertices]
assert len(original.vertices)==6832 and len(triangles)==3626
write(tmp/'topology.json',{'vertices':6832,'triangles':triangles,'weights':weights,'boneNames':[b.name for b in rig.data.bones],'materialNames':[m.name for m in original.materials]})
def reset():
 for obj in scene.objects:
  if obj.animation_data:
   obj.animation_data.action=None
   for track in obj.animation_data.nla_tracks:track.mute=True
 for bone in rig.pose.bones:bone.matrix_basis.identity()
 scene.frame_set(0,subframe=0);bpy.context.view_layer.update()
def apply(seconds):
 reset();ad.action=action;ad.action_influence=1;ad.action_blend_type='REPLACE';frame=seconds*scene.render.fps/scene.render.fps_base
 scene.frame_set(math.floor(frame),subframe=frame-math.floor(frame));bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();dg.update();return dg
try:
 for row,prior in zip(grid['rows'],old['rows']):
  assert row['rowId']==prior['rowId'];dg=apply(row['requestedSeconds']);ev=model.evaluated_get(dg);mesh=ev.to_mesh()
  try:
   assert len(mesh.vertices)==6832 and sorted((model.material_slots[p.material_index].material.name,*sorted(p.vertices)) for p in mesh.polygons)==triangles
   points=[list(ev.matrix_world@v.co) for v in mesh.vertices]
  finally:ev.to_mesh_clear()
  muzzle=list(socket.evaluated_get(dg).matrix_world.translation);actual_frame=scene.frame_current+scene.frame_subframe;seconds=actual_frame*scene.render.fps_base/scene.render.fps
  clock={'requestedSeconds':row['requestedSeconds'],'actualFrameCurrent':scene.frame_current,'actualFrameSubframe':scene.frame_subframe,'actualFrame':actual_frame,'actualSeconds':seconds,'fps':scene.render.fps,'fpsBase':scene.render.fps_base}
  b1=prior['states'][1];assert f64(points)==b1['coordinateF64Sha256'] and muzzle==b1['muzzleOrigin'];assert all(clock[k]==b1['clock'][k] for k in clock)
  write(tmp/(row['rowId']+'-B-points.json'),points);rows.append({'rowId':row['rowId'],'clock':clock,'coordinateF64Sha256':f64(points),'muzzleOrigin':muzzle,'frozen86B1Exact':True,'categoryAliases':row['categoryAliases']})
 reset();ad.action=action;ad.action_influence=1;ad.action_blend_type='REPLACE';scene.frame_set(0,subframe=0);bpy.context.view_layer.update()
 if mode=='CREATE':
  owned=original.copy();owned.name='ST88_OWNED_EXPORT_MESH';attr=owned.attributes.new(name='_ST88_SOURCE_VERTEX',type='FLOAT',domain='POINT');attr.data.foreach_set('value',list(range(6832)));readback=[0.0]*6832;attr.data.foreach_get('value',readback);assert readback==list(range(6832));model.data=owned
  for obj in bpy.context.view_layer.objects:obj.select_set(False)
  for obj in [rig,model,socket]:obj.select_set(True)
  bpy.context.view_layer.objects.active=rig
  export_calls+=1
  result=bpy.ops.export_scene.gltf(filepath=str(artifact),check_existing=False,**settings)
  assert result=={'FINISHED'} and artifact.exists() and artifact.read_bytes()[:4]==b'glTF'
finally:
 model.data=original
 if owned is not None:bpy.data.meshes.remove(owned)
 for row in opening['objectAnimation']:
  obj=bpy.data.objects[row['name']];obj.animation_data.action=bpy.data.actions.get(row['action']) if row['action'] else None;obj.animation_data.action_influence=row['influence'];obj.animation_data.action_blend_type=row['blend']
  for track,mute in zip(obj.animation_data.nla_tracks,row['nlaMutes']):track.mute=mute
 from mathutils import Matrix
 for bone in rig.pose.bones:bone.matrix_basis=Matrix(opening['basis'][bone.name])
 scene.frame_set(opening['frame'],subframe=opening['subframe']);bpy.context.view_layer.update()
 for obj in bpy.context.view_layer.objects:obj.select_set(obj.name in selected)
 bpy.context.view_layer.objects.active=active
 assert [o.name for o in bpy.context.selected_objects]==selected and bpy.context.view_layer.objects.active==active
 assert common.ids()==ids and common.references()==refs and common.opening()==opening
 common.exact(before,snap.snapshot(),tmp/'authoring-diff.json','Source full authoring after export cleanup')
import io_scene_gltf2
write(out/'bpy.json',{'blender':bpy.app.version_string,'embeddedPython':sys.version.split()[0],'gltfVersion':list(io_scene_gltf2.bl_info['version']),'mode':mode,'status':'PASS_SOURCE_BPY_AND_CLEANUP','candidateSha256':common.sha(candidate),'sourceCanonicalDigest':snap.digest(before),'rows':rows,'sourceLogicalRows':len(rows),'sourceVertices':6832,'sourceTriangles':len(triangles),'sourceBoneNames':[b.name for b in rig.data.bones],'sourceMaterialNames':[m.name for m in original.materials],'exportInvocations':export_calls,'actualSettings':settings,'exportedSha256':common.sha(artifact),'exportedBytes':artifact.stat().st_size,'source45B1Exact86':True,'openingAuthoringAll12ActionsIdsRefsRestoredExact':True,'selectedAndActiveObjectRestoredExact':True,'ownedMeshRemoved':True,'evaluatedMeshesCleared':45,'blendSaved':False,'historicalRNAWarningRetained':True,'independentReview':'NOT_VERIFIED_WORKSPACE_AGENT_CREDIT_BLOCKED'})
