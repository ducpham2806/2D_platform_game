"""Fresh reviewer original/copy/rollback, one clock, selected ordinals. No Worker imports or save."""
import sys,json,struct,hashlib,math
from pathlib import Path
sys.dont_write_bytecode=True
import bpy
from mathutils import Matrix
repo,destination=map(Path,sys.argv[sys.argv.index('--')+1:])
def stable(value): return json.dumps(value,sort_keys=True,separators=(',',':'),allow_nan=False)
def sha(value): return hashlib.sha256(stable(value).encode()).hexdigest()
def plain(value):
    if isinstance(value,(str,int,float,bool)) or value is None: return value
    if isinstance(value,bpy.types.ID): return [value.bl_rna.identifier,value.name]
    if hasattr(value,'bl_rna'): return [value.bl_rna.identifier,getattr(value,'name',None)]
    return [plain(x) for x in value]
def fields(obj,excluded=()):
    return {p.identifier:plain(getattr(obj,p.identifier)) for p in obj.bl_rna.properties if p.identifier not in excluded and not p.is_readonly and p.type!='COLLECTION'}
def fcurve(fc):
    return {'fields':fields(fc),'keyframes':[fields(k) for k in fc.keyframe_points],'samples':[list(x.co) for x in fc.sampled_points],'modifiers':[fields(m) for m in fc.modifiers]}
def action(a):
    return {'fields':fields(a,('library','override_library','asset_data','animation_data')),'custom':{k:plain(v) for k,v in a.items()},'groups':[fields(g) for g in a.groups],'markers':[fields(m) for m in a.pose_markers],'curves':[fcurve(f) for f in a.fcurves]}
def id_inventory():
    return {p.identifier:[(x.name,x.as_pointer()) for x in getattr(bpy.data,p.identifier)] for p in bpy.data.bl_rna.properties if p.type=='COLLECTION' and hasattr(getattr(bpy.data,p.identifier),'__iter__') and all(isinstance(x,bpy.types.ID) for x in getattr(bpy.data,p.identifier))}
bpy.ops.wm.open_mainfile(filepath=str(repo/'05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'),load_ui=False)
scene=bpy.context.scene
rig,=[x for x in scene.objects if x.type=='ARMATURE']
mesh,=[x for x in scene.objects if x.type=='MESH' and any(m.type=='ARMATURE' and m.object==rig for m in x.modifiers)]
socket=bpy.data.objects['Muzzle'];source=bpy.data.actions['Shoot_Unit-K Rig']
assert len(source.fcurves)==130 and len(bpy.data.actions)==11 and len(mesh.data.vertices)==6832
assert scene.render.fps==24 and scene.render.fps_base==1
requested=0.08823529879252116;ordinals=[0,2158,3879,3934,3958,6831]
paths={f'pose.bones["{n}"].rotation_quaternion' for n in ['Arm.R','Forearm.R']}
original_actions={a.name:action(a) for a in bpy.data.actions}
original_ids=id_inventory()
animations=[(o,o.animation_data.action,o.animation_data.action_influence,o.animation_data.action_blend_type,[t.mute for t in o.animation_data.nla_tracks]) for o in scene.objects if o.animation_data]
opening_frame=(scene.frame_current,scene.frame_subframe)
opening_basis={b.name:b.matrix_basis.copy() for b in rig.pose.bones}
ad=rig.animation_data
assert ad.action is None and all(t.mute for t in ad.nla_tracks)
opening_state={'frame':list(opening_frame),'animations':[(o.name,a.name if a else None,w,mode,mutes) for o,a,w,mode,mutes in animations],'basis':{n:[list(r) for r in m] for n,m in opening_basis.items()}}
def reset():
    for o,*rest in animations:
        o.animation_data.action=None
        for t in o.animation_data.nla_tracks:t.mute=True
    for bone in rig.pose.bones:bone.matrix_basis=Matrix.Identity(4)
    scene.frame_set(0,subframe=0);bpy.context.view_layer.update()
def measure(label,act):
    reset();ad.action=act;ad.action_influence=1;ad.action_blend_type='REPLACE'
    frame=requested*24;scene.frame_set(int(frame),subframe=frame-int(frame));bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get();dg.update();obj=mesh.evaluated_get(dg);temporary=obj.to_mesh()
    try:
        assert len(temporary.vertices)==6832
        digest=hashlib.sha256();selected=[]
        for i,v in enumerate(temporary.vertices):
            p=list(obj.matrix_world@v.co);assert all(math.isfinite(x) for x in p)
            digest.update(struct.pack('<3d',*p))
            if i in ordinals:selected.append({'ordinal':i,'point':p})
    finally:obj.to_mesh_clear()
    return {'state':label,'clock':{'requested':requested,'frame':scene.frame_current+scene.frame_subframe,'seconds':(scene.frame_current+scene.frame_subframe)/24,'weight':ad.action_influence,'blend':ad.action_blend_type,'allNlaMuted':all(t.mute for t in ad.nla_tracks)},'coordinateF64Sha256':digest.hexdigest(),'selected':selected,'muzzle':list(socket.evaluated_get(dg).matrix_world.translation)}
