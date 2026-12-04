"""Optional DCC geometry views; Blender 4.3.2. No .blend or source writes.
blender --background --python render-check.py -- /absolute/repo /absolute/package /absolute/geometry-out
"""
import bpy, sys, json, hashlib
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]; repo=Path(args[0]).resolve(); package=Path(args[1]).resolve(); out=Path(args[2]).resolve(); assert out!=repo and repo not in out.parents and out!=Path(out.anchor), 'Output must be outside repository/root'; files=['plant-front.png','plant-right.png','plant-rear.png','plant-threequarter.png','render-receipt.json']; assert all((out/f).resolve()==out/f for f in files), 'Output file symlink rejected'; candidate=package/'Unit-K-Land-Plant-draft.glb'; candidate_hash=hashlib.sha256(candidate.read_bytes()).hexdigest(); assert candidate_hash=='c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971'; out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.fps=60
bpy.ops.import_scene.gltf(filepath=str(package/'Unit-K-Land-Plant-draft.glb'))
rig=bpy.data.objects['Unit-K Rig'];print('ACTIONS',[(a.name,list(a.frame_range))for a in bpy.data.actions]);action=next(a for a in bpy.data.actions if a.name=='Land' or a.name.startswith('Land_') or a.name.endswith('_Land'));rig.animation_data_create();rig.animation_data.action=action
for track in rig.animation_data.nla_tracks: track.mute=True
s.frame_set(18,subframe=0)
cd=bpy.data.cameras.new('Review camera');camera=bpy.data.objects.new('Review camera',cd);s.collection.objects.link(camera);s.camera=camera;cd.type='ORTHO';cd.ortho_scale=2.25
s.render.engine='BLENDER_WORKBENCH';s.display.shading.light='STUDIO';s.display.shading.studio_light='paint.sl';s.display.shading.color_type='MATERIAL';s.display.shading.show_shadows=True;s.display.shading.show_cavity=True;s.display.shading.cavity_type='BOTH';s.world=bpy.data.worlds.new('Study background');s.world.color=(.03,.04,.055);s.display.shading.background_type='WORLD';s.view_settings.view_transform='Standard';s.render.resolution_x=640;s.render.resolution_y=640;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.display.render_aa='16'
views=[('plant-front',(0,-4,1.0)),('plant-right',(-4,0,1.0)),('plant-rear',(0,4,1.0)),('plant-threequarter',(-3,-4,2.1))]
for name,loc in views:
 target=Vector((0,-.10,.92));camera.location=loc;camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
(out/'render-receipt.json').write_text(json.dumps({'status':'DRAFT / REVIEW ONLY','candidateSha256':candidate_hash,'tool':'Blender '+bpy.app.version_string,'clip':'Land','timeSeconds':.3,'fps':60,'frame':18,'actionRange':list(action.frame_range),'views':[{'file':n+'.png','camera':l}for n,l in views],'purpose':'Supplemental finite geometry/silhouette stills, no floor or physics; authoritative animation audit uses Three r170 and original GLB bytes'},indent=2)+'\n')

assert hashlib.sha256(candidate.read_bytes()).hexdigest()==candidate_hash
