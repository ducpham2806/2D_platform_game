"""Check the new GLB family and preservation of every pre-existing module.

Run with Python 3 from any directory; only standard-library modules are needed.
The baseline is the source commit before this OWR batch, not a saved scratch file.
"""
import hashlib
import json
import math
from pathlib import Path
import struct
import subprocess

ROOT = Path(__file__).resolve().parents[3]
BASELINE = '4f16cfc'
MODEL = 'game/public/assets/prototype3d/verdant-scenery.glb'
NAMES = ('CableTray', 'JunctionCabinet', 'ServiceSupport')


def read_glb(raw):
    magic, version, length = struct.unpack_from('<III', raw)
    assert magic == 0x46546C67 and version == 2 and length == len(raw)
    json_length, json_type = struct.unpack_from('<II', raw, 12)
    assert json_type == 0x4E4F534A
    document = json.loads(raw[20:20 + json_length])
    bin_length, bin_type = struct.unpack_from('<II', raw, 20 + json_length)
    assert bin_type == 0x004E4942
    binary = raw[28 + json_length:]
    assert len(binary) == bin_length
    assert not any('uri' in buffer for buffer in document['buffers'])
    return document, binary


def accessor_payload(document, binary, index):
    accessor = document['accessors'][index]
    view = document['bufferViews'][accessor['bufferView']]
    size = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}[accessor['componentType']]
    components = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[accessor['type']]
    start = view.get('byteOffset', 0) + accessor.get('byteOffset', 0)
    width = size * components
    stride = view.get('byteStride', width)
    data = b''.join(binary[start + row * stride:start + row * stride + width]
                    for row in range(accessor['count']))
    assert len(data) == accessor['count'] * width
    fields = ('componentType', 'type', 'count', 'normalized')
    return {key: accessor[key] for key in fields if key in accessor}, data


def children(document, node):
    return [document['nodes'][index]['name'] for index in node.get('children', [])]


def triangle_count(document):
    return sum(document['accessors'][primitive['indices']]['count'] // 3
               for mesh in document['meshes'] for primitive in mesh['primitives'])


old_bytes = subprocess.check_output(['git', 'show', BASELINE + ':' + MODEL], cwd=ROOT)
new_bytes = (ROOT / MODEL).read_bytes()
old, old_binary = read_glb(old_bytes)
new, new_binary = read_glb(new_bytes)
old_nodes = {node['name']: node for node in old['nodes']}
new_nodes = {node['name']: node for node in new['nodes']}
issues = []

for name, node in old_nodes.items():
    other = new_nodes.get(name)
    if other is None:
        issues.append(name + ': missing node')
        continue
    for key in ('matrix', 'translation', 'rotation', 'scale'):
        if node.get(key) != other.get(key):
            issues.append(name + ': changed transform ' + key)
    if children(old, node) != children(new, other):
        issues.append(name + ': changed children or moving-part pivots')
    if 'mesh' not in node:
        continue
    before = old['meshes'][node['mesh']]['primitives']
    after = new['meshes'][other['mesh']]['primitives']
    if len(before) != len(after):
        issues.append(name + ': changed primitive count')
        continue
    for a, b in zip(before, after):
        if old['materials'][a['material']] != new['materials'][b['material']]:
            issues.append(name + ': changed material parameters')
        if set(a['attributes']) != set(b['attributes']):
            issues.append(name + ': changed attribute names')
            continue
        for attribute in ['indices', *a['attributes']]:
            ai = a['indices'] if attribute == 'indices' else a['attributes'][attribute]
            bi = b['indices'] if attribute == 'indices' else b['attributes'][attribute]
            if accessor_payload(old, old_binary, ai) != accessor_payload(new, new_binary, bi):
                issues.append(name + ': changed geometry bytes ' + attribute)


def describe_module(node):
    mesh = new['meshes'][node['mesh']]
    triangles = sum(new['accessors'][part['indices']]['count'] // 3 for part in mesh['primitives'])
    bounds = [(new['accessors'][part['attributes']['POSITION']]['min'],
               new['accessors'][part['attributes']['POSITION']]['max'])
              for part in mesh['primitives']]
    return {
        'triangles': triangles,
        'mesh_primitives': len(mesh['primitives']),
        'local_min_glb_xyz': [min(bound[0][axis] for bound in bounds) for axis in range(3)],
        'local_max_glb_xyz': [max(bound[1][axis] for bound in bounds) for axis in range(3)],
        'materials': [new['materials'][part['material']]['name'] for part in mesh['primitives']],
    }


modules = {name: describe_module(new_nodes[name]) for name in NAMES}
assert not issues, issues
assert not new.get('textures'), 'Solid-color family must not add image textures'
assert len(old['materials']) == len(new['materials']), 'Reuse existing service materials'
assert len(new_bytes) - len(old_bytes) <= 200 * 1024
assert sum(module['triangles'] for module in modules.values()) <= 1800

for name, stats in modules.items():
    assert abs(stats['local_min_glb_xyz'][1]) < 1e-6, name + ': lost ground/flange anchor'
    node = new_nodes[name]
    assert node.get('scale', [1, 1, 1]) == [1, 1, 1], name + ': unapplied scale'
    for primitive in new['meshes'][node['mesh']]['primitives']:
        _, position_bytes = accessor_payload(new, new_binary, primitive['attributes']['POSITION'])
        positions = list(struct.iter_unpack('<fff', position_bytes))
        assert all(math.isfinite(number) for point in positions for number in point)
        descriptor, index_bytes = accessor_payload(new, new_binary, primitive['indices'])
        index_format = {5121: '<B', 5123: '<H', 5125: '<I'}[descriptor['componentType']]
        indices = [index[0] for index in struct.iter_unpack(index_format, index_bytes)]
        assert all(0 <= index < len(positions) for index in indices)
        for a, b, c in zip(indices[::3], indices[1::3], indices[2::3]):
            pa, pb, pc = positions[a], positions[b], positions[c]
            u = [pb[axis] - pa[axis] for axis in range(3)]
            v = [pc[axis] - pa[axis] for axis in range(3)]
            cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2],
                     u[0] * v[1] - u[1] * v[0]]
            assert sum(value * value for value in cross) > 1e-16, name + ': degenerate triangle'

result = {
    'baseline': BASELINE,
    'blender': '4.3.2',
    'exporter': new['asset']['generator'],
    'old_bytes': len(old_bytes),
    'new_bytes': len(new_bytes),
    'added_bytes': len(new_bytes) - len(old_bytes),
    'old_triangles': triangle_count(old),
    'new_triangles': triangle_count(new),
    'added_triangles': sum(module['triangles'] for module in modules.values()),
    'sha256': hashlib.sha256(new_bytes).hexdigest(),
    'old_nodes_checked': len(old_nodes),
    'old_geometry_accessor_payloads_and_materials_unchanged': not issues,
    'preservation_issues': issues,
    'new_modules': modules,
}
output = Path(__file__).resolve().parent / 'technical-report.json'
output.write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result, indent=2))
