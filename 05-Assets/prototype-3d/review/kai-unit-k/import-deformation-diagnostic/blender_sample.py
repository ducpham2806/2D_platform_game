"""Read saved blend without reimport/save; explicit importer-derived vertex mapping."""
import sys, os, math, json, struct, hashlib
sys.dont_write_bytecode=True
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import common as c
import bpy, io_scene_gltf2
from mathutils import Matrix
from collections import Counter

repo,out,tmp=map(Path,sys.argv[sys.argv.index('--')+1:]); plan=c.read(out/'plan.json');source=c.read(out/'source.json')
assert c.sha(repo/c.GLB)==plan['sourcePins']['glbSha256'] and c.sha(repo/c.BLEND)==plan['sourcePins']['blendSha256']
assert bpy.app.version_string=='4.3.2' and io_scene_gltf2.bl_info['version']==(4,3,47)
bpy.ops.wm.open_mainfile(filepath=str(repo/c.BLEND),load_ui=False)
scene=bpy.context.scene; j,b=c.raw(repo)
rigs=[o for o in scene.objects if o.type=='ARMATURE'];assert len(rigs)==1;rig=rigs[0]
models=[o for o in scene.objects if o.type=='MESH' and any(m.type=='ARMATURE' and m.object==rig for m in o.modifiers)];assert len(models)==1;model=models[0]
objects=list(bpy.data.collections['ST79 IMPORTED MODEL - DRAFT'].all_objects)
socket=bpy.data.objects['Muzzle']
assert (len(model.data.vertices),len(model.data.polygons),len(rig.data.bones),len(model.material_slots))==(6832,3626,13,6)
assert scene.render.fps==24 and scene.render.fps_base==1
def mat(m):return [[float(x) for x in row] for row in m]
def pack(vs):return struct.pack('<'+'d'*len(vs),*vs)
def worldpoints():
    dg=bpy.context.evaluated_depsgraph_get();dg.update();e=model.evaluated_get(dg);m=e.to_mesh()
    try:
        coords=[float(x) for v in m.vertices for x in e.matrix_world@v.co]
        topology=[(p.material_index,*sorted(p.vertices)) for p in m.polygons]
        return coords,topology,mat(e.matrix_world)
    finally:e.to_mesh_clear()
def reset():
    for o in objects:
        if o.animation_data:
            o.animation_data.action=None
            for t in o.animation_data.nla_tracks:t.mute=True
    for p in rig.pose.bones:p.matrix_basis=Matrix.Identity(4)
    scene.frame_set(0,subframe=0);bpy.context.view_layer.update()
opening={'frame':scene.frame_current,'subframe':scene.frame_subframe,'activeAction':rig.animation_data.action.name if rig.animation_data.action else None,'nlaAllMuted':all(t.mute for t in rig.animation_data.nla_tracks),'actionInfluence':rig.animation_data.action_influence,'actionBlendType':rig.animation_data.action_blend_type,'useNla':rig.animation_data.use_nla,'useTweakMode':rig.animation_data.use_tweak_mode,'basisIdentity':all(p.matrix_basis==Matrix.Identity(4) for p in rig.pose.bones)}
assert opening['frame']==0 and opening['subframe']==0 and opening['activeAction'] is None and opening['nlaAllMuted'] and opening['basisIdentity'] and not opening['useTweakMode']
assert opening['actionInfluence']==1 and opening['actionBlendType']=='REPLACE'
reset();reference,ref_topology,reference_world=worldpoints()
(tmp/'blender-reference.f64').write_bytes(pack(reference))
importer_root=Path(io_scene_gltf2.__file__).parent
importer_files={str(p.relative_to(importer_root)):c.sha(p) for p in sorted(importer_root.rglob('*.py'))}
mesh_source=(importer_root/'blender/imp/mesh.py').read_text()
assert 'unique_indices, inv_indices = np.unique(indices, return_inverse=True)' in mesh_source
assert 'vert_locs = np.concatenate((vert_locs, vs[unique_indices]))' in mesh_source
def source_line(statement,following=None):
    """One-based locator in the exact source whose hash is retained above."""
    lines=mesh_source.splitlines();matches=[]
    for i,line in enumerate(lines):
        if line.strip()!=statement:continue
        if following is not None:
            next_line=next((s.strip() for s in lines[i+1:] if s.strip()),None)
            if next_line!=following:continue
        matches.append(i+1)
    assert len(matches)==1,('Importer locator must resolve uniquely',statement,matches)
    return matches[0]
