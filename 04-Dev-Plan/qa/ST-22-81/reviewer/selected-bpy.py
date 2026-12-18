"""Reviewer-authored saved-mesh provenance and five-row depsgraph probe."""
import sys,math,struct
sys.dont_write_bytecode=True
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import raw
import bpy,io_scene_gltf2
from mathutils import Matrix
from collections import Counter
repo,request_path,out=map(Path,sys.argv[sys.argv.index('--')+1:]);q=raw.read(request_path)
j,b=raw.glb(repo/q['glb'])
bpy.ops.wm.open_mainfile(filepath=str(repo/q['blend']),load_ui=False)
s=bpy.context.scene;rig,=[o for o in s.objects if o.type=='ARMATURE'];model,=[o for o in s.objects if o.type=='MESH' and any(m.type=='ARMATURE' and m.object==rig for m in o.modifiers)]
socket=bpy.data.objects['Muzzle'];assert socket.parent==rig and socket.parent_type=='BONE' and socket.parent_bone=='Forearm.R'
opening={'frame':s.frame_current,'subframe':s.frame_subframe,'activeAction':rig.animation_data.action.name if rig.animation_data.action else None,'allNlaMuted':all(t.mute for t in rig.animation_data.nla_tracks),'basisIdentity':all(p.matrix_basis==Matrix.Identity(4) for p in rig.pose.bones)}
openingObjects=[{'name':o.name,'type':o.type,'matrix':[list(r) for r in o.matrix_world]} for o in bpy.data.collections['ST79 IMPORTED MODEL - DRAFT'].all_objects]
assert s.get('cv_source_sha256')==raw.sha(repo/q['glb']) and s.get('cv_source_relative')==q['glb']
importer=Path(io_scene_gltf2.__file__).parent;mesh_source=(importer/'blender/imp/mesh.py').read_text()
needles=['for prim in pymesh.primitives','unique_indices, inv_indices = np.unique(indices, return_inverse=True)','vert_locs = np.concatenate((vert_locs, vs[unique_indices]))','if gltf.import_settings[\'merge_vertices\']','skin_into_bind_pose','mesh.vertices.add']
lines={n:[i+1 for i,l in enumerate(mesh_source.splitlines()) if n in l] for n in needles};assert all(lines.values())
sourceLines=mesh_source.splitlines()
def exactLine(text): return [i+1 for i,line in enumerate(sourceLines) if line.strip()==text][0]
geometryLoop=max(i+1 for i,line in enumerate(sourceLines[:exactLine('vert_index_base = len(vert_locs)')]) if line.strip()=='for prim in pymesh.primitives:')
locators={'primitiveLoop':geometryLoop,'uniqueIndices':exactLine('unique_indices, inv_indices = np.unique(indices, return_inverse=True)'),'concatenate':exactLine('vert_locs = np.concatenate((vert_locs, vs[unique_indices]))'),'mergeGuard':exactLine("if gltf.import_settings['merge_vertices']:"),'bindPose':exactLine('if num_joint_sets and mesh_options.skin_into_bind_pose:'),'verticesAdd':exactLine('mesh.vertices.add(len(vert_locs))'),'meshValidate':exactLine('mesh.validate()')}
triangles=[];weights=[];staticMax=0.;details=[]
for p in q['primitives']:
 prim=j['meshes'][0]['primitives'][p['primitive']];indices=[a[0] for a in raw.acc(j,b,prim['indices'])];used=sorted(set(indices));assert used==list(range(p['count']))
 assert model.material_slots[p['primitive']].name==j['materials'][prim['material']]['name']
 js=raw.acc(j,b,prim['attributes']['JOINTS_0']);ws=raw.acc(j,b,prim['attributes']['WEIGHTS_0']);pos=raw.acc(j,b,prim['attributes']['POSITION'])
 for local in used:
  vertex=model.data.vertices[p['offset']+local];expected={j['nodes'][j['skins'][0]['joints'][ji]]['name']:w for ji,w in zip(js[local],ws[local]) if w!=0}
  actual={model.vertex_groups[v.group].name:v.weight for v in vertex.groups};assert expected==actual;weights.append(actual)
  x,y,z=pos[local];staticMax=max(staticMax,max(abs(a-v) for a,v in zip(vertex.co,[x,-z,y])))
 triangles += [(p['primitive'],*sorted(p['offset']+v for v in indices[k:k+3])) for k in range(0,len(indices),3)]
 details.append({'primitive':p['primitive'],'offset':p['offset'],'count':p['count'],'indexDomainComplete':True,'coincidentPositionGroups':sum(v>1 for v in Counter(tuple(v) for v in pos).values())})
