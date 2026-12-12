"""ST-22-80 small independent saved-file corroboration. No Worker imports or saves.
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python THIS -- REPO PACKET FRESH_REPORT
"""
import sys
sys.dont_write_bytecode = True
import hashlib
import json
from pathlib import Path
import bpy

argv = sys.argv[sys.argv.index('--') + 1:]
assert len(argv) == 3
repo, packet = (Path(p).resolve(strict=True) for p in argv[:2])
output = Path(argv[2]).absolute()
assert not any(p.is_symlink() for p in (output, *output.parents))
output = output.resolve()
assert not output.exists() and output.parent.is_dir()
assert repo not in (output, *output.parents) and packet not in (output, *output.parents)
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
source_relative = '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
source = repo / source_relative
blend = packet / 'Unit-K-DCC-review-draft.blend'
before = {str(p): sha(p) for p in (source, blend)}
assert before[str(source)] == 'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971'
assert before[str(blend)] == '92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad'
bpy.ops.wm.open_mainfile(filepath=str(blend), load_ui=False, use_scripts=False)
scene = bpy.context.scene
rigs = [o for o in scene.objects if o.type == 'ARMATURE']
assert len(rigs) == 1
rig = rigs[0]
mesh_objects = [o for o in scene.objects if o.type == 'MESH']
model = [o for o in mesh_objects if any(m.type == 'ARMATURE' and m.object == rig for m in o.modifiers)]
assert len(model) == 1
mesh = model[0]
helpers = [o for o in mesh_objects if o not in model]
assert len(helpers) == 1
helper = helpers[0]
inventory = {'model': mesh.name, 'modelVertices': len(mesh.data.vertices),
             'modelTriangles': sum(len(p.vertices)-2 for p in mesh.data.polygons),
             'bones': len(rig.data.bones), 'deformingBones': sum(b.use_deform for b in rig.data.bones),
             'materialSlots': len(mesh.material_slots), 'materials': len(bpy.data.materials),
             'helper': {'name': helper.name, 'vertices': len(helper.data.vertices),
                        'triangles': sum(len(p.vertices)-2 for p in helper.data.polygons),
                        'customShapeUsers': sum(b.custom_shape == helper for b in rig.pose.bones),
                        'collections': [{'name': c.name, 'hideRender': c.hide_render, 'hideViewport': c.hide_viewport} for c in helper.users_collection]}}
assert (inventory['modelVertices'], inventory['modelTriangles'], inventory['bones'], inventory['deformingBones'], inventory['materialSlots'], inventory['materials']) == (6832,3626,13,13,6,6)
assert (inventory['helper']['vertices'], inventory['helper']['triangles'], inventory['helper']['customShapeUsers']) == (42,80,13)
assert all(c.hide_render and c.hide_viewport for c in helper.users_collection)
expected = {'Pose_Check','Run','Jump','Dash','DashToIdle','Idle','DashToFall','AirLand','Shoot','Fall','Land'}
actions = [{'name': a.name, 'sourceClip': a.get('cv_source_clip'), 'fcurves': len(a.fcurves),
            'frameRange': list(a.frame_range), 'fakeUser': a.use_fake_user,
            'extras': json.loads(a['cv_source_animation_extras_json'])} for a in sorted(bpy.data.actions, key=lambda a:a.name)]
assert len(actions) == 11 and {a['sourceClip'] for a in actions} == expected
assert all(a['name'] == a['sourceClip'] + '_' + rig.name and a['fcurves'] == 130 and a['fakeUser'] for a in actions)
tracks = [{'name': t.name, 'muted': t.mute, 'strips': [{'action':s.action.name, 'stripStart':s.frame_start, 'actionStart':s.action_frame_start} for s in t.strips]} for t in rig.animation_data.nla_tracks]
assert len(tracks) == 11 and {t['name'] for t in tracks} == expected
assert all(t['muted'] and len(t['strips']) == 1 and t['strips'][0] == {'action':t['name']+'_'+rig.name,'stripStart':1.0,'actionStart':0.0} for t in tracks)
basis_max = max(abs(b.matrix_basis[i][j] - int(i == j)) for b in rig.pose.bones for i in range(4) for j in range(4))
opening = {'frame':scene.frame_current, 'subframe':scene.frame_subframe, 'activeAction':rig.animation_data.action.name if rig.animation_data.action else None, 'basisMaximumResidual':basis_max, 'allNlaMuted':all(t['muted'] for t in tracks)}
assert opening == {'frame':0,'subframe':0.0,'activeAction':None,'basisMaximumResidual':0.0,'allNlaMuted':True}
provenance = {k:scene.get(k) for k in ['cv_source_relative','cv_source_sha256','cv_base_commit','cv_display_pose']}
assert provenance['cv_source_relative'] == source_relative and provenance['cv_source_sha256'] == before[str(source)]
assert provenance['cv_base_commit'] == '56b204cc151545d2e1f489631a60903d85529e4e'
assert 'Not verified anatomical neutral/T-pose/bind pose' in provenance['cv_display_pose']
muzzle = bpy.data.objects['Muzzle']
socket = {'type':muzzle.type,'parent':muzzle.parent.name,'parentType':muzzle.parent_type,'parentBone':muzzle.parent_bone}
assert socket == {'type':'EMPTY','parent':rig.name,'parentType':'BONE','parentBone':'Forearm.R'}
assert before == {str(p): sha(p) for p in (source, blend)}
report = {'schema':'ST80_INDEPENDENT_SMALL_BPY_CORROBORATION_V1', 'status':'PASS_FINITE_CORROBORATION_ONLY',
          'method':'Direct saved bpy object/armature/action/NLA/custom-property reads; no Worker or portable runner helper imports; no evaluation/reset/render/save',
          'blender':bpy.app.version_string,'inventory':inventory,'actions':actions,'nla':tracks,'openingState':opening,
          'sourceProvenance':provenance,'muzzle':socket,'sourceAndBlendHashesBeforeAfter':before,
          'blendSaved':False,'additivePassGroupCount':0,
          'counting':'Corroborates overlapping CLI inventory/provenance assertions; not added to the 18 automated groups.',
          'limits':['Metadata is a provenance assertion corroborated against pinned source bytes, not original author history proof.', 'No full curves, quality, anatomy, neutral pose, event dispatch, contact, aim, PBR, export or runtime approval.'],
          'humanArtApprovals':0,'g1':'OPEN_NOT_ACCEPTED'}
output.write_text(json.dumps(report, ensure_ascii=False, indent=2, allow_nan=False)+'\n')
print('ST80_SMALL_CORROBORATION PASS; no .blend saved')
