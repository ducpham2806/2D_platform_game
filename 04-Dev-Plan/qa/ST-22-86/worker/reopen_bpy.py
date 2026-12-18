"""ST86 fresh read-only reopen; 135 in-memory states, keeps all12 saved actions."""
import sys,math,json,struct,runpy
sys.dont_write_bytecode=True
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import bpy,io_scene_gltf2
from mathutils import Matrix
import bpy_common as c
repo,candidate,out,tmp=map(Path,sys.argv[sys.argv.index('--')+1:])
transient=tmp  # Name expected by the verbatim pinned ST85 measure helper.
source,staticns=c.source(repo,tmp);old=c.read(repo/(c.QA85+'results/bpy.json'));sha_before=c.sha(candidate)
bpy.ops.wm.open_mainfile(filepath=str(candidate),load_ui=False,use_scripts=False)
before=c.snap.snapshot();expected=c.expected_candidate(source,old)
c.exact(expected,before,tmp/'fresh-reopen-authoring-diff.json','Fresh saved authoring')
assert len(bpy.data.actions)==12 and all(len(a.fcurves)==130 for a in bpy.data.actions)
original_refs=c.read(tmp/'source-preflight.json')['rawActionUsersAndDurableRefs'];refs=c.references()
c.exact(original_refs,{k:v for k,v in refs.items() if k!=c.NEW},tmp/'fresh-reopen-refs-diff.json','Original durable refs')
assert refs[c.NEW]=={'users':1,'useFakeUser':True,'activeObjectRefs':[],'nlaStripRefs':[]}
d,handles=c.policy_readback(source,before,old,tmp)
opening=c.opening();assert opening['frame']==0 and opening['subframe']==0
assert all(x['action'] is None and len(x['nlaMutes'])==11 and all(x['nlaMutes']) for x in opening['objectAnimation'])
assert all(Matrix(v)==Matrix.Identity(4) for v in opening['basis'].values())
original_ids=c.ids();raw=staticns['raw'];static=staticns['result'];gltf=staticns['gltf']
s=bpy.context.scene;rig=bpy.data.objects['Unit-K Rig'];a=bpy.data.actions[c.OLD];owned=bpy.data.actions[c.NEW];ad=rig.animation_data
model,=[o for o in s.objects if o.type=='MESH' and any(m.type=='ARMATURE' and m.object==rig for m in o.modifiers)]
socket=bpy.data.objects['Muzzle'];weights=[{model.vertex_groups[g.group].name:g.weight for g in v.groups} for v in model.data.vertices]
triangles=sorted((p.material_index,*sorted(p.vertices)) for p in model.data.polygons)
assert raw.digest(weights)==old['weightsDigest'] and raw.digest(triangles)==old['triangleMultisetDigest']
assert len(model.data.vertices)==6832 and len(model.data.polygons)==3626 and len(rig.data.bones)==13
assert len(model.modifiers)==1 and model.modifiers[0].type=='ARMATURE' and not model.modifiers[0].use_deform_preserve_volume
assert not rig.constraints and not any(p.constraints for p in rig.pose.bones) and model.data.shape_keys is None
assert socket.parent==rig and socket.parent_type=='BONE' and socket.parent_bone=='Forearm.R'
assert all(o.animation_data is None or not o.animation_data.drivers for o in s.objects)
importer=Path(io_scene_gltf2.__file__).parent;sourceFiles={str(p.relative_to(importer)):raw.sha(p) for p in sorted(importer.rglob('*.py'))}
assert sourceFiles==old['sourceFiles']
exec(compile((Path(__file__).parent/'bpy_logic.py').read_text(),'bpy_logic.py','exec'),globals())
grid=raw.read(repo/'04-Dev-Plan/qa/ST-22-85/sampling-grid.json');assert len(grid['rows'])==45
fingerprints={n:raw.digest(v) for n,v in before['actions'].items()};rows=[]
try:
    for row,expected_row in zip(grid['rows'],old['rows']):
        assert row['rowId']==expected_row['rowId']
        states=[measure('B0',a,row),measure('B1',owned,row),measure('B2',a,row)]
        normalized=json.loads(json.dumps(states));normalized[1]['clock']['action']='ST85_OWNED_MEMORY_ONLY'
        c.exact(expected_row['states'],normalized,tmp/'row-state-diff.json','Frozen85 state '+row['rowId'])
        parameters,sides=savedParameters(row,states)
        c.exact(expected_row['savedParameters'],parameters,tmp/'row-parameters-diff.json','Frozen85 parameters')
        c.exact(expected_row['nearKeySideControls'],sides,tmp/'row-sides-diff.json','Frozen85 strict key sides')
        assert {x.name:raw.digest(c.snap.action(x)) for x in bpy.data.actions}==fingerprints
        rows.append({'rowId':row['rowId'],'states':states,'savedParameters':parameters,'nearKeySideControls':sides,
            'originalShootAuthoringDigestBefore':fingerprints[c.OLD],'originalShootAuthoringDigestAfter':raw.digest(c.snap.action(a)),
            'rollbackFullCoordinateAndMuzzleExact':states[0]['coordinateF64Sha256']==states[2]['coordinateF64Sha256'] and states[0]['muzzleOrigin']==states[2]['muzzleOrigin']})
        assert rows[-1]['rollbackFullCoordinateAndMuzzleExact']
        print(json.dumps({'row':row['rowId'],'freshPersistedCandidateExact85':True,'BpyActualSeconds':states[0]['clock']['actualSeconds']}),flush=True)
