"""Fresh ST84 runtime reviewer. Stdlib reducer and raw decoder; own backend scripts.
python3 audit.py REPO FROZEN_WORKER FRESH_WORKER_RESULTS FRESH_WORKER_TRANSIENT NEW_RESULTS NEW_TRANSIENT
This does not execute or import Worker modules. Run frozen Worker separately first.
"""
import sys,os,json,struct,math,hashlib,subprocess,traceback
from pathlib import Path
sys.dont_write_bytecode=True
CLOCK=0.08823529879252116;FRAME=2.117647171020508
PLAN='04-Dev-Plan/qa/ST-22-84/plan.md';PC='9db491f4c78fcc3b88db34316be3ffac9355b7ff'
GLB='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
BLEND='05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
ORDINALS=[0,2158,3879,3934,3958,6831]
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
read=lambda p:json.loads(Path(p).read_text())
def write(p,v):Path(p).write_text(json.dumps(v,indent=2,allow_nan=False)+'\n')
def digest(v):return hashlib.sha256(json.dumps(v,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()
def f64sha(rows):return hashlib.sha256(b''.join(struct.pack('<d',v) for row in rows for v in row)).hexdigest()
def fp(v):return struct.pack('<f',v).hex()
def f32(v):return struct.unpack('<f',struct.pack('<f',v))[0]
def inv(repo,worker):
    paths={repo/GLB,repo/BLEND,repo/PLAN}
    for name in ['ST-22-81','ST-22-82','ST-22-83']:
        paths.update(p for p in (repo/'04-Dev-Plan/qa'/name).rglob('*') if p.is_file())
    for name in ['method-review','static-preflight']:
        paths.update(p for p in (repo/'04-Dev-Plan/qa/ST-22-84'/name).rglob('*') if p.is_file())
    paths.update(p for p in worker.rglob('*') if p.is_file())
    return {('worker/'+str(p.relative_to(worker))) if p.is_relative_to(worker) else ('repo/'+str(p.relative_to(repo))):{'bytes':p.stat().st_size,'sha256':sha(p)} for p in sorted(paths)}
def raw_glb(path):
    data=path.read_bytes();magic,version,total=struct.unpack_from('<4sII',data)
    assert magic==b'glTF' and version==2 and total==len(data)
    offset=12;chunks=[]
    while offset<len(data):
        size,kind=struct.unpack_from('<II',data,offset);offset+=8
        assert size%4==0 and offset+size<=len(data)
        chunks.append((kind,data[offset:offset+size]));offset+=size
    assert offset==total and [k for k,v in chunks]==[0x4e4f534a,0x004e4942]
    j=json.loads(chunks[0][1]);binary=chunks[1][1]
    assert len(j['buffers'])==1 and 'uri' not in j['buffers'][0]
    assert j['buffers'][0]['byteLength']<=len(binary)<=j['buffers'][0]['byteLength']+3
    def accessor(index):
        a=j['accessors'][index];view=j['bufferViews'][a['bufferView']]
        assert 'sparse' not in a and not a.get('normalized',False) and view.get('buffer',0)==0
        width={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        code={5121:'B',5123:'H',5125:'I',5126:'f'}[a['componentType']]
        fmt=struct.Struct('<'+code*width);stride=view.get('byteStride',fmt.size)
        start=a.get('byteOffset',0);assert stride>=fmt.size and a['count']>0
        assert start+(a['count']-1)*stride+fmt.size<=view['byteLength']
        start+=view.get('byteOffset',0);assert start+(a['count']-1)*stride+fmt.size<=len(binary)
        return [list(fmt.unpack_from(binary,start+i*stride)) for i in range(a['count'])]
    return j,accessor

def main(repo,worker,worker_results,worker_transient,out,tmp):
    here=Path(__file__).resolve().parent
    for p in [repo,worker,worker_results,worker_transient]:
        assert p.is_dir() and not any(a.is_symlink() for a in [p,*p.parents])
    assert out!=tmp and out not in tmp.parents and tmp not in out.parents
    for p in [out,tmp]:
        assert not p.exists() and not any(a.is_symlink() for a in [p,*p.parents])
        assert all(p!=protected and protected not in p.parents for protected in [repo,worker,here,worker_results,worker_transient])
        p.mkdir(parents=True)
    before=inv(repo,worker)
    assert sha(worker/'SHA256SUMS')=='e96d406d0622cfdb8751688d046883291ff8b95c64bdc1938b794ddd2aea7b30'
    assert sha(worker/'manifest.json')=='295b0b6dbe1fc70c91b7eb80b64a945f6fc31cf8acaba51cf880b9a4fb28ca0f'
    frozen_files=[p for p in worker.rglob('*') if p.is_file()]
    assert len(frozen_files)==13 and sum(p.stat().st_size for p in frozen_files)==428080
    for line in (worker/'SHA256SUMS').read_text().splitlines():
        expected,p=line.split('  ',1);assert sha(worker/p)==expected
    for entry in read(worker/'manifest.json')['files']:
        assert (worker/entry['path']).stat().st_size==entry['bytes'] and sha(worker/entry['path'])==entry['sha256']
    assert subprocess.check_output(['git','show',PC+':'+PLAN],cwd=repo)==(repo/PLAN).read_bytes()
    pins=read(worker_results/'pins.json')
    for p,h in pins['pinnedRepoInputs'].items():assert sha(repo/p)==h,p
    for p,h in pins['sourceCodeSha256'].items():assert sha(worker/p)==h,p
    importer=Path('/usr/share/blender/scripts/addons_core/io_scene_gltf2')
    assert {str(p.relative_to(importer)):sha(p) for p in sorted(importer.rglob('*.py'))}==pins['currentImporterAllPythonFiles']
    static=read(repo/'04-Dev-Plan/qa/ST-22-84/static-preflight/static-preflight.json')
    assert static==read(worker_transient/'static-preflight-repeat.json')
    method=read(repo/'04-Dev-Plan/qa/ST-22-84/method-review/method-review.json')
    assert method['status']=='METHOD_ONLY_READY_WITH_REQUIREMENTS' and method['finalRuntimeApproval']=='NOT_PERFORMED'
    stable_names=['report.json','native.json','bpy.json','pins.json','preservation.json']
    stable_hashes={name:sha(worker_results/name) for name in stable_names}
    assert stable_hashes=={name:sha(worker/'results'/name) for name in stable_names}
    report=read(worker_results/'report.json');native=read(worker_results/'native.json');bpy=read(worker_results/'bpy.json')
    old=read(repo/'04-Dev-Plan/qa/ST-22-82/worker/results/summary.json')
    points={state:read(worker_transient/(state+'-points.json')) for state in ['N','B0','B1','B2']}
    assert all(len(ps)==6832 and all(len(p)==3 and all(math.isfinite(v) for v in p) for p in ps) for ps in points.values())
    coordinate_hashes={s:f64sha(p) for s,p in points.items()}
    assert coordinate_hashes==report['coordinateDigests']
    assert coordinate_hashes['N']==native['coordinateF64Sha256']==old['coordinateDigests']['Nactual']
    states={s['state']:s for s in bpy['states']}
    assert all(coordinate_hashes[s]==states[s]['coordinateF64Sha256'] for s in states)
    assert coordinate_hashes['B0']==old['coordinateDigests']['B']==coordinate_hashes['B2']
    assert points['B2']==points['B0']
    assert native['vertex3934']==points['N'][3934]==old['originalWitness3934']['Nactual']
    assert states['B0']['vertex3934']==points['B0'][3934]==old['originalWitness3934']['B']
    mus={'N':native['muzzleOrigin'],**{s:v['muzzleOrigin'] for s,v in states.items()}}
    assert mus['N']==old['muzzleOrigin']['Nactual'] and mus['B0']==mus['B2']==old['muzzleOrigin']['B']
    assert native['clock']['seconds']==native['clock']['time']==native['clock']['actionTime']==CLOCK
    assert native['clock']['weight']==native['clock']['effectiveTimeScale']==native['clock']['activeActions']==1
    assert native['clock']['loop']==2200 and native['clock']['clamp'] and native['clock']['enabled'] and not native['clock']['paused']
    for s in states.values():
        c=s['clock'];assert c['actualSeconds']==c['requestedSeconds']==CLOCK and c['actualFrame']==FRAME and c['fps']==24 and c['fpsBase']==1
        assert c['allNlaMuted'] and c['influence']==1 and c['blend']=='REPLACE'
    assert all(bpy['cleanup'].values() if False else [bpy['cleanup'][k] for k in ['exactOpeningStateRestored','allOriginalActionsExactAfterCleanup','bpyDatablockIdentityInventoryUnchanged','ownedCopyRemoved','evaluatedMeshesCleared']])
    assert bpy['cleanup']['saved']==False and native['cleanup']['activeActions']==0
    primitives=bpy['primitives'];assert sum(p['count'] for p in primitives)==6832
    def location(i):
        p=next(p for p in primitives if p['offset']<=i<p['offset']+p['count'])
        return {'primitive':p['primitive'],'localOrdinal':i-p['offset'],'globalOrdinal':i}
    comparisons=[];metrics=[]
    def compare_float(name,actual,claimed):
        # Rounding budget only: 32 binary64 epsilons of the result magnitude.
        error=abs(actual-claimed);budget=32*sys.float_info.epsilon*max(abs(actual),abs(claimed),sys.float_info.min)
        assert error<=budget,(name,actual,claimed,error,budget)
        comparisons.append({'name':name,'absoluteDifference':error,'roundoffBudget':budget})
    for wm in report['vertexMetrics']:
        left,right=wm['left'],wm['right'];diffs=[[a-b for a,b in zip(x,y)] for x,y in zip(points[left],points[right])]
        lengths=[math.dist(x,y) for x,y in zip(points[left],points[right])]
        squares=[math.fsum(v*v for v in d) for d in diffs];total=math.fsum(squares)
        maximum=max(lengths);ties=[i for i,d in enumerate(lengths) if d==maximum];witness=ties[0]
        values={'maxDistanceMeters':maximum,'rmsMeters':math.sqrt(total/6832),'sumSquaredDistances':total,'maxAbsoluteComponentMeters':max(abs(v) for d in diffs for v in d)}
        for key,v in values.items():compare_float(wm['name']+'/'+key,v,wm[key])
        assert wm['validVertices']==6832 and wm['witness']['globalOrdinal']==witness
        assert wm['witness']['exactTiedGlobalOrdinals']==ties
        assert all(wm['witness'][k]==v for k,v in location(witness).items())
        assert wm['witness']['left']==points[left][witness] and wm['witness']['right']==points[right][witness] and wm['witness']['delta']==diffs[witness]
        effect=[a-b for a,b in zip(mus[left],mus[right])];mu_length=math.dist(mus[left],mus[right])
        assert effect==report['muzzleOrigin']['effects'][wm['name']]['delta']
        compare_float(wm['name']+'/MuzzleNorm',mu_length,report['muzzleOrigin']['effects'][wm['name']]['normMeters'])
        metric={'name':wm['name'],'left':left,'right':right,'validVertices':6832,**values,'witness':location(witness),'tieCount':len(ties),'exactTies':ties if len(ties)<33 else {'inclusiveRange':[0,6831],'all6832':ties==list(range(6832))},'witnessDelta':diffs[witness],'fixed3934Delta':diffs[3934],'muzzleDelta':effect,'muzzleNormMeters':mu_length}
        metrics.append(metric)
    algebra=[]
    for n,b0,b1 in zip(points['N'],points['B0'],points['B1']):
        algebra.extend((q-r)-((p-r)+(q-p)) for r,p,q in zip(n,b0,b1))
    muzzle_algebra=[(q-r)-((p-r)+(q-p)) for r,p,q in zip(mus['N'],mus['B0'],mus['B1'])]
    assert max(map(abs,algebra))==report['displacementAlgebra']['maxAbsoluteVertexReconstructionResidualMeters']
    assert muzzle_algebra==report['displacementAlgebra']['muzzleReconstructionResidual']
    # Independent bounded stdlib accessor decode, not QA81/raw or Worker code.
    document,accessor=raw_glb(repo/GLB)
    animation_indexes=[i for i,a in enumerate(document['animations']) if a['name']=='Shoot'];assert animation_indexes==[8]
    animation=document['animations'][8];source_channels=[]
    for ci,ch in enumerate(animation['channels']):
        sampler=animation['samplers'][ch['sampler']]
        if sampler.get('interpolation')!='CUBICSPLINE':continue
        node=ch['target']['node'];name=document['nodes'][node]['name'];assert name in ['Arm.R','Forearm.R'] and ch['target']['path']=='rotation'
        times=[v[0] for v in accessor(sampler['input'])];triples=accessor(sampler['output'])
        assert len(times)==8 and len(triples)==24 and all(math.isfinite(t) for t in times) and all(a<b for a,b in zip(times,times[1:]))
        assert all(math.isfinite(v) for row in triples for v in row)
        tangents=[row for i,row in enumerate(triples) if i%3!=1];assert len(tangents)==16 and all(v==0 for row in tangents for v in row)
        st=next(x for x in static['channels'] if x['name']==name)
        assert [r['sourceSeconds'] for r in st['keyRows']]==times and all(r['sequentialImporterSign']==1 for r in st['keyRows'])
        assert all(fp(r['savedFrame'])==fp(t*24) for r,t in zip(st['keyRows'],times))
        assert all(v==0 for r in st['keyRows'] for field in ['mappedIncomingTangentWXYZPerSecond','mappedOutgoingTangentWXYZPerSecond'] for v in r[field])
        source_channels.append({'name':name,'node':node,'channel':ci,'input':sampler['input'],'output':sampler['output'],'times':times,'zeroFourDimensionalTangents':16,'finiteStrictlyIncreasing':True})
    assert len(source_channels)==2
    for p in native['primitives']:
        source=document['meshes'][0]['primitives'][p['primitive']]
        assert p['mesh']==0 and not p['morphAttributes'] and p['materialName']==document['materials'][source['material']]['name']
        for a in ['POSITION','JOINTS_0','WEIGHTS_0']:assert f64sha(accessor(source['attributes'][a]))==p['attributeF64Sha256'][a]
        assert f64sha(accessor(source['indices']))==p['indicesF64Sha256']
    # Validate complete compact target diffs, actual handles/rounding, and untouched 122 fingerprints.
    diff=bpy['curveDiff'];assert diff['eligibleCurves']==8 and diff['unchangedOtherCurves']==122 and diff['changedTargetKeys']==64
    assert len(bpy['originalActionsPerActionDigests'])==bpy['originalActionCount']==11
    assert diff['originalActionsBeforeDigest']==diff['originalActionsAfterDigest'] and diff['allOriginalActionsExactAfterRollback']
    assert len(diff['unchangedOtherCurveDigests'])==122 and all(r['beforeDigest']==r['afterDigest'] for r in diff['unchangedOtherCurveDigests'])
    allowed={'handle_left','handle_right','handle_left_type','handle_right_type'}
    assert len(diff['targetCurveSnapshots'])==8 and len(bpy['handleRows'])==64
    for curve in diff['targetCurveSnapshots']:
        before_curve,after_curve=curve['before'],curve['after'];assert len(before_curve['keys'])==len(after_curve['keys'])==8
        assert {k:v for k,v in before_curve.items() if k!='keys'}=={k:v for k,v in after_curve.items() if k!='keys'}
        static_channel=next(c for c in static['channels'] if '"'+c['name']+'"' in curve['dataPath'])
        for i,(before_key,after_key) in enumerate(zip(before_curve['keys'],after_curve['keys'])):
            assert {k:v for k,v in before_key.items() if k not in allowed}=={k:v for k,v in after_key.items() if k not in allowed}
            x,y=before_key['co'];row=next(r for r in bpy['handleRows'] if (r['dataPath'],r['arrayIndex'],r['keyOrdinal'])==(curve['dataPath'],curve['arrayIndex'],i))
            expected={'left':[x if i==0 else x-(x-before_curve['keys'][i-1]['co'][0])/3,y],'right':[x if i==7 else x+(before_curve['keys'][i+1]['co'][0]-x)/3,y]}
            assert row['requested']==expected and row['coPackedFloat32']==struct.pack('<2f',x,y).hex()==after_key['coPackedFloat32']
            assert fp(x)==fp(static_channel['keyRows'][i]['savedFrame']) and fp(y)==fp(static_channel['keyRows'][i]['convertedValuesWXYZ'][curve['arrayIndex']])
            assert after_key['interpolation']=='BEZIER' and after_key['handle_left_type']==after_key['handle_right_type']=='FREE'
            for side in ['left','right']:
                assert row['actual'][side]==[f32(v) for v in expected[side]]==after_key['handle_'+side]
                assert row['roundingError'][side]==[a-b for a,b in zip(row['actual'][side],expected[side])]
    parameters=[]
    for c in source_channels:
        times=c['times'];i=next(i for i in range(7) if times[i]<=CLOCK<times[i+1]);f0,f1=map(lambda t:f32(t*24),times[i:i+2])
        values={'name':c['name'],'segment':i,'sourceSecondsBracket':times[i:i+2],'savedFrameBracket':[f0,f1],'sourceDeltaSeconds':times[i+1]-times[i],'savedDeltaFrames':f1-f0,'uSource':(CLOCK-times[i])/(times[i+1]-times[i]),'uBpy':(FRAME-f0)/(f1-f0)}
        assert values==next(r for r in bpy['sampleParameters'] if r['name']==c['name']);parameters.append(values)
    # Execute fresh reviewer-owned backend scripts without importing any previous module.
    env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
    for var,name in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','matplotlib')]:
        (tmp/name).mkdir();env[var]=str(tmp/name)
    commands=[]
    for name,args in [('native',['node',str(here/'native_probe.mjs'),str(repo),str(out/'own-native.json')]),('bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(here/'bpy_probe.py'),'--',str(repo),str(out/'own-bpy.json')])]:
        with (tmp/(name+'.log')).open('w') as logfile:completed=subprocess.run(args,cwd=tmp,env=env,stdout=logfile,stderr=subprocess.STDOUT)
        commands.append({'name':name,'argv':args,'exitCode':completed.returncode,'externalLog':str(tmp/(name+'.log'))});write(out/'commands.json',commands)
        assert completed.returncode==0,name
    own_native=read(out/'own-native.json');own_bpy=read(out/'own-bpy.json')
    assert own_native['node']=='v24.22.3' and own_native['three']=='170' and own_bpy['blender']=='4.3.2'
    assert own_native['coordinateF64Sha256']==coordinate_hashes['N'] and own_native['muzzle']==mus['N']
    assert own_native['clock']=={'requested':CLOCK,'mixer':CLOCK,'action':CLOCK,'weight':1,'timeScale':1,'loop':2200,'clamp':True,'activeActions':1}
    assert own_native['cleanup']['activeActions']==0
    assert [r['ordinal'] for r in own_native['selected']]==ORDINALS
    assert all(row['point']==points['N'][row['ordinal']] for row in own_native['selected'])
    assert own_native['primitives']==primitives
    for st in own_bpy['states']:
        state=st['state'];assert st['coordinateF64Sha256']==coordinate_hashes[state] and st['muzzle']==mus[state]
        assert st['clock']=={'requested':CLOCK,'frame':FRAME,'seconds':CLOCK,'weight':1,'blend':'REPLACE','allNlaMuted':True}
        assert [r['ordinal'] for r in st['selected']]==ORDINALS and all(r['point']==points[state][r['ordinal']] for r in st['selected'])
    assert own_bpy['originalActionsExactAfterCleanup'] and own_bpy['openingStateDigest']==own_bpy['closingStateDigest']
    assert own_bpy['cleanup']=={'allBpyIDCollectionsIdentityExact':True,'ownedCopyRemoved':True,'meshesCleared':True,'saved':False}
    assert own_bpy['curveControls']['eligibleCurves']==8 and own_bpy['curveControls']['unchangedOtherCurves']==122 and own_bpy['curveControls']['unchangedKeyCoCount']==64
    for r in own_bpy['targetHandles']:
        wr=next(w for w in bpy['handleRows'] if (w['dataPath'],w['arrayIndex'],w['keyOrdinal'])==(r['path'],r['component'],r['key']))
        assert r['coF32']==wr['coPackedFloat32'] and r['left']==wr['actual']['left'] and r['right']==wr['actual']['right'] and r['types']==wr['handleTypes']
    assert all(not any(v.values()) for v in own_bpy['serializerContext'].values())
    after=inv(repo,worker);assert before==after
    preservation={'criticalFiles':len(before),'inventoryBeforeSha256':digest(before),'inventoryAfterSha256':digest(after),'unchanged':True,'protectedScope':['source GLB/blend','all old QA81/82/83 files','immutable QA84 plan/method/static proof','all 13 frozen Worker files'],'frozenWorker':{'files':13,'bytes':428080,'shaList':sha(worker/'SHA256SUMS'),'manifest':sha(worker/'manifest.json')},'fileInventory':before}
    write(out/'preservation.json',preservation)
    audit={'schema':'ST84_FRESH_INDEPENDENT_RUNTIME_REVIEW_V1','reviewer':'tangent_runtime_reviewer84','status':'PASS_BOUNDED_MEASURED_COUNTERFACTUAL_DRAFT','predeclarationCommit':PC,'fixedClock':{'seconds':CLOCK,'frame':FRAME,'fps':24,'phase':[5,34],'newTimeGrid':False},'workerFiveStableOutputsExact':stable_hashes,'independence':{'newReducer':'stdlib math.dist and math.fsum over all four fresh 6832-vertex streams; no Worker reducer import','newRawDecoder':'bounded GLB/accessor decoder in this audit, no QA81/raw import','newNativeProbe':'actual GLTFLoader r170 direct newly loaded owned scene/one mixer/action; full digest and six selected ordinals','newBpyProbe':'fresh script, original/copy/original, handles only, full digests and six ordinals, all Bpy ID collections/opening state/original actions checked','reusedEvidence':'Worker executes immutable PHASE1 static-preflight.py and QA81 raw decoder. Reviewer inspects/revalidates their output and source identity; does not call this independent full mapping implementation.'},'sourceChannels':source_channels,'sourceZeroTangentCount':32,'coordinateDigests':coordinate_hashes,'baselineExactST82':True,'rollbackAllCoordinatesAndMuzzleExactB0':True,'independentVertexMetrics':metrics,'numericComparisons':comparisons,'roundoffBudgetMeaning':'32 binary64 epsilons times result magnitude; reducer rounding budget only, never art/geometry acceptance tolerance. Witnesses/ties/coordinates/digests/controls require exact agreement.','algebra':{'formula':'B1-N=(B0-N)+(B1-B0)','maxAbsoluteVertexResidualMeters':max(map(abs,algebra)),'muzzleResidual':muzzle_algebra},'sampleParameters':parameters,'curveControls':{'all64CoPackedFloat32Exact':True,'eligibleHandleOnlyCurves':8,'keys':64,'otherCurvesExact':122,'originalActionsExact':11,'ownHandlesExactlyMatchWorker':True,'BEZIERRetained':True,'FREEHandles':True,'unusedEndpointOwnCo':True},'serializerCoverage':{'reviewed':'Worker traverses writable noncollection RNA plus action custom properties/groups/curves/keys/samples/modifiers. Read-only/computed fields excluded. Struct references serialize identity rather than recursively arbitrary children.','contextCorroborated':'Own Bpy snapshot also includes pose markers; all11 actions have no pose markers, asset data, action animation data, modifiers, sample points, libraries or overrides. All Bpy ID collections and opening animation/NLA/frame/basis restored.','limit':'Coverage is current concrete authoring state, not a generic complete serializer of every possible Blender RNA tree.'},'ownProbeSelectedOrdinals':ORDINALS,'ownBackendFullDigestsExact':True,'ownMuzzleExact':True,'currentImporterSourcePinned':True,'historicalST79ImporterIdentityVerified':False,'preservation':{'criticalFiles':len(before),'unchanged':True},'findings':[],'limits':['One combined two-channel intervention at one predeclared clock; no isolated per-channel effects, policy search, new time grid or full-curve validation.','All32 source tangent tuples are zero; no nonzero-tangent mapping evaluator claim. Symbolic fixed Hamilton map is real-linear, while Float32 mathutils arithmetic rounds.','uSource and uBpy differ; handles have Float32 rounding. No exact common-source-time parity claim.','Measured response does not prove historical79 importer identity, sole cause or whole-importer correctness.','Muzzle origin only; aim/axis/hit/range unverified.','No persisted candidate, source repair, save/reimport/export, network/install/provider, art/whole-curve/C1/contact/PBR/neutral/roundtrip/runtime/performance/human/G1 acceptance.'],'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'}
    write(out/'audit.json',audit)
    print(json.dumps({'status':audit['status'],'criticalFiles':len(before),'ownBackendFullDigestsExact':True,'findings':0}))
if __name__=='__main__':
    repo,worker,wr,wt,out,tmp=[Path(p).absolute() for p in sys.argv[1:]]
    try:main(repo,worker,wr,wt,out,tmp)
    except Exception as e:
        if out.is_dir():write(out/'failure.json',{'status':'NEEDS_WORK_REVIEW_FAILED','type':type(e).__name__,'message':str(e),'traceback':traceback.format_exc()})
        raise
