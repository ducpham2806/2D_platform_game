"""ST85 portable fixed finite Shoot sweep; shared pinned ST84 policy/preflight, no source asset edits.
PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_RESULTS NEW_TRANSIENT
"""
import sys,os,json,struct,hashlib,math,subprocess,traceback,runpy,time,bisect
from pathlib import Path
sys.dont_write_bytecode=True
BASE='6db35ef7713db3642512977b701c4a6a803e4ba1';PLANCOMMIT='ba52b37f1026f1a344ed8f7ba169d5419fe148d5';QA='04-Dev-Plan/qa/ST-22-85/';PLAN=QA+'plan.md';GRID=QA+'sampling-grid.json';RAW='04-Dev-Plan/qa/ST-22-81/reviewer/raw.py';GLB='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb';BLEND='05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
OLD84='04-Dev-Plan/qa/ST-22-84/worker/';OLD82='04-Dev-Plan/qa/ST-22-82/worker/results/summary.json'
ALLOWED=['04-Dev-Plan/00-Bat-dau.md','04-Dev-Plan/01-Ke-hoach-lam-viec.md','04-Dev-Plan/06-Nhat-ky-phien.md','04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md','05-Assets/prototype-3d/review/kai-unit-k/README.md','canvas/boards/kai-motion-library.json','canvas/documents/unit-k-production.md','game/CONTEXT.md']
# Generated once from pinned unchanged local inputs, not refreshed during a run.
PINS={'05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb': 'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971', '05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend': '92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad', '04-Dev-Plan/qa/ST-22-81/reviewer/raw.py': '11a42aa384e599efaca100b7ef0d2ad17e7c72bdebce58b71197cd1fae3b5bee', '04-Dev-Plan/qa/ST-22-84/static-preflight/preflight.py': '87dcfaaff93a510f623b1470516a4a1e6010d0f5aeb5bdf19bbd0c5e3db39fbd', '04-Dev-Plan/qa/ST-22-84/static-preflight/static-preflight.json': 'b76b6dfd3375106112a5d3f74bd9a0dbbdac3a8bed135ad2945251fabacdd2e2', '04-Dev-Plan/qa/ST-22-84/worker/bpy_probe.py': 'c46e390f40a5827cd4a49845c95665e3633cbca6abf52fcd28a68b05cdad02b2', '04-Dev-Plan/qa/ST-22-84/worker/native.mjs': '75f5ce744486766ddc1e10d2651785b406cbf6b82ea745a0d34267a36a410a48', '04-Dev-Plan/qa/ST-22-84/worker/results/report.json': 'f9aaac8d0cd316ef059986455ebf79bba5bf3376ab2efef41e24750bd40c5412', '04-Dev-Plan/qa/ST-22-84/worker/results/bpy.json': '8d6794ddf5e6767bfbd6f9a9e54d6a3f8f48ec307bd8ee1229e41f39e9df8928', '04-Dev-Plan/qa/ST-22-82/worker/results/summary.json': '3feba9320d9ba9417408376253365be5eb233c5abeceb1fd3fd3f0c7895f4e8d', '04-Dev-Plan/qa/ST-22-85/plan.md': 'a1ea872577a6ad4082f6edf7e6b35c2c971f5e52376893faf81c4dabc42e8b61', '04-Dev-Plan/qa/ST-22-85/sampling-grid.json': '293aaf8ab77aa1925b7e29da990872f076643c4aeca75c76d4805470302f47b4', '04-Dev-Plan/qa/ST-22-85/method-review/method-review.json': '207ffdff527c84700432e0372c626ede7d0b202b93ad3478f5f88ba6685febba', '05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/results/blender-preflight.json': '98dd4dae8218d4147928a323272b94db7e9fd218844b3685fc868fefdc993aaf', 'game/node_modules/three/build/three.module.js': 'ce1fa418de16a19495a9f72495580e3015d7745c296d3ce0485897f902ddedfb', 'game/node_modules/three/examples/jsm/loaders/GLTFLoader.js': '45139faddd5aaf48ed2d62203d976e5cbd703db1a592de40527f9f6cf58abd44', 'game/node_modules/three/examples/jsm/utils/SkeletonUtils.js': 'ee412be1aa05f3051c2bda8ea89612c1ba70c5c87de62b56040282120d5eb991', '04-Dev-Plan/qa/ST-22-85/method-review/SHA256SUMS': '819b01998bf45055584881390deace7c059640eb976944ace9cbf4047725d4de', '04-Dev-Plan/qa/ST-22-85/method-review/check-grid.py': 'e7a150b307560118b184bf02fa6941946298a3cdfd5b7610c6c7ebf315025784', '04-Dev-Plan/qa/ST-22-85/method-review/independent-grid.json': '67c5d59610a426dd970850ab7569363ec9a7a43e31b5c992359eab211bb23286', '04-Dev-Plan/qa/ST-22-85/method-review/preservation.json': '893d95b405796aeb517ffd8ea16f2f83091beac496c00775c57e0ea788121a09', '04-Dev-Plan/qa/ST-22-85/method-review/read-only-baseline.json': '56a173c0fbc9c42a1072670ba9b51bfb1cfd14994918ea80e69c4712bd651bd4'}
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
read=lambda p:json.loads(Path(p).read_text())
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()
def f64sha(x):return hashlib.sha256(b''.join(struct.pack('<d',v) for p in x for v in p)).hexdigest()
def delta(a,b):return [x-y for x,y in zip(a,b)]
def norm(v):return math.sqrt(sum(x*x for x in v))
def kahan(values):
 total=correction=0.
 for x in values:y=x-correction;t=total+y;correction=(t-total)-y;total=t
 return total
