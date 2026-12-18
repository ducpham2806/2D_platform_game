"""Portable independent finite review. Existing deps, external fresh output only.
Usage: audit.py REPO PACKAGE FRESH_WORKER_RESULTS WORKER_STREAMS NEW_REVIEW_RESULTS NEW_REVIEW_TRANSIENT
This code never imports the Worker modules. Worker reproduction is a separate action.
"""
import sys,os,json,math,struct,subprocess,hashlib
sys.dont_write_bytecode=True
from pathlib import Path
from collections import Counter
import numpy as np
import raw

repo,pkg,worker,streams,out,tmp=[Path(x).absolute() for x in sys.argv[1:]]
repo=repo.resolve(strict=True);pkg=pkg.resolve(strict=True);here=Path(__file__).resolve().parent
for p in [out,tmp]:
 assert not p.exists() and repo not in p.resolve().parents and p.resolve()!=repo
 assert not any(a.is_symlink() for a in [p,*p.parents]);p.mkdir(parents=True)
PACKAGE_SHA='818c865037ebfc8f71fb76e83e69605800c04098f16754a795464b930fd777ba'
MANIFEST_SHA='a3a8c4dae7e686ce6bc82a88a7bace0266f7bef189a4529ba97fed7d7b86f5a9'
COMMIT='a488c2565917f2602ba4b883c03de1b38e469a32'
planRel='04-Dev-Plan/qa/ST-22-81/'
def protected():
 paths=[]
 for root in ['05-Assets/prototype-3d/review/kai-unit-k/land-plant-study','05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff','04-Dev-Plan/qa/ST-22-79','04-Dev-Plan/qa/ST-22-80']:
  paths.extend(p for p in (repo/root).rglob('*') if p.is_file())
 paths.extend(repo/(planRel+n) for n in ['measurement-plan.json','plan-review.json','predeclaration.md'])
 return {str(p.relative_to(repo)):raw.sha(p) for p in sorted(set(paths))}
def packageInventory(): return {str(p.relative_to(pkg)):raw.sha(p) for p in sorted(pkg.rglob('*')) if p.is_file()}
before=protected();packageBefore=packageInventory()
assert raw.sha(pkg/'SHA256SUMS')==PACKAGE_SHA and raw.sha(pkg/'manifest.json')==MANIFEST_SHA
assert len(packageBefore)==37 and sum((pkg/p).stat().st_size for p in packageBefore)==7898259
listed={}
for line in (pkg/'SHA256SUMS').read_text().splitlines():
 h,p=line.split('  ',1);assert p not in listed and not (pkg/p).is_symlink() and Path(p).is_relative_to('.');listed[p]=h
assert set(listed)==set(packageBefore)-{'SHA256SUMS'} and all(packageBefore[p]==h for p,h in listed.items())
for p in before:
 assert not p.endswith(('.pyc','.f64','.blend1')) and '__pycache__' not in Path(p).parts
for name in ['measurement-plan.json','plan-review.json','predeclaration.md']:
 assert subprocess.check_output(['git','show',COMMIT+':'+planRel+name],cwd=repo)==(repo/(planRel+name)).read_bytes()
plan=raw.read(repo/(planRel+'measurement-plan.json'));assert (pkg/'results/plan.json').read_bytes()==(repo/(planRel+'measurement-plan.json')).read_bytes()
subprocess.run(['git','merge-base','--is-ancestor',plan['basedOnRepositoryCommit'],COMMIT],cwd=repo,check=True)
predeclaredPackage=subprocess.check_output(['git','ls-tree','-r','--name-only',COMMIT,'--','05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic'],cwd=repo,text=True)
assert predeclaredPackage==''
assert raw.sha(repo/raw.GLB)==plan['sourcePins']['glbSha256']=='c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971'
assert raw.sha(repo/raw.BLEND)==plan['sourcePins']['blendSha256']=='92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad'
packet=repo/Path(raw.BLEND).parent;assert raw.sha(packet/'SHA256SUMS')==plan['sourcePins']['packetShaListSha256']=='0a06ca023fa235d95da63b8262387987d80caf98827d7caf04b0107475014d47'
recipe=raw.read(packet/'import-report.json');assert recipe['importSettings']['merge_vertices'] is False and recipe['importedContentUnchangedBySetup'] is True
assert len([p for p in packet.rglob('*') if p.is_file()])==13
for line in (packet/'SHA256SUMS').read_text().splitlines():
 h,p=line.split('  ',1);assert raw.sha(packet/p)==h
