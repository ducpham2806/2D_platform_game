"""ST83 saved edit-rest/evaluated joint affine snapshots, read-only."""
import sys,json,hashlib,math
from pathlib import Path
sys.dont_write_bytecode=True
import bpy,io_scene_gltf2
from mathutils import Matrix
repo,out=map(Path,sys.argv[sys.argv.index('--')+1:]);sys.path.insert(0,str(repo/'04-Dev-Plan/qa/ST-22-81/reviewer'));import raw
j,b=raw.glb(repo/raw.GLB);joints=j['skins'][0]['joints'];parents={c:i for i,n in enumerate(j['nodes']) for c in n.get('children',[])}
bpy.ops.wm.open_mainfile(filepath=str(repo/raw.BLEND),load_ui=False)
s=bpy.context.scene;rig,=[o for o in s.objects if o.type=='ARMATURE'];model,=[o for o in s.objects if o.type=='MESH' and any(m.type=='ARMATURE' and m.object==rig for m in o.modifiers)]
assert len(rig.data.bones)==13 and len(model.data.vertices)==6832 and len(model.data.polygons)==3626
ad=rig.animation_data;assert ad.action is None and all(t.mute for t in ad.nla_tracks)
assert all(p.matrix_basis==Matrix.Identity(4) for p in rig.pose.bones)
assert not rig.constraints and not any(p.constraints for p in rig.pose.bones) and model.data.shape_keys is None
assert len(model.modifiers)==1 and model.modifiers[0].type=='ARMATURE' and not model.modifiers[0].use_deform_preserve_volume
assert all(o.animation_data is None or not o.animation_data.drivers for o in s.objects)
opening={'activeAction':None,'allNlaMuted':True,'basisIdentity':True,'frame':s.frame_current,'subframe':s.frame_subframe}
rest=[]
for k,i in enumerate(joints):
 name=j['nodes'][i]['name'];bone=rig.data.bones[name];parent=bone.parent.name if bone.parent else None
 assert parent==(j['nodes'][parents[i]]['name'] if parents[i] in joints else None)
 rest.append({'jointOrdinal':k,'node':i,'name':name,'parentBone':parent,'matrixLocalRows':[list(r) for r in bone.matrix_local],'worldRows':[list(r) for r in rig.matrix_world@bone.matrix_local],'inheritRotation':bone.use_inherit_rotation,'inheritScale':bone.inherit_scale,'localLocation':bone.use_local_location,'relativeParent':bone.use_relative_parent})
weights=[{model.vertex_groups[g.group].name:g.weight for g in v.groups} for v in model.data.vertices];triangles=sorted((p.material_index,*sorted(p.vertices)) for p in model.data.polygons)
pref=raw.read(repo/'05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/results/blender-preflight.json')
assert raw.digest(weights)==pref['correspondence']['weightsDigest'] and raw.digest(triangles)==pref['correspondence']['sourceAndSavedTriangleMultisetDigest']
importer=Path(io_scene_gltf2.__file__).parent
sourceFiles={str(p.relative_to(importer)):raw.sha(p) for p in sorted(importer.rglob('*.py'))};assert sourceFiles==pref['importerSourceFiles']
static={'blender':bpy.app.version_string,'importerVersion':list(io_scene_gltf2.bl_info['version']),'sourceProperties':{'sha256':s.get('cv_source_sha256'),'relative':s.get('cv_source_relative')},'armatureReferenceWorldRows':[list(r) for r in rig.matrix_world],'modelWorldRows':[list(r) for r in model.matrix_world],'reference':rest,'opening':opening,'staticWeightsDigest':raw.digest(weights),'staticTriangleMultisetDigest':raw.digest(triangles),'importerSourceFiles':sourceFiles,'rawTRSBasis':'Blender pose-bone basis relative to edit bone; quaternion WXYZ; not glTF local TRS'}
assert static['sourceProperties']=={'sha256':raw.sha(repo/raw.GLB),'relative':raw.GLB}
def reset():
 for o in s.objects:
  if o.animation_data:
   o.animation_data.action=None
   for t in o.animation_data.nla_tracks:t.mute=True
 for p in rig.pose.bones:p.matrix_basis.identity()
 s.frame_set(0,subframe=0);bpy.context.view_layer.update()
