"""Independent ST86 (adapted from pinned QA85 reviewer) raw GLB/grid/math.dist/math.fsum audit. No Worker module imports."""
import sys,json,struct,hashlib,math,bisect,collections
from pathlib import Path
sys.dont_write_bytecode=True
GLB='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
GRID='04-Dev-Plan/qa/ST-22-85/sampling-grid.json'
EFFECTS=[('baseline_B0_minus_N','B0','N'),('interventionResidual_B1_minus_N','B1','N'),('response_B1_minus_B0','B1','B0'),('rollback_B2_minus_B0','B2','B0')]
read=lambda p:json.loads(Path(p).read_text())
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()
def f64sha(points):return hashlib.sha256(b''.join(struct.pack('<d',v) for p in points for v in p)).hexdigest()
def decode(path):
 data=Path(path).read_bytes();assert data[:4]==b'glTF';version,total=struct.unpack_from('<II',data,4);assert version==2 and total==len(data);parts={};at=12
 while at<total:
  n,typ=struct.unpack_from('<II',data,at);at+=8;parts[typ]=data[at:at+n];at+=n
 j=json.loads(parts[0x4e4f534a]);blob=parts[0x004e4942]
 def acc(i):
  a=j['accessors'][i];assert not a.get('sparse') and not a.get('normalized');v=j['bufferViews'][a['bufferView']];assert v['buffer']==0
  code,size={5120:('b',1),5121:('B',1),5122:('h',2),5123:('H',2),5125:('I',4),5126:('f',4)}[a['componentType']];dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];off=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',dim*size)
  assert off+(a['count']-1)*stride+dim*size<=v.get('byteOffset',0)+v['byteLength']
  return [list(struct.unpack_from('<'+code*dim,blob,off+k*stride)) for k in range(a['count'])]
 return j,acc

def ranges(ids):
 out=[]
 for i in ids:
  if out and i==out[-1][1]+1:out[-1][1]=i
  else:out.append([i,i])
 return out

def expand(rs):
 ids=[];end=-2
 for a,b in rs:
  assert isinstance(a,int) and isinstance(b,int) and 0<=a<=b<6832 and a>end+1;ids.extend(range(a,b+1));end=b
 return ids