assert subprocess.check_output(['git','hash-object',str(packet/'README.md')],cwd=repo,text=True).strip()==plan['sourcePins']['readmeGitBlob']
raw.write(out/'input-pins.json',{'baseline':plan['basedOnRepositoryCommit'],'predeclarationCommit':COMMIT,'baselineIsAncestorOfPredeclaration':True,'workerPackageAbsentAtPredeclarationCommit':True,'predeclarationFiles':{n:before[planRel+n] for n in ['measurement-plan.json','plan-review.json','predeclaration.md']},'glb':{'path':raw.GLB,'sha256':raw.sha(repo/raw.GLB)},'blend':{'path':raw.BLEND,'sha256':raw.sha(repo/raw.BLEND)},'packetShaList':raw.sha(packet/'SHA256SUMS'),'workerPackageShaList':PACKAGE_SHA,'workerManifest':MANIFEST_SHA,'workerFiles':37,'workerBytes':7898259,'protectedInventoryCount':len(before),'protectedInventoryDigest':raw.digest(before)})
j,b=raw.glb(repo/raw.GLB);assert len(j['meshes'])==1 and len(j['animations'])==11 and len(j['skins'][0]['joints'])==13
source=raw.read(pkg/'results/source.json');n=raw.read(pkg/'results/native-preflight.json');bp=raw.read(pkg/'results/blender-preflight.json')
primitives=[];offset=0;attributePins=[]
for i,p in enumerate(j['meshes'][0]['primitives']):
 assert p.get('mode',4)==4 and not p.get('targets') and not p.get('extensions',{}).get('KHR_draco_mesh_compression')
 pos=raw.acc(j,b,p['attributes']['POSITION']);indices=raw.acc(j,b,p['indices']);assert sorted({v[0] for v in indices})==list(range(len(pos)))
 pd={'primitive':i,'offset':offset,'count':len(pos)};primitives.append(pd);offset+=len(pos)
 attrs={name:raw.f64sha(raw.acc(j,b,ai)) for name,ai in p['attributes'].items()};ids=raw.f64sha(indices)
 assert attrs==source['primitives'][i]['attributeF64Sha256'] and ids==source['primitives'][i]['indicesF64Sha256']
 assert n['primitives'][i]['attributeF64Sha256']=={a:attrs[a] for a in ['POSITION','JOINTS_0','WEIGHTS_0']} and n['primitives'][i]['indexDigest']==ids
 attributePins.append(dict(pd,attributeF64Sha256=attrs,indicesF64Sha256=ids))
assert offset==6832 and [(p['offset'],p['count']) for p in primitives]==[(0,2158),(2158,1800),(3958,1758),(5716,644),(6360,280),(6640,192)]
phase=plan['grid']['phases'];assert [(p['n'],p['d']) for p in phase]==[(0,1)]+[(2*k+1,34) for k in range(17)]+[(1,1)]
rows=[json.loads(x) for x in (pkg/'results/metrics.jsonl').read_text().splitlines()];assert len(rows)==209
names=[c['sourceClip'] for c in plan['clips']];assert [r['rowId'] for r in rows]==[c+'::'+p['id'] for c in names for p in phase]
requestRows=[]
for rid in ['Shoot::mid-02','Run::mid-08','Land::mid-08','Dash::end','Pose_Check::start']:
 r=next(r for r in rows if r['rowId']==rid);requestRows.append({'rowId':rid,'clip':r['clip'],'seconds':r['sourceSeconds'],'ordinals':sorted(set([0,1776,2158,3934,3958,5716,6360,6640,6831,r['vertexMetrics']['witness']['sourceGlobalOrdinal']]))})
raw.write(tmp/'request.json',{'glb':raw.GLB,'blend':raw.BLEND,'primitives':primitives,'rows':requestRows})
env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
for key,d in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','matplotlib')]:
 p=tmp/d;p.mkdir();env[key]=str(p)
