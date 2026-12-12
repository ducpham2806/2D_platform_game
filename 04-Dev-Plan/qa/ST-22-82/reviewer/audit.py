"""Independent ST82 audit: REPO WORKER_PACKAGE WORKER_RESULTS WORKER_TRANSIENT NEW_RESULTS NEW_TRANSIENT.
No Worker modules imported. Uses math.dist/fsum; 8ULP numeric comparison is not an asset threshold.
"""
import sys,os,math,json,hashlib,struct,subprocess
from pathlib import Path
sys.dont_write_bytecode=True
repo,pkg,results,streams,out,tmp=[Path(p).absolute() for p in sys.argv[1:]]
repo=repo.resolve(strict=True);here=Path(__file__).resolve().parent
for p in [out,tmp]:
 assert not p.exists() and repo not in p.resolve().parents and p.resolve()!=repo
 assert not any(a.is_symlink() for a in [p,*p.parents]);p.mkdir(parents=True)
def read(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def put(p,v):p.write_text(json.dumps(v,indent=2,allow_nan=False)+'\n')
def hashpoints(v):return hashlib.sha256(b''.join(struct.pack('<3d',*p) for p in v)).hexdigest()
def inv(p):return {str(f.relative_to(p)):sha(f) for f in sorted(p.rglob('*')) if f.is_file()}
assert sha(pkg/'SHA256SUMS')=='2738273b7ca33bd74263133a14aec5415315016864f4d371bdc5e6e5ac145d70'
packageBefore=inv(pkg)
listed={n:h for h,n in (line.split('  ',1) for line in (pkg/'SHA256SUMS').read_text().splitlines())}
assert set(listed)==set(packageBefore)-{'SHA256SUMS'} and all(packageBefore[n]==h for n,h in listed.items())
assert len(packageBefore)==9 and sum((pkg/n).stat().st_size for n in packageBefore)==30584
plan='04-Dev-Plan/qa/ST-22-82/plan.md';glb='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb';blend='05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
sourcePaths=[repo/plan,repo/glb,repo/blend]
for root in ['04-Dev-Plan/qa/ST-22-81','05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic']:
 sourcePaths += [p for p in (repo/root).rglob('*') if p.is_file()]
before={str(p.relative_to(repo)):sha(p) for p in sourcePaths}
assert sha(repo/glb)=='c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971'
assert sha(repo/blend)=='92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad'
assert subprocess.check_output(['git','show','2c1e477:'+plan],cwd=repo)==(repo/plan).read_bytes()
summary=read(results/'summary.json');frozen=read(pkg/'results/summary.json');assert summary==frozen
pins=read(results/'pins.json');assert pins==read(pkg/'results/pins.json')
for p,h in pins['pinnedRepoInputs'].items():assert sha(repo/p)==h,p
assert pins['runnerSha256']==sha(pkg/'run.py')
workerPres=read(results/'preservation.json');assert workerPres['unchanged'] and workerPres['beforeInventorySha256']==workerPres['afterInventorySha256']
baseRows=[json.loads(x) for x in (repo/'05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/results/metrics.jsonl').read_text().splitlines()]
old=next(r for r in baseRows if r['rowId']=='Shoot::mid-02')
b=read(streams/'bpy.json');n=read(streams/'native.json');br=b['rows'][0];nr,na=n['rows']
assert b['blender']=='4.3.2' and b['importerVersion']==[4,3,47] and n['node']=='v24.22.3' and n['three']=='170'
assert b['allWeightsExact'] and b['vertices']==6832 and b['triangles']==3626
assert b['cleanup']=={'activeAction':None,'frame':0,'subframe':0.,'allNlaMuted':True,'saved':False,'evaluatedMeshesCleared':True}
assert br['clock']['blend']=='REPLACE' and br['clock']['influence']==1 and br['clock']['allNlaMuted']
requested=old['sourceSeconds'];actual=br['clock']['frame']*br['clock']['fpsBase']/br['clock']['fps']
assert br['clock']['requestedFrame']==requested*24 and br['clock']['frame']==old['blender']['actualFrame']
assert summary['requestedSeconds']==requested and summary['actualBpySeconds']==actual and summary['clockDeltaSeconds']==actual-requested
assert summary['nativeClockStates']==[nr['clock'],na['clock']] and summary['bpyClockState']==br['clock']
for row,t in [(nr,requested),(na,actual)]:
 c=row['clock'];assert c['time']==c['actionTime']==t and c['weight']==1 and c['activeActions']==1 and not c['paused'] and c['enabled'] and c['loop']==2200 and c['clamp']
def points(r,key):
 assert [p['ordinal'] for p in r['points']]==list(range(6832))
 v=[p[key] for p in r['points']];assert all(len(p)==3 and all(math.isfinite(x) for x in p) for p in v);return v
N=points(nr,'worldAfterC');A=points(na,'worldAfterC');B=points(br,'world')
assert hashpoints(N)==old['native']['positionSha256'] and hashpoints(B)==old['blender']['positionSha256']
assert nr['muzzleOrigin']==old['native']['muzzleOrigin'] and br['muzzleOrigin']==old['blender']['muzzleOrigin']
assert summary['coordinateDigests']=={'Nrequested':hashpoints(N),'Nactual':hashpoints(A),'B':hashpoints(B)}
def ulpcheck(actual,expected):
 d=abs(actual-expected);u=math.ulp(expected);assert d<=8*u,(actual,expected,d/u);return d/u
reductions=[]
for observed,left,right in zip(summary['vertexMetrics'],[B,A,B],[N,N,A]):
 vectors=[tuple(a-b for a,b in zip(x,y)) for x,y in zip(left,right)]
 norms=[math.dist(x,y) for x,y in zip(left,right)];mx=max(norms);i=norms.index(mx)
 squares=[math.fsum(v*v for v in d) for d in vectors];ss=math.fsum(squares);rms=math.sqrt(ss/len(norms));component=max(abs(x) for d in vectors for x in d)
 diff={'max':ulpcheck(observed['maxDistanceMeters'],mx),'RMS':ulpcheck(observed['rmsMeters'],rms),'sumSquared':ulpcheck(observed['sumSquaredDistances'],ss),'maxAbsComponent':ulpcheck(observed['maxAbsoluteComponentMeters'],component)}
 w=observed['witness'];assert w['globalOrdinal']==i and w['left']==left[i] and w['right']==right[i] and w['delta']==list(vectors[i]);assert i==3934
 assert observed['validVertices']==6832 and w['exactTiedGlobalOrdinals']==[k for k,v in enumerate(norms) if v==mx]
 reductions.append({'name':observed['name'],'independentMaxMeters':mx,'independentRmsMeters':rms,'lowestMaxOrdinal':i,'reportedVsIndependentULPs':diff})
assert summary['vertexMetrics'][0]['maxDistanceMeters']==old['vertexMetrics']['maxVertexDistanceMeters']
assert summary['vertexMetrics'][0]['rmsMeters']==old['vertexMetrics']['rmsVertexDistanceMeters']
reconstruction=0.
for i,(bpoint,npoint,apoint) in enumerate(zip(B,N,A)):
 d=[x-y for x,y in zip(bpoint,npoint)];c=[x-y for x,y in zip(apoint,npoint)];rem=[x-y for x,y in zip(bpoint,apoint)];rec=[x+y for x,y in zip(c,rem)];err=[x-y for x,y in zip(d,rec)]
 reconstruction=max(reconstruction,*map(abs,err))
 if i==3934:
  w=summary['originalWitness3934'];assert w['B']==bpoint and w['Nrequested']==npoint and w['Nactual']==apoint and w['baseline']==d and w['nativeClockResponse']==c and w['remaining']==rem and w['reconstruction']==rec and w['reconstructionResidual']==err
assert reconstruction==summary['maxVertexReconstructionResidualMeters']
socket=summary['muzzleOrigin'];socketULPs={}
for key,lft,rgt in [('baseline',br['muzzleOrigin'],nr['muzzleOrigin']),('nativeClockResponse',na['muzzleOrigin'],nr['muzzleOrigin']),('remaining',br['muzzleOrigin'],na['muzzleOrigin'])]:
 assert socket[key]==[x-y for x,y in zip(lft,rgt)];socketULPs[key]=ulpcheck(socket['normsMeters'][key],math.dist(lft,rgt))
socketerr=[d-(c+rr) for d,c,rr in zip(socket['baseline'],socket['nativeClockResponse'],socket['remaining'])]
assert socket['reconstructionResidual']==socketerr and socket['maxAbsReconstructionResidualMeters']==max(map(abs,socketerr))
request={'glb':glb,'times':[requested,actual],'ordinals':[0,2158,3934,3958,6831]};put(tmp/'request.json',request)
cmd=['node',str(here/'native-probe.mjs'),str(repo),str(tmp/'request.json'),str(tmp/'native-probe.json')]
with (tmp/'native-probe.log').open('w') as log:subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT,check=True,cwd=tmp,env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1'))
own=read(tmp/'native-probe.json');assert own['node']=='v24.22.3' and own['three']=='170'
for ownrow,shared,t in zip(own['rows'],[nr,na],[requested,actual]):
 assert ownrow['seconds']==ownrow['actionTime']==ownrow['mixerTime']==t and ownrow['weight']==1 and ownrow['activeActions']==1 and ownrow['enabled'] and not ownrow['paused'] and ownrow['loop']==2200 and ownrow['clamp']
 for p in ownrow['points']:assert p['point']==shared['points'][p['ordinal']]['worldAfterC']
 assert ownrow['muzzle']==shared['muzzleOrigin']
assert inv(pkg)==packageBefore
assert before=={str(p.relative_to(repo)):sha(p) for p in sourcePaths}
put(out/'audit.json',{'status':'PASS_ONE_CASE_NATIVE_CLOCK_SUBSTITUTION_CORRECTNESS','workerShaList':sha(pkg/'SHA256SUMS'),'workerFiles':9,'workerBytes':30584,'predeclarationCommit':subprocess.check_output(['git','rev-parse','2c1e477'],cwd=repo,text=True).strip(),'all6832RowsAndBaselineDigestsChecked':True,'MuzzleBaselineExact':True,'requestedSeconds':requested,'actualBpySeconds':actual,'clockDeltaSeconds':actual-requested,'independentReductions':reductions,'maxVertexReconstructionResidualMeters':reconstruction,'socketNormComparisonULPs':socketULPs,'socketReconstructionResidual':socketerr,'ownNativeProbe':{'times':request['times'],'ordinals':request['ordinals'],'pointPairs':10,'allWorldPointsAndSocketOriginsExact':True,'method':'fresh owned rig/action; mixer.update(seconds); fixed coordinate C; no Worker imports'},'protectedSourcePaths':len(before),'workerAndProtectedSourcesUnchanged':True,'openFindings':[],'numericalComparison':'8ULP roundoff check for independent math.dist/fsum versus Worker sum/Kahan; no asset tolerance','limits':['One case/two declared clocks only; not general clock error bound or full curve.','A native-clock substitution leaves a difference at this sample; no interpolation/import/FP/skin/backend cause isolation.','Max norms are not additive; pointwise vectors are decomposed.','No art/runtime/neutral/PBR/contact/aim/roundtrip/human/G1 acceptance.'],'diagnosticArt':'DRAFT','humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'})
print('PASS independent all6832 reducer/decomposition + 10selectednativepoints, source preservation')
