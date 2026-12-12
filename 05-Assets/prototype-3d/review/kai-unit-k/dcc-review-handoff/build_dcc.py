"""Import the pinned eleven-clip GLB to editable Blender DRAFT. Never exports GLB.
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python build_dcc.py -- REPO FRESH_EXTERNAL_OUTPUT
"""
import bpy
from pathlib import Path
import sys
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from dcc_common import *
import io_scene_gltf2
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view
import shutil

args=sys.argv[sys.argv.index('--')+1:]
assert len(args)==2, 'Expected REPO FRESH_EXTERNAL_OUTPUT'
repo=Path(args[0]).resolve(strict=True)
source,binary=read_source(repo)
assert bpy.app.version_string=='4.3.2', 'Pinned Blender4.3.2 required'
assert tuple(io_scene_gltf2.bl_info['version'])==(4,3,47), 'Pinned glTF importer4.3.47 required'
out=fresh_output(repo,args[1])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
scene.unit_settings.scale_length=1.0
scene.render.fps=24
scene.render.fps_base=1
settings={'import_pack_images':True,'merge_vertices':False,'import_shading':'NORMALS','bone_heuristic':'BLENDER','guess_original_bind_pose':True,'import_scene_extras':True,'import_scene_as_collection':False,'import_select_created_objects':True,'import_scene_name':'Scene'}
# Use only documented RNA fields present in this pinned Blender importer.
RNA={p.identifier for p in bpy.ops.import_scene.gltf.get_rna_type().properties}
settings={k:v for k,v in settings.items() if k in RNA}
bpy.ops.import_scene.gltf(filepath=str(repo/SOURCE_REL),**settings)
custom_shapes={pb.custom_shape for o in scene.objects if o.type=='ARMATURE' for pb in o.pose.bones if pb.custom_shape}
imported=[o for o in scene.objects if o not in custom_shapes]
model_collection=bpy.data.collections.new(MODEL_COLLECTION)
scene.collection.children.link(model_collection)
for obj in imported:
    for collection in list(obj.users_collection): collection.objects.unlink(obj)
    model_collection.objects.link(obj)
rigs=[o for o in imported if o.type=='ARMATURE']
meshes=[o for o in imported if o.type=='MESH']
assert len(rigs)==1 and len(meshes)==1
rig=rigs[0]
assert len(rig.data.bones)==13
assert len(meshes[0].data.vertices)==6832
assert sum(len(p.vertices)-2 for p in meshes[0].data.polygons)==3626
source_info=source_inventory(source,binary)
actions=list(bpy.data.actions)
assert len(actions)==len(source_info['clips'])==11
fingerprints_before=imported_content_fingerprints(imported,actions)
clip_map=[]
for clip in source_info['clips']:
    name=clip['name']+'_'+rig.name
    action=bpy.data.actions.get(name)
    assert action is not None, name
    action.use_fake_user=True
    action['cv_source_clip']=clip['name']
    action['cv_source_duration_seconds']=clip['durationSeconds']
    action['cv_source_interpolation']=','.join(clip['samplerInterpolation'])
    action['cv_source_animation_extras_json']=json.dumps(clip['rawAnimationExtras'],sort_keys=True,separators=(',',':'))
    action['cv_status']='IMPORTED_DRAFT_CURVE_PARITY_NOT_VERIFIED'
    clip_map.append({'sourceClip':clip['name'],'sourceDurationSeconds':clip['durationSeconds'],'sourceChannels':clip['channels'],'sourceSamplerInterpolation':clip['samplerInterpolation'],'rawAnimationExtras':clip['rawAnimationExtras'],'blenderAction':action.name,'blenderFrameRange':list(action.frame_range),'blenderFcurves':len(action.fcurves),'nlaTrack':clip['name'],'nlaStripTimeOffsetFrames':1.0,'actionPreviewTime':'Set active action directly with all NLA tracks muted; Blender frame=timeSeconds*24, not +1. Stashed NLA strip starts at1 and maps action_frame_start0.'})
