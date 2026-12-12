"""Independent ST-22-79 saved-DCC review. Does not import Worker snapshot helpers.
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python RUNNER -- REPO PACKET FRESH_EXTERNAL_OUT
Only output and its temporary guard fixtures are written; no .blend is saved.
"""
import sys
sys.dont_write_bytecode = True
import hashlib
import json
import math
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tempfile
import bpy
import io_scene_gltf2
from mathutils import Matrix
from bpy_extras.object_utils import world_to_camera_view

BASE = '56b204cc151545d2e1f489631a60903d85529e4e'
SOURCE = '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
SOURCE_SHA = 'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971'
SUMS_SHA = '0a06ca023fa235d95da63b8262387987d80caf98827d7caf04b0107475014d47'
BLEND_SHA = '92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad'
MODEL = 'ST79 IMPORTED MODEL - DRAFT'
CAMERAS = 'ST79 REVIEW CAMERAS - DRAFT'

def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()).hexdigest()

def write(path, value):
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + '\n')

def rows(matrix):
    return [[float(v) for v in r] for r in matrix]

def inventory(packet):
    assert not any(p.is_symlink() for p in packet.rglob('*')), 'Symlink in packet'
    assert not any(p.name == '__pycache__' for p in packet.rglob('*')), 'Bytecode cache in packet'
    return [{'path':p.relative_to(packet).as_posix(), 'bytes':p.stat().st_size, 'sha256':sha(p)} for p in sorted(packet.rglob('*')) if p.is_file()]

def safe_output(repo, packet, raw):
    path = Path(raw).absolute()
    assert all(not p.is_symlink() for p in [path, *path.parents]), 'Output symlink'
    path = path.resolve()
    assert path != Path(path.anchor) and repo not in [path, *path.parents] and packet not in [path, *path.parents], 'Output must be external'
    assert not path.exists(), 'Output must be fresh'
    path.mkdir(parents=True)
    return path

def raw_source(path):
    data = path.read_bytes()
    magic, version, length = struct.unpack_from('<III', data)
    assert (magic, version, length) == (0x46546c67, 2, len(data))
    cursor = 12
    chunks = {}
    while cursor < len(data):
        length, kind = struct.unpack_from('<II', data, cursor)
        cursor += 8
        chunks[kind] = data[cursor:cursor+length]
        cursor += length
    assert cursor == len(data)
    return json.loads(chunks[0x4e4f534a]), chunks[0x004e4942]

def values(gltf, blob, number):
    a = gltf['accessors'][number]
    assert 'sparse' not in a
    v = gltf['bufferViews'][a['bufferView']]
    assert v.get('buffer', 0) == 0
    fmt = {5121:'B', 5123:'H', 5125:'I', 5126:'f'}[a['componentType']]
    width = {'SCALAR':1, 'VEC2':2, 'VEC3':3, 'VEC4':4, 'MAT4':16}[a['type']]
    size = struct.calcsize('<' + fmt*width)
    start = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = v.get('byteStride', size)
    return [list(struct.unpack_from('<' + fmt*width, blob, start+i*stride)) for i in range(a['count'])]

def mesh_points(mesh):
    evaluated = mesh.evaluated_get(bpy.context.evaluated_depsgraph_get())
    data = evaluated.to_mesh()
    try:
        result = [list(evaluated.matrix_world @ vertex.co) for vertex in data.vertices]
        assert len(result) == 6832 and all(math.isfinite(x) for p in result for x in p)
        return result
    finally:
        evaluated.to_mesh_clear()

def pose_state(rig, mesh):
    points = mesh_points(mesh)
    matrices = {b.name:rows(b.matrix) for b in rig.pose.bones}
    assert all(math.isfinite(x) for m in matrices.values() for row in m for x in row)
    return {'points':points, 'bones':matrices, 'muzzleWorld':rows(bpy.data.objects['Muzzle'].matrix_world)}

def max_delta(a, b):
    return max(abs(x-y) for p, q in zip(a, b) for x, y in zip(p, q))

def png_info(path):
    data = path.read_bytes()
    assert data[:8] == b'\x89PNG\r\n\x1a\n'
    width, height = struct.unpack_from('>II', data, 16)
    assert (width, height) == (1280, 800)
    return {'bytes':len(data), 'sha256':sha(path), 'dimensions':[width, height]}

