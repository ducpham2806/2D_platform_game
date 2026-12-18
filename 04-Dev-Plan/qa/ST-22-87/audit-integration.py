"""Read-only ST87 root integration and preservation audit."""
from pathlib import Path
import hashlib,json,re,subprocess,sys
repo=Path(sys.argv[1]).resolve(strict=True);qa=repo/'04-Dev-Plan/qa/ST-22-87';guard=json.loads((qa/'protected-files.json').read_text());base=guard['initialBase']
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def git(*args):return subprocess.check_output(['git',*args],cwd=repo,text=True)
def old(path):return git('show',base+':'+path)
assert len(guard['files'])==3751
for row in guard['files']:assert sha(repo/row['path'])==row['sha256'],row['path']
package=qa/'preflight';rows=[line.split('  ',1) for line in (package/'SHA256SUMS').read_text().splitlines()];files=[p for p in package.rglob('*') if p.is_file()]
assert {str(p.relative_to(package)) for p in files}=={n for h,n in rows}|{'SHA256SUMS'}
for h,n in rows:assert sha(package/n)==h,n
assert len(files)==13 and sum(p.stat().st_size for p in files)==69958
assert sha(package/'SHA256SUMS')=='adbc60228f6f2563201f189e5a60c92e737e8f74fdd0e84164553cac43eaf53d'
bp='canvas/boards/kai-motion-library.json';board=json.loads((repo/bp).read_text());before=json.loads(old(bp));assert board['nodes'][:len(before['nodes'])]==before['nodes'];assert len(board['nodes'])==len(before['nodes'])+1 and board['nodes'][-1]['id']=='unit-k-export87-preflight-qa'
for key in before:
 if key!='nodes':assert board[key]==before[key],key
for path in ['canvas/documents/unit-k-production.md','05-Assets/prototype-3d/review/kai-unit-k/README.md']:assert (repo/path).read_text().startswith(old(path))
jp='04-Dev-Plan/06-Nhat-ky-phien.md';journal=(repo/jp).read_text();assert len(re.findall(r'^## 20',journal,re.M))==3
oldest=re.split(r'(?=^## 20)',old(jp),flags=re.M)[-1];assert oldest in (repo/'04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md').read_text()
assert (repo/'game/CONTEXT.md').stat().st_size<=20480 and len((repo/'04-Dev-Plan/00-Bat-dau.md').read_text().splitlines())<=60
allowed=lambda p:p in guard['allowedMutableFiles'] or p.startswith('04-Dev-Plan/qa/ST-22-87/') or p=='04-Dev-Plan/stories/ST-22-87-unit-k-export-preflight.md'
changed=git('diff','--name-only',base).splitlines()+git('ls-files','--others','--exclude-standard').splitlines();assert all(allowed(p) for p in changed),changed
print(json.dumps({'status':'PASS_ROOT_INTEGRATION_ONLY','baseCommit':base,'protectedOtherTrackedFiles':3751,'oldSourcesCandidateAssetsAnimationVfxRuntimePreserved':True,'preflightFiles':13,'preflightBytes':69958,'preflightShaList':sha(package/'SHA256SUMS'),'preflightClosedInventory':True,'oldMotionNodes':len(before['nodes']),'newMotionNodes':len(board['nodes']),'oldCanvasAssetsNodesEdgesLayoutViewportIndexJobsPreserved':True,'sourceIndexAndCanonicalAppendOnly':True,'journalEntries':3,'oldestArchivedUnchanged':True,'contextBytes':(repo/'game/CONTEXT.md').stat().st_size,'GLBExportSavePoseActionMutation':False,'independentReview':'NOT_VERIFIED_WORKSPACE_AGENT_CREDIT_BLOCKED','rootIsIndependentReviewer':False,'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'},indent=2))
