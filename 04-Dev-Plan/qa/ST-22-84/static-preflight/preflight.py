"""ST84 PHASE1 STATIC ONLY: source data/Vnodes/saved FCurve coordinates; no pose evaluation/intervention."""
import sys,json,struct,hashlib,math
from pathlib import Path
sys.dont_write_bytecode=True
import bpy,io_scene_gltf2
from mathutils import Quaternion,Matrix
from io_scene_gltf2.io.imp.gltf2_io_gltf import glTFImporter
from io_scene_gltf2.io.imp.gltf2_io_binary import BinaryData
from io_scene_gltf2.blender.imp.blender_gltf import BlenderGlTF
from io_scene_gltf2.blender.imp.vnode import compute_vnodes,VNode
repo,out=map(Path,sys.argv[sys.argv.index('--')+1:]);sys.path.insert(0,str(repo/'04-Dev-Plan/qa/ST-22-81/reviewer'));import raw
f32=lambda v:struct.unpack('<f',struct.pack('<f',float(v)))[0]
bpy.ops.wm.open_mainfile(filepath=str(repo/raw.BLEND),load_ui=False)
s=bpy.context.scene;rig,=[o for o in s.objects if o.type=='ARMATURE'];a=bpy.data.actions['Shoot_Unit-K Rig']
assert s.render.fps==24 and s.render.fps_base==1 and s.unit_settings.scale_length==1 and bpy.app.debug_value!=100
assert rig.animation_data.action is None and all(t.mute for t in rig.animation_data.nla_tracks)
assert all(p.matrix_basis==Matrix.Identity(4) for p in rig.pose.bones)
assert len(a.fcurves)==130
kinds=['objects','actions','armatures','meshes','materials','images','collections','scenes','cameras','lights']
ids=lambda:{kind:[(x.name,x.as_pointer()) for x in getattr(bpy.data,kind)] for kind in kinds}
idsBefore=ids();frameBefore=[s.frame_current,s.frame_subframe]
gltf=glTFImporter(str(repo/raw.GLB),{'import_user_extensions':[],'bone_heuristic':'BLENDER','guess_original_bind_pose':True})
gltf.read();gltf.checks()
assert not any(buf.uri is not None for buf in gltf.data.buffers)
assert gltf.data.extensions is None or 'KHR_materials_variants' not in gltf.data.extensions
BlenderGlTF.set_convert_functions(gltf);BlenderGlTF.pre_compute(gltf);compute_vnodes(gltf)
assert idsBefore==ids() and frameBefore==[s.frame_current,s.frame_subframe]
anim=next(x for x in gltf.data.animations if x.name=='Shoot')
rows=[]
for ch in anim.channels:
 sampler=anim.samplers[ch.sampler]
 if sampler.interpolation!='CUBICSPLINE':continue
 vnode=gltf.vnodes[ch.target.node];name=gltf.data.nodes[ch.target.node].name
 assert ch.target.path=='rotation' and name in ['Arm.R','Forearm.R'] and vnode.type==VNode.Bone
 times=[x[0] for x in BinaryData.get_data_from_accessor(gltf,sampler.input)]
 triples=BinaryData.get_data_from_accessor(gltf,sampler.output)
 assert len(times)==8 and len(triples)==24 and all(math.isfinite(x) for v in triples for x in v)
 assert all(math.isfinite(t) for t in times) and all(b>a for a,b in zip(times,times[1:]))
 def conv(q):return vnode.editbone_rot.conjugated() @ (vnode.rotation_after @ gltf.quaternion_gltf_to_blender(q) @ vnode.rotation_before)
 converted=[conv(q) for q in triples[1::3]]
 signs=[1];dots=[]
 for i in range(1,len(converted)):
  dot=converted[i].dot(converted[i-1]);dots.append(dot)
  sign=-1 if dot<0 else 1;signs.append(sign)
  if sign<0:converted[i]=-converted[i]
 paths='pose.bones["'+name+'"].rotation_quaternion';curves=sorted([f for f in a.fcurves if f.data_path==paths],key=lambda f:f.array_index)
 assert [f.array_index for f in curves]==[0,1,2,3] and all(len(f.keyframe_points)==8 for f in curves)
 keyrows=[]
 for i,t in enumerate(times):
  saved=[float(f.keyframe_points[i].co[1]) for f in curves];savedFrames=[float(f.keyframe_points[i].co[0]) for f in curves]
  expected=[f32(v) for v in converted[i]];expectedFrame=f32(t*24)
  assert struct.pack('<4f',*expected)==struct.pack('<4f',*saved),(name,i,expected,saved)
  assert struct.pack('<4f',*savedFrames)==struct.pack('<4f',*[expectedFrame]*4),(name,i,savedFrames,expectedFrame)
  assert all(f.keyframe_points[i].interpolation=='BEZIER' and f.keyframe_points[i].handle_left_type=='AUTO' and f.keyframe_points[i].handle_right_type=='AUTO' for f in curves)
  keyrows.append({'keyOrdinal':i,'sourceSeconds':t,'savedFrame':expectedFrame,'savedValuesWXYZ':saved,'convertedValuesWXYZ':expected,'exactFloat32KeyValueAndFramePackedByteMatch':True,'sequentialImporterSign':signs[i],'mappedIncomingTangentWXYZPerSecond':list(conv(triples[3*i])),'mappedOutgoingTangentWXYZPerSecond':list(conv(triples[3*i+2]))})
 zero=list(conv([0.,0.,0.,0.]));assert zero==[0.,0.,0.,0.]
 basis=[list(conv([float(k==i) for k in range(4)])) for i in range(4)]
 # Numeric basis is rounded mathutils arithmetic; proof is symbolic fixed quaternion multiplication.
 rows.append({'node':ch.target.node,'name':name,'rotationAfterWXYZ':list(vnode.rotation_after),'rotationBeforeWXYZ':list(vnode.rotation_before),'editBoneRotationWXYZ':list(vnode.editbone_rot),'editBoneRotationConjugateWXYZ':list(vnode.editbone_rot.conjugated()),'mapColumnsXYZWToWXYZ':basis,'zeroMapsExactlyToZero':True,'keyRows':keyrows,'adjacentDotsAfterPreviousSign':dots,'flipKeyOrdinals':[i for i,x in enumerate(signs) if x<0],'allKeyCoordinatesPackedFloat32Exact':True,'eachScalarCurveExactlyEightKeys':True,'sourceTimesFiniteStrictlyIncreasing':True})
