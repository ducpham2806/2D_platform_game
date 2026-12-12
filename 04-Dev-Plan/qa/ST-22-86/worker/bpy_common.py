"""ST86 bounded authoring/policy invariants. No hidden policy or normalization."""
import copy, json, hashlib, runpy, struct, sys
from pathlib import Path
import bpy
import authoring_snapshot as snap
NEW='Unit-K.Shoot.ZeroTangent.DRAFT'
OLD='Shoot_Unit-K Rig'
GLB='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
BLEND='05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
QA85='04-Dev-Plan/qa/ST-22-85/worker/'
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
read=lambda p:json.loads(Path(p).read_text())
write=lambda p,x:Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')

def diffs(a,b,path='$'):
    out=[]
    if type(a)!=type(b):return [{'path':path,'expected':a,'actual':b}]
    if isinstance(a,dict):
        for k in sorted(set(a)|set(b)):
            if k not in a or k not in b:out.append({'path':path+'.'+k,'expected':a.get(k),'actual':b.get(k),'missingExpected':k not in a,'missingActual':k not in b})
            else:out.extend(diffs(a[k],b[k],path+'.'+k))
    elif isinstance(a,list):
        if len(a)!=len(b):out.append({'path':path+'.length','expected':len(a),'actual':len(b)})
        for i,(v,w) in enumerate(zip(a,b)):out.extend(diffs(v,w,path+f'[{i}]'))
    elif a!=b:out.append({'path':path,'expected':a,'actual':b})
    return out

def exact(a,b,out,label):
    if a!=b:
        d=diffs(a,b);write(out,{'status':'NEEDS_WORK_EXACT_FIELD_MISMATCH','label':label,'differenceCount':len(d),'differences':d})
        raise AssertionError(label+' differs; exact field diff in '+str(out))

def source(repo,tmp):
    argv=sys.argv[:];sys.argv=['source_preflight.py','--',str(repo),str(tmp/'source-preflight.json'),str(tmp)]
    try:ns=runpy.run_path(str(Path(__file__).parent/'source_preflight.py'))
    finally:sys.argv=argv
    exact(read(repo/'04-Dev-Plan/qa/ST-22-86/static-preflight/source-preflight.json'),read(tmp/'source-preflight.json'),tmp/'source-preflight-diff.json','Frozen phase1 source report')
    return snap.snapshot(),ns['ns']['ns']

def expected_candidate(src,old85):
    x=copy.deepcopy(src);a=copy.deepcopy(src['actions'][OLD]);a['properties']['name']=NEW
    target={(r['dataPath'],r['arrayIndex']):r['after'] for r in old85['curveDiff']['targetCurveSnapshots']}
    a['fcurves']=[copy.deepcopy(target.get((f['properties']['data_path'],f['properties']['array_index']),f)) for f in a['fcurves']]
    x['actions'][NEW]=a;x['actionExtraAuthored'][NEW]=copy.deepcopy(src['actionExtraAuthored'][OLD])
    # Keep the source's actual Blender ID order. NEW sorts after its originals;
    # Python lexical sorting differs from Blender's ID name ordering at '_'.
    x['inventory']['actions']=[*src['inventory']['actions'],NEW]
    return x

def references():
    return {a.name:{'users':a.users,'useFakeUser':a.use_fake_user,
        'activeObjectRefs':[o.name for o in bpy.data.objects if o.animation_data and o.animation_data.action==a],
        'nlaStripRefs':[{'object':o.name,'track':t.name,'strip':st.name} for o in bpy.data.objects if o.animation_data for t in o.animation_data.nla_tracks for st in t.strips if st.action==a]} for a in bpy.data.actions}

def ids():
    return {k:[(x.name,x.as_pointer()) for x in getattr(bpy.data,k)] for k in ['objects','actions','armatures','meshes','materials','images','collections','scenes','cameras','lights','texts','worlds']}

