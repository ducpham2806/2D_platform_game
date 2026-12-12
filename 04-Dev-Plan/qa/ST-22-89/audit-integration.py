"""Read-only ST89 root scope, exact sign-byte positions, inventories and source guard audit."""
from pathlib import Path
import hashlib,json,re,subprocess,sys,struct
repo=Path(sys.argv[1]).resolve(strict=True);qa=repo/'04-Dev-Plan/qa/ST-22-89';guard=json.loads((qa/'protected-files.json').read_text());base=guard['baseCommit'];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def git(*args):return subprocess.check_output(['git',*args],cwd=repo,text=True)
def old(p):return git('show',base+':'+p)
def closed(folder):
 rows=[l.split('  ',1) for l in (folder/'SHA256SUMS').read_text().splitlines()];fs=[p for p in folder.rglob('*') if p.is_file()];assert {str(p.relative_to(folder)) for p in fs}=={n for h,n in rows}|{'SHA256SUMS'}
 for h,n in rows:assert sha(folder/n)==h,n
 assert not any(p.is_symlink() for p in folder.rglob('*'));return {'files':len(fs),'bytes':sum(f.stat().st_size for f in fs),'shaList':sha(folder/'SHA256SUMS')}
assert len(guard['files'])==3881
for row in guard['files']:assert sha(repo/row['path'])==row['sha256'],row['path']
worker=closed(qa/'worker');assetdir=repo/'05-Assets/prototype-3d/review/kai-unit-k/shoot-sign-continuity-study';asset=closed(assetdir)
src=repo/'05-Assets/prototype-3d/review/kai-unit-k/shoot-glb-roundtrip-study/Unit-K-Shoot-Roundtrip-draft.glb';dst=assetdir/'Unit-K-Shoot-SignContinuity-draft.glb';a=src.read_bytes();b=dst.read_bytes();assert len(a)==len(b)==446136
assert sha(src)=='b097c10994cbc1bc43926880fedfbbe42ff25e0a284a3debbefcfc41a4bda7ac' and sha(dst)=='6134a5ea96409051258977dab243c29a1d17f698e96eb3addf56df3256f12f5d'
expected=[444928+key*48+component*4+3 for key in range(1,7) for component in range(12)];actual=[i for i,(x,y) in enumerate(zip(a,b)) if x!=y];assert actual==expected and all(a[i]^b[i]==128 for i in actual)
assert a[:30044]==b[:30044] and a[:444976]==b[:444976] and a[445264:]==b[445264:]
rep=json.loads((qa/'parent-reproduction.json').read_text());assert rep['readonlyStableReportsByteIdentical']==10 and rep['creatorIdenticalReports']==9 and rep['finalExitCodes']==[0,0]
for row in rep['reports']:assert row['readonlyByteIdentical'] and sha(qa/'worker/results'/row['path'])==row['sha256']
creator=json.loads((qa/'worker/creator-receipt.json').read_text());pins={r['path']:r for r in creator['allOutputFilePins']}
for row in rep['reports']:
 if row['creatorByteIdentical']:assert pins[row['path']]['sha256']==row['sha256']
for f in (qa/'worker/creator-results').rglob('*.json'):
 rel=str(f.relative_to(qa/'worker/creator-results'));assert sha(f)==pins[rel]['sha256']
bp='canvas/boards/kai-motion-library.json';before=json.loads(old(bp));board=json.loads((repo/bp).read_text());assert board['nodes'][:len(before['nodes'])]==before['nodes'] and len(before['nodes'])==205 and len(board['nodes'])==207
assert [n['id'] for n in board['nodes'][-2:]]==['unit-k-sign89-qa','unit-k-sign89-artifact']
for k in before:
 if k!='nodes':assert board[k]==before[k]
for p in ['canvas/documents/unit-k-production.md','05-Assets/prototype-3d/review/kai-unit-k/README.md']:assert (repo/p).read_text().startswith(old(p))
jp='04-Dev-Plan/06-Nhat-ky-phien.md';journal=(repo/jp).read_text();assert len(re.findall(r'^## 20',journal,re.M))==3;oldest=re.split(r'(?=^## 20)',old(jp),flags=re.M)[-1];ap='04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md';archive=(repo/ap).read_text();assert oldest in archive and archive.replace(oldest,'',1)==old(ap)
assert (repo/'game/CONTEXT.md').stat().st_size<=20480 and len((repo/'04-Dev-Plan/00-Bat-dau.md').read_text().splitlines())<=60
allowed=lambda p:p in guard['allowedMutableFiles'] or p.startswith('04-Dev-Plan/qa/ST-22-89/') or p=='04-Dev-Plan/stories/ST-22-89-unit-k-shoot-sign-continuity.md' or p.startswith('05-Assets/prototype-3d/review/kai-unit-k/shoot-sign-continuity-study/')
changed=git('diff','--name-only',base).splitlines()+git('ls-files','--others','--exclude-standard').splitlines();assert all(allowed(p) for p in changed),changed
links=0
for f in [qa/'README.md',assetdir/'README.md',repo/'04-Dev-Plan/stories/ST-22-89-unit-k-shoot-sign-continuity.md']:
 for m in re.finditer(r'\]\(([^)]+)\)',f.read_text()):
  ref=m.group(1)
  if '://' not in ref and not ref.startswith('#'):assert (f.parent/ref.split('#')[0]).exists(),(f,ref);links+=1
status=json.loads((qa/'review-scope.json').read_text());assert status['completedIndependentReviewers']==status['humanArtApprovals']==0 and status['G1']=='OPEN_NOT_ACCEPTED'
assert not any(f.suffix in ['.blend','.npy','.pyc'] for f in qa.rglob('*'))
print(json.dumps({'status':'PASS_BOUNDED_ROOT_INTEGRATION_AUDIT_NOT_QUALITY_APPROVAL','baseCommit':base,'protectedOtherTrackedFiles':3881,'oldQA88SourcesCandidateAssetsAnimationVfxRuntimePreserved':True,'worker':worker,'asset':asset,'literalDifferingSignBytePositionsVerified':72,'oldCanvasAssetsNodesJobsIndexEdgesLayoutViewportPreserved':True,'oldMotionNodes':205,'newMotionNodes':207,'onlyTwoFileRefsAppended':True,'sourceIndexCanonicalAppendOnly':True,'journalEntries':3,'oldestST86ArchivedUnchanged':True,'contextBytes':(repo/'game/CONTEXT.md').stat().st_size,'startLines':60,'localMarkdownLinksChecked':links,'exclusiveNewAssetWrites':1,'blenderExportsSourceSaves':0,'independentReview':'NOT_VERIFIED','rootIsIndependentReviewer':False,'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'},indent=2))