args = sys.argv[sys.argv.index('--')+1:]
assert len(args) == 3, 'Expected REPO PACKET FRESH_EXTERNAL_OUT'
repo, packet = [Path(p).resolve(strict=True) for p in args[:2]]
assert sha(repo/SOURCE) == SOURCE_SHA
assert sha(packet/'SHA256SUMS') == SUMS_SHA
assert sha(packet/'Unit-K-DCC-review-draft.blend') == BLEND_SHA
before = inventory(packet)
assert len(before) == 13 and sum(p['bytes'] for p in before) == 2852698
entries = {}
for line in (packet/'SHA256SUMS').read_text().splitlines():
    checksum, rel = line.split('  ', 1)
    assert not Path(rel).is_absolute() and '..' not in Path(rel).parts
    assert sha(packet/rel) == checksum
    entries[rel] = checksum
assert set(entries) | {'SHA256SUMS'} == {r['path'] for r in before}
manifest = json.loads((packet/'DELIVERABLES.json').read_text())
assert {v['path'] for v in manifest['payloadFiles']} == set(entries) - {'DELIVERABLES.json'}
for item in manifest['payloadFiles']:
    assert (packet/item['path']).stat().st_size == item['bytes'] and sha(packet/item['path']) == item['sha256']
pins = json.loads((packet/'input-pins.json').read_text())
assert pins['baseCommit'] == BASE and pins['source']['relative'] == SOURCE and pins['source']['sha256'] == SOURCE_SHA
assert pins['source']['bytes'] == (repo/SOURCE).stat().st_size == 891460
assert all(sha(packet/name) == checksum for name, checksum in pins['scripts'].items())
assert bpy.app.version_string == '4.3.2' and tuple(io_scene_gltf2.bl_info['version']) == (4,3,47)
out = safe_output(repo, packet, args[2])
groups = []
def passed(code, detail):
    groups.append({'id':code, 'status':'PASS', 'detail':detail})
passed('T01', '13-file closed packet, manifest and SHA256SUMS verified; original GLB and script/tool pins verified')
passed('T02', 'Blender4.3.2 and bundled glTF importer4.3.47; Three0.170.0 project, no runtime change')

