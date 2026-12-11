"""ST79 DCC handoff inspection helpers. Blender4.3.2; no GLB export."""
import hashlib
import json
import math
from pathlib import Path
import struct

SOURCE_REL = '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
SOURCE_SHA = 'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971'
BASE_COMMIT = '56b204cc151545d2e1f489631a60903d85529e4e'
BLEND_NAME = 'Unit-K-DCC-review-draft.blend'
MODEL_COLLECTION = 'ST79 IMPORTED MODEL - DRAFT'
REVIEW_COLLECTION = 'ST79 REVIEW CAMERAS - DRAFT'
STATUS = 'EDITABLE_DCC_IMPORT_DRAFT_NOT_ART_OR_RUNTIME_APPROVAL'


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()).hexdigest()


def write_json(path, value):
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + '\n')


def fresh_output(repo, output, is_dir=True):
    """Reject reused outputs, repo writes, filesystem root or symlink ancestors."""
    raw = Path(output).expanduser().absolute()
    for ancestor in [raw, *raw.parents]:
        assert not ancestor.is_symlink(), 'No symlink output or ancestors'
    raw = raw.resolve(strict=False)
    repo = Path(repo).resolve(strict=True)
    assert raw != Path(raw.anchor), 'Fresh external output required'
    assert raw != repo and repo not in raw.parents, 'Fresh external output required'
    assert not raw.exists(), 'Fresh output required'
    if is_dir:
        raw.mkdir(parents=True)
    else:
        assert raw.parent.is_dir(), 'Output parent must exist'
    return raw


def read_source(repo):
    path = Path(repo) / SOURCE_REL
    assert sha(path) == SOURCE_SHA, 'Pinned source GLB mismatch'
    raw = path.read_bytes()
    magic, version, length = struct.unpack_from('<III', raw)
    assert magic == 0x46546c67 and version == 2 and length == len(raw)
    jlength, jtype = struct.unpack_from('<II', raw, 12)
    assert jtype == 0x4e4f534a
    source = json.loads(raw[20:20+jlength])
    blength, btype = struct.unpack_from('<II', raw, 20+jlength)
    assert btype == 0x004e4942
    binary = raw[28+jlength:28+jlength+blength]
    assert len(binary) == blength
    return source, binary


def accessor(source, binary, index):
    a = source['accessors'][index]
    assert 'sparse' not in a
    view = source['bufferViews'][a['bufferView']]
    assert view.get('buffer', 0) == 0
    fmt, size = {5120:('b',1),5121:('B',1),5122:('h',2),5123:('H',2),5125:('I',4),5126:('f',4)}[a['componentType']]
    width = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    offset = view.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = view.get('byteStride', size*width)
    return [list(struct.unpack_from('<' + fmt*width, binary, offset+i*stride)) for i in range(a['count'])]