finally:
    reset()
    for st in opening['objectAnimation']:
        obj=bpy.data.objects[st['name']];obj.animation_data.action=bpy.data.actions.get(st['action']) if st['action'] else None
        obj.animation_data.action_influence=st['influence'];obj.animation_data.action_blend_type=st['blend']
        for track,mute in zip(obj.animation_data.nla_tracks,st['nlaMutes']):track.mute=mute
    for p in rig.pose.bones:p.matrix_basis=Matrix(opening['basis'][p.name])
    s.frame_set(opening['frame'],subframe=opening['subframe']);bpy.context.view_layer.update()
    c.exact(before,c.snap.snapshot(),tmp/'cleanup-authoring-diff.json','All12 authoring after probes')
    c.exact(opening,c.opening(),tmp/'cleanup-opening-diff.json','Saved opening after probes')
    assert original_ids==c.ids() and refs==c.references() and c.sha(candidate)==sha_before
assert len(rows)==45
c.write(out,{'blender':bpy.app.version_string,'importerVersion':list(io_scene_gltf2.bl_info['version']),'sourceFiles':sourceFiles,
    'logicalRows':45,'rows':rows,'vertices':6832,'triangles':3626,'primitives':old['primitives'],
    'weightsDigest':raw.digest(weights),'triangleMultisetDigest':raw.digest(triangles),'curveDiff':d,'handleRows':handles,
    'originalActionsPerActionDigests':{n:v for n,v in fingerprints.items() if n!=c.NEW},
    'persistence':{'status':'PASS_FRESH_SAVED_AUTHORING_AND_135_STATES_EXACT85','candidateSha256':sha_before,
        'candidateBytes':candidate.stat().st_size,'sourceCanonicalDigest':raw.digest(source),'candidateCanonicalDigest':raw.digest(before),
        'all12ActionDigests':fingerprints,'domainDigests':{k:raw.digest(v) for k,v in before.items()},'actionRefs':refs,
        'sourceMinusNewExact':True,'freshOpeningBeforeAnyReset':opening,'actualActionLabelException':{'B1':c.NEW,'frozen85':'ST85_OWNED_MEMORY_ONLY'},
        'boundedCoverage':c.read(tmp/'source-preflight.json')['boundedCoverage'],'newActionFakeUserAndZeroRealRefs':True,
        'openingStateDigest':raw.digest(opening),'closingStateDigest':raw.digest(c.opening()),
        'knownRNAWarning':'Scene.display.shading.wireframe_color_type rawenum0 reads empty string; retained, no mismatch waiver'},
    'cleanup':{'exactSavedOpeningRestored':True,'all12AuthoringActionsExact':True,'allSourceDomainsExact':True,
        'bpyDatablockIdentityInventoryUnchanged':True,'persistedCopyRetained':True,'evaluatedMeshesCleared':True,'candidateReadOnly':True,'saved':False}})