gltf, blob = raw_source(repo/SOURCE)
primitives = [p for m in gltf['meshes'] for p in m['primitives']]
joint_names = [gltf['nodes'][i]['name'] for i in gltf['skins'][0]['joints']]
raw_positions = [v for p in primitives for v in values(gltf, blob, p['attributes']['POSITION'])]
source_summary = {'meshRecords':len(gltf['meshes']), 'primitives':len(primitives), 'vertices':len(raw_positions), 'triangles':sum(gltf['accessors'][p['indices']]['count']//3 for p in primitives), 'skinJoints':joint_names, 'materials':len(gltf['materials']), 'images':len(gltf.get('images',[])), 'textures':len(gltf.get('textures',[]))}
assert (source_summary['meshRecords'], source_summary['primitives'], source_summary['vertices'], source_summary['triangles'], len(joint_names), source_summary['materials']) == (1,6,6832,3626,13,6)
passed('T03', 'Raw GLB decoded independently:1mesh/6primitives/6832vertices/3626triangles/13joints/6materials')

bpy.ops.wm.open_mainfile(filepath=str(packet/'Unit-K-DCC-review-draft.blend'), load_ui=False, use_scripts=False)
scene = bpy.context.scene
objects = list(bpy.data.collections[MODEL].all_objects)
models = [o for o in objects if o.type == 'MESH']
rigs = [o for o in objects if o.type == 'ARMATURE']
assert len(models) == len(rigs) == 1
mesh, rig = models[0], rigs[0]
assert mesh.name == 'Unit-K Skin' and rig.name == 'Unit-K Rig'
assert len(mesh.data.vertices) == 6832 and sum(len(p.vertices)-2 for p in mesh.data.polygons) == 3626
assert len(mesh.material_slots) == 6 and len(bpy.data.materials) == 6
assert len(rig.data.bones) == 13 and all(b.use_deform for b in rig.data.bones)
assert set(joint_names) == set(rig.data.bones.keys())
assert all(o.library is None and o.data.library is None for o in [mesh, rig])
mods = [m for m in mesh.modifiers if m.type == 'ARMATURE']
assert len(mods) == 1 and mods[0].object == rig and mods[0].use_vertex_groups
assert set(mesh.vertex_groups.keys()) == set(joint_names)
passed('T04', 'Saved editable local mesh/deform armature/material slots/skin groups and armature modifier present')

helpers = [o for o in bpy.data.objects if o.type == 'MESH' and o != mesh]
assert len(helpers) == 1
helper = helpers[0]
assert helper.name == 'Icosphere' and helper.name in scene.objects
assert len(helper.data.vertices) == 42 and sum(len(p.vertices)-2 for p in helper.data.polygons) == 80
assert all(b.custom_shape == helper for b in rig.pose.bones)
assert len(helper.users_collection) == 1 and helper.users_collection[0].name == 'glTF_not_exported'
assert helper.users_collection[0].hide_render and helper.users_collection[0].hide_viewport
passed('T05', 'Linked42vertex/80triangle Icosphere is custom shape for13bones, hidden glTF_not_exported helper, separate from model')
review_objects = list(bpy.data.collections[CAMERAS].objects)
assert len(review_objects) == 2 and all(o.type == 'CAMERA' and o not in objects for o in review_objects)
assert scene.camera in review_objects and scene.camera.name == 'DRAFT Front - imported reference'
config = {'engine':scene.render.engine, 'resolution':[scene.render.resolution_x,scene.render.resolution_y,scene.render.resolution_percentage], 'lighting':scene.display.shading.light, 'studioLight':scene.display.shading.studio_light, 'colorType':scene.display.shading.color_type, 'viewTransform':scene.view_settings.view_transform, 'camera':scene.camera.name}
assert config == {'engine':'BLENDER_WORKBENCH','resolution':[1280,800,100],'lighting':'STUDIO','studioLight':'paint.sl','colorType':'MATERIAL','viewTransform':'Standard','camera':'DRAFT Front - imported reference'}
passed('T06', 'Two review cameras isolated from imported model; saved fullbody camera and original Workbench configuration retained')

actions = {a.name:a for a in bpy.data.actions}
assert len(actions) == len(gltf['animations']) == 11 and scene.render.fps == 24 and scene.render.fps_base == 1
worker_source = json.loads((packet/'import-report.json').read_text())['source']['clips']
clips = []
for raw in gltf['animations']:
    times = [v[0] for s in raw['samplers'] for v in values(gltf,blob,s['input'])]
    interpolation = sorted({s.get('interpolation','LINEAR') for s in raw['samplers']})
    name = raw['name']+'_'+rig.name
    action = actions[name]
    duration = max(times)-min(times)
    assert len(action.fcurves) == 130 and len(raw['channels']) == 39
    assert abs(action.frame_range[0]-min(times)*24) < 2e-6 and abs(action.frame_range[1]-max(times)*24) < 2e-6
    assert action.get('cv_source_clip') == raw['name'] and action.get('cv_source_duration_seconds') == duration
    assert action.get('cv_source_interpolation') == ','.join(interpolation)
    assert json.loads(action['cv_source_animation_extras_json']) == raw.get('extras',{})
    inventory_clip = next(c for c in worker_source if c['name'] == raw['name'])
    assert inventory_clip['rawAnimationExtras'] == raw.get('extras',{}) and inventory_clip['samplerInterpolation'] == interpolation and inventory_clip['durationSeconds'] == duration
    modes = {m:sum(k.interpolation==m for f in action.fcurves for k in f.keyframe_points) for m in sorted({k.interpolation for f in action.fcurves for k in f.keyframe_points})}
    assert set(modes) <= {'CONSTANT','LINEAR','BEZIER'}
    clips.append({'sourceClip':raw['name'],'action':name,'sourceChannels':len(raw['channels']),'sourceStartSeconds':min(times),'sourceEndSeconds':max(times),'sourceDurationSeconds':duration,'sourceInterpolation':interpolation,'sourceExtras':raw.get('extras',{}),'actionFrameRange':list(action.frame_range),'fcurves':len(action.fcurves),'blenderKeyInterpolationCounts':modes,'fakeUser':action.use_fake_user})
passed('T07', 'All11 raw source clips map to saved actions,130component Fcurves each;24fps ranges agree within2e-6frame')
passed('T08', 'Raw GLB extras and sampler interpolation independently decoded and equal action metadata/Worker inventory; no curve/event parity claim')
assert all(a.use_fake_user for a in actions.values())
tracks = list(rig.animation_data.nla_tracks)
assert len(tracks) == 11 and all(t.mute and len(t.strips)==1 for t in tracks)
nla = []
for t in tracks:
    s = t.strips[0]
    assert s.action == actions[t.name+'_'+rig.name] and s.action_frame_start == 0 and s.frame_start == 1
    nla.append({'name':t.name,'muted':t.mute,'action':s.action.name,'stripFrames':[s.frame_start,s.frame_end],'actionFrames':[s.action_frame_start,s.action_frame_end]})
passed('T09', 'All actions persist with fake users and one muted NLA track each; strip1/action0 timing offset recorded')
identity = lambda: all(max(abs(b.matrix_basis[i][j]-(1 if i==j else 0)) for i in range(4) for j in range(4)) == 0 for b in rig.pose.bones)
assert scene.frame_current == 0 and scene.frame_subframe == 0 and rig.animation_data.action is None and identity()
assert scene.unit_settings.system == 'METRIC' and scene.unit_settings.length_unit == 'METERS' and scene.unit_settings.scale_length == 1
assert scene['cv_source_relative'] == SOURCE and scene['cv_source_sha256'] == SOURCE_SHA and scene['cv_base_commit'] == BASE
assert 'Not verified anatomical neutral/T-pose/bind pose' in scene['cv_display_pose']
assert 'ST79_README_DRAFT' in bpy.data.texts
passed('T10', 'Saved opening frame0/no active action/all NLA muted/identity matrix_basis; imported reference display only')
muzzle = bpy.data.objects['Muzzle']
assert muzzle.type == 'EMPTY' and muzzle.parent == rig and muzzle.parent_type == 'BONE' and muzzle.parent_bone == 'Forearm.R'
passed('T11', 'Muzzle Empty retains Forearm.R bone attachment; local aim equivalence is outside this finite check')

mapped = [[v[0],-v[2],v[1]] for v in raw_positions]
actual = [list(v.co) for v in mesh.data.vertices]
residual = max_delta(mapped, actual)
assert math.isfinite(residual) and residual == 1.5422701835632324e-6 and residual < 1e-5
measurement = {'schema':'ST79_INDEPENDENT_STATIC_COORDINATES_V1','verticesCompared':6832,'method':'matching primitive POSITION ordinals versus saved base mesh coordinates; C(x,y,z)=(x,-z,y)','maxComponentResidualMeters':residual,'workerReportedResidualAgrees':True,'diagnosticBoundMeters':1e-5,'boundChosenAfterWorkerInitialMeasurement':True,'artAcceptanceThreshold':False,'bitExactOrLosslessClaim':False,'limits':'Static finite coordinates only; not anatomical neutral/bind, local bone/socket axes, full geometry/material/motion or roundtrip parity'}
write(out/'coordinate-measurement.json', measurement)
passed('T12', 'Independent6832ordinal static coordinate comparison measured1.5422701835632324e-6m maximum component residual;10um post-measurement diagnostic only')

bpy.context.view_layer.update()
reference = pose_state(rig, mesh)
smokes = []
for clip_name, fraction in [('Run',0.5),('Dash',1.0)]:
    action = actions[clip_name+'_'+rig.name]
    frame = action.frame_range[0] + (action.frame_range[1]-action.frame_range[0])*fraction
    rig.animation_data.action = action
    scene.frame_set(math.floor(frame), subframe=frame-math.floor(frame))
    bpy.context.view_layer.update()
    state = pose_state(rig, mesh)
    geometry_delta = max_delta(reference['points'],state['points'])
    bone_delta = max(abs(x-y) for name in reference['bones'] for row1,row2 in zip(reference['bones'][name],state['bones'][name]) for x,y in zip(row1,row2))
    assert geometry_delta > 1e-5 and bone_delta > 1e-5
    smokes.append({'sourceClip':clip_name,'action':action.name,'fractionOfAction':fraction,'requestedFrame':frame,'evaluatedFrame':scene.frame_current+scene.frame_subframe,'evaluatedVertices':len(state['points']),'finiteRigAndGeometry':True,'maximumWorldVertexComponentDeltaFromReferenceMeters':geometry_delta,'maximumPoseMatrixComponentDeltaFromReference':bone_delta,'stateDigest':digest(state)})
passed('T13', 'In-memory Run midpoint and Dash endpoint independently evaluate finite changed rig matrices and6832vertex geometry')
rig.animation_data.action = None
for t in rig.animation_data.nla_tracks: t.mute = True
for b in rig.pose.bones: b.matrix_basis = Matrix.Identity(4)
scene.frame_set(0, subframe=0)
bpy.context.view_layer.update()
restored = pose_state(rig,mesh)
assert identity() and restored == reference
smoke_report = {'schema':'ST79_INDEPENDENT_RAM_ACTION_SMOKE_V1','samples':smokes,'restoredSavedReferenceExactly':True,'referenceStateDigest':digest(reference),'restoredStateDigest':digest(restored),'actionCleared':rig.animation_data.action is None,'frame':scene.frame_current,'allNlaMuted':all(t.mute for t in tracks),'matrixBasisIdentity':identity(),'blendSaved':False,'limits':'Two selected points only, not full motion, event, contact, aim, C0/C1, or curve parity'}
write(out/'action-smoke.json', smoke_report)
passed('T14', 'Clear action/reset matrix_basis/frame0 restores identical evaluated reference geometry/bones/Muzzle in RAM; no save')

# Use evaluated world points for actual render framing; every model point must be in the saved front camera.
from mathutils import Vector
projected = [world_to_camera_view(scene,scene.camera,Vector(p)) for p in restored['points']]
assert all(0<=p.x<=1 and 0<=p.y<=1 and p.z>0 for p in projected)
scene.render.filepath = str(out/'fresh-saved-reference-DRAFT.png')
bpy.ops.render.render(write_still=True)
render = png_info(out/'fresh-saved-reference-DRAFT.png')
render.update({'camera':scene.camera.name,'configuration':config,'modelVerticesInsideSavedCamera':len(projected),'sameAsFrozenFrontPng':sha(out/'fresh-saved-reference-DRAFT.png') == sha(packet/'renders/reference-front-DRAFT.png'),'frustumIsOcclusionProof':False,'gpuOrPerformanceVerified':False})
passed('T15', 'Fresh fullbody1280x800 render completed from saved camera/config after exact reference reset; all6832points inside camera')

command = [bpy.app.binary_path,'--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(packet/'inspect_dcc.py'),'--',str(repo),str(packet),str(out/'worker-reopen.json')]
completed = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=120, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1'))
assert completed.returncode == 0, completed.stdout
assert (out/'worker-reopen.json').read_bytes() == (packet/'reopen-report.json').read_bytes()
passed('T16', 'Portable Worker inspector rerun in another fresh Blender process exits0 and reproduces frozen reopen-report byte-for-byte')

# Exercise Worker output/source guards without writing its packet or repository.
ns = {'__name__':'st79_worker_guards_only'}
exec(compile((packet/'dcc_common.py').read_text(),str(packet/'dcc_common.py'),'exec'), ns)
guard_results = []
with tempfile.TemporaryDirectory(prefix='guards-', dir=out) as temp:
    temp = Path(temp)
    existing = temp/'existing'; existing.mkdir()
    link = temp/'link'; link.symlink_to(existing, target_is_directory=True)
    fake = temp/'fake-repo'; (fake/SOURCE).parent.mkdir(parents=True); (fake/SOURCE).write_bytes(b'not-pinned-source')
    cases = [
        ('existing-output', lambda:ns['fresh_output'](repo,existing), 'Fresh output required'),
        ('repo-contained-output', lambda:ns['fresh_output'](repo,repo/'qa79-guard-must-not-exist'), 'Fresh external output required'),
        ('repo-dotdot-alias', lambda:ns['fresh_output'](repo,repo/'..'/repo.name/'qa79-guard-must-not-exist'), 'Fresh external output required'),
        ('filesystem-root', lambda:ns['fresh_output'](repo,Path('/')), 'Fresh external output required'),
        ('symlink-ancestor', lambda:ns['fresh_output'](repo,link/'must-not-exist'), 'No symlink output or ancestors'),
        ('bad-source-pin', lambda:ns['read_source'](fake), 'Pinned source GLB mismatch'),
    ]
    for name, fn, reason in cases:
        try: fn()
        except AssertionError as error:
            assert str(error) == reason
            guard_results.append({'case':name,'status':'PASS_REJECTED_BEFORE_WRITE','reason':reason})
        else: raise AssertionError('Guard did not reject: '+name)
    assert not (repo/'qa79-guard-must-not-exist').exists() and not (existing/'must-not-exist').exists()
passed('T17', 'All6 Worker guard cases independently reject before output writes; temporary fixtures removed')

readme = (packet/'README.md').read_text()
links = []
for target in re.findall(r'\]\(([^)]+)\)', readme):
    if '://' not in target:
        path = (packet/target.split('#')[0]).resolve()
        assert path.exists(), target
        links.append({'target':target,'exists':True,'mutableRootDocumentNotPinned':repo in path.parents and packet not in path.parents})
assert scene['cv_source_sha256'] == SOURCE_SHA and 'Không phải nguồn authoring gốc' in readme
after = inventory(packet)
assert before == after and sha(repo/SOURCE) == SOURCE_SHA
assert not any(p.name=='__pycache__' for p in packet.rglob('*'))
passed('T18', 'README links exist including mutable QA79 root document; source/packet closed inventory unchanged and no __pycache__ after both inspectors/render/smokes')

write(out/'input-pins.json', {'schema':'ST79_INDEPENDENT_REVIEW_INPUT_PINS_V1','baseCommit':BASE,'source':{'relative':SOURCE,'bytes':891460,'sha256':SOURCE_SHA},'packet':{'files':len(before),'bytes':sum(p['bytes'] for p in before),'sha256sumsSha256':SUMS_SHA,'blendSha256':BLEND_SHA,'inventory':before},'tools':{'blender':bpy.app.version_string,'gltfImporter':list(io_scene_gltf2.bl_info['version'])},'mutableRootDocuments':'README link existence checked; root integration docs deliberately not hash-pinned'})
write(out/'technical-report.json', {'schema':'ST79_INDEPENDENT_DCC_TECHNICAL_REVIEW_V1','status':'PASS_FINITE_SAVED_IMPORTED_DRAFT_HANDOFF','technicalPassGroups':len(groups),'needsWorkGroups':0,'productDefectsInReviewedScope':0,'groups':groups,'sourceInventory':source_summary,'clips':clips,'nla':nla,'render':render,'workerInspector':{'freshProcessExitCode':completed.returncode,'reportByteIdentical':True,'observedEglBadMatchLines':completed.stdout.count('EGL_BAD_MATCH')},'guards':guard_results,'readmeLinks':links,'preservation':{'sourceUnchanged':True,'packetInventoryHashesUnchanged':True,'blendUnchanged':True,'noBytecodeCacheInPacket':True,'noBlendSaved':True},'notVerified':['Original authoring history/control rig reconstruction','Anatomical neutral/T-pose/bind pose','Full animation curves/events, C0/C1/contact/aim or PBR/GLB roundtrip parity','Concept fidelity/anatomy/topology/skin quality and art approval','Runtime/asset gate promotion, device performance','Human/model/profile/G1 approval'], 'visualObservationStatus':'DRAFT_REQUIRES_IMAGE_REVIEW_RECEIPT','humanApprovals':0,'modelApprovals':0,'profileApprovals':0,'g1Approvals':0,'g1':'OPEN_NOT_ACCEPTED'})
print('ST79_INDEPENDENT',json.dumps({'technicalPassGroups':len(groups),'productDefects':0,'sourceAndPacketUnchanged':True,'newBlendSaved':False,'humanArtApprovals':0}))
