"""Blender background capture. Reuse the source mapping and reset convention from ST91."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

sys.dont_write_bytecode = True
repo, tmp = map(Path, sys.argv[sys.argv.index('--') + 1:-1])
qa = repo / '04-Dev-Plan/qa'
sys.path.insert(0, str(qa / 'ST-22-86/worker'))
import bpy_common as common
import authoring_snapshot as snap

base = common.read(qa / 'ST-22-91/worker/results/source/bpy.json')
candidate = repo / '05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/Unit-K-Shoot-ZeroTangent-draft.blend'
assert common.sha(candidate) == base['candidateSha256']
bpy.ops.wm.open_mainfile(filepath=str(candidate), load_ui=False, use_scripts=False)
before = snap.snapshot()
assert snap.digest(before) == base['sourceCanonicalDigest']
opening = common.opening()
scene = bpy.context.scene
rig = bpy.data.objects['Unit-K Rig']
fps = scene.render.fps / scene.render.fps_base
assert fps == 24
actions = {r['clip']: r['sourceAction'] for r in base['clipMap']}
# Blender 4.3.2 glTF exporter tree.py (bone basis) and joints.py (Y-up).
basis = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))


def local_rotation(bone):
    parent = bone.parent.matrix @ basis if bone.parent else Matrix.Identity(4)
    local = parent.inverted() @ (bone.matrix @ basis)
    q = local.decompose()[1]
    return [q.x, q.z, -q.y, q.w]


def capture(seconds):
    frame = seconds * fps
    scene.frame_set(math.floor(frame), subframe=frame % 1)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    actual = (scene.frame_current + scene.frame_subframe) / fps
    bones = rig.evaluated_get(dg).pose.bones
    assert bones['Arm.L'].parent.name == 'Spine'
    return dict(t=actual, q=local_rotation(bones['Arm.L']))


times = common.read(tmp / 'times.json')
rows, samples = [], []
try:
    for obj in scene.objects:
        if obj.animation_data:
            obj.animation_data.action = None
            for track in obj.animation_data.nla_tracks:
                track.mute = True
    for bone in rig.pose.bones:
        bone.matrix_basis.identity()
    scene.frame_set(0, subframe=0)
    bpy.context.view_layer.update()
    ad = rig.animation_data
    ad.action = bpy.data.actions[actions['Land']]
    ad.action_influence = 1
    ad.action_blend_type = 'REPLACE'
    for i, t in enumerate(times):
        side = {'0': capture(t)}
        for direction in (-1, 1):
            if 0 <= i + direction < len(times):
                span = times[i + direction] - t
                for step in (1, 2, 4):
                    side[str(direction * step)] = capture(t + span * step / 100)
        samples.append(side)
    for i, (a, b) in enumerate(zip(times, times[1:])):
        for pct in ((9, 27, 47, 67, 91) if sys.argv[-1] == 'direction' else (13, 29, 50, 73, 89)):
            pose = capture(a + (b - a) * pct / 100)
            assert a < pose['t'] < b
            rows.append(dict(interval=i, pct=pct, **pose))
    clocks = [pt['t'] for side in samples for pt in side.values()]
    assert len(set(clocks + [r['t'] for r in rows])) == 897 + 640
finally:
    for state in opening['objectAnimation']:
        ad = bpy.data.objects[state['name']].animation_data
        ad.action = bpy.data.actions.get(state['action']) if state['action'] else None
        ad.action_influence = state['influence']
        ad.action_blend_type = state['blend']
        for track, mute in zip(ad.nla_tracks, state['nlaMutes'], strict=True):
            track.mute = mute
    for bone in rig.pose.bones:
        bone.matrix_basis = Matrix(opening['basis'][bone.name])
    scene.frame_set(opening['frame'], subframe=opening['subframe'])
    assert common.opening() == opening and snap.digest(snap.snapshot()) == snap.digest(before)
    assert common.sha(candidate) == base['candidateSha256']
common.write(tmp / 'source.json', dict(rows=rows, samples=samples, blender=bpy.app.version_string))
