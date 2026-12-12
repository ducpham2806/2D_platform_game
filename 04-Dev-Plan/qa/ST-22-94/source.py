"""Blender background capture. Reuse the source mapping and reset convention from ST91."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

sys.dont_write_bytecode = True
repo, tmp = map(Path, sys.argv[sys.argv.index('--') + 1:])
qa = repo / '04-Dev-Plan/qa'
sys.path.insert(0, str(qa / 'ST-22-86/worker'))
import bpy_common as common
import authoring_snapshot as snap

base = common.read(qa / 'ST-22-91/worker/results/source/bpy.json')
intervals = common.read(qa / 'ST-22-91/open-sign-intervals.json')['rows']
candidate = repo / '05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/Unit-K-Shoot-ZeroTangent-draft.blend'
assert common.sha(candidate) == base['candidateSha256']
bpy.ops.wm.open_mainfile(filepath=str(candidate), load_ui=False, use_scripts=False)
before = snap.snapshot()
assert snap.digest(before) == base['sourceCanonicalDigest']
opening = common.opening()
scene = bpy.context.scene
rig = bpy.data.objects['Unit-K Rig']
model = bpy.data.objects['Unit-K Skin']
socket = bpy.data.objects['Muzzle']
fps = scene.render.fps / scene.render.fps_base
assert fps == 24
actions = {r['clip']: r['sourceAction'] for r in base['clipMap']}
triangles = sorted((model.material_slots[p.material_index].material.name, *sorted(p.vertices))
                   for p in model.data.polygons)


# Blender 4.3.2 glTF exporter tree.py (bone basis) and joints.py (Y-up).
basis = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))


def local_rotation(bone):
    parent = bone.parent.matrix @ basis if bone.parent else Matrix.Identity(4)
    local = parent.inverted() @ (bone.matrix @ basis)
    q = local.decompose()[1]
    return [q.x, q.z, -q.y, q.w]


def capture(clip, seconds, key):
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
    ad.action = bpy.data.actions[actions[clip]]
    ad.action_influence = 1
    ad.action_blend_type = 'REPLACE'
    frame = seconds * fps
    scene.frame_set(math.floor(frame), subframe=frame % 1)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    ev = model.evaluated_get(dg)
    mesh = ev.to_mesh()
    try:
        assert len(mesh.vertices) == 6832
        assert sorted((model.material_slots[p.material_index].material.name, *sorted(p.vertices))
                      for p in mesh.polygons) == triangles
        points = [list(ev.matrix_world @ v.co) for v in mesh.vertices]
        common.write(tmp / (key + '-B-points.json'), points)
    finally:
        ev.to_mesh_clear()
    actual = (scene.frame_current + scene.frame_subframe) / fps
    bones = rig.evaluated_get(dg).pose.bones
    assert bones['Thigh.R'].parent.name == 'Pelvis' and bones['Pelvis'].parent is None
    rotations = {name: local_rotation(bones[name]) for name in ('Pelvis', 'Thigh.R')}
    return dict(rotations=rotations, rowId=key, clipName=clip, clock=dict(requestedSeconds=seconds, actualSeconds=actual),
                muzzleOrigin=list(socket.evaluated_get(dg).matrix_world.translation))


rows = []
try:
    lo, hi = intervals[1]['seconds']
    for sample in common.read(qa / 'ST-22-92/results.json')['rows']:
        if sample['rowId'].startswith('1-'):
            row = capture('Jump', sample['clock']['requestedSeconds'], sample['rowId'])
            assert row['clock'] == sample['clock'] and lo < row['clock']['actualSeconds'] < hi
            assert row['muzzleOrigin'] == sample['muzzleOrigin']
            rows.append(row)
    assert len(rows) == 5
    for pct in (12.5, 25, 37.5, 45, 55, 62.5, 87.5):
        rows.append(capture('Jump', lo+(hi-lo)*pct/100, f'new-{pct}'))
    ends = []
    for side in ((0, 2, 4), (100, 98, 96)):
        ends.append([capture('Jump', lo+(hi-lo)*pct/100, f'end-{pct}') for pct in side])
    assert len({r['clock']['actualSeconds'] for r in rows + ends[0] + ends[1]}) == 18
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
common.write(tmp / 'source.json', dict(rows=rows, ends=ends, blender=bpy.app.version_string))
