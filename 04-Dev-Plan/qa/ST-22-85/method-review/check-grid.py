"""ST85 method-only independent raw GLB/grid arithmetic; no posed API imports."""
import hashlib,json,math,pathlib,struct

HERE=pathlib.Path(__file__).resolve().parent
REPO=pathlib.Path('/workspace/work/2D_platform_game')
SOURCE=REPO/'05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
buf=SOURCE.read_bytes()
assert struct.unpack_from('<4sII',buf)==(b'glTF',2,len(buf))
pos=12; chunks={}
while pos<len(buf):
    n,k=struct.unpack_from('<II',buf,pos);pos+=8
    assert pos+n<=len(buf) and k not in chunks
    chunks[k]=buf[pos:pos+n];pos+=n
assert pos==len(buf)
g=json.loads(chunks[0x4e4f534a]);binary=chunks[0x004e4942]

def access(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
    assert a['componentType']==5126 and not a.get('normalized') and not a.get('sparse') and v['buffer']==0
    arity={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
    start=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',arity*4)
    assert start+(a['count']-1)*stride+arity*4<=v.get('byteOffset',0)+v['byteLength']
    return [list(struct.unpack_from('<'+'f'*arity,binary,start+j*stride)) for j in range(a['count'])]

ai,anim=next((i,a) for i,a in enumerate(g['animations']) if a['name']=='Shoot')
channels=[]
for ci,c in enumerate(anim['channels']):
    s=anim['samplers'][c['sampler']];ts=[x[0] for x in access(s['input'])];ys=access(s['output'])
    assert all(math.isfinite(t) for t in ts) and all(a<b for a,b in zip(ts,ts[1:]))
    channels.append({'channel':ci,'node':c['target']['node'],'nodeName':g['nodes'][c['target']['node']].get('name'),'path':c['target']['path'],'interpolation':s.get('interpolation','LINEAR'),'input':s['input'],'output':s['output'],'times':ts,'values':ys})
d=max(c['times'][-1] for c in channels)
cubic=[c for c in channels if c['interpolation']=='CUBICSPLINE'];steps=[c for c in channels if c['interpolation']=='STEP']
assert len(channels)==39 and len(steps)==37 and len(cubic)==2
assert [c['nodeName'] for c in cubic]==['Arm.R','Forearm.R']
keys=cubic[0]['times'];assert len(keys)==8 and cubic[1]['times']==keys
zero_tangents=[]
for c in cubic:
    assert len(c['values'])==3*len(keys)
    for i in range(len(keys)):
        for side,off in [('incoming',0),('outgoing',2)]:
            tangent=c['values'][3*i+off]
            assert tangent==[0.0]*4
            zero_tangents.append({'channel':c['channel'],'key':i,'side':side,'packedFloat32':struct.pack('<4f',*tangent).hex()})
for c in steps:
    assert c['times']==[0.0,d]
    assert struct.pack('<'+'f'*len(c['values'][0]),*c['values'][0])==struct.pack('<'+'f'*len(c['values'][1]),*c['values'][1])

def f64(v):return struct.pack('<d',v).hex()
def f32(v):return struct.unpack('<f',struct.pack('<f',v))[0]
requested={}
def add(t,alias):
    assert math.isfinite(t) and 0<=t<=d
    requested.setdefault(f64(t),{'requestedSeconds':t,'requestedF64LE':f64(t),'aliases':[]})['aliases'].append(alias)
for numerator in [0,*range(1,34,2),34]:add((numerator/34)*d,f'phase:{numerator}/34')
for i,t in enumerate(keys):add(t,f'cubicKey:{i}')
for i,(a,b) in enumerate(zip(keys,keys[1:])):add((a+b)/2,f'cubicSegmentMidpoint:{i}')
near=[]
for i in range(1,len(keys)-1):
    eps=min(keys[i]-keys[i-1],keys[i+1]-keys[i])/1024
    for direction in [-1,1]:
        t=keys[i]+direction*eps;add(t,f'nearCubicKey:{i}:{direction:+d}')
        near.append((i,direction,t,eps))
add(0.08823529879252116,'ST84:actualSeconds')
rows=sorted(requested.values(),key=lambda r:r['requestedSeconds'])
clocks={}
for i,r in enumerate(rows):
    r['logicalSample']=i
    frame=r['requestedSeconds']*24
    actual=f32(frame);frameInt=math.floor(actual);sub=actual-frameInt
    r['predictedClockArithmeticOnly']={'requestedFrame':frame,'frameCurrent':frameInt,'frameSubframeFloat32':sub,'actualFrame':actual,'actualSeconds':actual/24,'actualFrameF64LE':f64(actual),'secondsOffset':actual/24-r['requestedSeconds']}
    clocks.setdefault(f64(actual),[]).append(i)
    for k,direction,t,eps in near:
        if f64(t)==r['requestedF64LE']:
            saved=f32(keys[k]*24)
            r['nearKeySideProof']={'sourceKey':k,'direction':direction,'epsilonSeconds':eps,'sourceKeySeconds':keys[k],'savedKeyFrame':saved,'requestedSecondsSide':math.copysign(1,t-keys[k]),'predictedActualSecondsSide':math.copysign(1,actual/24-keys[k]),'predictedActualSavedFrameSide':math.copysign(1,actual-saved),'predictedActualSourceDistanceSeconds':actual/24-keys[k],'predictedActualSavedDistanceFrames':actual-saved}
            assert direction*(actual/24-keys[k])>0 and direction*(actual-saved)>0
assert len(rows)==45
collisions=[{'actualFrameF64LE':k,'logicalSamples':v,'aliases':[rows[i]['aliases'] for i in v]} for k,v in clocks.items() if len(v)>1]
assert len(clocks)==44 and len(collisions)==1
out={'schema':'ST85_INDEPENDENT_METHOD_GRID_V1','posedEvaluation':False,'bpyImported':False,'sourceSha256':hashlib.sha256(buf).hexdigest(),'sourceAnimationOrdinal':ai,'sourceDurationSeconds':d,'sourceChannelCount':len(channels),'sourceStepChannels':len(steps),'sourceStepTimesAll':[0.0,d],'sourceStepOutputPackedFloat32ExactConstant':True,'sourceStepExactOutputChanges':0,'sourceCubicChannels':[{k:v for k,v in c.items() if k!='values'} for c in cubic],'sourceZero4DTangentCount':len(zero_tangents),'sourceTangentPackedBits':zero_tangents,'rawAliasCount':sum(len(r['aliases']) for r in rows),'logicalSampleCount':len(rows),'predictedUniqueActualFrameCount':len(clocks),'predictedClockCollisions':collisions,'clockPredictionLimit':'Float32 total-frame arithmetic prediction inferred from ST82/ST84 existing clock evidence only; fresh Bpy frame_current/frame_subframe/fps/base readback and side assertions mandatory. No Bpy API or posed evaluation was run.','samples':rows}
(HERE/'independent-grid.json').write_text(json.dumps(out,indent=2,allow_nan=False)+'\n')
print(json.dumps({k:v for k,v in out.items() if k not in ['samples','sourceTangentPackedBits']},indent=2))