saved=[(p.material_index,*sorted(p.vertices)) for p in model.data.polygons];assert Counter(saved)==Counter(triangles)
actions=[]
for anim in j['animations']:
 action=bpy.data.actions[anim['name']+'_Unit-K Rig'];assert action.get('cv_source_clip')==anim['name'];expected=set()
 for ch in anim['channels']:
  node=ch['target']['node'];prop={'translation':'location','rotation':'rotation_quaternion','scale':'scale'}[ch['target']['path']]
  assert node in j['skins'][0]['joints'];path='pose.bones['+__import__('json').dumps(j['nodes'][node]['name'])+'].'+prop
  expected.update((path,i) for i in range(4 if prop=='rotation_quaternion' else 3));times=[v[0] for v in raw.acc(j,b,anim['samplers'][ch['sampler']]['input'])]
  curves=[f for f in action.fcurves if f.data_path==path]
  for f in curves:assert [float(k.co.x) for k in f.keyframe_points]==[struct.unpack('<f',struct.pack('<f',t*24))[0] for t in times]
 assert {(f.data_path,f.array_index) for f in action.fcurves}==expected
 actions.append({'clip':anim['name'],'channels':len(anim['channels']),'scalarCurves':len(action.fcurves),'targetAndFrameTimesExact':True})
drivers=[]
for collection in [bpy.data.objects,bpy.data.meshes,bpy.data.armatures,bpy.data.shape_keys,bpy.data.scenes]:
 for block in collection:
  ad=getattr(block,'animation_data',None)
  if ad:drivers.extend((block.name,f.data_path) for f in ad.drivers)
assert not drivers and not any(o.constraints for o in s.objects) and not any(p.constraints for p in rig.pose.bones) and model.data.shape_keys is None
assert len(model.modifiers)==1 and model.modifiers[0].type=='ARMATURE' and not model.modifiers[0].use_deform_preserve_volume
def reset():
 for o in s.objects:
  if o.animation_data:
   o.animation_data.action=None
   for t in o.animation_data.nla_tracks:t.mute=True
 for bone in rig.pose.bones:bone.matrix_basis.identity()
 s.frame_set(0,subframe=0);bpy.context.view_layer.update()
rows=[]
try:
 for rq in q['rows']:
  reset();ad=rig.animation_data;ad.action=bpy.data.actions[rq['clip']+'_Unit-K Rig'];ad.action_influence=1;ad.action_blend_type='REPLACE'
  frame=rq['seconds']*s.render.fps/s.render.fps_base;s.frame_set(math.floor(frame),subframe=frame-math.floor(frame));bpy.context.view_layer.update()
  dg=bpy.context.evaluated_depsgraph_get();dg.update();e=model.evaluated_get(dg);mesh=e.to_mesh()
  try:
   assert Counter((p.material_index,*sorted(p.vertices)) for p in mesh.polygons)==Counter(triangles)
   points=[{'ordinal':i,'world':list(e.matrix_world@mesh.vertices[i].co)} for i in rq['ordinals']]
  finally:e.to_mesh_clear()
  sm=socket.evaluated_get(dg).matrix_world
  rows.append({'rowId':rq['rowId'],'points':points,'muzzleOrigin':list(sm.translation),'muzzleMatrix':[list(r) for r in sm],'meshMatrix':[list(r) for r in e.matrix_world],'clock':{'frame':s.frame_current+s.frame_subframe,'requestedFrame':frame,'fps':s.render.fps,'fpsBase':s.render.fps_base,'action':ad.action.name,'influence':ad.action_influence,'blend':ad.action_blend_type,'allNlaMuted':all(t.mute for t in ad.nla_tracks)}})
finally:reset()
raw.write(out,{'blender':bpy.app.version_string,'importerVersion':list(io_scene_gltf2.bl_info['version']),'importerMeshSha256':raw.sha(importer/'blender/imp/mesh.py'),'importerSourceFiles':{str(p.relative_to(importer)):raw.sha(p) for p in sorted(importer.rglob('*.py'))},'importerAlgorithmLines':lines,'verifiedLocators':locators,'opening':opening,'openingObjects':openingObjects,'vertices':len(model.data.vertices),'triangles':len(saved),'bones':len(rig.data.bones),'materials':len(model.material_slots),'primitiveChecks':details,'allWeightsExact':True,'weightsDigest':raw.digest(weights),'triangleMultisetDigest':raw.digest(sorted(saved)),'rawToSavedMaxAbsComponentMeters':staticMax,'actions':actions,'omittedTargetInventory':{'drivers':drivers,'objectAndBoneConstraints':0,'shapeKeys':None,'modifiers':[m.type for m in model.modifiers]},'units':{'system':s.unit_settings.system,'lengthUnit':s.unit_settings.length_unit,'scaleLength':s.unit_settings.scale_length},'socket':{'rawNode':1,'rawParent':2,'blenderParent':socket.parent.name,'parentBone':socket.parent_bone},'helpers':[{'name':o.name,'vertices':len(o.data.vertices),'triangles':sum(len(p.vertices)-2 for p in o.data.polygons),'customShapeUsers':sum(b.custom_shape==o for b in rig.pose.bones)} for o in s.objects if o.type=='MESH' and o!=model],'rows':rows,'cleanup':{'activeAction':rig.animation_data.action,'frame':s.frame_current,'subframe':s.frame_subframe,'allNlaMuted':all(t.mute for t in rig.animation_data.nla_tracks),'saved':False,'evaluatedMeshesCleared':True}})
