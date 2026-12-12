"""ST74 same-author audit: GLB topology/raw TRS FK, drawn buffers, frozen70 parity and encoded media."""
from pathlib import Path
import sys, json, gzip, struct, hashlib, subprocess, io, re, math
import numpy as np
from PIL import Image
repo, candidate, control, out = [Path(x).absolute() for x in sys.argv[1:]]
repo=repo.resolve()
assert out!=Path('/') and out!=repo and repo not in out.parents and out not in repo.parents
assert not out.exists() and not any(p.is_symlink() for p in [out,*out.parents])
out.mkdir(parents=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
def load(d):
    a=d/'render-report.json';b=d/'render-report.json.gz'
    assert a.exists()!=b.exists(), 'Exactly one raw report per directory'
    raw=a.read_bytes() if a.exists() else gzip.decompress(b.read_bytes())
    return json.loads(raw),sha(raw)
ca,csha=load(candidate);co,osha=load(control)
qa=repo/'04-Dev-Plan/qa/ST-22-74'
inputs={'renderer':qa/'render-short-bridge.mjs','studyRecipe':repo/'05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study/single-rig-aim-cue-scenarios.json'}
cfg=json.loads(inputs['studyRecipe'].read_text());root=repo/'05-Assets/prototype-3d/review/kai-unit-k'
inputs.update({'recipe':repo/cfg['recipe70Relative'],'observer':root/'single-rig-aim-cue-study/single-rig-aim-reference.mjs','sourcePreview':repo/cfg['previewEventsRelative'],'baselineHelper':repo/cfg['helper67Relative'],'three':repo/'game/node_modules/three/build/three.module.js','loader':repo/'game/node_modules/three/examples/jsm/loaders/GLTFLoader.js','skeleton':repo/'game/node_modules/three/examples/jsm/utils/SkeletonUtils.js'})
recipe=json.loads(inputs['recipe'].read_text())
inputs.update({'model':repo/recipe['sourceRelative'],'fit':repo/recipe['vfxRelative'],'weightHelper':repo/recipe['weightHelperRelative']})
for report,variant,h in [(ca,'SHORT74_T080',cfg['helper70Relative']),(co,'CONTROL70_T120',cfg['helper70Relative'])]:
    assert report['variant']==variant and report['status']=='PASS' and not report['errors']
    candidate_path=root/'single-rig-short-bridge-study/single-rig-short-bridge-scenarios.json'
    candidate_cfg=json.loads(candidate_path.read_text())
    assert candidate_cfg=={**recipe,'bridgeDurationSeconds':.08}
    assert report['inputHashes']['candidateConfig']==sha(candidate_path.read_bytes())
    expected_t=.08 if report is ca else .12
    assert report['bridgeDurationSeconds']==expected_t
    assert report['inputHashes']['activeConfig']==(sha(candidate_path.read_bytes()) if report is ca else sha(inputs['recipe'].read_bytes()))
    assert report['sameHelperForBothVariants']
    for k,p in {**inputs,'helper':repo/h}.items():assert report['inputHashes'][k]==sha(p.read_bytes()),k
assert sha(inputs['observer'].read_bytes())=='e98b27dadef735ba882b377ed761a529e665c3d33e49b1bf4ed4d0cba3665fbc'
assert sha(inputs['model'].read_bytes())==recipe['sourceSha256']
groups=['01 capture/helper/observer/recipe/model/dependency input hashes match retained source']
b=inputs['model'].read_bytes();assert b[:4]==b'glTF' and b[16:20]==b'JSON'
gltf=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
parents={c:i for i,n in enumerate(gltf['nodes']) for c in n.get('children',[])}
i=next(i for i,n in enumerate(gltf['nodes']) if n.get('name')=='Muzzle');chain=[]
while True:
    chain.insert(0,i)
    if i not in parents:break
    i=parents[i]
sanitize=lambda s:re.sub(r'[\[\].:/]','',s.replace(' ','_'))
names=[sanitize(gltf['nodes'][i]['name']) for i in chain]
assert names==['Unit-K','Unit-K_Rig','Pelvis','Spine','ArmR','ForearmR','Muzzle']
def matrix(a):return np.array(a,dtype=float).reshape((4,4),order='F')
def trs(p,q,s):
    # Direct xyzw quaternion TRS, no normalization or Three matrix implementation.
    x,y,z,w=q;x2=2*x;y2=2*y;z2=2*z
    a=np.array([[1-y*y2-z*z2,x*y2-w*z2,x*z2+w*y2],[x*y2+w*z2,1-x*x2-z*z2,y*z2-w*x2],[x*z2-w*y2,y*z2+w*x2,1-x*x2-y*y2]],dtype=float)
    m=np.eye(4);m[:3,:3]=a@np.diag(s);m[:3,3]=p;return m
def residual(a,b):return float(np.max(np.abs(np.array(a)-np.array(b))))
def fk(f,native=False):
    m=matrix(f['raw']['characterMatrix']);quats=f['receipt']['carry']['nativeLocalQuaternions']
    for idx,name in zip(chain,names):
        source=gltf['nodes'][idx];assert 'matrix' not in source
        local=f['raw']['nodes'].get(name,source)
        p=local.get('position',source.get('translation',[0,0,0]));q=local.get('quaternion',source.get('rotation',[0,0,0,1]));s=local.get('scale',[1,1,1])
        if native and name in ['ArmR','ForearmR']:q=quats[['ArmR','ForearmR'].index(name)]
        m=m@trs(p,q,s)
    return m
stats={k:0.0 for k in ['actualFkResidual','nativeFkResidual','metricResidual','drawnFloat32EndpointResidualM','markerEndpointResidualM','maxGuideAbsNdcXY','maxBodyAbsNdcXY','frozen70PoseResidual','pairedProtectedResidual']}
checks=[]
for label,report,directory in [('candidate',ca,candidate),('control',co,control)]:
    assert len(report['frames'])==81 and len([f for f in report['frames'] if f['raw']])==74
    assert len(report['ui'])==2 and report['independentReview']=='PENDING_AT_CAPTURE'
    live=0
    for f in report['frames']:
        r=f['receipt'];a=f['aimReference'];drawn=f['guideGeometry'];vp=f['viewport'];layout=f['uiLayout']
        assert f['guides']['primitives']==6 and not f['guides']['depthTest']
        assert f['guides']['referenceRigCount']==f['guides']['referenceMixerCount']==0
        t=layout['statsText'];assert t['left']>=0 and t['right']<=vp['width'] and t['top']>=layout['header']['bottom'] and t['bottom']<layout['footer']['top']
        assert all(b['width']>=44 and b['height']>=44 for b in layout['buttons'])
        assert not f['sourceAnnotations']['dispatched']
        if not a:
            assert r['state']=='disposed' and f['raw'] is None and not drawn and not f['guides']['visible'] and r['resources']['totalMixerCount']==0
            continue
        live+=1
        assert r['resources']['characterRigCount']==1 and r['resources']['totalMixerCount']==2
        assert a['referenceRigCount']==a['referenceMixerCount']==0 and f['guides']['visible']
        assert len(f['raw']['nodes'])==14
        actual=fk(f);native=fk(f,True)
        ar=residual(actual,matrix(a['actualWorldMatrix']));nr=residual(native,matrix(a['nativeWorldMatrix']))
        stats['actualFkResidual']=max(stats['actualFkResidual'],ar);stats['nativeFkResidual']=max(stats['nativeFkResidual'],nr)
        assert ar<1e-10 and nr<1e-10
        assert residual(actual,matrix(f['raw']['nodes']['Muzzle']['worldMatrix']))<1e-10
        u=actual[:3,1]/np.linalg.norm(actual[:3,1]);v=native[:3,1]/np.linalg.norm(native[:3,1]);p=actual[:3,3];n=native[:3,3]
        metrics=[math.atan2(np.linalg.norm(np.cross(u,v)),np.dot(u,v)),np.linalg.norm(p-n),np.linalg.norm(p+2*u-n-2*v)]
        mr=residual(metrics,[a['angleRadians'],a['socketSeparationM'],a['tipSeparationM']]);stats['metricResidual']=max(stats['metricResidual'],mr);assert mr<1e-10
        for key,start,end,color in [('actual',p,p+2*u,'45efff'),('native',n,n+2*v,'ffc254')]:
            d=drawn[key];assert d['color']==color and not d['depthTest'];assert residual(matrix(d['worldMatrix']),np.eye(4))<1e-12
            ep=np.array(d['positions']).reshape(2,3);er=residual(ep,np.array([start,end]));stats['drawnFloat32EndpointResidualM']=max(stats['drawnFloat32EndpointResidualM'],er);assert er<5e-7
            for m,target in zip(d['markerWorld'],[start,end]):
                e=residual(matrix(m)[:3,3],target);stats['markerEndpointResidualM']=max(stats['markerEndpointResidualM'],e);assert e<1e-10
        assert drawn['native']['dashSize']==.09 and drawn['native']['gapSize']==.05
        ndc=np.array(f['guideNdc']);assert np.max(np.abs(ndc[:,:2]))<.95 and np.max(np.abs(ndc[:,2]))<1
        stats['maxGuideAbsNdcXY']=max(stats['maxGuideAbsNdcXY'],float(np.max(np.abs(ndc[:,:2]))))
        box=f['raw']['visibleBounds'];body=max(abs(v) for k in ['ndcMin','ndcMax'] for v in box[k][:2]);assert body<.95;stats['maxBodyAbsNdcXY']=max(stats['maxBodyAbsNdcXY'],body)
        age=r['shot']['ageSeconds'];active=r['shot']['active'];cue=report['sourcePreview']
        assert f['sourceAnnotations']['aimAge']==(active and cue['aimWindow'][0]<=age<cue['aimWindow'][1])
        assert f['sourceAnnotations']['flashAge']==(active and cue['flashWindow'][0]<=age<cue['flashWindow'][1])
    if label=='control':
        old=json.loads((repo/'04-Dev-Plan/qa/ST-22-70/media/candidate/render-report.json').read_text())
        assert len(old['frames'])==len(report['frames'])
        for f,g in zip(report['frames'],old['frames']):
            assert f['frame']==g['frame'] and f['wallTime']==g['wallTime'] and f['receipt']==g['receipt']
            if f['raw']:
                assert f['raw']['nodes']==g['raw']['nodes']
                assert f['raw']['characterMatrix']==g['raw']['characterMatrix'] and f['raw']['effectLocal']==g['raw']['effectLocal']
    for f in report['frames']:
        for c in f['cuts']:
            assert c['muzzleJumpM']==0 and c['beforeAim'] and c['afterAim']
    pc=[f for f in report['frames'] if f.get('mode')!='touch']
    held=[pc[i] for i in [13,17,19]]
    assert all(f['paused'] for f in held)
    assert held[0]['aimReference']==held[1]['aimReference']==held[2]['aimReference']
    assert held[0]['raw']['nodes']==held[1]['raw']['nodes']==held[2]['raw']['nodes']
    assert held[0]['receipt']['burst']['visible'] and not held[-1]['receipt']['burst']['visible']
    for ui in report['ui']:
        assert ui['status']=='PASS' and ui['held']['characterMixerTime']==ui['paused']['characterMixerTime']
        assert ui['retry']['resources']['totalMixerCount']==2 and ui['retry']['characterMixerTime']==ui['expired']['characterMixerTime']
        assert ui['disposedAim']['aim'] is None and not ui['disposedAim']['visible']
    checks.append({'variant':label,'rows':len(report['frames']),'liveRows':live,'frozen70ReceiptAndPoseParity':'EXACT_CONTROL' if label=='control' else 'CANDIDATE_ARM_POSE_DIFFERS_EXPECTED','cutJumpsM':[c['muzzleJumpM'] for f in pc for c in f['cuts']],'maxSampledAngleDegrees':max(math.degrees(f['aimReference']['angleRadians']) for f in pc if f['aimReference'])})
for a,b in zip(ca['frames'],co['frames']):
    if not a['raw']:continue
    for k,n in a['raw']['nodes'].items():
        if k not in ['ArmR','ForearmR','Muzzle']:assert n==b['raw']['nodes'][k]
    assert a['aimReference']['nativeWorldMatrix']==b['aimReference']['nativeWorldMatrix']
    for k in ['characterMixerTime','effectMixerTime','actions','baseClip','shot','burst','trackCounts']:
        if k in a['receipt']:assert a['receipt'][k]==b['receipt'][k],k
groups+=['02 capture81rows/74live, one character+FX mixer, UI text bounds/touch targets and zero browser errors', '03 raw GLB topology + direct TRS FK rederive actual/native and angle/socket/tip for all148live rows', '04 rendered Float32 line buffers/markers/colors/dashes/depth mode and projected guide/actor bounds', '05 manual source-age annotations remain distinct from actual FX; sampled cuts jump0', '06 control exact frozen70 receipt/pose/effect parity and paired protected body/native/clock matrices', '07 paused guide/pose stability, FX expiry, UI retry clock/mixer reuse and hidden null disposed guide']
def run(args):return subprocess.check_output(args,stderr=subprocess.PIPE)
def probe(p):return json.loads(run(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,codec_name,nb_read_frames,r_frame_rate','-of','json',str(p)]))['streams'][0]
def decode(p,n):return np.array(Image.open(io.BytesIO(run(['ffmpeg','-v','error','-i',str(p),'-vf',f'select=eq(n\\,{n})','-fps_mode','passthrough','-frames:v','1','-f','image2pipe','-vcodec','png','-']))).convert('RGB'))
encoded=[];comparisons=[]
for label,directory,frames in [('candidate',candidate,[11,13,23,34,54,72]),('control',control,[11,23])]:
    movie=directory/'single-rig-preview.mp4';meta=probe(movie);assert (meta['width'],meta['height'],int(meta['nb_read_frames']),meta['r_frame_rate'])==(960,576,79,'30/1');encoded.append({'variant':label,**meta,'sha256':sha(movie.read_bytes())})
    keys={11:'early-carry',13:'paused-carry',23:'cut',34:'post-bridge',54:'retry',72:'disposed'}
    for frame in frames:
        png=directory/f'pc-{keys[frame]}.png';a=np.array(Image.open(png).convert('RGB'));b=decode(movie,frame);e=np.abs(a.astype(float)-b);mae=float(e.mean());assert mae<5
        comparisons.append({'kind':'still-to-encoded','variant':label,'frame':frame,'meanAbsByteError':mae,'p99AbsByteError':float(np.percentile(e,99)),'pngSha256':sha(png.read_bytes())})
comparison=out/'compare.mp4'
run(['ffmpeg','-y','-v','error','-i',str(control/'single-rig-preview.mp4'),'-i',str(candidate/'single-rig-preview.mp4'),'-filter_complex','hstack=inputs=2','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',str(comparison)])
meta=probe(comparison);assert (meta['width'],meta['height'],int(meta['nb_read_frames']))==(1920,576,79);encoded.append({'variant':'compare',**meta,'sha256':sha(comparison.read_bytes())})
for frame in [13,23]:
    both=decode(comparison,frame)
    if frame==23:Image.fromarray(both).save(out/'compare-cut.png')
    for label,directory,half in [('control',control,both[:,:960]),('candidate',candidate,both[:,960:])]:
        source=decode(directory/'single-rig-preview.mp4',frame);mae=float(np.abs(source.astype(float)-half).mean());assert mae<5
        comparisons.append({'kind':'hstack-half-to-source-encoded','variant':label,'frame':frame,'meanAbsByteError':mae})
groups+=['08 H26479frames/30fps dimensions +8still-to-encoded and4hstack-half comparisons (lossy, MAE<5/255 correspondence check only)']
protection=json.loads((qa/'protected-files.json').read_text())
for f in protection['files']:assert sha((repo/f['path']).read_bytes())==f['sha256'],f['path']
assert not run(['git','-C',str(repo),'diff','--name-only',protection['baseCommit'],'--',*protection['protectedGitObjectIds']])
groups+=['09 frozen277files and6runtime/data/package/script roots unchanged']
result={'status':'SELF_VERIFIED_INDEPENDENT_REVIEW_PENDING','baseCommit':protection['baseCommit'],'groupCount':len(groups),'groups':groups,'sourceCaptureJsonSha256':{'candidate':csha,'control':osha},'auditScriptSha256':sha(Path(__file__).read_bytes()),'sourceGlbSha256':sha(inputs['model'].read_bytes()),'rawGlbMuzzleChain':names,'stats':stats,'captureChecks':checks,'encoded':encoded,'encodedComparisons':comparisons,'old70Parity':'Control only exactfrozen70 actor/bone/effect/clock/action receipts; candidate arms differ intentionally. Paired protectedbody/native/clock parity exact; not pixel/art parity','independentReview':'PENDING_AT_CAPTURE','limits':['same-author audit, no fresh peer review','finite30fps PC +two touch captures, not71 dense maxima or continuous bounds','guide2m is not range/target/miss/hit; depthTest false overlay','no target/contact/C1/art/runtime/performance/G1 acceptance','onlybridgeT.08vs.12; helper/GLB/runtime unchanged, no profilewinner or paid generation']}
(out/'media-audit.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({'status':result['status'],'groups':len(groups),'stats':stats,'checks':checks,'encodedComparisons':len(comparisons)}))
