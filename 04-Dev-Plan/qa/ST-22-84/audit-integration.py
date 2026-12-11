"""Readonly ST84 repository preservation/integration audit."""
from pathlib import Path
import hashlib,json,subprocess,sys,re
r=Path(sys.argv[1]).resolve(strict=True);q=r/'04-Dev-Plan/qa/ST-22-84';p=json.loads((q/'protected-files.json').read_text());base=p['initialBase']
def git(*args):return subprocess.check_output(['git',*args],cwd=r,text=True)
def old(n):return git('show',base+':'+n)
for row in p['files']:assert hashlib.sha256((r/row['path']).read_bytes()).hexdigest()==row['sha256'],row['path']
bp='canvas/boards/kai-motion-library.json';b=json.loads((r/bp).read_text());bo=json.loads(old(bp));assert b['nodes'][:len(bo['nodes'])]==bo['nodes'];assert len(b['nodes'])==len(bo['nodes'])+1 and b['nodes'][-1]['id']=='unit-k-tangent84-qa'
for k in bo:
 if k!='nodes':assert b[k]==bo[k],k
cp='canvas/documents/unit-k-production.md';assert (r/cp).read_text().startswith(old(cp))
jp='04-Dev-Plan/06-Nhat-ky-phien.md';j=(r/jp).read_text();assert len(re.findall(r'^## 20',j,re.M))==3 and 'ST-22-84' in j
oldest=re.split(r'(?=^## 20)',old(jp),flags=re.M)[-1];assert oldest in (r/'04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md').read_text()
assert (r/'game/CONTEXT.md').stat().st_size<=20480;assert len((r/'04-Dev-Plan/00-Bat-dau.md').read_text().splitlines())<=60
for folder,expected,count,size in [('worker', 'e96d406d0622cfdb8751688d046883291ff8b95c64bdc1938b794ddd2aea7b30', 13, 428080), ('reviewer', 'bc8d09eac96c782401f4e441666bbae03c62dae698ca7433925e916bcbc3a61b', 15, 131405), ('method-review', '8803ac81634e53992898bdcd8325afe65b084f9e0b6b37c313e0109521e742b5', 2, 9395), ('static-preflight', 'a2c9644f2c865f353b86035e57c6f234c51ed5cfe0db8922b2c36977705afe86', 4, 32366)]:
 d=q/folder;files=[p for p in d.rglob('*') if p.is_file()];lines=(d/'SHA256SUMS').read_text().splitlines()
 assert hashlib.sha256((d/'SHA256SUMS').read_bytes()).hexdigest()==expected
 assert len(files)==count and sum(p.stat().st_size for p in files)==size
 assert {str(p.relative_to(d)) for p in files}=={x.split('  ',1)[1] for x in lines}|{'SHA256SUMS'}
 for h,n in [x.split('  ',1) for x in lines]:assert hashlib.sha256((d/n).read_bytes()).hexdigest()==h,n
changed=git('diff','--name-only',base).splitlines();assert all(n in p['allowedMutableFiles'] or n.startswith('04-Dev-Plan/qa/ST-22-84/') or n=='04-Dev-Plan/stories/ST-22-84-unit-k-zero-tangent-counterfactual.md' for n in changed)
print(json.dumps({'status':'PASS','baseCommit':base,'protectedOtherTrackedFiles':len(p['files']),'allOtherTrackedPathsPreserved':True,'oldMotionNodes':len(bo['nodes']),'newMotionNodes':len(b['nodes']),'assetsUnchanged':True,'canonicalAppendOnly':True,'journalEntries':3,'oldestArchivedUnchanged':True,'contextBytes':(r/'game/CONTEXT.md').stat().st_size,'sourceModelAnimationVfxRuntimeChanged':False,'G1':'OPEN_NOT_ACCEPTED'},indent=2))
