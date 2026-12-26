"""Readonly ST85 source preservation and integration audit."""
from pathlib import Path
import hashlib,json,subprocess,sys,re
r=Path(sys.argv[1]).resolve(strict=True);q=r/'04-Dev-Plan/qa/ST-22-85';p=json.loads((q/'protected-files.json').read_text());base=p['initialBase']
def git(*a):return subprocess.check_output(['git',*a],cwd=r,text=True)
def old(n):return git('show',base+':'+n)
for row in p['files']:assert hashlib.sha256((r/row['path']).read_bytes()).hexdigest()==row['sha256'],row['path']
bp='canvas/boards/kai-motion-library.json';b=json.loads((r/bp).read_text());bo=json.loads(old(bp));assert b['nodes'][:len(bo['nodes'])]==bo['nodes'];assert len(b['nodes'])==len(bo['nodes'])+1 and b['nodes'][-1]['id']=='unit-k-shoot85-qa'
for k in bo:
 if k!='nodes':assert b[k]==bo[k],k
cp='canvas/documents/unit-k-production.md';assert (r/cp).read_text().startswith(old(cp))
jp='04-Dev-Plan/06-Nhat-ky-phien.md';j=(r/jp).read_text();assert len(re.findall(r'^## 20',j,re.M))==3 and 'ST-22-85' in j
oldest=re.split(r'(?=^## 20)',old(jp),flags=re.M)[-1];assert oldest in (r/'04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md').read_text()
assert (r/'game/CONTEXT.md').stat().st_size<=20480;assert len((r/'04-Dev-Plan/00-Bat-dau.md').read_text().splitlines())<=60
packets=json.loads((q/'bundle-pins.json').read_text());assert set(packets)=={'worker','reviewer','method-review','static-preflight'}
for name,pin in packets.items():
 d=q/name;sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest();assert sha(d/'SHA256SUMS')==pin['shaList'],name
 rows=[line.split('  ',1) for line in (d/'SHA256SUMS').read_text().splitlines()];files=[f for f in d.rglob('*') if f.is_file()]
 assert {str(f.relative_to(d)) for f in files}=={n for h,n in rows}|{'SHA256SUMS'},name
 assert len(files)==pin['files'] and sum(f.stat().st_size for f in files)==pin['bytes'],name
 for h,n in rows:assert sha(d/n)==h,(name,n)
new=git('ls-files','--others','--exclude-standard').splitlines();assert all(n.startswith('04-Dev-Plan/qa/ST-22-85/') or n=='04-Dev-Plan/stories/ST-22-85-unit-k-shoot-finite-sweep.md' for n in new),new
changed=git('diff','--name-only',base).splitlines();assert all(n in p['allowedMutableFiles'] or n.startswith('04-Dev-Plan/qa/ST-22-85/') or n=='04-Dev-Plan/stories/ST-22-85-unit-k-shoot-finite-sweep.md' for n in changed)
print(json.dumps({'status':'PASS','baseCommit':base,'protectedOtherTrackedFiles':len(p['files']),'allOtherTrackedPathsPreserved':True,'oldMotionNodes':len(bo['nodes']),'newMotionNodes':len(b['nodes']),'assetsUnchanged':True,'frozenPacketsClosedInventoryAndHashes':packets,'canonicalAppendOnly':True,'journalEntries':3,'oldestArchivedUnchanged':True,'contextBytes':(r/'game/CONTEXT.md').stat().st_size,'sourceModelAnimationVfxRuntimeChanged':False,'G1':'OPEN_NOT_ACCEPTED'},indent=2))