importer_lines={
    'primitiveLoop':source_line('for prim in pymesh.primitives:','prim.num_faces = 0'),
    'uniqueIndices':source_line('unique_indices, inv_indices = np.unique(indices, return_inverse=True)'),
    'concatenate':source_line('vert_locs = np.concatenate((vert_locs, vs[unique_indices]))'),
    'mergeGuard':source_line("if gltf.import_settings['merge_vertices']:"),
    'bindPose':source_line('if num_joint_sets and mesh_options.skin_into_bind_pose:'),
    'verticesAdd':source_line('mesh.vertices.add(len(vert_locs))'),
    'meshValidate':source_line('mesh.validate()'),
}
report=c.read(repo/c.PACKET/'import-report.json');assert report['importSettings']['merge_vertices']==False
assert report['importedContentUnchangedBySetup'] is True
assert scene.get('cv_source_sha256')==plan['sourcePins']['glbSha256'] and scene.get('cv_source_relative')==c.GLB
expected_triangles=[];mapping=[];expected_weights=[];primitive_checks=[];bpy_offset=0
for primitive in source['primitives']:
    pi=primitive['primitive'];p=j['meshes'][0]['primitives'][pi]
    assert model.material_slots[pi].name==j['materials'][p['material']]['name']
    indices=[x[0] for x in c.accessor(j,b,p['indices'])];used=sorted(set(indices))
    # Exact installed importer algorithm for mode=TRIANGLES, no Draco, no merge.
    inverse={local:bpy_offset+i for i,local in enumerate(used)}
    assert used==list(range(primitive['count'])),'Unreferenced source ordinal cannot be measured'
    for local in range(primitive['count']):mapping.append({'primitive':pi,'localOrdinal':local,'sourceGlobalOrdinal':primitive['offset']+local,'blenderOrdinal':inverse[local]})
    pos=c.accessor(j,b,p['attributes']['POSITION']);joints=c.accessor(j,b,p['attributes']['JOINTS_0']);weights=c.accessor(j,b,p['attributes']['WEIGHTS_0'])
    for local in used:
        w={j['nodes'][j['skins'][0]['joints'][joint]]['name']:weight for joint,weight in zip(joints[local],weights[local]) if weight!=0}
        actual={model.vertex_groups[g.group].name:g.weight for g in model.data.vertices[inverse[local]].groups}
        assert w==actual,('Weight provenance mismatch',pi,local,w,actual)
        expected_weights.append(w)
    tris=[(pi,*sorted(inverse[x] for x in indices[k:k+3])) for k in range(0,len(indices),3)]
    expected_triangles+=tris
    primitive_checks.append({'primitive':pi,'sourceOffset':primitive['offset'],'blenderOffset':bpy_offset,'count':len(used),'usedIsCompleteAscendingRange':True,'sourceIndicesAccessor':p['indices'],'sourceMaterial':p['material'],'bpyMaterialSlot':pi,'sourceMaterialName':j['materials'][p['material']].get('name'),'bpyMaterialName':model.material_slots[pi].name,'triangleMultisetDigest':c.digest(sorted(tris)),'triangleCount':len(tris),'coincidentPositionGroups':sum(n>1 for n in Counter(tuple(v) for v in pos).values()),'coincidentExtraOrdinals':sum(n-1 for n in Counter(tuple(v) for v in pos).values() if n>1)})
    bpy_offset+=len(used)
actual_triangles=[(p.material_index,*sorted(p.vertices)) for p in model.data.polygons]
assert Counter(expected_triangles)==Counter(actual_triangles),'Triangle multiset/order provenance mismatch'
assert Counter(actual_triangles)==Counter(ref_topology),'Evaluated topology changed'
assert all(m['sourceGlobalOrdinal']==m['blenderOrdinal'] for m in mapping)
mapping_digest=c.digest(mapping)
raw_c=[]
for p in j['meshes'][0]['primitives']:
    raw_c.extend([[v[0],-v[2],v[1]] for v in c.accessor(j,b,p['attributes']['POSITION'])])
