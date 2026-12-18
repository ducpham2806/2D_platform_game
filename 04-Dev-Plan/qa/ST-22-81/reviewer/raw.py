"""Reviewer-authored bounded GLB decoder. Does not import Worker code."""
import hashlib, json, struct
from pathlib import Path

GLB='05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'
BLEND='05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/Unit-K-DCC-review-draft.blend'
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def read(p): return json.loads(Path(p).read_text())
def write(p,x): Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
def digest(x): return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()
def glb(path):
    buf=Path(path).read_bytes()
    assert struct.unpack_from('<4sII',buf)==(b'glTF',2,len(buf))
    chunks=[];at=12
    while at<len(buf):
        size,kind=struct.unpack_from('<II',buf,at);at+=8
        chunks.append((kind,buf[at:at+size]));at+=size
    assert at==len(buf) and [k for k,b in chunks]==[0x4e4f534a,0x004e4942]
    j=json.loads(chunks[0][1]);assert len(j['buffers'])==1 and 'uri' not in j['buffers'][0]
    return j,chunks[1][1]
def acc(j,b,index):
    a=j['accessors'][index];v=j['bufferViews'][a['bufferView']]
    assert not a.get('sparse') and not a.get('normalized',False) and v.get('buffer',0)==0
    w={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    fmt={5121:'B',5123:'H',5125:'I',5126:'f'}[a['componentType']]
    st=struct.Struct('<'+fmt*w);step=v.get('byteStride',st.size)
    offset=v.get('byteOffset',0)+a.get('byteOffset',0)
    assert step>=st.size and offset+(a['count']-1)*step+st.size<=len(b)
    return [list(st.unpack_from(b,offset+i*step)) for i in range(a['count'])]
def f64sha(values):
    return hashlib.sha256(b''.join(struct.pack('<d',float(v)) for row in values for v in row)).hexdigest()