def source_inventory(source, binary):
    clips = []
    for clip in source['animations']:
        times = [x[0] for s in clip['samplers'] for x in accessor(source, binary, s['input'])]
        clips.append({'name':clip['name'],'durationSeconds':max(times)-min(times),'startSeconds':min(times),'endSeconds':max(times),'channels':len(clip['channels']),'samplerInterpolation':sorted(set(s.get('interpolation','LINEAR') for s in clip['samplers'])),'rawAnimationExtras':clip.get('extras',{})})
    primitives = [p for m in source['meshes'] for p in m['primitives']]
    return {'sourceRelative':SOURCE_REL,'sha256':SOURCE_SHA,'bytes':len((json.dumps(source)).encode()),'rawMeshRecords':len(source['meshes']),'primitives':len(primitives),'positionVertices':sum(source['accessors'][p['attributes']['POSITION']]['count'] for p in primitives),'triangles':sum(source['accessors'][p['indices']]['count']//3 for p in primitives),'skinJoints':[source['nodes'][i]['name'] for i in source['skins'][0]['joints']],'skinJointCount':len(source['skins'][0]['joints']),'materialRecords':len(source['materials']),'images':len(source.get('images',[])),'textures':len(source.get('textures',[])),'clips':clips,'sourceAxes':{'up':'+Y','bodyForward':'+Z','unit':'meter'}}


def matrix_rows(matrix):
    return [[float(x) for x in row] for row in matrix]


def action_content(action):
    return [{'path':f.data_path,'index':f.array_index,'extrapolation':f.extrapolation,'keys':[{'co':list(k.co),'interpolation':k.interpolation,'handleLeft':list(k.handle_left),'handleRight':list(k.handle_right),'handleLeftType':k.handle_left_type,'handleRightType':k.handle_right_type} for k in f.keyframe_points]} for f in action.fcurves]


def imported_content_fingerprints(objects, actions):
    """Compare authoring content before/after review setup; not glTF losslessness."""
    meshes = {}
    rigs = {}
    materials = {}
    for obj in objects:
        if obj.type == 'MESH':
            mesh = obj.data
            meshes[obj.name] = digest({'vertices':[list(v.co) for v in mesh.vertices],'normals':[list(v.normal) for v in mesh.vertices],'polygons':[{'vertices':list(p.vertices),'materialIndex':p.material_index,'smooth':p.use_smooth} for p in mesh.polygons],'vertexGroups':[{'index':v.index,'groups':[(g.group,g.weight) for g in v.groups]} for v in mesh.vertices],'uvLayers':{uv.name:[list(x.uv) for x in uv.data] for uv in mesh.uv_layers}})
        if obj.type == 'ARMATURE':
            rigs[obj.name] = digest([{'name':b.name,'parent':b.parent.name if b.parent else None,'head':list(b.head_local),'tail':list(b.tail_local),'matrix':matrix_rows(b.matrix_local),'deform':b.use_deform} for b in obj.data.bones])
        for slot in obj.material_slots:
            mat=slot.material
            if mat is not None:
                node_values=[]
                if mat.node_tree:
                    node_values=[{'type':n.bl_idname,'name':n.name,'inputs':{socket.name:list(socket.default_value) if hasattr(socket.default_value,'__len__') and not isinstance(socket.default_value,str) else socket.default_value for socket in n.inputs if hasattr(socket,'default_value') and not isinstance(socket.default_value, str) and not getattr(socket.default_value,'bl_rna',None)}} for n in mat.node_tree.nodes]
                materials[mat.name]=digest({'diffuse':list(mat.diffuse_color),'roughness':mat.roughness,'metallic':mat.metallic,'useNodes':mat.use_nodes,'nodes':node_values,'links':[(x.from_node.name,x.from_socket.name,x.to_node.name,x.to_socket.name) for x in mat.node_tree.links] if mat.node_tree else []})
    return {'modelMeshes':meshes,'armatureRestData':rigs,'materials':materials,'actions':{a.name:digest(action_content(a)) for a in actions}}


def model_objects(bpy):
    return list(bpy.data.collections[MODEL_COLLECTION].all_objects)


def reference_snapshot(bpy):
    scene = bpy.context.scene
    objects = model_objects(bpy)
    rigs = [o for o in objects if o.type == 'ARMATURE']
    meshes = [o for o in objects if o.type == 'MESH']
    actions = []
    for action in sorted(bpy.data.actions, key=lambda x:x.name):
        keys=[k for f in action.fcurves for k in f.keyframe_points]
        counts={mode:sum(k.interpolation==mode for k in keys) for mode in sorted(set(k.interpolation for k in keys))}
        actions.append({'name':action.name,'sourceClip':action.get('cv_source_clip'),'sourceDurationSeconds':action.get('cv_source_duration_seconds'),'sourceSamplerInterpolation':action.get('cv_source_interpolation'),'sourceAnimationExtras':json.loads(action.get('cv_source_animation_extras_json','{}')),'sourceStatus':action.get('cv_status'),'frameRange':list(action.frame_range),'fcurves':len(action.fcurves),'keyframePoints':len(keys),'interpolationCounts':counts,'useFakeUser':action.use_fake_user,'users':action.users,'contentSha256':digest(action_content(action))})
    bounds=[]
    evaluated_counts=[]
    depsgraph=bpy.context.evaluated_depsgraph_get()
    for obj in meshes:
        e=obj.evaluated_get(depsgraph);m=e.to_mesh()
        vertices=[e.matrix_world@v.co for v in m.vertices];bounds.extend(vertices)
        evaluated_counts.append({'name':obj.name,'vertices':len(m.vertices),'triangles':sum(len(p.vertices)-2 for p in m.polygons)})
        e.to_mesh_clear()
    bounds_min=[min(v[i] for v in bounds) for i in range(3)]
    bounds_max=[max(v[i] for v in bounds) for i in range(3)]
    helpers=[{'name':o.name,'type':o.type,'linkedToScene':o.name in scene.objects,'collections':[{'name':c.name,'hideRender':c.hide_render,'hideViewport':c.hide_viewport} for c in o.users_collection],'customShapeForBones':sorted(pb.name for rig in rigs for pb in rig.pose.bones if pb.custom_shape==o),'hideRender':o.hide_render,'vertices':len(o.data.vertices) if o.type=='MESH' else None,'triangles':sum(len(p.vertices)-2 for p in o.data.polygons) if o.type=='MESH' else None} for o in bpy.data.objects if o not in objects and o.type=='MESH']
    muzzle=bpy.data.objects['Muzzle']
    return {'schema':'ST79_DCC_SAVED_REFERENCE_SNAPSHOT_V1','status':STATUS,'unitSettings':{'system':scene.unit_settings.system,'lengthUnit':scene.unit_settings.length_unit,'scaleLength':scene.unit_settings.scale_length},'fps':scene.render.fps,'fpsBase':scene.render.fps_base,'frame':scene.frame_current,'subframe':scene.frame_subframe,'modelCollection':MODEL_COLLECTION,'modelObjects':[{'name':o.name,'type':o.type,'parent':o.parent.name if o.parent else None,'parentType':o.parent_type,'parentBone':o.parent_bone,'matrixWorld':matrix_rows(o.matrix_world)} for o in sorted(objects,key=lambda x:x.name)],'meshes':[{'name':o.name,'vertices':len(o.data.vertices),'polygons':len(o.data.polygons),'triangles':sum(len(p.vertices)-2 for p in o.data.polygons),'materialSlots':[s.name for s in o.material_slots],'vertexGroups':[g.name for g in o.vertex_groups],'armatureModifiers':[{'name':m.name,'object':m.object.name if m.object else None,'useVertexGroups':m.use_vertex_groups} for m in o.modifiers if m.type=='ARMATURE']} for o in meshes],'rigs':[{'name':o.name,'boneCount':len(o.data.bones),'boneNames':[b.name for b in o.data.bones],'posePosition':o.data.pose_position,'allMatrixBasisIdentity':all(max(abs(p.matrix_basis[i][j]-(1 if i==j else 0)) for i in range(4) for j in range(4))==0 for p in o.pose.bones),'activeAction':o.animation_data.action.name if o.animation_data and o.animation_data.action else None,'nlaTracks':[{'name':t.name,'mute':t.mute,'strips':[{'name':s.name,'action':s.action.name if s.action else None,'frameRange':[s.frame_start,s.frame_end],'actionFrameRange':[s.action_frame_start,s.action_frame_end]} for s in t.strips]} for t in o.animation_data.nla_tracks] if o.animation_data else [],'customShapeObjects':sorted(set(b.custom_shape.name for b in o.pose.bones if b.custom_shape))} for o in rigs],'actions':actions,'evaluatedMeshCounts':evaluated_counts,'referenceWorldBoundsBlender':{'min':bounds_min,'max':bounds_max},'muzzle':{'parent':muzzle.parent.name if muzzle.parent else None,'parentType':muzzle.parent_type,'parentBone':muzzle.parent_bone,'matrixWorld':matrix_rows(muzzle.matrix_world)},'otherMeshDatablocks':helpers,'nonRenderResultImages':len([i for i in bpy.data.images if i.type!='RENDER_RESULT']),'materialCount':len(bpy.data.materials),'contentFingerprints':imported_content_fingerprints(objects,list(bpy.data.actions)),'sourceMetadata':{'relative':scene.get('cv_source_relative'),'sha256':scene.get('cv_source_sha256'),'baseCommit':scene.get('cv_base_commit'),'displayPose':scene.get('cv_display_pose')},'reviewSetup':{'collection':REVIEW_COLLECTION,'objects':sorted(o.name for o in bpy.data.collections[REVIEW_COLLECTION].objects),'activeCamera':scene.camera.name if scene.camera else None,'engine':scene.render.engine,'resolution':[scene.render.resolution_x,scene.render.resolution_y,scene.render.resolution_percentage],'colorType':scene.display.shading.color_type,'lighting':scene.display.shading.light,'studioLight':scene.display.shading.studio_light,'viewTransform':scene.view_settings.view_transform},'artAccepted':False,'humanFeedbackCollected':False,'g1':'OPEN_NOT_ACCEPTED'}