saved_co=[list(v.co) for v in model.data.vertices]
static_squared=[sum((a-z)**2 for a,z in zip(v,w)) for v,w in zip(saved_co,raw_c)]
static_probe={'sourceCoordinatesAfterCDigest':c.digest(raw_c),'savedLocalCoordinateDigest':c.digest(saved_co),'allOrdinalsCompared':len(saved_co),'maxDistanceMeters':math.sqrt(max(static_squared)),'maxAbsoluteComponentMeters':max(abs(a-z) for v,w in zip(saved_co,raw_c) for a,z in zip(v,w)),'maxDistanceGlobalOrdinal':static_squared.index(max(static_squared)),'numericThreshold':None,'interpretation':'Raw POSITION after C versus saved mesh data at the explicit importer-derived ordinal map. Residual only; importer skin_into_bind_pose may transform coordinates. Not an ordinal proof by proximity or an art/parity acceptance.'}
constraints=[{'object':o.name,'constraints':[{'name':q.name,'type':q.type,'mute':q.mute,'influence':q.influence} for q in o.constraints]} for o in objects]
bone_constraints={p.name:[{'name':q.name,'type':q.type,'mute':q.mute,'influence':q.influence} for q in p.constraints] for p in rig.pose.bones}
drivers=[]
for collection in (bpy.data.objects,bpy.data.meshes,bpy.data.armatures,bpy.data.shape_keys,bpy.data.scenes):
    for block in collection:
        ad=getattr(block,'animation_data',None)
        if ad:drivers += [{'block':block.name,'path':f.data_path,'index':f.array_index} for f in ad.drivers]
modifiers=[{'name':m.name,'type':m.type,'object':m.object.name if getattr(m,'object',None) else None,'showViewport':m.show_viewport,'showRender':m.show_render,'useVertexGroups':getattr(m,'use_vertex_groups',None),'useDeformPreserveVolume':getattr(m,'use_deform_preserve_volume',None),'useBoneEnvelopes':getattr(m,'use_bone_envelopes',None)} for m in model.modifiers]
assert not drivers and not any(x['constraints'] for x in constraints) and not any(bone_constraints.values())
assert len(modifiers)==1 and modifiers[0]['type']=='ARMATURE' and modifiers[0]['useVertexGroups'] and not modifiers[0]['useDeformPreserveVolume']
assert model.data.shape_keys is None
actions=[];coverage=[]
for clip in source['clips']:
    action=bpy.data.actions[clip['action']];curves=[]
    assert action.get('cv_source_clip')==clip['name']
    for f in action.fcurves:curves.append({'path':f.data_path,'index':f.array_index,'extrapolation':f.extrapolation,'keyTimesFrames':[float(k.co.x) for k in f.keyframe_points],'interpolation':[k.interpolation for k in f.keyframe_points]})
    actual={(f.data_path,f.array_index) for f in action.fcurves};expected=set();channel_coverage=[]
    for ch in clip['channels']:
        assert ch['node'] in j['skins'][0]['joints'] and ch['path'] in ('translation','rotation','scale')
        prop={'translation':'location','rotation':'rotation_quaternion','scale':'scale'}[ch['path']]
        path='pose.bones['+json.dumps(ch['name'])+'].'+prop
        inds=range(4 if prop=='rotation_quaternion' else 3);expected.update((path,i) for i in inds)
        found=[f for f in action.fcurves if f.data_path==path]
        assert {f.array_index for f in found}==set(inds)
        times=clip['samplers'][ch['sampler']]['times'];requested=[t*24 for t in times]
        # Importer uses float32 frame arrays; record residuals, no offset or curve changes.
        assert all(len(f.keyframe_points)==len(times) for f in found)
        errors=[float(k.co.x)-t for f in found for k,t in zip(f.keyframe_points,requested)]
        import struct as _s
        assert all(float(k.co.x)==_s.unpack('<f',_s.pack('<f',t))[0] for f in found for k,t in zip(f.keyframe_points,requested))
        channel_coverage.append(dict(ch,blenderPath=path,components=len(found),keyTimeMapping='float32(sourceSeconds*24), no offset',maxAbsFrameRounding=max(map(abs,errors))))
    assert actual==expected,'Unexplained imported target/component discrepancy'
    actions.append({'name':action.name,'frameRange':list(action.frame_range),'fcurves':curves,'channelCoverage':channel_coverage,'targetCoverageComplete':True})
