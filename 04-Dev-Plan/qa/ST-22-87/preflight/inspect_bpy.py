"""Inspect exporter RNA and frozen candidate data; never export, save, assign or pose."""
import sys
sys.dont_write_bytecode = True
from pathlib import Path
import hashlib
import importlib.util
import json
import bpy
import io_scene_gltf2


def write(path, value):
    Path(path).write_text(json.dumps(value, indent=2, allow_nan=False) + '\n')


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()).hexdigest()


def plain(value):
    if isinstance(value, set):
        return sorted(value)
    if isinstance(value, (bool, int, float, str)) or value is None:
        return value
    return list(value)


def main(repo, package, output):
    repo, package, output = [Path(p) for p in (repo, package, output)]
    config = json.loads((package / 'clip-map.json').read_text())
    proposal = json.loads((package / 'proposed-settings.json').read_text())
    try:
        operator = bpy.ops.export_scene.gltf.get_rna_type()
        registration = 'ALREADY_REGISTERED'
    except RuntimeError:
        io_scene_gltf2.register()
        operator = bpy.ops.export_scene.gltf.get_rna_type()
        registration = 'REGISTERED_IN_MEMORY_ONLY_NO_PREFERENCES_SAVE'
    properties = {}
    for prop in operator.properties:
        if prop.identifier == 'rna_type':
            continue
        row = {'type': prop.type, 'readonly': prop.is_readonly, 'description': prop.description}
        if prop.type == 'ENUM':
            row['items'] = [{'id': item.identifier, 'description': item.description} for item in prop.enum_items]
        if prop.identifier == 'export_format':
            row['items'] = [{'id': item[0], 'description': item[2]} for item in io_scene_gltf2.get_format_items(None, bpy.context)]
            row['enumResolution'] = 'Installed get_format_items callback; RNA enum_items is empty for this dynamic property'
            row['defaultResolution'] = 'NOT_RESOLVED_NO_OPERATOR_INSTANCE; installed class declares raw default index0'
        elif hasattr(prop, 'default') and not getattr(prop, 'is_array', False):
            row['default'] = plain(prop.default)
        if prop.type in ['INT', 'FLOAT']:
            row.update(minimum=prop.hard_min, maximum=prop.hard_max)
        properties[prop.identifier] = row
    checked = []
    for name, value in proposal['settings'].items():
        assert name in properties, 'Unsupported proposed option: ' + name
        prop = properties[name]
        assert not prop['readonly']
        kind = prop['type']
        if kind == 'BOOLEAN':
            assert type(value) is bool, name
        elif kind == 'INT':
            assert type(value) is int and prop['minimum'] <= value <= prop['maximum'], name
        elif kind == 'ENUM':
            assert value in [item['id'] for item in prop['items']], name
        elif kind == 'STRING':
            assert isinstance(value, str), name
        else:
            raise AssertionError('Unimplemented proposal property type: ' + name)
        checked.append(name)
    write(output / 'operator-rna.json', {'blender': bpy.app.version_string, 'embeddedPython': sys.version.split()[0],
          'gltfExporterVersion': list(io_scene_gltf2.bl_info['version']), 'registration': registration,
          'exportOperatorInvocations': 0, 'checkedProposedOptions': checked, 'properties': properties})

    candidate = repo / config['candidate']['path']
    bpy.ops.wm.open_mainfile(filepath=str(candidate), load_ui=False, use_scripts=False)
    helper = repo / '04-Dev-Plan/qa/ST-22-86/worker/authoring_snapshot.py'
    spec = importlib.util.spec_from_file_location('st86_readonly_action_properties', helper)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    actions = {action.name: module.digest(module.action(action)) for action in bpy.data.actions}
    expected = json.loads((repo / '04-Dev-Plan/qa/ST-22-86/worker/results/report.json').read_text())['persistence']['all12ActionDigests']
    assert actions == expected and len(actions) == 12
    objects = {name: bpy.data.objects.get(name) for name in config['selectedObjects']}
    assert all(objects.values())
    assert [objects[name].type for name in config['selectedObjects']] == ['ARMATURE', 'MESH', 'EMPTY']
    rig = objects['Unit-K Rig']
    action = bpy.data.actions['Unit-K.Shoot.ZeroTangent.DRAFT']
    active_refs = [obj.name for obj in bpy.data.objects if obj.animation_data and obj.animation_data.action == action]
    strip_refs = [{'object': obj.name, 'track': track.name, 'strip': strip.name}
                  for obj in bpy.data.objects if obj.animation_data for track in obj.animation_data.nla_tracks
                  for strip in track.strips if strip.action == action]
    assert action.use_fake_user and action.users == 1 and not active_refs and not strip_refs
    assert rig.animation_data.action is None and len(rig.animation_data.nla_tracks) == 11
    assert all(track.mute for track in rig.animation_data.nla_tracks)
    scene = bpy.context.scene
    assert scene.frame_current == 0 and scene.frame_subframe == 0 and scene.render.fps == 24 and scene.render.fps_base == 1
    identity = all(float(bone.matrix_basis[i][j]) == float(i == j)
                   for bone in rig.pose.bones for i in range(4) for j in range(4))
    assert identity and len(rig.pose.bones) == 13
    rows = config['fullSourceClipMapping']
    assert len(rows) == 11 and len({row['clip'] for row in rows}) == 11
    assert all(row['action'] in actions for row in rows)
    assert [row['clip'] for row in rows if row['selectedForProposedFirstExport']] == config['selectedClips'] == ['Shoot']
    assert not any(row['action'] == 'Shoot_Unit-K Rig' for row in rows)
    after = {item.name: module.digest(module.action(item)) for item in bpy.data.actions}
    assert after == actions
    write(output / 'source.json', {'status': 'PASS_READONLY_SOURCE_AND_CLIP_MAPPING', 'candidateSha256': config['candidate']['sha256'],
          'candidateBytes': candidate.stat().st_size, 'actionDigestsExact86': actions, 'sourceClipRows': len(rows),
          'selectedClipCount': 1, 'selectedAction': action.name, 'newActionCurveCount': len(action.fcurves),
          'newActionFakeUser': action.use_fake_user, 'newActionRawUsers': action.users, 'activeActionRefs': active_refs,
          'nlaStripRefs': strip_refs, 'opening': {'frame': scene.frame_current, 'subframe': scene.frame_subframe,
          'fps': scene.render.fps, 'fpsBase': scene.render.fps_base, 'activeAction': None,
          'mutedNlaTracks': len(rig.animation_data.nla_tracks), 'identityPoseBases': len(rig.pose.bones)},
          'selectedObjectPlan': [{'name': name, 'type': obj.type} for name, obj in objects.items()],
          'muzzle': {'parent': objects['Muzzle'].parent.name, 'parentBone': objects['Muzzle'].parent_bone},
          'actionsUnchangedWithinProcess': after == actions, 'actionAssignmentsCopiesRenamesFrameSetsExportsSaves': 0,
          'scope': 'Action properties helper is shared pinned ST86 code; root self-check, no independent review or posed evaluation.'})


if __name__ == '__main__':
    main(*sys.argv[sys.argv.index('--') + 1:])