def ranges(ordinals):
 out=[]
 for i in ordinals:
  if out and i==out[-1][1]+1:out[-1][1]=i
  else:out.append([i,i])
 return out
def compactOldMetric(m):
 m=json.loads(json.dumps(m));ids=m['witness'].pop('exactTiedGlobalOrdinals');m['witness']['exactTies']={'count':len(ids),'lowestGlobalOrdinal':ids[0],'inclusiveGlobalOrdinalRanges':ranges(ids)};return m
EFFECTS=[('baseline_B0_minus_N','B0','N'),('interventionResidual_B1_minus_N','B1','N'),('response_B1_minus_B0','B1','B0'),('rollback_B2_minus_B0','B2','B0')]
def metric(label,left,right,points,prims):
 ds=[delta(a,b) for a,b in zip(points[left],points[right])];sq=[sum(v*v for v in p) for p in ds];mx=max(sq);idx=sq.index(mx);s=kahan(sq);ties=[i for i,v in enumerate(sq) if v==mx];pr=next(p for p in prims if p['offset']<=idx<p['offset']+p['count'])
 return {'name':label,'left':left,'right':right,'validVertices':6832,'maxDistanceMeters':math.sqrt(mx),'rmsMeters':math.sqrt(s/6832),'sumSquaredDistances':s,'maxAbsoluteComponentMeters':max(abs(v) for p in ds for v in p),'witness':{'globalOrdinal':idx,'primitive':pr['primitive'],'localOrdinal':idx-pr['offset'],'left':points[left][idx],'right':points[right][idx],'delta':ds[idx],'exactTies':{'count':len(ties),'lowestGlobalOrdinal':ties[0],'inclusiveGlobalOrdinalRanges':ranges(ties)}}}