assert socket.type=='EMPTY' and socket.parent==rig and socket.parent_type=='BONE' and socket.parent_bone=='Forearm.R'
assert j['nodes'][1]['name']=='Muzzle' and 1 in j['nodes'][2]['children'] and j['nodes'][2]['name']=='Forearm.R'
preflight={'blender':bpy.app.version_string,'python':sys.version,'importerVersion':list(io_scene_gltf2.bl_info['version']),'importerSourceFiles':importer_files,'importerSourceInventoryDigest':c.digest(importer_files),'importerDerivation':{'file':'blender/imp/mesh.py','primitiveLoop':'for prim in pymesh.primitives','ordering':'np.unique(indices, return_inverse=True) returns ascending distinct LOCAL INDICES, not unique positions; concatenate per primitive. All source local indices present; all six primitive-local maps are complete ascending ranges. merge_vertices=false; skin_into_bind_pose transforms coordinates without reindexing; mesh.validate corroborated by exact saved/evaluated triangle multiset with multiplicity and materials. Coincident positions remain distinct ordinals.','lines':importer_lines,'recipeFile':c.PACKET+'/import-report.json','historicalVersion':c.read(repo/c.PACKET/'input-pins.json')['tools'],'recipeMatchesInstalledVersion':True,'historicalSourceHashAvailable':False,'limitation':'Historical importer source hash was not retained by ST79. Current installed source is pinned here; same version+frozen recipe and complete topology/weight/provenance corroboration support this specific saved mapping; no generic importer guarantee.'},'correspondence':{'status':'PROVEN_PINNED_IMPORTER_DERIVATION_CORROBORATED','mappingRule':'BlenderOrdinal=primitive.offset+localOrdinal for every local ordinal; explicit enumerated map digest retained','mappingCount':len(mapping),'mappingDigest':mapping_digest,'primitiveChecks':primitive_checks,'sourceAndSavedTriangleMultisetDigest':c.digest(sorted(actual_triangles)),'triangles':len(actual_triangles),'multiplicityPreserved':True,'weightProvenanceAllVerticesExact':True,'weightsDigest':c.digest(expected_weights),'coincidentIdentityBasis':'sorted distinct source INDICES and primitive concatenation, independent of position coincidence; no spatial matching/remapping'},'fps':scene.render.fps,'fpsBase':scene.render.fps_base,'units':{'system':scene.unit_settings.system,'lengthUnit':scene.unit_settings.length_unit,'scaleLength':scene.unit_settings.scale_length},'model':model.name,'rig':rig.name,'boneNames':[b.name for b in rig.data.bones],'objects':[{'name':o.name,'type':o.type,'parent':o.parent.name if o.parent else None,'parentType':o.parent_type,'parentBone':o.parent_bone,'matrixWorld':mat(o.matrix_world),'matrixLocal':mat(o.matrix_local),'rotationMode':o.rotation_mode} for o in objects],'constraints':constraints,'boneConstraints':bone_constraints,'drivers':drivers,'modelModifiers':modifiers,'shapeKeys':None,'helpers':[{'name':o.name,'vertices':len(o.data.vertices),'triangles':sum(len(p.vertices)-2 for p in o.data.polygons),'excluded':True,'customShapeUsers':sum(pb.custom_shape==o for pb in rig.pose.bones)} for o in scene.objects if o.type=='MESH' and o!=model],'actions':actions,'nla':[{'name':t.name,'mute':t.mute,'strips':[{'action':s.action.name,'frameStart':s.frame_start,'actionFrameStart':s.action_frame_start} for s in t.strips]} for t in rig.animation_data.nla_tracks],'socket':{'status':'MAPPED_RAW_NODE_PARENT_BONE','rawNode':1,'rawName':'Muzzle','rawParentNode':2,'rawParentName':'Forearm.R','blenderObject':socket.name,'parent':rig.name,'parentType':socket.parent_type,'parentBone':socket.parent_bone,'matrixWorld':mat(socket.matrix_world),'metric':'evaluated matrix_world translation ORIGIN only'},'referencePositionSha256':hashlib.sha256(pack(reference)).hexdigest(),'referenceTopologyDigest':c.digest(sorted(ref_topology)),'reset':'clear all imported-object active actions, mute all NLA, reset every pose matrix_basis identity, frame0 before each sample; object transforms retained from frozen source; no shape keys/drivers/constraints','cleanup':'evaluated to_mesh released in finally; no save call'}
preflight['rawToSavedStaticPositionProbe']=static_probe
preflight['savedOpeningState']=opening
preflight['frozenProvenance']={'sceneSourceSha256':scene.get('cv_source_sha256'),'sceneSourceRelative':scene.get('cv_source_relative'),'historicalSetupContentUnchanged':report['importedContentUnchangedBySetup'],'frozenReportSha256':c.sha(repo/c.PACKET/'import-report.json'),'frozenBuilderSha256':c.sha(repo/c.PACKET/'build_dcc.py'),'savedBlendSha256':c.sha(repo/c.BLEND)}
c.write(out/'blender-preflight.json',preflight)
if os.environ.get('ST81_PREFLIGHT_ONLY')=='1':sys.exit(0)
rows=[]
with (tmp/'blender.f64').open('xb') as stream:
    try:
        for clip in source['clips']:
            for phase in plan['grid']['phases']:
                reset();rig.animation_data.action=bpy.data.actions[clip['action']]
                rig.animation_data.action_influence=1;rig.animation_data.action_blend_type='REPLACE'
                t=clip['start']+(clip['end']-clip['start'])*phase['n']/phase['d'];frame=t*scene.render.fps/scene.render.fps_base
                integer=math.floor(frame);scene.frame_set(integer,subframe=frame-integer);bpy.context.view_layer.update()
                coords,topology,world=worldpoints();buf=pack(coords);stream.write(buf)
                assert Counter(topology)==Counter(actual_triangles),'Animated evaluated topology mismatch'
                dg=bpy.context.evaluated_depsgraph_get();e=socket.evaluated_get(dg);m=e.matrix_world
                bone_state=[{'name':p.name,'matrix':mat(p.matrix),'basis':mat(p.matrix_basis)} for p in rig.pose.bones]
                rows.append({'rowId':clip['name']+'::'+phase['id'],'t':t,'action':rig.animation_data.action.name,'fps':scene.render.fps,'fpsBase':scene.render.fps_base,'requestedFrame':frame,'actualFrame':scene.frame_current+scene.frame_subframe,'actualSubframe':scene.frame_subframe,'vertexCount':len(coords)//3,'positionSha256':hashlib.sha256(buf).hexdigest(),'finite':all(math.isfinite(x) for x in coords),'topologyDigest':c.digest(sorted(topology)),'meshWorldMatrix':world,'rigWorldMatrix':mat(rig.matrix_world),'deformationStateSha256':c.digest(bone_state),'muzzleOrigin':list(m.translation),'muzzleWorldMatrix':mat(m),'nlaAllMuted':all(t.mute for t in rig.animation_data.nla_tracks)})
                rows[-1]['actionInfluence']=rig.animation_data.action_influence
                rows[-1]['actionBlendType']=rig.animation_data.action_blend_type
    finally:reset()
c.write(out/'blender-rows.json',rows)
final,final_top,_=worldpoints();c.write(out/'blender-cleanup.json',{'activeAction':rig.animation_data.action,'frame':scene.frame_current,'subframe':scene.frame_subframe,'allNlaMuted':all(t.mute for t in rig.animation_data.nla_tracks),'referenceDigestRestored':hashlib.sha256(pack(final)).hexdigest()==preflight['referencePositionSha256'],'sourceSha256':c.sha(repo/c.GLB),'blendSha256':c.sha(repo/c.BLEND),'saved':False,'temporaryEvaluatedMeshesReleased':True})