owned=None;measurements=[];differences={};target_rows=[]
try:
    measurements.append(measure('B0',source));reset();owned=source.copy();owned.name='ST84_REVIEWER_OWNED_MEMORY_ONLY'
    before=[fcurve(f) for f in owned.fcurves]
    for fc in owned.fcurves:
        if fc.data_path not in paths:continue
        assert fc.array_index in range(4) and len(fc.keyframe_points)==8
        keys=list(fc.keyframe_points);co=[tuple(k.co) for k in keys]
        for k in keys:
            assert k.interpolation=='BEZIER';k.handle_left_type='FREE';k.handle_right_type='FREE'
        for i,k in enumerate(keys):
            x,y=co[i]
            k.handle_left=(x if i==0 else x-(x-co[i-1][0])/3,y)
            k.handle_right=(x if i==7 else x+(co[i+1][0]-x)/3,y)
        fc.update()
        for i,k in enumerate(keys):
            assert struct.pack('<2f',*k.co)==struct.pack('<2f',*co[i])
            assert k.handle_left.y==k.co.y and k.handle_right.y==k.co.y
            target_rows.append({'path':fc.data_path,'component':fc.array_index,'key':i,'coF32':struct.pack('<2f',*k.co).hex(),'left':list(k.handle_left),'right':list(k.handle_right),'types':[k.handle_left_type,k.handle_right_type]})
    after=[fcurve(f) for f in owned.fcurves];eligible=0;other=0
    allowed={'handle_left','handle_right','handle_left_type','handle_right_type'}
    for fc,old,new in zip(owned.fcurves,before,after):
        if fc.data_path not in paths:assert old==new;other+=1;continue
        eligible+=1;assert {k:v for k,v in old.items() if k!='keyframes'}=={k:v for k,v in new.items() if k!='keyframes'}
        for x,y in zip(old['keyframes'],new['keyframes']):assert {k:v for k,v in x.items() if k not in allowed}=={k:v for k,v in y.items() if k not in allowed}
    assert eligible==8 and other==122 and len(target_rows)==64
    differences={'eligibleCurves':eligible,'unchangedOtherCurves':other,'unchangedKeyCoCount':64,'targetOnlyFields':sorted(allowed),'ownedCurveBefore':sha(before),'ownedCurveAfter':sha(after)}
    measurements.append(measure('B1',owned));measurements.append(measure('B2',source));reset()
    assert original_actions=={a.name:action(a) for a in bpy.data.actions if a!=owned}
finally:
    reset()
    if owned is not None:
        assert owned.users==0;bpy.data.actions.remove(owned)
    for o,act,weight,mode,mutes in animations:
        o.animation_data.action=act;o.animation_data.action_influence=weight;o.animation_data.action_blend_type=mode
        for track,mute in zip(o.animation_data.nla_tracks,mutes):track.mute=mute
    for bone in rig.pose.bones:bone.matrix_basis=opening_basis[bone.name]
    scene.frame_set(*opening_frame[:1],subframe=opening_frame[1]);bpy.context.view_layer.update()
assert original_ids==id_inventory()
assert original_actions=={a.name:action(a) for a in bpy.data.actions}
closing_state={'frame':[scene.frame_current,scene.frame_subframe],'animations':[(o.name,o.animation_data.action.name if o.animation_data.action else None,o.animation_data.action_influence,o.animation_data.action_blend_type,[t.mute for t in o.animation_data.nla_tracks]) for o,*rest in animations],'basis':{b.name:[list(r) for r in b.matrix_basis] for b in rig.pose.bones}}
assert closing_state==opening_state
unserialized_context={a.name:{'markers':len(a.pose_markers),'assetData':a.asset_data is not None,'animationData':getattr(a,'animation_data',None) is not None,'curveModifierCount':sum(len(f.modifiers) for f in a.fcurves),'samplePointCount':sum(len(f.sampled_points) for f in a.fcurves),'library':a.library is not None,'overrideLibrary':a.override_library is not None} for a in bpy.data.actions}
result={'blender':bpy.app.version_string,'clockCount':1,'method':'Fresh reviewer Bpy script; no Worker or prior reviewer modules imported. All coordinates streamed to digest; only six selected ordinals retained.','states':measurements,'curveControls':differences,'targetHandles':target_rows,'originalActions':{n:sha(v) for n,v in original_actions.items()},'originalActionsExactAfterCleanup':True,'openingStateDigest':sha(opening_state),'closingStateDigest':sha(closing_state),'cleanup':{'allBpyIDCollectionsIdentityExact':True,'ownedCopyRemoved':True,'meshesCleared':True,'saved':False},'serializerContext':unserialized_context}
destination.write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