for obj in imported:
    if obj.animation_data:
        obj.animation_data.action=None
        for track in obj.animation_data.nla_tracks: track.mute=True
    if obj.type=='ARMATURE':
        obj.data.pose_position='POSE'
        for pb in obj.pose.bones: pb.matrix_basis=Matrix.Identity(4)
scene.frame_start=0
scene.frame_end=36
scene.frame_set(0,subframe=0)
bpy.context.view_layer.update()
assert imported_content_fingerprints(imported,actions)==fingerprints_before,'Review setup altered imported authoring content'
scene['cv_status']=STATUS
scene['cv_source_relative']=SOURCE_REL
scene['cv_source_sha256']=SOURCE_SHA
scene['cv_base_commit']=BASE_COMMIT
scene['cv_display_pose']='Imported armature reference; matrix_basis identity; no active action; all NLA muted. Not verified anatomical neutral/T-pose/bind pose.'
scene['cv_original_authoring_history_recovered']=False
scene['cv_action_map_json']=json.dumps(clip_map,ensure_ascii=False)
rig['cv_status']=STATUS
rig['cv_source_skin_joints']=13
rig['cv_source_sha256']=SOURCE_SHA
# Measured coordinate conversion on every indexed mesh POSITION, not assumed from labels.
raw_positions=[v for mesh in source['meshes'] for primitive in mesh['primitives'] for v in accessor(source,binary,primitive['attributes']['POSITION'])]
assert len(raw_positions)==len(meshes[0].data.vertices)
mapped_raw=[(v[0],-v[2],v[1]) for v in raw_positions]
base_imported=[tuple(float(x) for x in v.co) for v in meshes[0].data.vertices]
coordinate_residual=max(abs(a-b) for raw,vert in zip(mapped_raw,base_imported) for a,b in zip(raw,vert))
assert coordinate_residual<1e-5, 'Import coordinate diagnostic exceeds10micrometers; inspect instead of repairing source'
coordinate_probe={'sourceToBlenderMatrix3x3':[[1,0,0],[0,0,-1],[0,1,0]],'comparison':'All6832 matching POSITION ordinals versus imported base mesh; import is not bit-exact','maxComponentResidualMeters':coordinate_residual,'diagnosticToleranceMeters':1e-5,'diagnosticToleranceIsArtAcceptance':False,'diagnosticBoundSelection':'10micrometer sanity bound chosen after initial import measurement; not predeclared acceptance threshold','losslessBasePositionsClaim':False,'sourceUp':[0,1,0],'mappedUp':[0,0,1],'sourceBodyForward':[0,0,1],'mappedBodyForward':[0,-1,0],'limit':'Finite coordinate mapping diagnostic only; no exact vertex correspondence/authoring history, local bone axes/socket aim, whole-motion parity or art approval.'}
# Separate review presentation from editable model content. Workbench is silhouette/material-color evidence, not PBR parity.
review=bpy.data.collections.new(REVIEW_COLLECTION)
scene.collection.children.link(review)
world=bpy.data.worlds.new('ST79 Review Background - DRAFT')
world.color=(.025,.045,.060)
scene.world=world
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.light='STUDIO'
scene.display.shading.studio_light='paint.sl'
scene.display.shading.color_type='MATERIAL'
scene.display.shading.show_shadows=True
scene.display.shading.show_cavity=True
scene.display.shading.cavity_type='BOTH'
scene.display.shading.background_type='WORLD'
scene.display.render_aa='16'
scene.view_settings.view_transform='Standard'
scene.render.resolution_x=1280
scene.render.resolution_y=800
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.film_transparent=False
mesh=meshes[0]
depsgraph=bpy.context.evaluated_depsgraph_get()
e=mesh.evaluated_get(depsgraph);evaluated=e.to_mesh()
coords=[e.matrix_world@v.co for v in evaluated.vertices]
e.to_mesh_clear()
low=Vector(tuple(min(v[i] for v in coords) for i in range(3)))
high=Vector(tuple(max(v[i] for v in coords) for i in range(3)))
center=(low+high)/2
forearm=mesh.vertex_groups.get('Forearm.L')
assert forearm is not None
forearm_indices=[v.index for v in mesh.data.vertices if sum(g.weight for g in v.groups if g.group==forearm.index)>.5]
forearm_points=[coords[i] for i in forearm_indices]
minz=min(v.z for v in forearm_points);maxz=max(v.z for v in forearm_points)
band=[v for v in forearm_points if v.z<=minz+.45*(maxz-minz)]
bandlow=Vector(tuple(min(v[i] for v in band) for i in range(3)))
bandhigh=Vector(tuple(max(v[i] for v in band) for i in range(3)))
handcenter=(bandlow+bandhigh)/2
handspan=bandhigh-bandlow
views=[{'name':'DRAFT Front - imported reference','file':'reference-front-DRAFT.png','target':center,'offset':Vector((0,-4,.08)),'orthoScale':max(high.z-low.z,(high.x-low.x)/1.6)*1.18,'purpose':'Whole-body imported armature reference, not verified neutral/T-pose/bind.'},{'name':'DRAFT Left hand - imported reference','file':'reference-left-hand-DRAFT.png','target':handcenter,'offset':Vector((.6,-1,.16)),'orthoScale':max(handspan.z,handspan.length/1.6)*1.75,'purpose':'Forearm.L-weight lower45%Z heuristic crop, no finger/anatomical segmentation.'}]
receipts=[]
(out/'renders').mkdir()
for view in views:
    data=bpy.data.cameras.new(view['name']);camera=bpy.data.objects.new(view['name'],data);review.objects.link(camera)
    data.type='ORTHO';data.ortho_scale=view['orthoScale'];data.clip_start=.01;data.clip_end=100
    camera.location=view['target']+view['offset']
    camera.rotation_euler=(view['target']-camera.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=camera
    bpy.context.view_layer.update()
    points=coords if view['file']=='reference-front-DRAFT.png' else band
    projected=[world_to_camera_view(scene,camera,p) for p in points]
    # Orthographic scale is fitted through the actual Blender camera projection/aspect.
    fit=max(max(abs(p.x-.5)*2,abs(p.y-.5)*2) for p in projected)
    data.ortho_scale*=fit*1.10
    bpy.context.view_layer.update()
    projected=[world_to_camera_view(scene,camera,p) for p in points]
    framing={'region':'all model vertices' if view['file']=='reference-front-DRAFT.png' else 'Forearm.L lower45percentZ weight band','vertices':len(points),'insideXY':sum(0<=p.x<=1 and 0<=p.y<=1 for p in projected),'ndcMin':[min(p.x for p in projected),min(p.y for p in projected)],'ndcMax':[max(p.x for p in projected),max(p.y for p in projected)],'positiveDepth':all(p.z>0 for p in projected),'notOcclusionOrArtProof':True}
    assert framing['insideXY']==len(points) and framing['positiveDepth']
    scene.render.filepath=str(out/'renders'/view['file'])
    bpy.ops.render.render(write_still=True)
    receipts.append({'file':'renders/'+view['file'],'camera':camera.name,'position':list(camera.location),'target':list(view['target']),'orthoScale':data.ortho_scale,'framing':framing,'purpose':view['purpose'],'pngSha256':sha(out/'renders'/view['file'])})
# The saved opening state is the first whole-body reference camera; renders never advance time or activate an action.
scene.camera=bpy.data.objects[views[0]['name']]
scene.render.filepath='//renders/reference-front-DRAFT.png'
for obj in scene.objects: obj.select_set(False)
rig.select_set(True)
bpy.context.view_layer.objects.active=rig
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.shading.color_type='MATERIAL'
            area.spaces.active.region_3d.view_perspective='CAMERA'
scene.frame_set(0,subframe=0)
bpy.context.view_layer.update()
assert imported_content_fingerprints(imported,actions)==fingerprints_before,'Presentation altered imported model/rig/material/curves'
assert all(not o.animation_data or o.animation_data.action is None for o in imported)
assert all(not o.animation_data or all(t.mute for t in o.animation_data.nla_tracks) for o in imported)
assert sha(repo/SOURCE_REL)==SOURCE_SHA
snapshot=reference_snapshot(bpy)
text=bpy.data.texts.new('ST79_README_DRAFT')
text.write('ST79 - EDITABLE DCC IMPORT DRAFT\nNot the original authoring history. No neutral/T-pose/bind, motion parity or art/runtime/G1 acceptance.\nSource: '+SOURCE_REL+'\nSHA256: '+SOURCE_SHA+'\n11 action mappings stored on Scene.cv_action_map_json. All NLA muted and no active action at open.\nActivate one mapped action at24fps with all NLA muted to inspect. Direct action frame = seconds*24.\nDo not re-export over original or runtime files. Source glTF units/axes converted into Blender Z-up/-Y-forward; consult package README and reports.\n')
bpy.ops.wm.save_as_mainfile(filepath=str(out/BLEND_NAME),check_existing=False,compress=True)
info=source_inventory(source,binary)
info['sourceFileBytes']=(repo/SOURCE_REL).stat().st_size
info.pop('bytes',None)
pins={'schema':'ST79_SOURCE_TOOL_PINS_V1','baseCommit':BASE_COMMIT,'source':{'relative':SOURCE_REL,'sha256':SOURCE_SHA,'bytes':(repo/SOURCE_REL).stat().st_size},'tools':{'blender':bpy.app.version_string,'glTFImporterVersion':list(io_scene_gltf2.bl_info['version']),'threeRuntime':'0.170.0 (unchanged, DCC output not wired to runtime)'},'scripts':{name:sha(Path(__file__).resolve().parent/name) for name in ['build_dcc.py','inspect_dcc.py','dcc_common.py']},'noNewGLBExport':True,'noOriginalAuthoringHistoryClaim':True}
write_json(out/'input-pins.json',pins)
write_json(out/'import-report.json',{'schema':'ST79_DCC_IMPORT_REPORT_V1','status':STATUS,'source':info,'importSettings':settings,'coordinateProbe':coordinate_probe,'sourceClipToActionMap':clip_map,'importedContentUnchangedBySetup':fingerprints_before==snapshot['contentFingerprints'],'presentation':{'engine':'Blender Workbench','light':'paint.sl studio','materialMode':'MATERIAL diffuse viewport colors, not PBR shader parity','resolution':[1280,800],'imagesAreOriginalBlenderRenders':True,'rasterTextCaption':False,'referencePose':scene['cv_display_pose'],'forearmWeightRegionVertices':len(forearm_indices),'lower45PercentZBandVertices':len(band),'handRegionIsAnatomicalSegmentation':False,'views':receipts},'savedSnapshot':snapshot,'limits':['Imported editable mesh/deform rig/actions, not original procedural modeling history, IK control rig or constraints.','LINEAR quaternion and CUBICSPLINE channels reconstructed into Blender component Fcurves; full interpolation/motion/material parity and GLB roundtrip NOT_VERIFIED.','Source plus review setup retained, no source file edits/GLB export/runtime promotion/provider job.','Default imported reference display is not verified anatomical neutral/T-pose/bind pose.','DCC Workbench stills do not approve concept fidelity, skin/contact/animation/VFX quality or G1.'],'g1':'OPEN_NOT_ACCEPTED','humanArtApprovals':0})
for name in ['build_dcc.py','inspect_dcc.py','dcc_common.py']:
    shutil.copyfile(Path(__file__).resolve().parent/name,out/name)
print('ST79_BUILD',json.dumps({'blend':BLEND_NAME,'sourceModelMeshes':len(meshes),'bones':len(rig.data.bones),'actions':len(actions),'coordinateResidual':coordinate_residual,'sourceInvariant':sha(repo/SOURCE_REL)==SOURCE_SHA,'renders':len(receipts)}))
