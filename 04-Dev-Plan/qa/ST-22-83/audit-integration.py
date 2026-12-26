"""Readonly ST83 repository preservation audit."""
from pathlib import Path
import hashlib,json,subprocess,sys,re
r=Path(sys.argv[1]).resolve(strict=True);q=r/'04-Dev-Plan/qa/ST-22-83';p=json.loads((q/'protected-files.json').read_text());base=p['initialBase']
def git(*args):return subprocess.check_output(['git',*args],cwd=r,text=True)
def old(n):return git('show',base+':'+n)
for row in p['files']:assert hashlib.sha256((r/row['path']).read_bytes()).hexdigest()==row['sha256'],row['path']
bp='canvas/boards/kai-motion-library.json';b=json.loads((r/bp).read_text());bo=json.loads(old(bp));assert b['nodes'][:len(bo['nodes'])]==bo['nodes'];assert len(b['nodes'])==len(bo['nodes'])+1 and b['nodes'][-1]['id']=='unit-k-joint83-qa'
for k in bo:
 if k!='nodes':assert b[k]==bo[k],k
cp='canvas/documents/unit-k-production.md';assert (r/cp).read_text().startswith(old(cp))
jp='04-Dev-Plan/06-Nhat-ky-phien.md';j=(r/jp).read_text();assert len(re.findall(r'^## 20',j,re.M))==3 and 'ST-22-83' in j
oldest=re.split(r'(?=^## 20)',old(jp),flags=re.M)[-1];assert oldest in (r/'04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md').read_text()
assert (r/'game/CONTEXT.md').stat().st_size<=20480;assert len((r/'04-Dev-Plan/00-Bat-dau.md').read_text().splitlines())<=60
for folder,expected,count,size in [('worker','7b982f8a3dc0f1a8c478a8d3c1ab689c9f84f39e1d62b7c59a24b7f34328c8ee',13,268956),('reviewer','c13e38adb13017f9c457a6c0039e69e3933dfcd5bbadee094b55c311d1fe4e46',15,152956),('method-review','6699b639cfce26ac0ea866807bde335b7873c5fd6c3ab97c982c5e6f961abbf1',2,7598)]:
 d=q/folder;files=[p for p in d.rglob('*') if p.is_file()];lines=(d/'SHA256SUMS').read_text().splitlines()
 assert hashlib.sha256((d/'SHA256SUMS').read_bytes()).hexdigest()==expected
 assert len(files)==count and sum(p.stat().st_size for p in files)==size
 assert {str(p.relative_to(d)) for p in files}=={x.split('  ',1)[1] for x in lines}|{'SHA256SUMS'}
 for h,n in [x.split('  ',1) for x in lines]:assert hashlib.sha256((d/n).read_bytes()).hexdigest()==h,n
changed=git('diff','--name-only',base).splitlines();assert all(n in p['allowedMutableFiles'] or n.startswith('04-Dev-Plan/qa/ST-22-83/') or n=='04-Dev-Plan/stories/ST-22-83-unit-k-joint-affine-diagnostic.md' for n in changed)
print(json.dumps({'status':'PASS','baseCommit':base,'protectedOtherTrackedFiles':len(p['files']),'allOtherTrackedPathsPreserved':True,'oldMotionNodes':len(bo['nodes']),'newMotionNodes':len(b['nodes']),'assetsUnchanged':True,'canonicalAppendOnly':True,'journalEntries':3,'oldestArchivedUnchanged':True,'contextBytes':(r/'game/CONTEXT.md').stat().st_size,'sourceRuntimeDataChanged':False,'G1':'OPEN_NOT_ACCEPTED'},indent=2))