def main(repo,out,tmp):
 here=Path(__file__).resolve().parent;repo=repo.resolve(strict=True);out=out.absolute();tmp=tmp.absolute();deadline=time.monotonic()+420
 assert not any(p.is_symlink() for p in [repo,*repo.parents]);assert out!=tmp and out not in tmp.parents and tmp not in out.parents
 for p in [out,tmp]:
  assert not p.exists() and repo not in p.resolve().parents and p.resolve()!=repo and here not in p.resolve().parents
  assert not any(a.is_symlink() for a in [p,*p.parents]);p.mkdir(parents=True)
 def git(*args):return subprocess.check_output(['git',*args],cwd=repo)
 assert git('merge-base','--is-ancestor',BASE,PLANCOMMIT)==b''
 for p in [PLAN,GRID]:assert git('show',PLANCOMMIT+':'+p)==(repo/p).read_bytes()
 for p,h in PINS.items():assert sha(repo/p)==h,p
 for p,h in read(here/'static-preflight/phase1-pins.json').items():assert sha(here/'static-preflight'/p)==h,p
 guarded=sorted((set(git('ls-tree','-r','--name-only','-z',BASE).decode().strip('\0').split('\0'))-set(ALLOWED))|{PLAN,GRID})
 assert len(guarded)==3577
 inventory=lambda:{p:sha(repo/p) for p in guarded};before=inventory();sys.path.insert(0,str((repo/RAW).parent));import raw
 try:
  repeat=tmp/'source-repeat';repeat.mkdir();args=sys.argv[:];sys.argv=['static_grid.py',str(repo),str(repeat)]
  try:runpy.run_path(str(here/'static-preflight/static_grid.py'))
  finally:sys.argv=args
  assert (repeat/'static-grid.json').read_bytes()==(repo/GRID).read_bytes() and (repeat/'source-preflight.json').read_bytes()==(here/'static-preflight/source-preflight.json').read_bytes()
  grid=read(repo/GRID);assert len(grid['rows'])==45
  env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
  for key,d in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','matplotlib')]:p=tmp/d;p.mkdir();env[key]=str(p)
  commands=[]
  for name,args in [('bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(here/'bpy_probe.py'),'--',str(repo),str(out/'bpy.json'),str(tmp)]),('native',['node',str(here/'native.mjs'),str(repo),str(out/'native.json'),str(tmp),str(out/'bpy.json')])]:
   assert time.monotonic()<deadline
   try:
    with (tmp/(name+'.log')).open('w') as log:p=subprocess.run(args,cwd=tmp,env=env,stdout=log,stderr=subprocess.STDOUT,timeout=min(180,deadline-time.monotonic()))
    code=p.returncode;timedOut=False
   except subprocess.TimeoutExpired:code=None;timedOut=True
   commands.append({'name':name,'argv':args,'exitCode':code,'timedOut':timedOut,'timeoutBoundSeconds':180,'externalLog':str(tmp/(name+'.log'))});write(out/'commands.json',commands);assert code==0 and not timedOut,name
  n=read(out/'native.json');b=read(out/'bpy.json');old=read(repo/(OLD84+'results/report.json'));oldBpy=read(repo/(OLD84+'results/bpy.json'));old82=read(repo/OLD82)
  assert n['node']=='v24.22.3' and n['three']=='170' and b['blender']=='4.3.2' and b['importerVersion']==[4,3,47]
  assert b['logicalRows']==n['logicalRows']==45 and b['ownedCopyCount']==b['policyPatchCount']==1 and b['originalActionCount']==11
  assert b['staticPreflightRepeatExact'] and b['sourceAll32FourDimensionalTangentsZero'] and b['sourceConstantSTEPChannels']==37
  assert b['cleanup']=={'exactOpeningStateRestored':True,'allOriginalActionsExactAfterCleanup':True,'bpyDatablockIdentityInventoryUnchanged':True,'ownedCopyRemoved':True,'evaluatedMeshesCleared':True,'saved':False}
  assert n['cleanup']=={'ownedAnimatedRigMixerActionsInUse':0,'allRowsStoppedAndUncached':True} and n['sourceGLBParseCount']==1 and n['ownedRigMixerActionCount']==45 and n['maxOwnedAnimatedRigMixerActionsInUse']==1
  assert b['copyAuthoringFingerprintBeforeSweep']==b['copyAuthoringFingerprintAfterSweep'] and b['openingStateDigest']==b['closingStateDigest']
  d=b['curveDiff'];assert d['allOriginalActionsExactAfterRollback'] and d['originalActionsBeforeDigest']==d['originalActionsAfterDigest'] and d['unchangedOtherCurves']==122 and d['eligibleCurves']==8 and d['changedTargetKeys']==64 and d['allKeyCoordinatesPackedFloat32Unchanged'] and d['BEZIERRetained']
  assert d==oldBpy['curveDiff'] and b['handleRows']==oldBpy['handleRows'] and b['originalActionsPerActionDigests']==oldBpy['originalActionsPerActionDigests']
  j,blob=raw.glb(repo/GLB)
  for p in n['primitives']:
   pr=j['meshes'][0]['primitives'][p['primitive']];assert p['mesh']==0 and not p['morphAttributes'] and p['materialName']==j['materials'][pr['material']]['name']
   for key in ['POSITION','JOINTS_0','WEIGHTS_0']:assert p['attributeF64Sha256'][key]==raw.f64sha(raw.acc(j,blob,pr['attributes'][key]))
   assert p['indicesF64Sha256']==raw.f64sha(raw.acc(j,blob,pr['indices']))
  prims=[{'primitive':p['primitive'],'offset':p['offset'],'count':p['count']} for p in n['primitives']];assert prims==b['primitives']
  rows=[];controlMatches=0
  for sample,br,nr in zip(grid['rows'],b['rows'],n['rows']):
   rowId=sample['rowId'];assert rowId==br['rowId']==nr['rowId'];assert len(br['states'])==3
   B0,B1,B2=br['states'];c=B0['clock'];nc=nr['clock'];timeActual=c['actualSeconds'];duration=grid['sourceDurationSeconds'];finish=timeActual>0 and timeActual>=duration
   for st in br['states']:
    cc=st['clock'];assert cc['requestedSeconds']==sample['requestedSeconds'] and cc['requestedFrame']==sample['requestedSeconds']*cc['fps']/cc['fpsBase']
    assert cc['actualFrame']==cc['actualFrameCurrent']+cc['actualFrameSubframe'] and cc['actualSeconds']==cc['actualFrame']*cc['fpsBase']/cc['fps']
    assert all(cc[k]==c[k] for k in ['requestedSeconds','requestedFrame','actualFrameCurrent','actualFrameSubframe','actualFrame','actualSeconds','fps','fpsBase'])
    assert cc['influence']==1 and cc['blend']=='REPLACE' and cc['allNlaMuted'] and cc['fps']==24 and cc['fpsBase']==1
   assert nc['seconds']==nc['time']==timeActual and nc['actionTime']==(duration if finish else timeActual) and nc['duration']==duration
   assert nc['weight']==nc['rawTimeScale']==nc['effectiveTimeScale']==nc['cachedEffectiveTimeScale']==1 and nc['paused']==finish and nc['enabled'] and nc['loop']==2200 and nc['clamp'] and nc['activeActions']==1 and nc['oneSetTimeUpdate'] and nc['clampObserved']==finish
   assert nr['cleanup']=={'activeActions':0,'stoppedAndUncached':True}
   assert br['originalShootAuthoringDigestBefore']==br['originalShootAuthoringDigestAfter']==b['originalActionsPerActionDigests']['Shoot_Unit-K Rig']
   assert br['rollbackFullCoordinateAndMuzzleExact'] and B0['coordinateF64Sha256']==B2['coordinateF64Sha256'] and B0['muzzleOrigin']==B2['muzzleOrigin']
   points={state:read(tmp/(rowId+'-'+state+'-points.json')) for state in ['N','B0','B1','B2']}
   for state,ps in points.items():assert len(ps)==6832 and all(len(p)==3 and all(math.isfinite(v) for v in p) for p in ps)
   stateRecords={'N':nr,**{st['state']:st for st in br['states']}}
   for state in points:assert f64sha(points[state])==stateRecords[state]['coordinateF64Sha256'] and points[state][3934]==stateRecords[state]['vertex3934'] and all(math.isfinite(v) for v in stateRecords[state]['muzzleOrigin'])
   metrics=[metric(*effect,points,prims) for effect in EFFECTS];mus={k:v['muzzleOrigin'] for k,v in stateRecords.items()}
   assert all(metrics[3][k]==0 for k in ['maxDistanceMeters','rmsMeters','sumSquaredDistances','maxAbsoluteComponentMeters'])
   fixed={'globalOrdinal':3934,'points':{k:v[3934] for k,v in points.items()},'effects':{m['name']:delta(points[m['left']][3934],points[m['right']][3934]) for m in metrics}}
   muzzle={'points':mus,'effects':{m['name']:{'delta':delta(mus[m['left']],mus[m['right']]),'normMeters':norm(delta(mus[m['left']],mus[m['right']]))} for m in metrics}}
   residuals=[]
   for z,a,v in zip(points['N'],points['B0'],points['B1']):
    left=delta(v,z);right=[x+y for x,y in zip(delta(a,z),delta(v,a))];residuals.extend(x-y for x,y in zip(left,right))
   md=delta(mus['B1'],mus['N']);mr=[x+y for x,y in zip(delta(mus['B0'],mus['N']),delta(mus['B1'],mus['B0']))]
   algebra={'formula':'B1-N=(B0-N)+(B1-B0)','maxAbsoluteVertexReconstructionResidualMeters':max(abs(v) for v in residuals),'muzzleReconstructionResidual':delta(md,mr),'maxAbsoluteMuzzleReconstructionResidualMeters':max(abs(v) for v in delta(md,mr))}
   parameters=[]
   for channel,sp in zip(read(here/'static-preflight/source-preflight.json')['cubic'],br['savedParameters']):
    times=channel['times'];i=min(6,max(0,bisect.bisect_right(times,nc['actionTime'])-1));t0,t1=times[i:i+2]
    parameters.append({**sp,'sourceSegment':i,'sourceSecondsBracket':[t0,t1],'sourceDeltaSeconds':t1-t0,'uSource':(nc['actionTime']-t0)/(t1-t0),'sourceTimeOutOfDomain':nc['actionTime']<times[0] or nc['actionTime']>times[-1],'nativeActionTimeEqualsRequestedSourceKeys':[{'keyOrdinal':a['keyOrdinal'],'equal':nc['actionTime']==times[a['keyOrdinal']]} for a in sample['categoryAliases'] if a['category']=='source_cubic_key']})
   expectedSides=sum(a['category']=='internal_key_offset' for a in sample['categoryAliases'])*2;assert len(br['nearKeySideControls'])==expectedSides
   for side in br['nearKeySideControls']:
    channel=next(ch for ch in read(here/'static-preflight/source-preflight.json')['cubic'] if ch['name']==side['name']);k=side['keyOrdinal'];sign=-1 if side['side']=='minus' else 1
    assert sign*(nc['actionTime']-channel['times'][k])>0 and side['actualSecondsStrictlyOnIntendedSide'] and side['actualFrameStrictlyOnIntendedSide']
   row={'rowId':rowId,'requestedSeconds':sample['requestedSeconds'],'requestedSecondsFloat64LEHex':sample['requestedSecondsFloat64LEHex'],'categoryAliases':sample['categoryAliases'],'actualBpySeconds':timeActual,'actualBpyFrame':c['actualFrame'],'nativeActionTime':nc['actionTime'],'nativeClock':nc,'bpyClocks':[st['clock'] for st in br['states']],'coordinateDigests':{k:v['coordinateF64Sha256'] for k,v in stateRecords.items()},'vertexMetrics':metrics,'fixedWitness3934':fixed,'muzzleOrigin':muzzle,'displacementAlgebra':algebra,'sampleParameters':parameters,'nearKeySideControls':br['nearKeySideControls'],'rollbackExactlyMatchesBaseline':True,'descriptiveResidualMetricChanges':{'maxDistanceMeters':metrics[1]['maxDistanceMeters']-metrics[0]['maxDistanceMeters'],'rmsMeters':metrics[1]['rmsMeters']-metrics[0]['rmsMeters']}}
   if any(a['category']=='ST84_actual_time_control' for a in sample['categoryAliases']):
    assert timeActual==old['seconds'] and c['actualFrame']==old['bpyFrame'] and row['coordinateDigests']==old['coordinateDigests']
    assert metrics==[compactOldMetric(m) for m in old['vertexMetrics']] and fixed==old['fixedWitness3934'] and muzzle==old['muzzleOrigin'] and algebra==old['displacementAlgebra']
    for sp,op in zip(parameters,old['sampleParameters']):assert sp['name']==op['name'] and sp['sourceSegment']==sp['savedSegment']==op['segment'] and all(sp[k]==op[k] for k in ['sourceSecondsBracket','savedFrameBracket','sourceDeltaSeconds','savedDeltaFrames','uSource','uBpy'])
    assert row['coordinateDigests']['N']==old82['coordinateDigests']['Nactual'] and row['coordinateDigests']['B0']==old82['coordinateDigests']['B']
    assert fixed['points']['N']==old82['originalWitness3934']['Nactual'] and fixed['points']['B0']==old82['originalWitness3934']['B'] and mus['N']==old82['muzzleOrigin']['Nactual'] and mus['B0']==old82['muzzleOrigin']['B']
    row['freshST84ControlAllMetricsDigestsFixed3934MuzzleAlgebraExact']=True;controlMatches+=1
   rows.append(row)
  assert len(rows)==45 and controlMatches==1
  def groups(field):
   by={}
   for row in rows:
    bits=struct.pack('<d',row[field]).hex();entry=by.setdefault(bits,{'seconds':row[field],'secondsFloat64LEHex':bits,'rowIds':[],'categoryAliasesByRow':[]});entry['rowIds'].append(row['rowId']);entry['categoryAliasesByRow'].append({'rowId':row['rowId'],'categoryAliases':row['categoryAliases']})
   return list(by.values())
  bg=groups('actualBpySeconds');ng=groups('nativeActionTime');categoryCounts={}
  for row in rows:
   for a in row['categoryAliases']:categoryCounts[a['category']]=categoryCounts.get(a['category'],0)+1
  assert categoryCounts=={'ST81_phase':19,'source_cubic_key':8,'source_segment_midpoint':7,'internal_key_offset':12,'ST84_actual_time_control':1}
  coverage={'validLogicalRows':len(rows),'requestedAliasCount':sum(categoryCounts.values()),'requestedCategoryAliasCounts':categoryCounts,'uniqueActualBpyClockCount':len(bg),'uniqueNativeActionTimeCount':len(ng),'actualBpyClockGroups':bg,'nativeActionTimeGroups':ng,'actualBpyClockCollisionGroups':[g for g in bg if len(g['rowIds'])>1],'nativeActionTimeCollisionGroups':[g for g in ng if len(g['rowIds'])>1],'nativeClampedLogicalRows':sum(r['nativeClock']['clampObserved'] for r in rows),'nativeClampedRowIds':[r['rowId'] for r in rows if r['nativeClock']['clampObserved']],'requestedEndpointLogicalRows':sum(any(a['category']=='ST81_phase' and a.get('n') in [0,1] and a.get('d')==1 for a in r['categoryAliases']) for r in rows),'nearKeyLogicalRowsWithIntendedSidesConfirmed':sum(bool(r['nearKeySideControls']) for r in rows),'freshST84ControlExact':True,'validVerticesPerStatePerLogicalRow':6832,'validVertexPairsPerEffect':45*6832,'validMuzzlePairsPerEffect':45,'stateEvaluations':{'Bpy':135,'native':45},'interpretation':'45 logical requested rows, nonuniform spacing, exact requested-time dedup; realized-clock collisions retained with equal logical weights, not independent clocks or time integration.'}
  summary=[]
  for i,(name,left,right) in enumerate(EFFECTS):
   ms=[r['vertexMetrics'][i] for r in rows];maxD=max(m['maxDistanceMeters'] for m in ms);drows=[r['rowId'] for r,m in zip(rows,ms) if m['maxDistanceMeters']==maxD];maxR=max(m['rmsMeters'] for m in ms);rrows=[r['rowId'] for r,m in zip(rows,ms) if m['rmsMeters']==maxR];maxC=max(m['maxAbsoluteComponentMeters'] for m in ms);crows=[r['rowId'] for r,m in zip(rows,ms) if m['maxAbsoluteComponentMeters']==maxC];s=kahan(m['sumSquaredDistances'] for m in ms);den=len(rows)*6832;mus=[r['muzzleOrigin']['effects'][name]['normMeters'] for r in rows];maxMu=max(mus);murows=[r['rowId'] for r,v in zip(rows,mus) if v==maxMu];wrow=next(r for r in rows if r['rowId']==drows[0])
   summary.append({'name':name,'left':left,'right':right,'validLogicalRows':len(rows),'validVertexPairs':den,'validMuzzlePairs':len(rows),'overallMaxDistanceMeters':maxD,'exactMaxDistanceRowTies':drows,'deterministicMaxDistanceWitness':{'rowId':drows[0],**wrow['vertexMetrics'][i]['witness']},'maximumPerRowVertexRmsMeters':maxR,'exactMaximumPerRowVertexRmsRowTies':rrows,'deterministicMaximumPerRowRmsRowId':rrows[0],'pooledVertexSumSquaredDistancesMetersSquared':s,'pooledVertexRmsDenominator':den,'pooledVertexRmsMeters':math.sqrt(s/den),'overallMaxAbsoluteComponentMeters':maxC,'exactMaxAbsoluteComponentRowTies':crows,'maximumMuzzleNormMeters':maxMu,'exactMaximumMuzzleNormRowTies':murows,'deterministicMaximumMuzzleRowId':murows[0],'poolingInterpretation':'Every logical row has equal weight, including distinct requested rows that realize one clock. Nonuniform sample statistic; not time integration or independent-clock estimate.'})
  report={'status':'MEASURED_FIXED_FINITE_SHOOT_SOURCE_ZERO_TANGENT_HANDLE_COUNTERFACTUAL_DRAFT','baseCommit':BASE,'predeclarationCommit':PLANCOMMIT,'samplingGridSha256':sha(repo/GRID),'policy':'Unchanged ST84 combined source-zero-tangent saved-frame-third FREE handles on one memory-only copied Shoot action; no key co change.','units':{'worldCoordinatesAndDistances':'meters','sumSquaredDistances':'meters squared','sourceAndNativeTime':'seconds','BpyTime':'frames at retained fps/fpsBase'},'summary':summary,'coverage':coverage,'rows':rows,'allRowsRollbackExact':True,'freshST84ControlAllFourMetricsAndDigestsFixed3934MuzzleAlgebraExact':True,'handlePolicyAndCurveFingerprintsExactlyMatchST84':True,'displacementAlgebraSummary':{'maximumAbsoluteVertexReconstructionResidualMeters':max(r['displacementAlgebra']['maxAbsoluteVertexReconstructionResidualMeters'] for r in rows),'maximumAbsoluteMuzzleReconstructionResidualMeters':max(r['displacementAlgebra']['maxAbsoluteMuzzleReconstructionResidualMeters'] for r in rows)},'limits':['Fixed finite Shoot grid and combined two-channel policy only; no policy search, isolated channel contribution or persisted candidate.','Requested logical rows with realized clock collisions; equal-row pooled RMS is descriptive and nonuniform, not an independent-clock estimate or time integration.','All source tangents zero; nonzero derivative behavior untested. Actual Float32 handles, brackets, normalized parameters and endpoint clamp states retained; no exact full-curve/source-time/C1 proof.','Current importer/tool pins do not prove historical ST79 importer identity or isolate all interpolation/import/skin/FP/backend causes.','No quality threshold, fullcurve/contact/aim/PBR/neutral/roundtrip/runtime/performance/human/art/G1 acceptance. Muzzle origin only.'],'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'}
  from component_witnesses import complete_component_witnesses
  complete_component_witnesses(summary,prims,tmp)
  write(out/'report.json',report)
  assert time.monotonic()<deadline
  codefiles=['run.py','bpy_probe.py','native.mjs','component_witnesses.py',*['static-preflight/'+p for p in read(here/'static-preflight/phase1-pins.json')],'static-preflight/phase1-pins.json']
  write(out/'pins.json',{'pinnedRepoInputs':PINS,'predeclarationCommit':PLANCOMMIT,'sourceCodeAndStaticSha256':{p:sha(here/p) for p in codefiles},'actualTools':{'node':n['node'],'three':n['three'],'blender':b['blender'],'importer':b['importerVersion'],'python':sys.version.split()[0]},'currentImporterAllPythonFiles':b['sourceFiles'],'historicalST79ImporterSourceHashRetained':False,'sharedImplementation':{'decoder':RAW,'staticPreflight':'04-Dev-Plan/qa/ST-22-84/static-preflight/preflight.py','policyHelpers':[OLD84+'bpy_probe.py',OLD84+'native.mjs'],'independentImplementation':False},'fullPointArrays':'Only new external transient Shoot85::NN-N/B0/B1/B2-points.json; not retained in packet.','budgets':{'BpySeconds':180,'nativeSeconds':180,'orchestrationSeconds':420},'noNetworkInstallProviderJobSaveExport':True})
  print(json.dumps({'status':report['status'],'logicalRows':45,'uniqueActualBpyClocks':len(bg),'uniqueNativeActionTimes':len(ng),'nativeClampedRows':coverage['nativeClampedLogicalRows'],'fresh84Exact':True,'allRollbacksExact':True,'summary':[{'name':s['name'],'maxMeters':s['overallMaxDistanceMeters'],'maximumPerRowRmsMeters':s['maximumPerRowVertexRmsMeters'],'pooledRmsMeters':s['pooledVertexRmsMeters']} for s in summary]}))
 finally:
  after=inventory();write(out/'preservation.json',{'baseCommit':BASE,'guardedTrackedFiles':len(before),'immutablePlanAndGridIncluded':[PLAN,GRID],'allowedRootMutablePaths':ALLOWED,'beforeInventorySha256':digest(before),'afterInventorySha256':digest(after),'unchanged':before==after,'noSourceSaveReimportExport':True});assert before==after
if __name__=='__main__':
 repo,out,tmp=[Path(x).absolute() for x in sys.argv[1:]]
 try:main(repo,out,tmp)
 except Exception as e:
  if out.is_dir():write(out/'failure.json',{'status':'NEEDS_WORK_HARNESS_OR_INPUT_FAILURE','exception':type(e).__name__,'message':str(e),'traceback':traceback.format_exc(),'summary':None,'coverageComplete':False,'limits':'No quality conclusion or sample exclusion/retry.'})
  raise
