"""Read-only preservation/integration audit for ST82."""
from pathlib import Path
import hashlib,json,subprocess,sys,re
r=Path(sys.argv[1]).resolve(strict=True);q=r/'04-Dev-Plan/qa/ST-22-82';pins=json.loads((q/'protected-files.json').read_text());base=pins['baseCommit']
def git(*args):return subprocess.check_output(['git',*args],cwd=r,text=True)
def old(p):return git('show',base+':'+p)
for x in pins['files']:assert hashlib.sha256((r/x['path']).read_bytes()).hexdigest()==x['sha256'],x['path']
bp='canvas/boards/kai-motion-library.json';b=json.loads((r/bp).read_text());bo=json.loads(old(bp));assert b['nodes'][:len(bo['nodes'])]==bo['nodes'];assert len(b['nodes'])==len(bo['nodes'])+1
assert b['nodes'][-1]['id']=='unit-k-clock82-qa'
for k in bo:
 if k!='nodes':assert b[k]==bo[k],k
cp='canvas/documents/unit-k-production.md';assert (r/cp).read_text().startswith(old(cp))
jp='04-Dev-Plan/06-Nhat-ky-phien.md';j=(r/jp).read_text();assert len(re.findall(r'^## 20',j,re.M))==3 and 'ST-22-82' in j
oldest=re.split(r'(?=^## 20)',old(jp),flags=re.M)[-1];assert oldest in (r/'04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md').read_text()
assert (r/'game/CONTEXT.md').stat().st_size<=20480;assert len((r/'04-Dev-Plan/00-Bat-dau.md').read_text().splitlines())<=60
for folder,expected,count,size in [('worker','2738273b7ca33bd74263133a14aec5415315016864f4d371bdc5e6e5ac145d70',9,30584),('reviewer','33ef7b654b860e3fca69db1d6c6e528dc67605a5e9b2fb762255186ea879f3df',9,25646)]:
 d=q/folder;rows=(d/'SHA256SUMS').read_text().splitlines();files=[p for p in d.rglob('*') if p.is_file()]
 assert hashlib.sha256((d/'SHA256SUMS').read_bytes()).hexdigest()==expected
 assert {str(p.relative_to(d)) for p in files}=={line.split('  ',1)[1] for line in rows}|{'SHA256SUMS'}
 assert len(files)==count and sum(p.stat().st_size for p in files)==size
 for line in rows:
  h,n=line.split('  ',1);assert hashlib.sha256((d/n).read_bytes()).hexdigest()==h,n
changed=git('diff','--name-only',base).splitlines()
assert all(p in pins['allowedMutableFiles'] or p.startswith('04-Dev-Plan/qa/ST-22-82/') or p=='04-Dev-Plan/stories/ST-22-82-unit-k-clock-substitution.md' for p in changed)
print(json.dumps({'status':'PASS','protectedTrackedFiles':len(pins['files']),'allOtherTrackedPathsPreserved':True,'baseCommit':base,'oldMotionNodes':len(bo['nodes']),'newMotionNodes':len(b['nodes']),'assetsUnchanged':True,'canonicalAppendOnly':True,'journalEntries':3,'oldestArchivedUnchanged':True,'contextBytes':(r/'game/CONTEXT.md').stat().st_size,'runtimeOrSourceChanged':False,'G1':'OPEN_NOT_ACCEPTED'},indent=2))
