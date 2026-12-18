"""ST86 data-only canonical authoring snapshot; no assignment/copy/evaluation/save.

Action serialization deliberately matches the pinned ST85 writable-RNA serializer.
Other domains retain writable RNA plus explicit persistent readonly topology/rest data.
Pointers are typed names, never addresses. Derived evaluation/UI session state is separate.
"""
import hashlib
import json
import struct
import bpy


def digest(x):
    return hashlib.sha256(json.dumps(x, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()).hexdigest()


def value(v):
    if isinstance(v, (str, bool, int, float)) or v is None:
        return v
    if isinstance(v, bpy.types.ID):
        return {'idType': v.bl_rna.identifier, 'name': v.name}
    if hasattr(v, 'bl_rna'):
        return {'structType': v.bl_rna.identifier, 'name': getattr(v, 'name', None)}
    if hasattr(v, 'items'):
        return {k: value(w) for k, w in v.items()}
    try:
        return [value(x) for x in v]
    except TypeError:
        raise TypeError('Unsupported snapshot value ' + type(v).__name__)


def props(x, skip=()):
    d = {}
    for p in x.bl_rna.properties:
        if p.identifier in skip or p.is_readonly or p.type == 'COLLECTION':
            continue
        d[p.identifier] = value(getattr(x, p.identifier))
    return d


def custom(x):
    try:
        pairs = list(x.items())
    except TypeError:
        return None  # This RNA type does not support IDProperties, not an omitted IDProperty.
    return {k: value(v) for k, v in pairs}


def custom_ui(x):
    # Explicit property UI metadata is authored content; do not drop it.
    try:
        keys = list(x.keys())
    except TypeError:
        return None
    out = {}
    for k in keys:
        try:
            out[k] = value(x.id_properties_ui(k).as_dict())
        except TypeError:
            out[k] = None  # Group-valued IDProperties have no UI-data API.
    return out


def key(k):
    d = props(k)
    d['coPackedFloat32'] = struct.pack('<2f', *k.co).hex()
    return d


def curve(f):
    return {'properties': props(f), 'groupName': f.group.name if f.group else None,
            'keys': [key(k) for k in f.keyframe_points],
            'samples': [list(p.co) for p in f.sampled_points],
            'modifiers': [props(m) for m in f.modifiers]}


def action(x):
    return {'properties': props(x, ('pose_markers', 'library', 'override_library', 'asset_data', 'animation_data')),
            'custom': custom(x), 'groups': [props(g) for g in x.groups],
            'fcurves': [curve(f) for f in x.fcurves]}


def row(x, skip=()):
    return {'type': x.bl_rna.identifier, 'properties': props(x, skip),
            'custom': custom(x), 'customUI': custom_ui(x)}


def animation(x):
    ad = getattr(x, 'animation_data', None)
    if ad is None:
        return None
    return {'properties': props(ad), 'drivers': [curve(f) for f in ad.drivers],
            'nlaTracks': [{'properties': props(t), 'strips': [strip(s) for s in t.strips]} for t in ad.nla_tracks]}


def strip(s):
    return {'properties': props(s), 'fcurves': [curve(f) for f in s.fcurves],
            'modifiers': [props(m) for m in s.modifiers], 'strips': [strip(t) for t in s.strips]}


def nodes(nt):
    if nt is None:
        return None
    return {'properties': props(nt), 'custom': custom(nt), 'customUI': custom_ui(nt),
            'nodes': [{**row(n), 'inputs': [row(s) for s in n.inputs], 'outputs': [row(s) for s in n.outputs],
                       'colorRamp': None if not hasattr(n, 'color_ramp') else {
                           'properties': props(n.color_ramp), 'elements': [props(e) for e in n.color_ramp.elements]}}
                      for n in nt.nodes],
            'links': [{'fromNode': l.from_node.name, 'fromSocket': l.from_socket.identifier,
                       'toNode': l.to_node.name, 'toSocket': l.to_socket.identifier,
                       'properties': props(l)} for l in nt.links],
            'animation': animation(nt)}


def snapshot():
    # No evaluated_get, depsgraph, frame_set, setters or operators in this function.
    d = {'schema': 'ST86_SOURCE_AUTHORING_CANONICAL_V1'}
    d['actions'] = {a.name: action(a) for a in bpy.data.actions}
    d['actionExtraAuthored'] = {a.name: {'customUI': custom_ui(a), 'poseMarkers': [props(m) for m in a.pose_markers]} for a in bpy.data.actions}
    d['objects'] = {o.name: {**row(o, ('matrix_world', 'matrix_local', 'dimensions', 'bound_box')),
                           'animation': animation(o), 'modifiers': [row(m) for m in o.modifiers],
                           'constraints': [row(c) for c in o.constraints],
                           'vertexGroups': [props(g) for g in o.vertex_groups],
                           'materialSlots': [props(s) for s in o.material_slots],
                           'pose': None if o.pose is None else {'properties': props(o.pose),
                               'bones': {p.name: {**row(p, ('matrix', 'matrix_channel', 'head', 'tail', 'length')),
                                                'constraints': [row(c) for c in p.constraints]} for p in o.pose.bones}}}
                    for o in bpy.data.objects}
    d['meshes'] = {m.name: {**row(m), 'vertices': [{**props(v), 'groups': [[g.group, g.weight] for g in v.groups]} for v in m.vertices],
                          'edges': [{**props(e), 'vertices': list(e.vertices)} for e in m.edges],
                          'loops': [{'vertexIndex': l.vertex_index, 'edgeIndex': l.edge_index, 'properties': props(l)} for l in m.loops],
                          'polygons': [{**props(p), 'vertices': list(p.vertices), 'loopStart': p.loop_start, 'loopTotal': p.loop_total} for p in m.polygons],
                          'attributes': [{'properties': props(a), 'dataType': a.data_type, 'domain': a.domain,
                                          'data': [props(v) for v in a.data]} for a in m.attributes],
                          'uvLayers': [{'properties': props(u), 'data': [props(v) for v in u.data]} for u in m.uv_layers],
                          'colorAttributes': [{'properties': props(a), 'dataType': a.data_type, 'domain': a.domain,
                                               'data': [props(v) for v in a.data]} for a in m.color_attributes],
                          'materials': [value(v) for v in m.materials], 'animation': animation(m),
                          'shapeKeys': value(m.shape_keys)} for m in bpy.data.meshes}
    d['armatures'] = {a.name: {**row(a), 'bones': {b.name: {**row(b), 'headLocal': list(b.head_local),
                                 'tailLocal': list(b.tail_local), 'matrixLocal': value(b.matrix_local),
                                 'collections': [c.name for c in b.collections]} for b in a.bones},
                             'collections': [row(c) for c in a.collections_all], 'animation': animation(a)} for a in bpy.data.armatures}
    d['materials'] = {m.name: {**row(m), 'nodes': nodes(m.node_tree), 'animation': animation(m)} for m in bpy.data.materials}
    d['collections'] = {c.name: {**row(c), 'objects': [o.name for o in c.objects], 'children': [v.name for v in c.children]} for c in bpy.data.collections}
    d['scenes'] = {s.name: {**row(s), 'render': props(s.render), 'unitSettings': props(s.unit_settings),
                          'viewSettings': props(s.view_settings), 'display': props(s.display), 'shading': props(s.display.shading),
                          'world': value(s.world), 'animation': animation(s), 'nodes': nodes(s.node_tree),
                          'rootCollection': {**row(s.collection), 'objects': [o.name for o in s.collection.objects],
                                             'children': [c.name for c in s.collection.children]},
                          'viewLayers': [{**props(v), 'layerCollection': layer(v.layer_collection)} for v in s.view_layers]}
                   for s in bpy.data.scenes}
    d['worlds'] = {w.name: {**row(w), 'nodes': nodes(w.node_tree), 'animation': animation(w)} for w in bpy.data.worlds}
    for kind in ['cameras', 'lights', 'images', 'textures', 'curves', 'node_groups']:
        d[kind] = {x.name: {**row(x), 'animation': animation(x)} for x in getattr(bpy.data, kind)}
    d['texts'] = {t.name: {**row(t), 'content': t.as_string()} for t in bpy.data.texts}
    d['inventory'] = {k: [x.name for x in getattr(bpy.data, k)] for k in
                      ['objects', 'actions', 'armatures', 'meshes', 'materials', 'images', 'collections', 'scenes', 'cameras', 'lights', 'texts', 'worlds', 'textures', 'curves', 'node_groups']}
    return d


def layer(x):
    return {'properties': props(x), 'collection': value(x.collection), 'children': [layer(c) for c in x.children]}
