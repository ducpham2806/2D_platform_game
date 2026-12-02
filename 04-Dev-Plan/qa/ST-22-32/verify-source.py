"""Check source mesh topology; run with the saved scenery .blend open in Blender."""
import json
import math
from pathlib import Path

import bpy
import bmesh

result = {}
for name in ('CableTray', 'JunctionCabinet', 'ServiceSupport'):
    obj = bpy.data.objects[name]
    mesh = obj.data
    assert not mesh.validate(verbose=False), name + ': invalid source mesh'
    assert tuple(obj.scale) == (1, 1, 1), name + ': unapplied scale'
    assert not obj.modifiers, name + ': unexpected runtime modifier'
    assert all(math.isfinite(n) for v in mesh.vertices for n in v.co)
    edit = bmesh.new()
    edit.from_mesh(mesh)
    nonmanifold = sum(not edge.is_manifold for edge in edit.edges)
    degenerate = sum(face.calc_area() < 1e-10 for face in edit.faces)
    assert nonmanifold == 0, name + ': nonmanifold source edges'
    assert degenerate == 0, name + ': degenerate source faces'
    volume = edit.calc_volume(signed=True)
    assert volume > 0, name + ': inverted component normals'
    edit.free()
    mesh.calc_loop_triangles()
    result[name] = {
        'triangles': len(mesh.loop_triangles),
        'nonmanifold_edges': nonmanifold,
        'degenerate_faces': degenerate,
        'signed_volume': volume,
        'uvs': 'not used: solid PBR material colors, no image textures',
        'collision': 'none: scenery placement outside gameplay bounds',
        'lod': 'single low-poly mesh; instancing is handled by runtime',
    }
path = Path(__file__).resolve().parent / 'source-report.json'
path.write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result, indent=2))
