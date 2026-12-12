"""Finite ST81 raw reader and guards; no DCC imports, writes or source repair."""
import hashlib, json, struct
from pathlib import Path

GLB = '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
PACKET = '05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff'
BLEND = PACKET + '/Unit-K-DCC-review-draft.blend'
QA = '04-Dev-Plan/qa'

def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def digest(x): return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()
def write(p,x): Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
def read(p): return json.loads(Path(p).read_text())
def inventory(repo):
    paths=[repo/GLB]
    for rel in (PACKET,Path(GLB).parent.as_posix(),QA+'/ST-22-79',QA+'/ST-22-80',QA+'/ST-22-81'):
        paths.extend(p for p in (repo/rel).rglob('*') if p.is_file())
    return {str(p.relative_to(repo)):sha(p) for p in sorted(set(paths))}
def raw(repo):
    b=(repo/GLB).read_bytes(); magic,v,length=struct.unpack_from('<III',b)
    assert magic==0x46546c67 and v==2 and length==len(b)
    n,typ=struct.unpack_from('<II',b,12); assert typ==0x4e4f534a
    j=json.loads(b[20:20+n]); m,typ=struct.unpack_from('<II',b,20+n); assert typ==0x004e4942
    data=b[28+n:28+n+m]; assert len(data)==m and len(b)==28+n+m
    assert len(j['buffers'])==1 and 'uri' not in j['buffers'][0]
    return j,data
def accessor(j,b,i):
    a=j['accessors'][i]; assert 'sparse' not in a and not a.get('normalized',False)
    w={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    fmt,size={5121:('B',1),5123:('H',2),5125:('I',4),5126:('f',4)}[a['componentType']]
    v=j['bufferViews'][a['bufferView']];assert v.get('buffer',0)==0
    off=v.get('byteOffset',0)+a.get('byteOffset',0); stride=v.get('byteStride',size*w)
    assert stride>=size*w and off+(a['count']-1)*stride+size*w<=len(b)
    return [list(struct.unpack_from('<'+fmt*w,b,off+k*stride)) for k in range(a['count'])]
def describe(repo,plan):
    j,b=raw(repo); primitives=[]; offset=0
    assert len(j['meshes'])==1 and len(j['animations'])==11 and sorted(a['name'] for a in j['animations'])==sorted(a['sourceClip'] for a in plan['clips'])
    for pi,p in enumerate(j['meshes'][0]['primitives']):
        pos=accessor(j,b,p['attributes']['POSITION']);ids=[x[0] for x in accessor(j,b,p['indices'])]
        used=sorted(set(ids)); assert p.get('mode',4)==4 and len(ids)%3==0
        attribute_binary_digests={}
        for key,index in p['attributes'].items():
            values=[float(v) for row in accessor(j,b,index) for v in row]
            attribute_binary_digests[key]=hashlib.sha256(struct.pack('<'+'d'*len(values),*values)).hexdigest()
        index_f64_digest=hashlib.sha256(struct.pack('<'+'d'*len(ids),*ids)).hexdigest()
        primitives.append({'primitive':pi,'offset':offset,'count':len(pos),'usedLocalOrdinals':used,'indicesAccessor':p['indices'],'positionAccessor':p['attributes']['POSITION'],'material':p['material'],'indexCount':len(ids),'triangleCount':len(ids)//3,'rawPositionDigest':digest(pos),'rawIndicesDigest':digest(ids),'indicesF64Sha256':index_f64_digest,'attributeF64Sha256':attribute_binary_digests,'attributes':p['attributes']})
        offset+=len(pos)
    clips=[]
    for declared in plan['clips']:
        a=next(a for a in j['animations'] if a['name']==declared['sourceClip']); samplers=[]
        for si,s in enumerate(a['samplers']):
            times=[x[0] for x in accessor(j,b,s['input'])]; values=accessor(j,b,s['output']); inter=s.get('interpolation','LINEAR')
            assert times==sorted(set(times))
            effective=values[1::3] if inter=='CUBICSPLINE' else values
            samplers.append({'sampler':si,'input':s['input'],'output':s['output'],'interpolation':inter,'times':times,'start':times[0],'end':times[-1],'allKeyValuesEqual':all(v==effective[0] for v in effective),'keyValueChanges':[a!=z for a,z in zip(effective,effective[1:])],'keyValuesDigest':digest(effective),'constantRangeExplanation':'Constant key values: shorter/longer sampler time range is represented by clamped constant endpoint behavior, not automatically a defect.' if all(v==effective[0] for v in effective) else None})
        channels=[{'channel':ci,'sampler':c['sampler'],'node':c['target']['node'],'name':j['nodes'][c['target']['node']].get('name'),'path':c['target']['path']} for ci,c in enumerate(a['channels'])]
        start=min(s['start'] for s in samplers);end=max(s['end'] for s in samplers)
        assert end-start==declared['durationSecondsFromFrozenReadme']
        clips.append({'name':a['name'],'action':declared['expectedBlenderAction'],'start':start,'end':end,'duration':end-start,'samplers':samplers,'channels':channels,'extras':a.get('extras',{})})
    parents={c:i for i,n in enumerate(j['nodes']) for c in n.get('children',[])}
    return {'rawReaderScope':'GLB2 one internal buffer; no sparse/normalized accessor; explicit component/stride bounds; actual input is validated within this scope','primitives':primitives,'vertices':offset,'clips':clips,'nodes':[dict(index=i,parent=parents.get(i),**n) for i,n in enumerate(j['nodes'])],'skins':j['skins'],'meshes':j['meshes'],'materials':[m.get('name') for m in j['materials']],'extensionsUsed':j.get('extensionsUsed',[]),'accessorLayout':j['accessors'],'bufferViews':j['bufferViews']}
