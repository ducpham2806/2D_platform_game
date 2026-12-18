"""One creator or readonly measurement on the same frozen diagnostic GLB. No option search."""
import sys
sys.dont_write_bytecode=True
from pathlib import Path
import hashlib,json,subprocess,os,time,traceback,math,struct
BASE='5121bd4f789f91832d2ae55f2289f6f0a0d509b1';PLAN='f39dd86dd2aba43cf873276ef8693f6ebaa80a8a';Q='04-Dev-Plan/qa/ST-22-88/';CAND='05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/Unit-K-Shoot-ZeroTangent-draft.blend'
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
read=lambda p:json.loads(Path(p).read_text())
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
def canon(x):return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def kahan(xs):
 total=correction=0.
 for v in xs:y=v-correction;t=total+y;correction=(t-total)-y;total=t
 return total
def ranges(ids):
 r=[]
 for i in ids:
  if r and i==r[-1][1]+1:r[-1][1]=i
  else:r.append([i,i])
 return r
def reduce_results(out,tmp):
 b=read(out/'bpy.json');n=read(out/'native.json');ids=n['vertexMap'];count=len(ids);rows=[]
 assert len(b['rows'])==len(n['rows'])==75 and n['three']=='170' and b['shoot45B1Exact86']
 for br,nr in zip(b['rows'],n['rows']):
  rid=br['rowId'];assert rid==nr['rowId'];source=read(tmp/(rid+'-B-points.json'));native=read(tmp/(rid+'-N-points.json'));assert len(source)==6832 and len(native)==count
  sq=[];deltas=[];dup={};max_duplicate=0.
  for i,(v,sid) in enumerate(zip(native,ids)):
   assert len(v)==3 and all(math.isfinite(x) for x in v);d=[x-y for x,y in zip(v,source[sid])];deltas.append(d);sq.append(sum(x*x for x in d))
   if sid in dup:max_duplicate=max(max_duplicate,max(abs(x-y) for x,y in zip(v,dup[sid])))
   else:dup[sid]=v
  maximum=max(sq);i=sq.index(maximum);ties=[j for j,v in enumerate(sq) if v==maximum];ss=kahan(sq);primitive=next(p for p in n['primitives'] if p['offset']<=i<p['offset']+p['count']);comp=max(abs(x) for d in deltas for x in d);component_pairs=[(j,a) for j,d in enumerate(deltas) for a,x in enumerate(d) if abs(x)==comp]
  md=[x-y for x,y in zip(nr['muzzleOrigin'],br['muzzleOrigin'])]
  assert nr['clock']['inputSeconds']==nr['clock']['mixerTime']==br['clock']['actualSeconds']
  rows.append({'rowId':rid,'clipName':br['clipName'],'requestedSeconds':br['clock']['requestedSeconds'],'actualBpySeconds':br['clock']['actualSeconds'],'nativeClock':nr['clock'],'validExportedVertexPairs':count,'maxDistanceMeters':math.sqrt(maximum),'rmsMeters':math.sqrt(ss/count),'sumSquaredDistances':ss,'maxAbsoluteComponentMeters':comp,'witness':{'nativeGlobalOrdinal':i,'primitive':primitive['primitive'],'primitiveLocalOrdinal':i-primitive['offset'],'sourceBpyVertexId':ids[i],'nativeC':native[i],'sourceBpy':source[ids[i]],'delta':deltas[i],'exactTies':{'count':len(ties),'inclusiveNativeOrdinalRanges':ranges(ties)}},'componentWitness':{'nativeGlobalOrdinal':component_pairs[0][0],'sourceBpyVertexId':ids[component_pairs[0][0]],'axisIndex':component_pairs[0][1]},'componentTies':{'count':len(component_pairs),'rangesByAxis':{str(a):ranges([j for j,k in component_pairs if k==a]) for a in range(3)}},'muzzle':{'nativeC':nr['muzzleOrigin'],'sourceBpy':br['muzzleOrigin'],'delta':md,'normMeters':math.sqrt(sum(x*x for x in md))},'maximumDuplicateSourceIdCoordinateComponentGap':max_duplicate})
 max_d=max(r['maxDistanceMeters'] for r in rows);max_r=max(r['rmsMeters'] for r in rows);max_c=max(r['maxAbsoluteComponentMeters'] for r in rows);num=kahan(r['sumSquaredDistances'] for r in rows);den=75*count
 summary={'maxDistanceMeters':max_d,'exactMaxDistanceRows':[r['rowId'] for r in rows if r['maxDistanceMeters']==max_d],'maximumPerRowRmsMeters':max_r,'exactMaximumPerRowRmsRows':[r['rowId'] for r in rows if r['rmsMeters']==max_r],'pooledRmsMeters':math.sqrt(num/den),'pooledSumSquared':num,'pooledDenominator':den,'maxAbsoluteComponentMeters':max_c,'maximumMuzzleNormMeters':max(r['muzzle']['normMeters'] for r in rows),'maxDuplicateSourceIdComponentGap':max(r['maximumDuplicateSourceIdCoordinateComponentGap'] for r in rows)}
 groups={}
 for r in rows:groups.setdefault(r['clipName']+'|'+struct.pack('<d',r['actualBpySeconds']).hex(),[]).append(r['rowId'])
 report={'status':'MEASURED_FULL_BUNDLE_DIAGNOSTIC_DRAFT_STRUCTURAL_SOURCE_CONTROLS_PASS','baseCommit':BASE,'predeclarationCommit':PLAN,'assetSha256':n['assetSha256'],'coordinateConvention':'Native world C(x,y,z)=(x,-z,y), fixed only; no fitting','coverage':{'logicalRows':75,'sourceAliases':77,'actualBpyClockGroups':len(groups),'clockCollisions':[v for v in groups.values() if len(v)>1],'exportedVerticesPerRow':count,'coveredSourceVertexIds':6832,'vertexPairs':den,'muzzlePairs':75,'freshNativeRigs':75,'sourceShoot45BpyExact86':True},'samplerCounts':n['samplerCounts'],'clipDurations':n['clipDurations'],'summary':summary,'rows':rows,'poseParityAcceptance':'NOT_ESTABLISHED_NO_ART_OR_POSE_THRESHOLD','independentReview':'NOT_VERIFIED_WORKSPACE_AGENT_CREDIT_BLOCKED','profile':'Eleven clips with custom ID; not full runtime Kai acceptance','humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED','limits':['Finite nonuniform logical-grid statistic; collision counted twice; not time integration or75independent clip-clocks; Shoot45vsother3 sample weighting.','No fullcurve/C1/targetaim/socketdirection/PBR/contact/performance/runtime/art/human acceptance.','RebuiltGLBbyteidentitynotclaimed; readonlyverificationusesexactfrozenasset.']}
 report['perClip']={}
 for clip in b['clipMap']:
  cr=[r for r in rows if r['clipName']==clip['clip']];cs=kahan(r['sumSquaredDistances'] for r in cr);cd=len(cr)*count
  report['perClip'][clip['clip']]={'logicalRows':len(cr),'maxDistanceMeters':max(r['maxDistanceMeters'] for r in cr),'maximumPerRowRmsMeters':max(r['rmsMeters'] for r in cr),'pooledRmsMeters':math.sqrt(cs/cd),'pooledSumSquared':cs,'pooledDenominator':cd,'maximumMuzzleNormMeters':max(r['muzzle']['normMeters'] for r in cr)}
 write(out/'report.json',report);return report
