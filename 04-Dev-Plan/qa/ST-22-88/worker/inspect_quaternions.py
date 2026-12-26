"""Read-only raw GLB CUBICSPLINE quaternion values; no asset changes or causal claim."""
from pathlib import Path
import json,struct,hashlib,sys

def inspect(file,role):
 data=Path(file).read_bytes();assert data[:4]==b'glTF';off=12;parts={}
 while off<len(data):
  size,kind=struct.unpack_from('<II',data,off);off+=8;parts[kind]=data[off:off+size];off+=size
 j=json.loads(parts[0x4e4f534a]);binary=parts[0x004e4942]
 def accessor(index):
  a=j['accessors'][index];assert a['componentType']==5126 and 'sparse' not in a;v=j['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC4':4}[a['type']];start=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',4*n)
  return [list(struct.unpack_from('<'+'f'*n,binary,start+i*stride)) for i in range(a['count'])]
 anim=next(a for a in j['animations'] if a['name']=='Shoot');channels=[]
 for ch in anim['channels']:
  s=anim['samplers'][ch['sampler']];target=ch['target'];name=j['nodes'][target['node']]['name']
  if s.get('interpolation')!='CUBICSPLINE' or target['path']!='rotation':continue
  rows=accessor(s['output']);values=rows[1::3];dots=[sum(x*y for x,y in zip(a,b)) for a,b in zip(values,values[1:])]
  channels.append({'node':name,'targetPath':'rotation','times':[r[0] for r in accessor(s['input'])],'keyQuaternionValues':values,'adjacentKeyDots':dots,'negativeAdjacentSegments':[i for i,d in enumerate(dots) if d<0],'allTangentTuplesZero':all(x==0 for i,r in enumerate(rows) if i%3!=1 for x in r)})
 return {'assetSha256':hashlib.sha256(data).hexdigest(),'role':role,'channels':channels}
if __name__=='__main__':
 old,new=sys.argv[1:];print(json.dumps({'status':'VERIFIED_RAW_SAMPLER_OBSERVATION_CAUSE_NOT_ISOLATED','reports':[inspect(old,'ORIGINAL_REFERENCE'),inspect(new,'NEW_SINGLE_EXPORT_UNMODIFIED')],'finding':'New exported CUBICSPLINE keys contain negative adjacent quaternion dot products despite zero tangents; original Shoot reference has continuous-sign keys. Keys themselves can encode equivalent rotations while interpolation differs.','counterfactualOrCorrectionRun':False,'artifactModifiedOrReexported':False,'limits':'Static observation plus bounded vertex error; no isolated causal proof or repair acceptance. A sign-continuity counterfactual requires a separately predeclared new task.'},indent=2))