try:
 reset();ad.action=bpy.data.actions['Shoot_Unit-K Rig'];ad.action_influence=1;ad.action_blend_type='REPLACE'
 seconds=0.08823529879252116;requested=seconds*s.render.fps/s.render.fps_base;s.frame_set(math.floor(requested),subframe=requested-math.floor(requested));bpy.context.view_layer.update()
 dg=bpy.context.evaluated_depsgraph_get();dg.update();eRig=rig.evaluated_get(dg)
 posed=[]
 for k,i in enumerate(joints):
  p=eRig.pose.bones[j['nodes'][i]['name']]
  posed.append({'jointOrdinal':k,'node':i,'name':p.name,'worldRows':[list(r) for r in eRig.matrix_world@p.matrix],'poseMatrixRows':[list(r) for r in p.matrix],'basisMatrixRows':[list(r) for r in p.matrix_basis],'rawPoseBasisTRS':{'location':list(p.location),'rotationQuaternionWXYZ':list(p.rotation_quaternion),'scale':list(p.scale),'rotationMode':p.rotation_mode}})
 em=model.evaluated_get(dg);mesh=em.to_mesh()
 try:
  assert len(mesh.vertices)==6832 and raw.digest(sorted((p.material_index,*sorted(p.vertices)) for p in mesh.polygons))==raw.digest(triangles)
  point=list(em.matrix_world@mesh.vertices[3934].co)
 finally:em.to_mesh_clear()
 socket=bpy.data.objects['Muzzle'];assert socket.parent==rig and socket.parent_type=='BONE' and socket.parent_bone=='Forearm.R'
 static.update({'armaturePosedWorldRows':[list(r) for r in eRig.matrix_world],'posed':posed,'pointControl':{'sourceGlobalOrdinal':3934,'world':point},'muzzleOrigin':list(socket.evaluated_get(dg).matrix_world.translation),'clock':{'requestedSeconds':seconds,'requestedFrame':requested,'actualFrame':s.frame_current+s.frame_subframe,'fps':s.render.fps,'fpsBase':s.render.fps_base,'actualSeconds':(s.frame_current+s.frame_subframe)*s.render.fps_base/s.render.fps,'action':ad.action.name,'influence':ad.action_influence,'blend':ad.action_blend_type,'allNlaMuted':all(t.mute for t in ad.nla_tracks)},'actionInventory':{'fcurves':len(ad.action.fcurves),'targetPaths':sorted(set(f.data_path for f in ad.action.fcurves)),'rightArmQuaternionCurves':[{'dataPath':f.data_path,'arrayIndex':f.array_index,'keys':len(f.keyframe_points),'interpolationTypes':sorted(set(k.interpolation for k in f.keyframe_points)),'leftHandleTypes':sorted(set(k.handle_left_type for k in f.keyframe_points)),'rightHandleTypes':sorted(set(k.handle_right_type for k in f.keyframe_points))} for f in ad.action.fcurves if f.data_path in ['pose.bones["Arm.R"].rotation_quaternion','pose.bones["Forearm.R"].rotation_quaternion']]}})
finally:reset()
static['cleanup']={'activeAction':ad.action.name if ad.action else None,'allNlaMuted':all(t.mute for t in ad.nla_tracks),'frame':s.frame_current,'subframe':s.frame_subframe,'basisIdentity':all(p.matrix_basis==Matrix.Identity(4) for p in rig.pose.bones),'evaluatedMeshCleared':True,'saved':False}
raw.write(out,static)