def opening():
    s=bpy.context.scene
    return {'frame':s.frame_current,'subframe':s.frame_subframe,
        'objectAnimation':[{'name':o.name,'action':o.animation_data.action.name if o.animation_data.action else None,
                            'influence':o.animation_data.action_influence,'blend':o.animation_data.action_blend_type,
                            'nlaMutes':[t.mute for t in o.animation_data.nla_tracks]} for o in s.objects if o.animation_data],
        'basis':{p.name:[list(r) for r in p.matrix_basis] for p in bpy.data.objects['Unit-K Rig'].pose.bones}}

def policy_readback(src,candidate,old85,tmp):
    before=src['actions'][OLD]['fcurves'];after=candidate['actions'][NEW]['fcurves'];allowed={'handle_left','handle_right','handle_left_type','handle_right_type'}
    eligible={f'pose.bones["{n}"].rotation_quaternion':n for n in ['Arm.R','Forearm.R']}
    changed=[];others=[];count=0;handles=[]
    for i,(f,g) in enumerate(zip(before,after)):
        path=f['properties']['data_path'];index=f['properties']['array_index']
        if path not in eligible:
            exact(f,g,tmp/'other-curve-diff.json','Other copied curve');others.append({'dataPath':path,'arrayIndex':index,'beforeDigest':snap.digest(f),'afterDigest':snap.digest(g)});continue
        exact({k:v for k,v in f.items() if k!='keys'},{k:v for k,v in g.items() if k!='keys'},tmp/'target-prop-diff.json','Target curve properties')
        changed.append({'dataPath':path,'arrayIndex':index,'beforeDigest':snap.digest(f),'afterDigest':snap.digest(g)})
        for j,(ko,kn) in enumerate(zip(f['keys'],g['keys'])):
            exact({k:v for k,v in ko.items() if k not in allowed},{k:v for k,v in kn.items() if k not in allowed},tmp/'key-diff.json','Target key non-handle fields')
            assert kn['interpolation']=='BEZIER' and kn['handle_left_type']==kn['handle_right_type']=='FREE'
            count+=ko!=kn;x,y=kn['co'];ks=g['keys']
            left=[x,y] if j==0 else [x-(x-ks[j-1]['co'][0])/3,y]
            right=[x,y] if j==7 else [x+(ks[j+1]['co'][0]-x)/3,y]
            actual={'left':kn['handle_left'],'right':kn['handle_right']};requested={'left':left,'right':right}
            handles.append({'dataPath':path,'arrayIndex':index,'keyOrdinal':j,'co':kn['co'],'coPackedFloat32':kn['coPackedFloat32'],
                'requested':requested,'actual':actual,'roundingError':{side:[a-b for a,b in zip(actual[side],requested[side])] for side in ['left','right']},
                'handleTypes':[kn['handle_left_type'],kn['handle_right_type']],'interpolation':kn['interpolation']})
    assert len(others)==122 and len(changed)==8 and count==64
    originals=snap.digest(src['actions'])
    d={'originalActionsBeforeDigest':originals,'copiedCurveCount':130,'eligibleCurves':8,'changedTargetKeys':64,'unchangedOtherCurves':122,
       'allKeyCoordinatesPackedFloat32Unchanged':True,'onlyChangedFields':sorted(allowed),'BEZIERRetained':True,
       'changedCurves':changed,'unchangedOtherCurveDigests':others,'copiedBeforeCurvesDigest':snap.digest(before),'copiedAfterCurvesDigest':snap.digest(after),
       'targetCurveSnapshots':[{'dataPath':g['properties']['data_path'],'arrayIndex':g['properties']['array_index'],'before':before[i],'after':g} for i,g in enumerate(after) if g['properties']['data_path'] in eligible],
       'originalActionsAfterDigest':snap.digest({k:v for k,v in candidate['actions'].items() if k!=NEW}),'allOriginalActionsExactAfterRollback':True}
    exact(old85['curveDiff'],d,tmp/'curve-diff.json','Frozen85 complete curve diff')
    exact(old85['handleRows'],handles,tmp/'handles-diff.json','Frozen85 all64 actual handles')
    return d,handles
