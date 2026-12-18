"""ST85 PHASE1 source-only Shoot census and requested-clock grid. No posed evaluation."""
import sys,json,struct,math,hashlib
from pathlib import Path
sys.dont_write_bytecode=True
repo,out=map(Path,sys.argv[1:])
sys.path.insert(0,str(repo/'04-Dev-Plan/qa/ST-22-81/reviewer'));import raw
j,b=raw.glb(repo/raw.GLB);anim=next(a for a in j['animations'] if a['name']=='Shoot')
step=[];cubic=[]
for i,ch in enumerate(anim['channels']):
 sm=anim['samplers'][ch['sampler']];t=[v[0] for v in raw.acc(j,b,sm['input'])];v=raw.acc(j,b,sm['output']);name=j['nodes'][ch['target']['node']]['name']
 assert all(math.isfinite(x) for x in t) and all(y>x for x,y in zip(t,t[1:])) and all(math.isfinite(x) for row in v for x in row)
 row={'channel':i,'node':ch['target']['node'],'name':name,'path':ch['target']['path'],'interpolation':sm['interpolation'],'times':t,'outputVectors':len(v),'sourceOutputF32Sha256':hashlib.sha256(b''.join(struct.pack('<'+'f'*len(r),*r) for r in v)).hexdigest()}
 if sm['interpolation']=='STEP':
  packed=[struct.pack('<'+'f'*len(r),*r) for r in v];assert len(t)==len(v)==2 and packed[0]==packed[1]
  row['adjacentOutputVectorsPackedFloat32ExactConstant']=True;step.append(row)
 else:
  assert sm['interpolation']=='CUBICSPLINE' and ch['target']['path']=='rotation' and name in ['Arm.R','Forearm.R'] and len(t)==8 and len(v)==24
  tangents=[r for k,r in enumerate(v) if k%3!=1];assert all(x==0 for r in tangents for x in r)
  row['all16Source4DTangentsNumericallyZero']=True;row['sourceTangentsF32Hex']=[struct.pack('<4f',*r).hex() for r in tangents];cubic.append(row)
assert len(step)==37 and len(cubic)==2 and cubic[0]['times']==cubic[1]['times']
times=cubic[0]['times'];duration=max(max(r['times']) for r in step+cubic)
assert times[0]==0 and times[-1]==duration and all(r['times']==[0.,duration] for r in step)
raw.write(out/'source-preflight.json',{'status':'SOURCE_STATIC_ONLY_NO_POSED_MEASUREMENT','baseCommit':'6db35ef7713db3642512977b701c4a6a803e4ba1','sourceGLBSha256':raw.sha(repo/raw.GLB),'savedBlendSha256':raw.sha(repo/raw.BLEND),'sharedDecoder':'04-Dev-Plan/qa/ST-22-81/reviewer/raw.py','sharedDecoderSha256':raw.sha(repo/'04-Dev-Plan/qa/ST-22-81/reviewer/raw.py'),'channels':39,'stepChannelCount':37,'allStepTimesExactlySourceEndpoints':True,'allStepAdjacentVectorsPackedFloat32ExactConstant':True,'step':step,'cubicChannelCount':2,'sharedCubicTimes':times,'all32Source4DTangentsNumericallyZero':True,'cubic':cubic,'noDiscontinuousStepOutputInThisSource':True,'scope':{'sourceReadOnly':True,'posedEvaluations':0,'actionAssignments':0,'actionCopies':0,'saveExport':False}})
entries=[]
def add(value,alias):
 assert math.isfinite(value) and 0<=value<=duration
 entries.append((struct.pack('<d',value).hex(),value,alias))
add(0.,{'category':'ST81_phase','id':'Shoot::endpoint-0','n':0,'d':1})
for k in range(17):add(((2*k+1)/34)*duration,{'category':'ST81_phase','id':f'Shoot::mid-{k:02d}','n':2*k+1,'d':34})
add(duration,{'category':'ST81_phase','id':'Shoot::endpoint-1','n':1,'d':1})
for i,t in enumerate(times):add(t,{'category':'source_cubic_key','keyOrdinal':i})
for i,(a,z) in enumerate(zip(times,times[1:])):add((a+z)/2,{'category':'source_segment_midpoint','segment':i})
for i in range(1,7):
 eps=min(times[i]-times[i-1],times[i+1]-times[i])/1024
 for sign in [-1,1]:add(times[i]+sign*eps,{'category':'internal_key_offset','keyOrdinal':i,'side':'minus' if sign<0 else 'plus','epsilonSeconds':eps,'epsilonRule':'min(adjacent source delta seconds)/1024'})
add(0.08823529879252116,{'category':'ST84_actual_time_control','id':'Shoot::ST84-actual-clock'})
by={}
for bits,t,alias in entries:
 row=by.setdefault(bits,{'requestedSeconds':t,'requestedSecondsFloat64LEHex':bits,'categoryAliases':[]});row['categoryAliases'].append(alias)
rows=sorted(by.values(),key=lambda r:r['requestedSeconds'])
for i,row in enumerate(rows):row['rowId']=f'Shoot85::{i:02d}';row['requestedFrameAt24']=row['requestedSeconds']*24
assert len(entries)==47 and len(rows)==45
raw.write(out/'static-grid.json',{'status':'REQUESTED_GRID_ONLY_ACTUAL_BPY_CLOCKS_NOT_YET_MEASURED','sourceDurationSeconds':duration,'sourceDurationFloat64LEHex':struct.pack('<d',duration).hex(),'construction':{'ST81Phases':19,'sourceCubicKeys':8,'sourceSegmentMidpoints':7,'internalKeyOffsets':12,'explicitST84ActualTimeControl':1,'aliasCount':len(entries),'logicalRequestedRowsAfterExactFloat64Dedup':len(rows),'dedupRule':'Exact little-endian packed Float64 requested seconds; preserve every category alias; ascending time row IDs. No post hoc actual-clock dedup.'},'rows':rows,'actualClockFields':'Future measurement must retain Bpy actual frame/fps/fpsBase/seconds per B0/B1/B2 and native requested/mixer/action times, pause/clamp/cache fields; this file contains no measured actual clock.'})
print(json.dumps({'sourceChannels':39,'constantStepChannels':37,'cubicChannels':2,'aliasCount':47,'logicalRequestedRows':45,'sourceDuration':duration}))