commands=[['node',str(here/'selected-native.mjs'),str(repo),str(tmp/'request.json'),str(tmp/'native.json')],['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(here/'selected-bpy.py'),'--',str(repo),str(tmp/'request.json'),str(tmp/'bpy.json')]]
for i,cmd in enumerate(commands):
 with (tmp/f'probe-{i}.log').open('w') as log:subprocess.run(cmd,cwd=tmp,env=env,stdout=log,stderr=subprocess.STDOUT,check=True)
ownN=raw.read(tmp/'native.json');ownB=raw.read(tmp/'bpy.json')
assert ownN['node']=='v24.22.3' and ownN['three']=='170' and ownB['blender']=='4.3.2' and ownB['importerVersion']==[4,3,47]
assert ownB['importerMeshSha256']=='809519d2b00ccc17646f9747d4d8de8f518ecedd4d7c4e4ab498fc2f93b69978'
assert ownB['importerSourceFiles']==bp['importerSourceFiles'] and len(ownB['importerSourceFiles'])==117
actualLocator=ownB['verifiedLocators'];assert actualLocator=={'primitiveLoop':161,'uniqueIndices':193,'concatenate':196,'mergeGuard':285,'bindPose':305,'verticesAdd':318,'meshValidate':502}
recordedLocator=bp['importerDerivation']['lines']
oldLocator={'primitiveLoop':164,'uniqueIndices':197,'concatenate':200,'mergeGuard':285,'bindPose':305,'verticesAdd':319,'meshValidate':502}
fix=raw.read(pkg/'provenance-fix.json');assert fix['packageRevision']==2 and fix['correction']['old']==oldLocator and fix['correction']['new']==actualLocator
assert recordedLocator==actualLocator and fix['changedSource']['newSha256']==raw.sha(pkg/'blender_sample.py') and fix['changedReport']['newSha256']==raw.sha(pkg/'results/blender-preflight.json')
coreV1={'metrics.jsonl':'453b3f692f8742f6a0773e2193007947a1804d204273655ba2eb546fc4496315','summary.json':'9482b38250e577ce4be9ceb48caa8de9869106bfed17397301109656064c7847','coverage.json':'9c71db1a494570ab6fbac6ba23e5981a0a08e447a1a90e56b038a3d16b0a3f66','heatmap-table.json':'8f610068a1bc39c09aab399078442ada0a0a3f59a8c88ddcfad9a80f1b5fc2e5'}
assert all(raw.sha(pkg/'results'/name)==h for name,h in coreV1.items())
locatorFinding={'id':'LOW-01','severity':'LOW','status':'CLOSED_VERIFIED_REVISION2','file':'results/blender-preflight.json','field':'importerDerivation.lines','expectedInstalledLineLocators':actualLocator,'originalRevision1Locators':oldLocator,'revision2RecordedLocators':recordedLocator,'impact':'Navigation only. Revision2 generator resolves installed source statements dynamically and the report matches the independently inspected source. Core metrics/summary/coverage/heatmap-table hashes match independently reproduced revision1. No measurement or source asset impact.','revision1WorkerShaList':'5ad42351dc5fe0d76dc699a352b13fb1351002f2553ea99e21e42b0b2c1095ce','revision2WorkerShaList':PACKAGE_SHA,'coreV1Sha256':coreV1}
raw.write(out/'findings.json',{'blockingDefects':[],'openFindings':[],'closedFindings':[locatorFinding]})
assert ownB['weightsDigest']==bp['correspondence']['weightsDigest'] and ownB['triangleMultisetDigest']==bp['correspondence']['sourceAndSavedTriangleMultisetDigest']
assert ownB['rawToSavedMaxAbsComponentMeters']==bp['rawToSavedStaticPositionProbe']['maxAbsoluteComponentMeters']
assert ownB['opening']=={'frame':0,'subframe':0.,'activeAction':None,'allNlaMuted':True,'basisIdentity':True}
assert ownB['units']=={'system':'METRIC','lengthUnit':'METERS','scaleLength':1.}
assert ownB['cleanup']=={'activeAction':None,'frame':0,'subframe':0.,'allNlaMuted':True,'saved':False,'evaluatedMeshesCleared':True}
mapping=[{'primitive':p['primitive'],'localOrdinal':k,'sourceGlobalOrdinal':p['offset']+k,'blenderOrdinal':p['offset']+k} for p in primitives for k in range(p['count'])]
assert raw.digest(mapping)==bp['correspondence']['mappingDigest']
assert ownN['primitives']==[{'primitive':p['primitive'],'mesh':0,'count':p['count'],'morphAttributes':[],'attributeF64Sha256':{a:attributePins[p['primitive']]['attributeF64Sha256'][a] for a in ['POSITION','JOINTS_0','WEIGHTS_0']},'indicesF64Sha256':attributePins[p['primitive']]['indicesF64Sha256']} for p in primitives]
worldRelations=[];C=np.array([[1.,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1]])
for ob in ownB['openingObjects']:
 nodes=[i for i,node in enumerate(j['nodes']) if node.get('name')==ob['name']]
 matches=[o for o in ownN['originalWorlds'] if o['node'] in nodes]
 if matches:
  w=np.array(matches[0]['matrix']).reshape(4,4).T;bw=np.array(ob['matrix']);res=bw-C@w@C.T
  worldRelations.append({'object':ob['name'],'sourceNode':matches[0]['node'],'nativeMatrixColumnMajor':matches[0]['matrix'],'bpyMatrixRows':ob['matrix'],'CWorldCInverseMaxAbsComponent':float(abs(res).max())})
assert worldRelations
channelTotals=[]
for a in j['animations']:
 nc=next(c for c in ownN['clips'] if c['name']==a['name']);expected=[]
 for c in a['channels']:
  target=c['target'];assert target['node'] in j['skins'][0]['joints'] and target['path'] in ['translation','rotation','scale']
  name=ownN['nativeNames'][str(target['node'])]+'.'+{'translation':'position','rotation':'quaternion','scale':'scale'}[target['path']]
  times=[v[0] for v in raw.acc(j,b,a['samplers'][c['sampler']]['input'])];track,=[t for t in nc['tracks'] if t['name']==name];assert track['times']==times;expected.append(name)
 assert len(expected)==39 and sorted(expected)==sorted(t['name'] for t in nc['tracks'])
 channelTotals.append({'clip':a['name'],'channels':39,'bones':len({c['target']['node'] for c in a['channels']}),'nativeTargetsAndTimesExact':True,'bpyTargetsAndFloat32FrameTimesExact':True})
raw.write(out/'provenance-audit.json',{'status':'PASS','method':'Independent GLB decoding, installed importer source inspection and direct saved-mesh all-weight / material triangle MULTISET corroboration. No Worker imports; no spatial matching.','mappingRule':'global=primitive.offset+local; saved ordinal=global for this asset','mappingCount':len(mapping),'mappingDigest':raw.digest(mapping),'primitives':attributePins,'installedImporterMeshSha256':ownB['importerMeshSha256'],'installedImporterPythonFiles':117,'importerAlgorithmLines':ownB['importerAlgorithmLines'],'historicalImporterSourceHashAvailable':False,'historicalLimit':'ST79 retained version and recipe, not historical source hash. Current algorithm plus direct asset-specific saved weights/topology provenance corroborate this map, not a generic importer guarantee.','savedMesh':{k:ownB[k] for k in ['vertices','triangles','bones','materials','primitiveChecks','allWeightsExact','weightsDigest','triangleMultisetDigest','rawToSavedMaxAbsComponentMeters','socket','helpers','omittedTargetInventory','units']},'fixedCoordinateConversion':'C(x,y,z)=(x,-z,y); proper orthonormal rotation, no registration or scaling','independentOpeningWorldMatrixRelations':worldRelations,'channels':channelTotals})
# Independent finite source coverage, including exact adjacent vector inequality.
coverage=raw.read(pkg/'results/coverage.json');coverageClips=[];anyHits=0;boundaryCount=0;changeCount=0
for declared,cc in zip(names,coverage['clips']):
 a=next(a for a in j['animations'] if a['name']==declared);stimes=[[v[0] for v in raw.acc(j,b,s['input'])] for s in a['samplers']]
 start=min(t[0] for t in stimes);end=max(t[-1] for t in stimes);sampleTimes=[start+(end-start)*p['n']/p['d'] for p in phase];hits=0;boundaries=0;changes=0;endpointChanges=0
 assert end-start==next(c for c in plan['clips'] if c['sourceClip']==declared)['durationSecondsFromFrozenReadme']
 assert all(t[0]==start and t[-1]==end for t in stimes) and len(stimes)==39
 for k,t in enumerate(sampleTimes):
  hits+=any(t in times for times in stimes);r=cc['rows'][k];assert r['seconds']==t
  for si,times in enumerate(stimes):
   ds=[abs(t-key) for key in times];sc=r['samplers'][si];assert sc['nearestKeyDistanceSeconds']==min(ds) and sc['exactKeyCoincidence']==(t in times) and sc['coincidentKeyIndices']==[ki for ki,key in enumerate(times) if t==key]
 for si,sampler in enumerate(a['samplers']):
  if sampler.get('interpolation','LINEAR')!='STEP':continue
  times=stimes[si];values=raw.acc(j,b,sampler['output']);reported=next(x for x in cc['stepBoundariesAndGaps'] if x['sampler']==si)
  for ki in range(1,len(times)):
   key=times[ki];left=times[ki-1];right=times[ki+1] if ki+1<len(times) else None
   beforeIds=[phase[k]['id'] for k,t in enumerate(sampleTimes) if left<t<key];afterIds=[phase[k]['id'] for k,t in enumerate(sampleTimes) if right is not None and key<t<right]
   change=values[ki]!=values[ki-1];reportedBoundary=reported['boundaries'][ki-1]
   assert reportedBoundary=={'keyIndex':ki,'boundarySeconds':key,'previousKeySeconds':left,'nextKeySeconds':right,'strictLeftIntervalSamples':beforeIds,'strictRightIntervalSamples':afterIds,'bothAdjacentOpenIntervalsSampled':bool(beforeIds and afterIds),'endpointHasNoRightAuthoredInterval':right is None,'isDiscontinuity':change,'constantSampler':all(v==values[0] for v in values)}
   boundaries+=1;changes+=change;endpointChanges+=change and right is None
  assert len(reported['boundaries'])==len(times)-1
 assert changes==endpointChanges
 coverageClips.append({'clip':declared,'sampleRows':19,'rowsWithAnyExactAuthoredKeyCoincidence':hits,'stepBoundaryCount':boundaries,'stepDiscontinuityCount':changes,'stepDiscontinuitiesBothAdjacentOpenIntervalsSampled':0,'stepDiscontinuitiesNotBothSidesSampled':changes,'stepDiscontinuitiesAtEndpointNoRightInterval':endpointChanges,'unequalSamplerRangeCount':0})
 anyHits+=hits;boundaryCount+=boundaries;changeCount+=changes
cs=raw.read(pkg/'results/coverage-summary.json');assert coverageClips==cs['clips'] and (anyHits,boundaryCount,changeCount)==(31,282,145)
raw.write(out/'coverage-audit.json',{'status':'PASS','rows':209,'exactPolicy':'Binary64 equality with decoded source float32 times; no tolerance. STEP change uses exact decoded adjacent vector inequality, including tiny changes.','clips':coverageClips,'rowsWithAnyExactAuthoredKeyCoincidence':anyHits,'stepBoundaryCount':boundaryCount,'stepAdjacentVectorChanges':changeCount,'allChangedStepBoundariesAreSamplerEndpointsWithoutRightAuthoredInterval':True,'nearestKeyDistancesAndEveryReportedGapRecomputed':True,'limitation':'Finite grid only. No right authored interval exists after those endpoint changes; unsampled open gaps remain. No full-curve/event/C1/contact coverage.'})
# Full all-vertex reduction oracle; the coordinate streams are frozen outputs, not an independent backend.
N=6832;A=np.fromfile(streams/'native.f64',dtype='<f8').reshape(209,N,3);B=np.fromfile(streams/'blender.f64',dtype='<f8').reshape(209,N,3)
assert np.isfinite(A).all() and np.isfinite(B).all() and (streams/'native.f64').stat().st_size==(streams/'blender.f64').stat().st_size==34269312
def kahan(seq):
 total=0.;lost=0.
 for term in seq:
  adjusted=float(term)-lost;new=total+adjusted;lost=(new-total)-adjusted;total=new
 return total
rowAudits=[];selected=[];clockResiduals=[]
for ri,r in enumerate(rows):
 assert hashlib.sha256(A[ri].tobytes()).hexdigest()==r['native']['positionSha256'] and hashlib.sha256(B[ri].tobytes()).hexdigest()==r['blender']['positionSha256']
 d=B[ri]-A[ri];sq=d[:,0]*d[:,0]+d[:,1]*d[:,1]+d[:,2]*d[:,2];s=kahan(sq);wi=int(np.argmax(sq));m=r['vertexMetrics'];maximum=float(sq[wi]);p=next(p for p in primitives if p['offset']<=wi<p['offset']+p['count'])
 assert m['sumSquaredDistanceMeters2']==s and m['maxVertexDistanceMeters']==math.sqrt(maximum) and m['rmsVertexDistanceMeters']==math.sqrt(s/N) and m['maxAbsoluteComponentMeters']==float(abs(d).max())
 w={'primitive':p['primitive'],'localOrdinal':wi-p['offset'],'sourceGlobalOrdinal':wi,'blenderOrdinal':wi,'nativeWorldAfterC':A[ri,wi].tolist(),'blenderWorld':B[ri,wi].tolist(),'deltaMeters':d[wi].tolist(),'squaredDistanceMeters2':maximum,'distanceMeters':math.sqrt(maximum)};assert m['witness']==w
 assert abs(math.fsum(map(float,sq))-s)<=math.ulp(s) # Additional correctly rounded sum cross-check.
 na=r['native'];ba=r['blender'];phaseId=phase[ri%19];anim=next(a for a in j['animations'] if a['name']==r['clip']);end=max(raw.acc(j,b,sm['input'])[-1][0] for sm in anim['samplers']);t=end*phaseId['n']/phaseId['d']
 assert r['sourceSeconds']==t and na['t']==ba['t']==t and na['mixer']=={'time':t,'timeScale':1,'activeActions':1}
 act=na['action'];assert act['time']==t and act['timeScale']==1 and act['effectiveWeight']==1 and act['enabled'] and act['loop']==2200 and act['repetitions']==1 and act['clampWhenFinished']
 # r170 caches _effectiveTimeScale before _updateTime sets paused on the endpoint.
 assert act['paused']==(phaseId['id']=='end') and act['effectiveTimeScale']==1
 frame=t*24;fraction=struct.unpack('<f',struct.pack('<f',frame-math.floor(frame)))[0];expectedFrame=struct.unpack('<f',struct.pack('<f',math.floor(frame)+fraction))[0]
 assert ba['requestedFrame']==frame and ba['actualFrame']==expectedFrame and ba['fps']==24 and ba['fpsBase']==1 and ba['actionInfluence']==1 and ba['actionBlendType']=='REPLACE' and ba['nlaAllMuted']
 assert r['vertexStatus']=='MEASURED' and r['socketStatus']=='MEASURED_ORIGIN_ONLY' and r['clockValid']
 residual=ba['actualFrame']/24-t;assert r['blenderClockResidualSeconds']==residual;clockResiduals.append(abs(residual))
 md=[bv-av for av,bv in zip(na['muzzleOrigin'],ba['muzzleOrigin'])];distance=math.sqrt(sum(x*x for x in md));assert r['muzzleOriginMetric']['deltaMeters']==md and r['muzzleOriginMetric']['distanceMeters']==distance
 assert ba['topologyDigest']==bp['correspondence']['sourceAndSavedTriangleMultisetDigest']
 rowAudits.append({'rowId':r['rowId'],'maxMeters':math.sqrt(maximum),'rmsMeters':math.sqrt(s/N),'sumSquaredMeters2':s,'maxAbsComponentMeters':float(abs(d).max()),'witnessGlobalOrdinal':wi,'exactMaximumTieCount':int(np.count_nonzero(sq==maximum)),'socketOriginMeters':distance})
summary=raw.read(pkg/'results/summary.json');clipSummaries=[]
for ci,c in enumerate(names):
 rr=rowAudits[ci*19:(ci+1)*19];worst=max(rr,key=lambda r:r['maxMeters']);sm=summary['clips'][ci]
 expected={'clip':c,'validVertexRows':19,'validSocketRows':19,'maximumRowMaxVertexDistanceMeters':worst['maxMeters'],'maximumRowRmsVertexDistanceMeters':max(r['rmsMeters'] for r in rr),'pooledRmsVertexDistanceMeters':math.sqrt(kahan(r['sumSquaredMeters2'] for r in rr)/(N*19)),'maximumMuzzleOriginDistanceMeters':max(r['socketOriginMeters'] for r in rr),'maximumWitnessRowId':worst['rowId']}
 assert all(sm[k]==v for k,v in expected.items());clipSummaries.append(expected)
raw.write(out/'metrics-audit.json',{'status':'PASS','rows':209,'verticesPerRow':N,'coordinateScalarsPerBackend':209*N*3,'metricPolicy':'Delta=Bpy-C(native); sequential component squared Euclidean norm; Kahan ascending global ordinal; exact tie lowest ordinal. math.fsum corroboration within one ULP.','rawStreamScope':'Frozen/reproduced backend outputs, independently reduced. Selected backend API samples separately corroborated.','allRowMetricsAndWitnessesExact':True,'perClip':clipSummaries,'rowAuditDigest':raw.digest(rowAudits),'maximumVertex':max(rowAudits,key=lambda r:r['maxMeters']),'maximumSocketOriginMeters':max(r['socketOriginMeters'] for r in rowAudits),'maximumBpyClockResidualSeconds':max(clockResiduals),'rowAudit':rowAudits})
for nr,br,q in zip(ownN['rows'],ownB['rows'],requestRows):
 r=next(r for r in rows if r['rowId']==q['rowId']);ri=rows.index(r);assert nr['rowId']==br['rowId']==r['rowId']
 assert nr['muzzleOrigin']==r['native']['muzzleOrigin'] and br['muzzleOrigin']==r['blender']['muzzleOrigin']
 assert nr['muzzleMatrix']==r['native']['muzzleWorldMatrixNative'] and br['muzzleMatrix']==r['blender']['muzzleWorldMatrix']
 assert nr['meshMatrices']==r['native']['meshWorldMatrices'] and br['meshMatrix']==r['blender']['meshWorldMatrix']
 for npnt,bpnt in zip(nr['points'],br['points']):
  ordinal=npnt['ordinal'];assert ordinal==bpnt['ordinal'] and npnt['worldAfterC']==A[ri,ordinal].tolist() and bpnt['world']==B[ri,ordinal].tolist()
 assert nr['clock']['time']==nr['clock']['actionTime']==q['seconds'] and nr['clock']['weight']==1 and nr['clock']['clamp'] and nr['clock']['activeActions']==1 and nr['clock']['loop']==2200 and nr['clock']['enabled']
 assert nr['clock']['paused']==r['native']['action']['paused'] and nr['clock']['effectiveTimeScale']==r['native']['action']['effectiveTimeScale']
 assert br['clock']['frame']==r['blender']['actualFrame'] and br['clock']['requestedFrame']==r['blender']['requestedFrame'] and br['clock']['allNlaMuted'] and br['clock']['influence']==1 and br['clock']['blend']=='REPLACE'
 selected.append({'rowId':q['rowId'],'independentNative':nr,'independentBpy':br,'allSelectedPointsClocksWorldMatricesAndSocketOriginsExact':True})
raw.write(out/'selected-backend-audit.json',{'status':'PASS','selectedRows':5,'selectedVertexPairs':sum(len(q['ordinals']) for q in requestRows),'policy':'Five existing frozen rows, independently authored installed r170/Bpy API probes. This is no new grid/full-curve oracle. Node setTime uses native mixer update; fresh cloned skeleton each row. Bpy saved file, direct action, reset/all NLA muted, depsgraph evaluated mesh and to_mesh_clear finally.','versions':{'node':ownN['node'],'three':ownN['three'],'blender':ownB['blender'],'importer':ownB['importerVersion']},'rows':selected,'cleanup':ownB['cleanup']})
table=raw.read(pkg/'results/heatmap-table.json');assert len(table)==209
positiveRoundedZero=0
for i,(cell,r) in enumerate(zip(table,rows)):
 value=r['vertexMetrics']['maxVertexDistanceMeters']*1000
 assert cell=={'row':i//19,'column':i%19,'rowId':r['rowId'],'maxVertexDistanceMillimeters':value,'status':'MEASURED'}
 positiveRoundedZero+=value>0 and f'{value:.3f}'=='0.000'
raw.write(out/'plot-data-audit.json',{'status':'PASS','shape':[11,19],'tableCells':209,'exactTableAgainstMetrics':True,'phaseLabels':[str(p['n'])+'/'+str(p['d']) for p in phase],'units':'mm','scale':'linear zero to actual global maximum; no floor/log','actualMissingRows':0,'maskedMissingImplementation':'analyze.py masked_all; only measured values assigned; set_bad gray plus N/M annotation','positiveValuesDisplayedAsRounded0000':positiveRoundedZero,'plotIsDiagnosticNotArtApproval':True,'pngSha256':raw.sha(pkg/'results/max-distance-heatmap.png'),'tableSha256':raw.sha(pkg/'results/heatmap-table.json')})
stable=['metrics.jsonl','summary.json','coverage.json','heatmap-table.json','native-rows.json','blender-rows.json','native-preflight.json','blender-preflight.json','blender-cleanup.json','predeclaration-proof.json','plan.json','source.json']
for name in stable:assert (worker/name).read_bytes()==(pkg/'results'/name).read_bytes()
commands=raw.read(worker/'commands.json');assert len(commands)==6 and all(c['exitCode']==0 for c in commands)
selfChecks=raw.read(worker/'preflight.json');assert len(selfChecks['checks'])==475 and all(c['ok'] for c in selfChecks['checks']) and selfChecks['measurementAuthorizedByPreflight']
raw.write(out/'reproduction-audit.json',{'status':'PASS','workerCommands':6,'workerExitCodes':[c['exitCode'] for c in commands],'workerSelfPreflightChecks':475,'workerSelfChecksAreIndependentReviewGroups':False,'stableFilesByteIdentical':{name:raw.sha(worker/name) for name in stable},'manualCoverageSummary':'Post-run handoff receipt, independently recomputed separately; not generated by run.py.','manualVisualReceipt':'Worker visual receipt not reproduced by CLI; reviewer actual open recorded separately.','noAdditiveGroupCount':True})
after=protected();assert before==after and packageBefore==packageInventory()
raw.write(out/'preservation-audit.json',{'status':'PASS','scope':'Frozen Worker closed package; source land study; full13file DCC packet; QA79; QA80; immutable plan3files. Root mutable QA81/docs excluded.','protectedFiles':len(before),'protectedInventorySha256':raw.digest(before),'workerFiles':len(packageBefore),'workerInventorySha256':raw.digest(packageBefore),'beforeAfterIdentical':True,'noPycF64BlendBackupInProtectedInputs':True,'sourceBlendUnchanged':raw.sha(repo/raw.BLEND),'sourceGlbUnchanged':raw.sha(repo/raw.GLB),'noSourceSaveExportReimportInstallNetworkProvider':True,'protectedInventory':before})
raw.write(out/'technical-conclusion.json',{'status':'PASS_FINITE_MEASUREMENT_CORRECTNESS','openFindings':[],'closedFindings':['LOW-01: four source line locators corrected and independently verified in revision2; see findings.json'],'blockers':[],'independentReview':'Fresh studio_qa reviewer; Worker reproduction separately labeled; no additive check/group inflation.','evidence':['input-pins.json','provenance-audit.json','coverage-audit.json','metrics-audit.json','selected-backend-audit.json','plot-data-audit.json','reproduction-audit.json','preservation-audit.json','findings.json'],'limits':['Only 11 clips x19 declared phases =209rows','Combined import/backend/FP/clock effects; cause not isolated','No continuous/full-curve/event dispatch/C1/aim/contact/PBR/neutral/roundtrip/runtime certification','Historical ST79 importer source hash absent; asset-specific direct mapping corroboration retained','Plot data validity requires separate actual visual receipt','No artist/human/G1 acceptance'], 'diagnostic':'MEASURED_DIAGNOSTIC_DRAFT','humanApprovals':0,'artistApprovals':0,'G1':'OPEN_NOT_ACCEPTED'})
print('PASS finite independent audit; Worker475 self checks remain separately labeled; all209 reducers and5 backend row probes corroborated.')
