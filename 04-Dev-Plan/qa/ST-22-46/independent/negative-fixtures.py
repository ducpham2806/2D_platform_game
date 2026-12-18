import argparse, json, pathlib, shutil, struct, subprocess, hashlib
parser=argparse.ArgumentParser(description='Independent motion assembler scratch regression; never edits repository sources')
parser.add_argument('repo',type=pathlib.Path)
parser.add_argument('output_root',type=pathlib.Path)
args=parser.parse_args()
repo=args.repo.resolve()
root=args.output_root.resolve()
if root == repo or repo in root.parents:
 parser.error('output_root must be outside the repository')
root.mkdir(parents=True,exist_ok=True)
fixture=root/'fixture-repo'
prefix=pathlib.Path('05-Assets/prototype-3d/review/kai-unit-k')
paths=['rig-v1/Unit-K-Rig.glb','run-v1/Unit-K-Run.glb','jump-v1/Unit-K-Jump.glb','dash-v1/Unit-K-Dash.glb','air-v1/Unit-K-Air.glb']
for p in paths+['']:
 if not p: continue
 target=fixture/prefix/p;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(repo/prefix/p,target)
lib=fixture/'game/scripts/asset-check-lib.mjs';lib.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(repo/'game/scripts/asset-check-lib.mjs',lib)
assembler=repo/prefix/'motion-library-draft/assemble-motion.mjs'
runpath=fixture/prefix/paths[1];original=runpath.read_bytes()
jlen=struct.unpack_from('<I',original,12)[0];originaldoc=json.loads(original[20:20+jlen]);originalbin=original[28+jlen:]
def pack(doc,bin):
 j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
 return struct.pack('<III',0x46546c67,2,28+len(j)+len(bin))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(bin),0x004e4942)+bin
cases=[]
for name in ['pristine','missing-channel','changed-bind','changed-hierarchy','changed-default','duplicate-channel']:
 doc=json.loads(json.dumps(originaldoc));bin=bytearray(originalbin)
 if name=='missing-channel':doc['animations'][0]['channels'].pop()
 if name=='changed-bind':
  a=doc['accessors'][doc['skins'][0]['inverseBindMatrices']];v=doc['bufferViews'][a['bufferView']];pos=v.get('byteOffset',0)+a.get('byteOffset',0);struct.pack_into('<f',bin,pos,struct.unpack_from('<f',bin,pos)[0]+.1)
 if name=='changed-hierarchy':
  muzzle=next(i for i,n in enumerate(doc['nodes']) if n.get('name')=='Muzzle')
  for n in doc['nodes']:
   if muzzle in n.get('children',[]):n['children'].remove(muzzle)
  doc['nodes'][doc['skins'][0]['joints'][0]].setdefault('children',[]).append(muzzle)
 if name=='changed-default':next(n for n in doc['nodes'] if n.get('name')=='Muzzle')['translation'][0]+=.001
 if name=='duplicate-channel':doc['animations'][0]['channels'].append(dict(doc['animations'][0]['channels'][0]))
 runpath.write_bytes(original if name=='pristine' else pack(doc,bin))
 out=root/('fixture-'+name)
 if out.exists():shutil.rmtree(out)
 p=subprocess.run(['node',str(assembler),str(fixture),str(out)],capture_output=True,text=True)
 (root/(name+'.log')).write_text(p.stdout+p.stderr)
 result={'case':name,'rejected':p.returncode!=0,'outputCreated':(out/'Unit-K-Motion-Library-draft.glb').exists()}
 if name=='pristine':result['sha256']=hashlib.sha256((out/'Unit-K-Motion-Library-draft.glb').read_bytes()).hexdigest()
 cases.append(result)
runpath.write_bytes(original)
report={'scope':'Independent scratch copies only; source files never written','cases':cases}
(root/'independent-fixtures.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert cases[0]['sha256']==hashlib.sha256((repo/prefix/'motion-library-draft/Unit-K-Motion-Library-draft.glb').read_bytes()).hexdigest(), 'Clean reassembly differs from candidate'
assert all(case['rejected'] and not case['outputCreated'] for case in cases[1:]), 'Invalid fixture was not rejected before output'
