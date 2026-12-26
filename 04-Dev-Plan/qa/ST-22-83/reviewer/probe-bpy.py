"""ST83 independent reviewer selected saved edit-rest and one evaluated time."""
import sys, json, math
from pathlib import Path
sys.dont_write_bytecode=True
import bpy
from mathutils import Matrix
repo,dest=map(Path,sys.argv[sys.argv.index('--')+1:])
bpy.ops.wm.open_mainfile(filepath=str(repo/'05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'),load_ui=False)
scene=bpy.context.scene
rig,=[o for o in scene.objects if o.type=='ARMATURE']
model,=[o for o in scene.objects if o.type=='MESH' and any(m.type=='ARMATURE' and m.object==rig for m in o.modifiers)]
names=['Pelvis','Spine','Arm.R','Forearm.R']
rows=lambda m:[list(row) for row in m]
def reset():
 for obj in scene.objects:
  if obj.animation_data:
   obj.animation_data.action=None
   for track in obj.animation_data.nla_tracks:track.mute=True
 for pb in rig.pose.bones:pb.matrix_basis.identity()
 scene.frame_set(0,subframe=0)
 bpy.context.view_layer.update()
result={'independentCode':True,'approach':'direct saved bone and depsgraph API; no Worker or ST81/82 module import','blender':bpy.app.version_string,'opening':{'activeAction':rig.animation_data.action.name if rig.animation_data.action else None,'allNlaMuted':all(t.mute for t in rig.animation_data.nla_tracks),'basisIdentity':all(pb.matrix_basis==Matrix.Identity(4) for pb in rig.pose.bones)},'armatureReference':rows(rig.matrix_world),'reference':[]}
for name in names:
 bone=rig.data.bones[name]
 result['reference'].append({'name':name,'parent':bone.parent.name if bone.parent else None,'editLocal':rows(bone.matrix_local),'world':rows(rig.matrix_world@bone.matrix_local),'flags':{'inheritRotation':bone.use_inherit_rotation,'inheritScale':bone.inherit_scale,'localLocation':bone.use_local_location,'relativeParent':bone.use_relative_parent}})
try:
 reset()
 action=bpy.data.actions['Shoot_Unit-K Rig']
 rig.animation_data.action=action
 rig.animation_data.action_blend_type='REPLACE'
 rig.animation_data.action_influence=1
 seconds=0.08823529879252116
 frame=seconds*scene.render.fps/scene.render.fps_base
 scene.frame_set(math.floor(frame),subframe=frame%1)
 bpy.context.view_layer.update()
 graph=bpy.context.evaluated_depsgraph_get();graph.update()
 evaluated=rig.evaluated_get(graph)
 result['armaturePosed']=rows(evaluated.matrix_world)
 result['posed']=[{'name':name,'world':rows(evaluated.matrix_world@evaluated.pose.bones[name].matrix),'pose':rows(evaluated.pose.bones[name].matrix)} for name in names]
 meshobj=model.evaluated_get(graph)
 mesh=meshobj.to_mesh()
 try:
  result['pointControl']={'ordinal':3934,'world':list(meshobj.matrix_world@mesh.vertices[3934].co)}
 finally:meshobj.to_mesh_clear()
 socket=bpy.data.objects['Muzzle']
 assert socket.parent==rig and socket.parent_type=='BONE' and socket.parent_bone=='Forearm.R'
 result['muzzleOrigin']=list(socket.evaluated_get(graph).matrix_world.translation)
 result['clock']={'actualFrame':scene.frame_current+scene.frame_subframe,'actualSeconds':(scene.frame_current+scene.frame_subframe)*scene.render.fps_base/scene.render.fps,'fps':scene.render.fps,'fpsBase':scene.render.fps_base,'action':action.name,'blend':rig.animation_data.action_blend_type,'influence':rig.animation_data.action_influence,'allNlaMuted':all(t.mute for t in rig.animation_data.nla_tracks)}
 result['rightArmCurves']=[{'path':fc.data_path,'index':fc.array_index,'keys':len(fc.keyframe_points),'interpolation':sorted(set(k.interpolation for k in fc.keyframe_points)),'left':sorted(set(k.handle_left_type for k in fc.keyframe_points)),'right':sorted(set(k.handle_right_type for k in fc.keyframe_points))} for fc in action.fcurves if fc.data_path in ['pose.bones["Arm.R"].rotation_quaternion','pose.bones["Forearm.R"].rotation_quaternion']]
finally:reset()
result['cleanup']={'action':rig.animation_data.action.name if rig.animation_data.action else None,'frame':scene.frame_current,'subframe':scene.frame_subframe,'allNlaMuted':all(t.mute for t in rig.animation_data.nla_tracks),'basisIdentity':all(pb.matrix_basis==Matrix.Identity(4) for pb in rig.pose.bones),'evaluatedMeshCleared':True,'saved':False}
dest.write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
