"""Verbatim frozen ST85 fresh-stream reduction block; invoked by reduce_fresh.py."""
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
# Wrapper writes only after exact frozen85 projection verification.
