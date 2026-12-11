"""Read-only ST86 phase1; source opens/static decode only, no poserun/copy/save."""
import sys
sys.dont_write_bytecode = True
import json
import runpy
import hashlib
from pathlib import Path
import bpy
import io_scene_gltf2
from mathutils import Matrix

repo, out, transient = map(Path, sys.argv[sys.argv.index('--') + 1:])
sys.path.insert(0, str(Path(__file__).resolve().parent))
import authoring_snapshot as snap
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
write = lambda p, x: Path(p).write_text(json.dumps(x, indent=2, allow_nan=False) + '\n')
startup = {'blender': bpy.app.version_string, 'python': sys.version.split()[0],
           'importer': list(io_scene_gltf2.bl_info['version']), 'fileLoaded': bool(bpy.data.filepath),
           'ids': {k: [x.name for x in getattr(bpy.data, k)] for k in ['actions', 'objects', 'scenes', 'meshes', 'armatures']}}
print(json.dumps({'startup': startup}), flush=True)
assert startup['blender'] == '4.3.2' and startup['importer'] == [4, 3, 47]
script = repo / '04-Dev-Plan/qa/ST-22-85/worker/static-preflight/static_bpy_preflight.py'
assert sha(script) == 'f00ee0abd68b779e49e7b5d94cdf10512bf2173d2942d61e581863d0807aea14'
args = sys.argv[:]
sys.argv = ['static_bpy_preflight.py', '--', str(repo), str(transient / 'static-bpy.json'), str(transient)]
try:
    ns = runpy.run_path(str(script))
finally:
    sys.argv = args
assert json.loads((transient / 'static-bpy.json').read_text()) == json.loads((script.parent / 'static-bpy-preflight.json').read_text())
rig = bpy.data.objects['Unit-K Rig']
s = bpy.context.scene
assert s.frame_current == 0 and s.frame_subframe == 0 and rig.animation_data.action is None
assert all(t.mute for t in rig.animation_data.nla_tracks)
assert all(p.matrix_basis == Matrix.Identity(4) for p in rig.pose.bones)
unsupported_absent = ['shape_keys', 'node_groups', 'curves', 'textures', 'libraries', 'fonts', 'metaballs',
                      'lattices', 'particles', 'hair_curves', 'pointclouds', 'volumes', 'grease_pencils']
coverage = {'requiredAbsentDomains': {k: len(getattr(bpy.data, k)) for k in unsupported_absent},
            'allIDLibraryOverrides': sum(x.override_library is not None for k in ['objects', 'actions', 'armatures', 'meshes', 'materials', 'collections', 'scenes'] for x in getattr(bpy.data, k)),
            'objectAndPoseConstraintCount': sum(len(o.constraints) + (sum(len(p.constraints) for p in o.pose.bones) if o.pose else 0) for o in bpy.data.objects),
            'nonRenderImages': [i.name for i in bpy.data.images if i.type != 'RENDER_RESULT'],
            'imageReadback': [{'name': i.name, 'type': i.type, 'source': i.source, 'filepath': i.filepath,
                               'packed': i.packed_file is not None, 'pixelCount': len(i.pixels)} for i in bpy.data.images],
            'objectModifierTypes': {o.name: [m.type for m in o.modifiers] for o in bpy.data.objects if o.modifiers},
            'materialNodeTypes': {m.name: [n.bl_idname for n in m.node_tree.nodes] if m.node_tree else [] for m in bpy.data.materials},
            'worldNodeTypes': {w.name: [n.bl_idname for n in w.node_tree.nodes] if w.node_tree else [] for w in bpy.data.worlds}}
assert all(n == 0 for n in coverage['requiredAbsentDomains'].values())
assert coverage['allIDLibraryOverrides'] == coverage['objectAndPoseConstraintCount'] == 0
assert not coverage['nonRenderImages'] and coverage['imageReadback'] == [
    {'name': 'Render Result', 'type': 'RENDER_RESULT', 'source': 'VIEWER', 'filepath': '', 'packed': False, 'pixelCount': 0}]
assert coverage['objectModifierTypes'] == {'Unit-K Skin': ['ARMATURE']}
save_schema = bpy.ops.wm.save_as_mainfile.get_rna_type().properties
save_options = {k: {'type': save_schema[k].type, 'default': save_schema[k].default}
                for k in ['check_existing', 'compress', 'relative_remap', 'copy']}
ids = lambda: {k: [(x.name, x.as_pointer()) for x in getattr(bpy.data, k)] for k in ['objects', 'actions', 'armatures', 'meshes', 'materials', 'images', 'collections', 'scenes', 'cameras', 'lights', 'texts', 'worlds']}
before = ids()
x = snap.snapshot()
assert ids() == before
assert len(x['actions']) == 11 and all(len(a['fcurves']) == 130 for a in x['actions'].values())
expected = json.loads((repo / '04-Dev-Plan/qa/ST-22-85/worker/results/bpy.json').read_text())
ad = {name: snap.digest(a) for name, a in x['actions'].items()}
assert ad == expected['originalActionsPerActionDigests']
assert snap.snapshot() == x and ids() == before
write(transient / 'source-authoring.json', x)
domains = {k: snap.digest(v) for k, v in x.items()}
write(out, {'status': 'PASS_STATIC_SOURCE_ONLY_NO_CANDIDATE', 'startup': startup,
            'staticST85RepeatExact': True, 'sourceAuthoringSchema': x['schema'],
            'sourceAuthoringDigest': snap.digest(x), 'domainDigests': domains,
            'originalActionsPerActionDigestsExactST85': ad,
            'sourceSavedState': {'frame': s.frame_current, 'subframe': s.frame_subframe,
                                 'activeAction': None, 'nlaTracks': len(rig.animation_data.nla_tracks),
                                 'allNlaMuted': True, 'identityPoseBases': True},
            'counts': {k: len(v) for k, v in x['inventory'].items()},
            'boundedCoverage': coverage,
            'saveAsReadOnlyAPISchema': save_options,
            'rawActionUsersAndDurableRefs': {a.name: {'users': a.users, 'useFakeUser': a.use_fake_user,
                  'activeObjectRefs': [o.name for o in bpy.data.objects if o.animation_data and o.animation_data.action == a],
                  'nlaStripRefs': [{'object': o.name, 'track': t.name, 'strip': st.name} for o in bpy.data.objects if o.animation_data
                                   for t in o.animation_data.nla_tracks for st in t.strips if st.action == a]} for a in bpy.data.actions},
            'sourceGLBSha256': sha(repo / ns['ns']['raw'].GLB),
            'sourceBlendSha256': sha(repo / ns['ns']['raw'].BLEND),
            'idsUnchangedWithinProcess': True,
            'scope': {'activeActionAssignments': 0, 'actionCopies': 0, 'posedMeshEvaluations': 0,
                      'saveOrExportCalls': 0, 'candidateCreated': False}})
print(json.dumps({'status': 'PASS_STATIC_SOURCE_ONLY_NO_CANDIDATE', 'authoringDigest': snap.digest(x)}))
