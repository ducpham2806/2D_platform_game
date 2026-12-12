"""Read-only ST88 source, integration, closed inventories and bounded scope audit."""
from pathlib import Path
import hashlib,json,re,subprocess,sys
repo=Path(sys.argv[1]).resolve(strict=True);qa=repo/'04-Dev-Plan/qa/ST-22-88';guard=json.loads((qa/'protected-files.json').read_text());base=guard['initialBase']
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def git(*args):return subprocess.check_output(['git',*args],cwd=repo,text=True)
def old(path):return git('show',base+':'+path)
def closed(folder):
 rows=[line.split('  ',1) for line in (folder/'SHA256SUMS').read_text().splitlines()];files=[p for p in folder.rglob('*') if p.is_file()]
 assert not any(p.is_symlink() for p in folder.rglob('*'));assert {str(p.relative_to(folder)) for p in files}=={n for h,n in rows}|{'SHA256SUMS'}
 for h,n in rows:assert sha(folder/n)==h,n
 return {'files':len(files),'bytes':sum(f.stat().st_size for f in files),'shaList':sha(folder/'SHA256SUMS')}
assert len(guard['files'])==3793
for row in guard['files']:assert sha(repo/row['path'])==row['sha256'],row['path']
assert sha(qa/'plan.md')=='9f6863e3f06f719e41551c8603162e3c63050854feb83f61c79678c79a74b542'
worker=closed(qa/'worker');method=closed(qa/'method');asset_dir=repo/'05-Assets/prototype-3d/review/kai-unit-k/shoot-glb-roundtrip-study';asset=closed(asset_dir)
assert worker['files']==46 and method['files']==4 and asset['files']==4
assert sha(asset_dir/'Unit-K-Shoot-Roundtrip-draft.glb')=='b097c10994cbc1bc43926880fedfbbe42ff25e0a284a3debbefcfc41a4bda7ac'
rep=json.loads((qa/'parent-reproduction.json').read_text());assert rep['finalExitCodes']==[0,0] and len(rep['stableReports'])==5
for row in rep['stableReports']:assert row['byteIdentical'] and sha(qa/'worker/results'/row['path'])==row['sha256']
assert (qa/'worker/creator-results/report.json').read_bytes()==(qa/'worker/results/report.json').read_bytes()
assert json.loads((qa/'worker/creator-results/bpy.json').read_text())['exportInvocations']==1 and json.loads((qa/'worker/results/bpy.json').read_text())['exportInvocations']==0
bp='canvas/boards/kai-motion-library.json';board=json.loads((repo/bp).read_text());before=json.loads(old(bp));assert board['nodes'][:len(before['nodes'])]==before['nodes'];assert len(board['nodes'])==len(before['nodes'])+2==205
assert [n['id'] for n in board['nodes'][-2:]]==['unit-k-roundtrip88-qa','unit-k-roundtrip88-artifact']
for key in before:
 if key!='nodes':assert board[key]==before[key],key
for path in ['canvas/documents/unit-k-production.md','05-Assets/prototype-3d/review/kai-unit-k/README.md']:assert (repo/path).read_text().startswith(old(path))
jp='04-Dev-Plan/06-Nhat-ky-phien.md';journal=(repo/jp).read_text();assert len(re.findall(r'^## 20',journal,re.M))==3
oldest=re.split(r'(?=^## 20)',old(jp),flags=re.M)[-1];archive='04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md';a=(repo/archive).read_text();assert oldest in a and a.replace(oldest,'',1)==old(archive)
assert (repo/'game/CONTEXT.md').stat().st_size<=20480 and len((repo/'04-Dev-Plan/00-Bat-dau.md').read_text().splitlines())<=60
allowed=lambda p:p in guard['allowedMutableFiles'] or p.startswith('04-Dev-Plan/qa/ST-22-88/') or p=='04-Dev-Plan/stories/ST-22-88-unit-k-shoot-glb-roundtrip.md' or p.startswith('05-Assets/prototype-3d/review/kai-unit-k/shoot-glb-roundtrip-study/')
changed=git('diff','--name-only',base).splitlines()+git('ls-files','--others','--exclude-standard').splitlines();assert all(allowed(p) for p in changed),changed
# Check new Markdown links (in addition to repository docs-check's index subset).
links=[]
for f in [qa/'README.md',asset_dir/'README.md',repo/'04-Dev-Plan/stories/ST-22-88-unit-k-shoot-glb-roundtrip.md']:
 for m in re.finditer(r'\]\(([^)]+)\)',f.read_text()):
  ref=m.group(1)
  if '://' in ref or ref.startswith('#'):continue
  assert (f.parent/ref.split('#')[0]).exists(),(f,ref);links.append(ref)
status=json.loads((qa/'review-scope.json').read_text());assert status['status']=='NEEDS_WORK_POSE_AND_MUZZLE_PARITY_DIAGNOSTIC_QUARANTINED' and status['completedIndependentReviewers']==0 and status['humanArtApprovals']==0 and status['G1']=='OPEN_NOT_ACCEPTED'
assert not any(p.suffix in ['.blend','.npy','.pyc'] for p in qa.rglob('*'))
print(json.dumps({'status':'PASS_BOUNDED_ROOT_INTEGRATION_AUDIT_NOT_PARITY_APPROVAL','baseCommit':base,'protectedOtherTrackedFiles':3793,'sourceCandidateRuntimeOldAssetsVfxPreserved':True,'worker':worker,'method':method,'asset':asset,'oldMotionNodes':203,'newMotionNodes':205,'canvasOnlyTwoFileRefsAppended':True,'oldCanvasAssetsJobsIndexEdgesLayoutViewportPreserved':True,'sourceIndexCanonicalAppendOnly':True,'journalEntries':3,'oldestST85ArchivedUnchanged':True,'contextBytes':(repo/'game/CONTEXT.md').stat().st_size,'startLines':60,'newLocalMarkdownLinksChecked':len(links),'actualExportCount':1,'sourceSaveCount':0,'parity':'NEEDS_WORK','independentReview':'NOT_VERIFIED','rootIsIndependentReviewer':False,'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'},indent=2))