assert len(rows)==2 and all(not r['flipKeyOrdinals'] for r in rows),'Antipodal flips require a new method review; no posed intervention allowed.'
assert idsBefore==ids() and frameBefore==[s.frame_current,s.frame_subframe]
sourceRoot=Path(io_scene_gltf2.__file__).parent
relative=['io/imp/gltf2_io_gltf.py','io/imp/gltf2_io_binary.py','blender/imp/blender_gltf.py','blender/imp/scene.py','blender/imp/vnode.py','blender/imp/animation_node.py','blender/imp/animation_utils.py']
result={'status':'STATIC_PREFLIGHT_EXACT_KEY_MATCH_NO_POSED_MEASUREMENT','blender':bpy.app.version_string,'importerVersion':list(io_scene_gltf2.bl_info['version']),'sourceGLBSha256':raw.sha(repo/raw.GLB),'savedBlendSha256':raw.sha(repo/raw.BLEND),'currentInstalledSourcePins':{p:raw.sha(sourceRoot/p) for p in relative},'historicalST79ImporterSourceHashRetained':False,'scope':{'objectImportCalls':0,'createdBpyDatablocks':0,'activeActionAssignments':0,'posedMeshEvaluations':0,'saved':False,'sourceGLTFReadPreComputeVnodesOnly':True,'bpyDatablockIdentityInventoryUnchanged':True,'savedFrameUnchanged':True},'settings':{'bone_heuristic':'BLENDER','guess_original_bind_pose':True,'debugValue':bpy.app.debug_value,'sceneScaleLength':s.unit_settings.scale_length,'fps':s.render.fps,'fpsBase':s.render.fps_base},'curves':8,'keysPerCurve':8,'matchedScalarValues':64,'matchedScalarTimes':64,'channels':rows}
raw.write(out,result);print(json.dumps({'status':result['status'],'matchedValues':64,'matchedTimes':64,'flipKeys':[]}))