def main(repo,package,results,raw,out):
 repo,package,results,raw,out=map(Path,[repo,package,results,raw,out]);r=read(results/'report.json');b=read(results/'bpy.json');n=read(results/'native.json');grid=read(repo/GRID)
 assert r['samplingGridSha256']==sha(repo/GRID)=='293aaf8ab77aa1925b7e29da990872f076643c4aeca75c76d4805470302f47b4'
 assert r['predeclarationCommit']=='57f8705220f79550b04c5158c8940ad6602ee495'
 assert r['status']=='PASS_PERSISTED_DRAFT_CANDIDATE_FIXED_FINITE_PARITY_EXACT85'
 assert all(len(v)==45 for v in [grid['rows'],r['rows'],b['rows'],n['rows']]);assert len(r['summary'])==4
 numeric=[]; exactChecks=0
 def exact(a,z,context):
  nonlocal exactChecks
  assert a==z,(context,a,z);exactChecks+=1
 def close(a,z,context):
  assert math.isfinite(a) and math.isfinite(z),(context,a,z)
  diff=abs(a-z);budget=8*max(math.ulp(a),math.ulp(z));assert diff<=budget,(context,a,z,diff,budget)
  numeric.append((diff,budget,context,a==z))
 pins=read(results/'pins.json')
 for rel,h in pins['inputs']['repoInputs'].items():exact(sha(repo/rel),h,'repo pin '+rel)
 for rel,h in pins['inputs']['packageCode'].items():exact(sha(package/rel),h,'worker code pin '+rel)
 assert pins['noNetworkInstallProviderExportOrRuntimePromotion'] and pins['sameFrozenCandidateReproductionOnly'] and not pins['rebuiltBlendByteIdentityClaim']
 frozen85=read(repo/'04-Dev-Plan/qa/ST-22-85/worker/results/report.json')
 for field in ['summary','coverage','samplingGridSha256','allRowsRollbackExact','displacementAlgebraSummary']:
  exact(r[field],frozen85[field],'full frozen85 field '+field)
 for rr,fr in zip(r['rows'],frozen85['rows']):
  normalized=json.loads(json.dumps(rr));normalized['bpyClocks'][1]['action']='ST85_OWNED_MEMORY_ONLY';exact(normalized,fr,'full frozen85 row '+rr['rowId'])
 j,acc=decode(repo/GLB);anim=next(a for a in j['animations'] if a['name']=='Shoot');assert len(anim['channels'])==39
 cubics=[];steps=[]
 for ci,ch in enumerate(anim['channels']):
  sm=anim['samplers'][ch['sampler']];times=[v[0] for v in acc(sm['input'])];vals=acc(sm['output']);name=j['nodes'][ch['target']['node']]['name']
  assert all(math.isfinite(t) for t in times) and all(x<y for x,y in zip(times,times[1:]))
  if sm['interpolation']=='STEP':
   assert len(vals)==2 and struct.pack('<'+'f'*len(vals[0]),*vals[0])==struct.pack('<'+'f'*len(vals[1]),*vals[1]);steps.append(ci)
  else:
   assert sm['interpolation']=='CUBICSPLINE' and ch['target']['path']=='rotation' and len(times)==8 and len(vals)==24 and all(x==0 for k,v in enumerate(vals) if k%3!=1 for x in v)
   cubics.append({'name':name,'times':times,'values':vals[1::3]})
 assert len(steps)==37 and [c['name'] for c in cubics]==['Arm.R','Forearm.R'];times=cubics[0]['times'];exact(times,cubics[1]['times'],'source shared times');duration=times[-1]
 # Independently rebuild exact requested-time union including all aliases.
 aliases=[]
 for k in [0,*range(1,34,2),34]:
  a={'category':'ST81_phase','id':('Shoot::endpoint-'+str(k//34) if k in [0,34] else 'Shoot::mid-'+str((k-1)//2).zfill(2)),'n':k if k not in [0,34] else k//34,'d':34 if k not in [0,34] else 1};aliases.append((duration*(k/34),a))
 for k,t in enumerate(times):aliases.append((t,{'category':'source_cubic_key','keyOrdinal':k}))
 for k,(lo,hi) in enumerate(zip(times,times[1:])):aliases.append(((lo+hi)/2,{'category':'source_segment_midpoint','segment':k}))
 for k in range(1,7):
  eps=min(times[k]-times[k-1],times[k+1]-times[k])/1024
  for side,sgn in [('minus',-1),('plus',1)]:aliases.append((times[k]+sgn*eps,{'category':'internal_key_offset','keyOrdinal':k,'side':side,'epsilonSeconds':eps}))
 aliases.append((0.08823529879252116,{'category':'ST84_actual_time_control'}));group={}
 for t,a in aliases:group.setdefault(struct.pack('<d',t).hex(),[t,[]])[1].append(a)
 expected=sorted(group.values());assert len(aliases)==47 and len(expected)==45
 # Compare floating-time bits and category identities; the Worker may retain descriptive alias fields.
 for idx,((t,aa),g) in enumerate(zip(expected,grid['rows'])):
  exact(g['rowId'],f'Shoot85::{idx:02d}','row ordinal');exact(g['requestedSecondsFloat64LEHex'],struct.pack('<d',t).hex(),'grid exactF64');exact(g['requestedSeconds'],t,'grid time')
  exact([(a['category'],a.get('keyOrdinal'),a.get('side'),a.get('segment'),a.get('n'),a.get('d')) for a in aa],[(a['category'],a.get('keyOrdinal'),a.get('side'),a.get('segment'),a.get('n'),a.get('d')) for a in g['categoryAliases']],'grid aliases')
 primitives=[];offset=0
 for pi,p in enumerate(j['meshes'][0]['primitives']):
  count=len(acc(p['attributes']['POSITION']));primitives.append({'primitive':pi,'offset':offset,'count':count});offset+=count
  np=n['primitives'][pi];exact(np['materialName'],j['materials'][p['material']]['name'],'material')
  for key in ['POSITION','JOINTS_0','WEIGHTS_0']:exact(np['attributeF64Sha256'][key],f64sha(acc(p['attributes'][key])),'raw attr '+key)
  exact(np['indicesF64Sha256'],f64sha(acc(p['indices'])),'raw indices')
 exact(offset,6832,'vertex total');exact(primitives,b['primitives'],'bpy correspondence');exact(primitives,[{k:p[k] for k in ['primitive','offset','count']} for p in n['primitives']],'native correspondence')
 def witness(i,left,right,ps):
  p=next(p for p in primitives if p['offset']<=i<p['offset']+p['count']);return {'globalOrdinal':i,'primitive':p['primitive'],'localOrdinal':i-p['offset'],'left':ps[left][i],'right':ps[right][i],'delta':[x-y for x,y in zip(ps[left][i],ps[right][i])]}
 perEffect=[[] for _ in EFFECTS];bclocks={};nclocks={};near=0;clamped=[];allRawHashes={};ownRows=[]
 old=read(repo/'04-Dev-Plan/qa/ST-22-84/worker/results/report.json');oldB=read(repo/'04-Dev-Plan/qa/ST-22-84/worker/results/bpy.json')
 # Validate actual handle policy independently from source-zero premise and saved co.
 exact(len(b['handleRows']),64,'handles count');exact(b['handleRows'],oldB['handleRows'],'84 policy actual handles')
 for t in b['curveDiff']['targetCurveSnapshots']:
  before,after=t['before'],t['after'];exact({k:v for k,v in before.items() if k!='keys'},{k:v for k,v in after.items() if k!='keys'},'target curve properties')
  keys=after['keys'];assert len(keys)==8
  for ki,(a,z) in enumerate(zip(before['keys'],keys)):
   exact({k:v for k,v in a.items() if k not in ['handle_left','handle_right','handle_left_type','handle_right_type']},{k:v for k,v in z.items() if k not in ['handle_left','handle_right','handle_left_type','handle_right_type']},'only handles change')
   exact(z['handle_left_type'],'FREE','left type');exact(z['handle_right_type'],'FREE','right type');exact(z['interpolation'],'BEZIER','interpolation');x,y=z['co'];lo=[x,y] if ki==0 else [x-(x-keys[ki-1]['co'][0])/3,y];hi=[x,y] if ki==7 else [x+(keys[ki+1]['co'][0]-x)/3,y]
   exact(struct.pack('<2f',*z['handle_left']),struct.pack('<2f',*lo),'left third zero');exact(struct.pack('<2f',*z['handle_right']),struct.pack('<2f',*hi),'right third zero')
 for p in b['curveDiff']['unchangedOtherCurveDigests']:exact(p['beforeDigest'],p['afterDigest'],'other curve')
 exact(len(b['curveDiff']['unchangedOtherCurveDigests']),122,'others count');exact(b['originalActionsPerActionDigests'],oldB['originalActionsPerActionDigests'],'original action fingerprints');exact(len(b['originalActionsPerActionDigests']),11,'original count')
 for g,rr,br,nr in zip(grid['rows'],r['rows'],b['rows'],n['rows']):
  rid=g['rowId'];exact([rid]*3,[rr['rowId'],br['rowId'],nr['rowId']],'row alignment');states={s['state']:s for s in br['states']};assert set(states)=={'B0','B1','B2'};records={'N':nr,**states}
  c=states['B0']['clock'];t=c['actualSeconds'];frame=c['actualFrame'];nc=nr['clock'];finish=t>0 and t>=duration
  for st in states.values():
   cc=st['clock'];exact(cc['requestedSeconds'],g['requestedSeconds'],'requested readback');exact(cc['requestedFrame'],g['requestedSeconds']*cc['fps']/cc['fpsBase'],'requested frame');exact(cc['actualFrame'],cc['actualFrameCurrent']+cc['actualFrameSubframe'],'actual frame');exact(cc['actualSeconds'],cc['actualFrame']*cc['fpsBase']/cc['fps'],'actual seconds');exact({k:v for k,v in cc.items() if k!='action'},{k:v for k,v in c.items() if k!='action'},'state clocks');assert cc['fps']==24 and cc['fpsBase']==1 and cc['blend']=='REPLACE' and cc['influence']==1 and cc['allNlaMuted']
  exact(nc['seconds'],t,'native actual input');exact(nc['time'],t,'mixer time');exact(nc['actionTime'],duration if finish else t,'native clamp');assert nc['paused']==finish and nc['enabled'] and nc['oneSetTimeUpdate'] and nc['clampObserved']==finish and nc['loop']==2200 and nc['clamp'] and nc['activeActions']==1;assert all(nc[k]==1 for k in ['weight','rawTimeScale','effectiveTimeScale','cachedEffectiveTimeScale'])
  if finish:clamped.append(rid)
  exact(rr['nativeClock'],nc,'native report clock');exact(rr['bpyClocks'],[s['clock'] for s in br['states']],'bpy report clocks');exact(rr['actualBpySeconds'],t,'report seconds');exact(rr['actualBpyFrame'],frame,'report frame');exact(rr['nativeActionTime'],nc['actionTime'],'report action time')
  bclocks.setdefault(struct.pack('<d',t).hex(),[]).append(rid);nclocks.setdefault(struct.pack('<d',nc['actionTime']).hex(),[]).append(rid)
  ps={k:read(raw/(rid+'-'+k+'-points.json')) for k in records};assert all(len(v)==6832 and all(len(p)==3 and all(isinstance(x,(float,int)) and math.isfinite(x) for x in p) for p in v) for v in ps.values())
  for k,p in ps.items():
   h=f64sha(p);exact(h,records[k]['coordinateF64Sha256'],'raw digest');exact(h,rr['coordinateDigests'][k],'report digest');exact(p[3934],records[k]['vertex3934'],'fixed3934 state');allRawHashes[rid+'-'+k]=sha(raw/(rid+'-'+k+'-points.json'))
   exact(p[3934],rr['fixedWitness3934']['points'][k],'fixed3934 report');exact(records[k]['muzzleOrigin'],rr['muzzleOrigin']['points'][k],'muzzle report');assert all(math.isfinite(v) for v in records[k]['muzzleOrigin'])
  exact(ps['B0'],ps['B2'],'all rollback coordinates');exact(records['B0']['muzzleOrigin'],records['B2']['muzzleOrigin'],'rollback muzzle')
  exact(br['originalShootAuthoringDigestBefore'],br['originalShootAuthoringDigestAfter'],'per row original');exact(br['originalShootAuthoringDigestAfter'],b['originalActionsPerActionDigests']['Shoot_Unit-K Rig'],'original Shoot')
  rowMs=[]
  for ei,(name,left,right) in enumerate(EFFECTS):
   m=rr['vertexMetrics'][ei];exact([m['name'],m['left'],m['right'],m['validVertices']],[name,left,right,6832],'metric identity');deltas=[[x-y for x,y in zip(a,z)] for a,z in zip(ps[left],ps[right])];dist=[math.dist(a,z) for a,z in zip(ps[left],ps[right])];squares=[math.fsum(v*v for v in d) for d in deltas];mx=max(dist);ties=[i for i,d in enumerate(dist) if d==mx];idx=ties[0];ss=math.fsum(squares);rms=math.sqrt(ss/6832);comp=max(abs(v) for d in deltas for v in d)
   for key,val in [('maxDistanceMeters',mx),('sumSquaredDistances',ss),('rmsMeters',rms)]:close(m[key],val,rid+' '+name+' '+key)
   exact(m['maxAbsoluteComponentMeters'],comp,'max component');w=witness(idx,left,right,ps);exact({k:v for k,v in m['witness'].items() if k!='exactTies'},w,'distance witness');et=m['witness']['exactTies'];exact(expand(et['inclusiveGlobalOrdinalRanges']),ties,'exact distance ties');exact(et['count'],len(ties),'tie count');exact(et['lowestGlobalOrdinal'],idx,'tie lowest')
   delta=[x-y for x,y in zip(records[left]['muzzleOrigin'],records[right]['muzzleOrigin'])];exact(rr['muzzleOrigin']['effects'][name]['delta'],delta,'socket delta');close(rr['muzzleOrigin']['effects'][name]['normMeters'],math.dist(records[left]['muzzleOrigin'],records[right]['muzzleOrigin']),'socket norm')
   exact(rr['fixedWitness3934']['effects'][name],deltas[3934],'fixed delta');components=[(i,k) for i,d in enumerate(deltas) for k,v in enumerate(d) if abs(v)==comp]
   rec={'rowId':rid,'max':mx,'rms':rms,'sum':ss,'component':comp,'muzzle':math.dist(records[left]['muzzleOrigin'],records[right]['muzzleOrigin']),'witness':w,'distanceTies':et,'componentPairs':components,'componentWitness':witness(components[0][0],left,right,ps)};perEffect[ei].append(rec);rowMs.append({k:rec[k] for k in ['max','rms','sum','component']})
  residuals=[(v-z)-((a-z)+(v-a)) for N,B0,B1 in zip(ps['N'],ps['B0'],ps['B1']) for z,a,v in zip(N,B0,B1)];muz=[(v-z)-((a-z)+(v-a)) for z,a,v in zip(records['N']['muzzleOrigin'],records['B0']['muzzleOrigin'],records['B1']['muzzleOrigin'])];algebra=rr['displacementAlgebra'];exact(algebra['maxAbsoluteVertexReconstructionResidualMeters'],max(map(abs,residuals)),'vertex algebra');exact(algebra['muzzleReconstructionResidual'],muz,'muzzle algebra');exact(algebra['maxAbsoluteMuzzleReconstructionResidualMeters'],max(map(abs,muz)),'muzzle algebra max')
  for channel,sp in zip(cubics,rr['sampleParameters']):
   ts=channel['times'];si=min(6,max(0,bisect.bisect_right(ts,nc['actionTime'])-1));fs=[struct.unpack('<f',struct.pack('<f',t*24))[0] for t in ts];fi=min(6,max(0,bisect.bisect_right(fs,frame)-1));exact(sp['sourceSegment'],si,'source bracket index');exact(sp['savedSegment'],fi,'saved bracket index');exact(sp['sourceSecondsBracket'],ts[si:si+2],'source bracket');exact(sp['savedFrameBracket'],fs[fi:fi+2],'saved bracket');exact(sp['sourceDeltaSeconds'],ts[si+1]-ts[si],'delta time');exact(sp['savedDeltaFrames'],fs[fi+1]-fs[fi],'delta frames');exact(sp['uSource'],(nc['actionTime']-ts[si])/(ts[si+1]-ts[si]),'source u');exact(sp['uBpy'],(frame-fs[fi])/(fs[fi+1]-fs[fi]),'saved u');exact(sp['sourceTimeOutOfDomain'],nc['actionTime']<ts[0] or nc['actionTime']>ts[-1],'source domain');exact(sp['savedFrameOutOfDomain'],frame<fs[0] or frame>fs[-1],'saved domain')
   for kh in sp['requestedKeyHits']:exact(kh['actualFrameEqualsSavedKey'],frame==fs[kh['keyOrdinal']],'frame key hit');exact(kh['actualSecondsEqualsSourceKey'],t==ts[kh['keyOrdinal']],'time key hit')
   for kh in sp['nativeActionTimeEqualsRequestedSourceKeys']:exact(kh['equal'],nc['actionTime']==ts[kh['keyOrdinal']],'native key hit')
  offsets=[a for a in g['categoryAliases'] if a['category']=='internal_key_offset'];exact(rr['nearKeySideControls'],br['nearKeySideControls'],'bpy side records');exact(len(rr['nearKeySideControls']),len(offsets)*2,'sides count')
  if offsets:
   near+=1;a=offsets[0];k=a['keyOrdinal'];sgn=-1 if a['side']=='minus' else 1;assert sgn*(t-times[k])>0 and sgn*(frame-struct.unpack('<f',struct.pack('<f',times[k]*24))[0])>0
   assert all(s['actualSecondsStrictlyOnIntendedSide'] and s['actualFrameStrictlyOnIntendedSide'] and s['keyOrdinal']==k and s['side']==a['side'] for s in rr['nearKeySideControls'])
  if any(a['category']=='ST84_actual_time_control' for a in g['categoryAliases']):
   exact(rr['coordinateDigests'],old['coordinateDigests'],'84 full digests');exact(rr['fixedWitness3934'],old['fixedWitness3934'],'84 fixed');exact(rr['muzzleOrigin'],old['muzzleOrigin'],'84 muzzle');exact(algebra,old['displacementAlgebra'],'84 algebra')
   for m,om in zip(rr['vertexMetrics'],old['vertexMetrics']):
    om=json.loads(json.dumps(om));ids=om['witness'].pop('exactTiedGlobalOrdinals');om['witness']['exactTies']={'count':len(ids),'lowestGlobalOrdinal':ids[0],'inclusiveGlobalOrdinalRanges':ranges(ids)};exact(m,om,'84 exact metric')
  ownRows.append({'rowId':rid,'actualSeconds':t,'actualFrame':frame,'metrics':rowMs})
 # summaries from independently reduced row records, including every logical row twice at the collision.
 ownSumm=[]
 for (name,left,right),s,vals in zip(EFFECTS,r['summary'],perEffect):
  exact(s['name'],name,'summary effect');exact([s['validLogicalRows'],s['validVertexPairs'],s['validMuzzlePairs'],s['pooledVertexRmsDenominator']],[45,307440,45,307440],'coverage totals');pooled=math.fsum(v['sum'] for v in vals)
  for field,key in [('overallMaxDistanceMeters','max'),('maximumPerRowVertexRmsMeters','rms'),('overallMaxAbsoluteComponentMeters','component'),('maximumMuzzleNormMeters','muzzle')]:close(s[field],max(v[key] for v in vals),'summary '+field)
  for field,key in [('exactMaxDistanceRowTies','max'),('exactMaximumPerRowVertexRmsRowTies','rms'),('exactMaxAbsoluteComponentRowTies','component'),('exactMaximumMuzzleNormRowTies','muzzle')]:exact(s[field],[v['rowId'] for v in vals if v[key]==max(vv[key] for vv in vals)],'summary row ties '+key)
  close(s['pooledVertexSumSquaredDistancesMetersSquared'],pooled,'pooled sum');close(s['pooledVertexRmsMeters'],math.sqrt(pooled/307440),'pooled rms');exact(s['deterministicMaximumPerRowRmsRowId'],s['exactMaximumPerRowVertexRmsRowTies'][0],'max rms first row');exact(s['deterministicMaximumMuzzleRowId'],s['exactMaximumMuzzleNormRowTies'][0],'muzzle first row')
  v=next(v for v in vals if v['rowId']==s['exactMaxDistanceRowTies'][0]);exact(s['deterministicMaxDistanceWitness'],{'rowId':v['rowId'],**v['witness'],'exactTies':v['distanceTies']},'summary distance witness')
  cvs=[v for v in vals if v['component']==max(vv['component'] for vv in vals)];v=cvs[0];i,k=v['componentPairs'][0];exact(s['deterministicMaxAbsoluteComponentWitness'],{'rowId':v['rowId'],**v['componentWitness'],'axis':'xyz'[k],'axisIndex':k,'absoluteComponentMeters':v['component']},'summary component witness')
  expectedT=[]
  for v in cvs:
   pairs=v['componentPairs'];expectedT.append({'rowId':v['rowId'],'tiedComponentCount':len(pairs),'lowestGlobalOrdinal':pairs[0][0],'lowestAxisIndexAtLowestOrdinal':pairs[0][1],'inclusiveGlobalOrdinalRangesByAxis':{ax:ranges([i for i,k in pairs if k==ai]) for ai,ax in enumerate('xyz')}})
  exact(s['exactMaxAbsoluteComponentTiesByRow'],expectedT,'all component ties per axis');ownSumm.append({'name':name,'maximumDistanceMeters':max(v['max'] for v in vals),'maximumPerRowRmsMeters':max(v['rms'] for v in vals),'pooledRmsMeters':math.sqrt(pooled/307440),'pooledSumSquared':pooled,'maximumComponentMeters':max(v['component'] for v in vals)})
 cov=r['coverage'];categoryCounts=dict(collections.Counter(a['category'] for g in grid['rows'] for a in g['categoryAliases']));exact(cov['requestedCategoryAliasCounts'],categoryCounts,'category coverage');exact(cov['requestedAliasCount'],47,'alias count');exact(cov['validLogicalRows'],45,'logical coverage');exact(cov['validVertexPairsPerEffect'],307440,'vertex pair coverage');exact(cov['validMuzzlePairsPerEffect'],45,'muzzle coverage');exact(cov['stateEvaluations'],{'Bpy':135,'native':45},'state coverage');exact(cov['requestedEndpointLogicalRows'],2,'endpoint coverage');exact(cov['uniqueActualBpyClockCount'],len(bclocks),'clock count');exact(cov['uniqueNativeActionTimeCount'],len(nclocks),'actiontime count');exact([g['rowIds'] for g in cov['actualBpyClockGroups']],list(bclocks.values()),'all actual groups');exact([g['rowIds'] for g in cov['nativeActionTimeGroups']],list(nclocks.values()),'all action groups');exact([g['rowIds'] for g in cov['actualBpyClockCollisionGroups']],[v for v in bclocks.values() if len(v)>1],'collision groups');exact(cov['nearKeyLogicalRowsWithIntendedSidesConfirmed'],near,'12 near key rows');exact(near,12,'near count');exact(cov['nativeClampedRowIds'],clamped,'endpoint clamp');exact(clamped,['Shoot85::44'],'one endpoint')
 for group in cov['actualBpyClockGroups']+cov['nativeActionTimeGroups']:exact(group['secondsFloat64LEHex'],struct.pack('<d',group['seconds']).hex(),'group exact bits')
 exact(b['persistence']['openingStateDigest'],b['persistence']['closingStateDigest'],'saved opening restored');exact(b['curveDiff']['originalActionsBeforeDigest'],b['curveDiff']['originalActionsAfterDigest'],'originals preserved')
 assert all(b['cleanup'][k] for k in b['cleanup'] if k!='saved') and b['cleanup']['saved']==False
 assert b['persistence']['sourceMinusNewExact'] and b['persistence']['newActionFakeUserAndZeroRealRefs']
 assert n['cleanup']['ownedAnimatedRigMixerActionsInUse']==0 and n['cleanup']['allRowsStoppedAndUncached'] and n['ownedRigMixerActionCount']==45 and n['sourceGLBParseCount']==1
 stable=['report.json','native.json','bpy.json','pins.json','preservation.json'];repro={p:{'sha256':sha(results/p),'frozenSha256':sha(package/'results'/p),'byteExact':(results/p).read_bytes()==(package/'results'/p).read_bytes()} for p in stable};assert all(v['byteExact'] for v in repro.values())
 write(out,{'schema':'ST86_INDEPENDENT_RUNTIME_AUDIT_V1','status':'PASS_BOUNDED_PERSISTED_CANDIDATE_DRAFT','implementation':'Own stdlib GLB decoder, exactF64 requested union, math.dist and math.fsum over all raw streams; no Worker imports.','sourceGLBSha256':sha(repo/GLB),'sourceFacts':{'STEP':37,'STEPConstantPackedF32':True,'CUBIC':2,'zero4DTangentTuples':32,'sharedTimes':times},'counts':{'logicalRows':45,'aliases':47,'uniqueActualClocks':len(bclocks),'verticesPerState':6832,'rawStreams':180,'vertexPairsPerEffect':307440,'effects':4,'numericComparisons':len(numeric),'exactChecks':exactChecks},'numericRoundoffBudget':{'definition':'8 ULP of larger compared binary64 result; numeric reduction only, never art tolerance, tie or coordinate tolerance.','nonExactComparisons':sum(not x[3] for x in numeric),'maximumAbsoluteDifference':max(x[0] for x in numeric),'maximumBudgetFraction':max(x[0]/x[1] if x[1] else 0 for x in numeric)},'summary':ownSumm,'collisionRows':[v for v in bclocks.values() if len(v)>1],'endpointClampedRows':clamped,'allRawStreamSha256':allRawHashes,'frozenWorkerReproduction':repro,'selectedProbeRows':[g['rowId'] for g in grid['rows'] if g['requestedSeconds'] in [0,duration] or g['rowId']=='Shoot85::02' or any(a['category']=='ST84_actual_time_control' or (a['category']=='source_cubic_key' and a['keyOrdinal']==3) or (a['category']=='internal_key_offset' and a['keyOrdinal']==2) for a in g['categoryAliases'])],'allRequiredControls':True,'qualityArtHumanG1Acceptance':False,'limits':'Finite combined two-channel Shoot samples only; no fullcurve/C1/nonzero/general cause/isolated channel/aim/contact/art/runtime/G1 proof; candidate remains DRAFT; final builder recreation NOT_VERIFIED.'})
if __name__=='__main__':main(*sys.argv[1:])
