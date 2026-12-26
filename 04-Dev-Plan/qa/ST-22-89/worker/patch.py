"""Pure sign-bit counterfactual on the exact frozen88 GLB; no export/normalization."""
from pathlib import Path
import hashlib,json,struct,math
SOURCE_SHA='b097c10994cbc1bc43926880fedfbbe42ff25e0a284a3debbefcfc41a4bda7ac'
sha=lambda b:hashlib.sha256(b).hexdigest()
def expected_bytes(source):
 data=Path(source).read_bytes();assert sha(data)==SOURCE_SHA and len(data)==446136
 assert struct.unpack_from('<III',data)==(0x46546c67,2,len(data));jn,jkind=struct.unpack_from('<II',data,12);assert jkind==0x4e4f534a
 json_bytes=data[20:20+jn];j=json.loads(json_bytes);bn,bkind=struct.unpack_from('<II',data,20+jn);bo=28+jn;assert bkind==0x004e4942 and bo+bn==len(data)
 animations=j['animations'];assert [a['name'] for a in animations]==['Shoot'];anim=animations[0]
 channels=[c for c in anim['channels'] if j['nodes'][c['target']['node']]['name']=='Arm.R' and c['target']['path']=='rotation'];assert len(channels)==1;ch=channels[0];assert ch['sampler']==7;s=anim['samplers'][7];assert s['interpolation']=='CUBICSPLINE' and s['output']==52
 a=j['accessors'][52];v=j['bufferViews'][a['bufferView']];assert a=={'bufferView':52,'componentType':5126,'count':24,'type':'VEC4'} and v=={'buffer':0,'byteLength':384,'byteOffset':414884}
 start=bo+414884;end=start+384
 # Reject any other accessor view span sharing the edited output, and sampler aliasing.
 widths={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};components={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT2':4,'MAT3':9,'MAT4':16}
 for i,other in enumerate(j['accessors']):
  if i==52:continue
  assert 'sparse' not in other;ov=j['bufferViews'][other['bufferView']];assert ov.get('buffer',0)==0
  width=widths[other['componentType']]*components[other['type']];os=bo+ov.get('byteOffset',0)+other.get('byteOffset',0);oe=os+(other['count']-1)*ov.get('byteStride',width)+width
  assert oe<=start or os>=end,('accessor overlap',i)
 assert sum(samp['output']==52 for animation in animations for samp in animation['samplers'])==1
 assert sum(c['sampler']==7 for c in anim['channels'])==1
 raw=[list(struct.unpack_from('<4f',data,start+16*k)) for k in range(24)];assert all(math.isfinite(x) for row in raw for x in row)
 assert all(x==0 for i,row in enumerate(raw) if i%3!=1 for x in row)
 before=raw[1::3];chosen=[];flipped=[];changed=[];out=bytearray(data)
 for i,q in enumerate(before):
  flip=bool(i and sum(x*y for x,y in zip(chosen[-1],q))<0);chosen.append([-x for x in q] if flip else q)
  if flip:
   flipped.append(i)
   for row in range(3*i,3*i+3):
    for c in range(4):offset=start+16*row+4*c+3;out[offset]^=0x80;changed.append(offset)
 assert flipped==[1,2,3,4,5,6] and len(changed)==72
 after=[list(struct.unpack_from('<4f',out,start+16*k)) for k in range(24)];dots=lambda qs:[sum(x*y for x,y in zip(x,y)) for x,y in zip(qs,qs[1:])]
 assert all(d>=0 for d in dots(after[1::3]));assert out[:start+48]==data[:start+48] and out[end-48:]==data[end-48:]
 assert [i for i,(a,b) in enumerate(zip(data,out)) if a!=b]==sorted(changed) and all(data[i]^out[i]==0x80 for i in changed)
 assert out[20:20+jn]==json_bytes and len(out)==len(data)
 for offset in range(start,end,4):assert struct.unpack_from('<I',data,offset)[0]&0x7fffffff==struct.unpack_from('<I',out,offset)[0]&0x7fffffff
 mask1=bytearray(data);mask2=bytearray(out)
 for i in changed:mask1[i]=mask2[i]=0
 assert mask1==mask2
 report={'status':'PASS_EXACT_PREDECLARED_SIGN_BIT_INTERVENTION_DRAFT','sourceSha256':sha(data),'candidateSha256':sha(out),'bytes':len(out),'target':{'animation':'Shoot','joint':'Arm.R','path':'rotation','sampler':7,'outputAccessor':52,'bufferView':52,'binOffset':414884,'fileOffset':start},'flippedKeyIndices':flipped,'float32SignBitsToggled':72,'differingByteCount':72,'differingFileByteOffsets':sorted(changed),'eachXor':128,'rawValuesBefore':before,'rawValuesAfter':after[1::3],'adjacentDotsBefore':dots(before),'adjacentDotsAfter':dots(after[1::3]),'zeroTangentsNumericallyZeroAfter':all(x==0 for i,row in enumerate(after) if i%3!=1 for x in row),'endpointTuplesByteExact':True,'magnitudesBitsExact':True,'jsonHeadersTimesOtherChannelsMeshRigWeightsSkinMaterialsIdBytesUnchanged':True,'maskedPreservationSha256':sha(mask1),'normalizationResampleFitRetimeExport':False,'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'}
 return bytes(out),report

def verify(source,candidate):
 expected,report=expected_bytes(source);assert Path(candidate).read_bytes()==expected;return report

def create(source,candidate):
 expected,report=expected_bytes(source)
 with Path(candidate).open('xb') as f:f.write(expected)
 assert verify(source,candidate)==report;return report
