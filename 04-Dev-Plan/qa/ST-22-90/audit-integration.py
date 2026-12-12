"""Read-only root integration/scope/inventories/source protection audit for ST90."""
from pathlib import Path
import hashlib,json,re,subprocess,sys
repo=Path(sys.argv[1]).resolve(strict=True);qa=repo/'04-Dev-Plan/qa/ST-22-90';guard=json.loads((qa/'protected-files.json').read_text());base=guard['baseCommit'];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def git(*args):return subprocess.check_output(['git',*args],cwd=repo,text=True)
def old(p):return git('show',base+':'+p)
def closed(folder):
 rows=[l.split('  ',1) for l in (folder/'SHA256SUMS').read_text().splitlines()];fs=[f for f in folder.rglob('*') if f.is_file()];assert {str(f.relative_to(folder)) for f in fs}=={n for h,n in rows}|{'SHA256SUMS'}
 for h,n in rows:assert sha(folder/n)==h,n
 assert not any(f.is_symlink() for f in folder.rglob('*'));return {'files':len(fs),'bytes':sum(f.stat().st_size for f in fs),'shaList':sha(folder/'SHA256SUMS')}
assert len(guard['files'])==3948
for row in guard['files']:assert sha(repo/row['path'])==row['sha256'],row['path']
cases=closed(qa/'cases');policy_dir=repo/'05-Assets/prototype-3d/review/kai-unit-k/export-animation-policy';policy=closed(policy_dir);assert cases['files']==7 and policy['files']==2
pins=json.loads((qa/'code-pins.json').read_text())
for row in pins['files']:assert sha(repo/row['path'])==row['sha256'] and (repo/row['path']).stat().st_size==row['bytes']
assert subprocess.check_output(['node','--version'],text=True).strip()==pins['node'];assert json.loads((repo/'game/node_modules/three/package.json').read_text())['version']==pins['threeInstalled']
rep=json.loads((qa/'parent-reproduction.json').read_text());assert rep['runs']==2 and rep['stableJsonFiles']==6
for row in rep['files']:assert row['byteIdentical'] and sha(qa/'cases'/row['path'])==row['sha256']
for case in json.loads((qa/'cases/commands.json').read_text()):
 report=json.loads((qa/'cases'/case['report']).read_text());assert report['sha256']==case['sourceSha256']==sha(Path(case['argv'][2])) and case['sourceUnchanged']
 assert report['scanComplete'] and not report['errors'] and report['fullKaiRuntimeContract']=='NOT_VERIFIED';assert case['exitCode']==(0 if report['ok'] else 1)
manifest=json.loads((repo/'05-Assets/prototype-3d/manifest.json').read_text());required=next(a['technical']['clips'] for a in manifest['assets'] if a['id']=='kai');assert len(required)==7
for name in ['fixed89-kai','original11-kai','shipped-kai']:
 report=json.loads((qa/'cases'/(name+'.json')).read_text());assert report['requiredClips']==required and report['clipNameContract']['manifestSha256']==sha(repo/'05-Assets/prototype-3d/manifest.json')
# Only two npm commands, no dependencies/engine/config mutation.
pkg=json.loads((repo/'game/package.json').read_text());prior=json.loads(old('game/package.json'));assert pkg['scripts'].pop('assets:animation-check')=='node scripts/asset-animation-check.mjs';assert pkg['scripts'].pop('assets:animation-test')=='node --test scripts/asset-animation-check.test.mjs';assert pkg==prior
readme=(repo/'game/README.md').read_text();usage=[l for l in readme.splitlines() if l.startswith('Preflight hoạt ảnh chỉ đọc bằng ')];assert len(usage)==1 and readme.replace(usage[0]+'\n\n','',1)==old('game/README.md')
bp='canvas/boards/kai-motion-library.json';before=json.loads(old(bp));board=json.loads((repo/bp).read_text());assert len(before['nodes'])==207 and len(board['nodes'])==209 and board['nodes'][:207]==before['nodes'];assert [n['id'] for n in board['nodes'][-2:]]==['unit-k-animation90-qa','unit-k-animation90-policy']
for k in before:
 if k!='nodes':assert board[k]==before[k]
for p in ['canvas/documents/unit-k-production.md','05-Assets/prototype-3d/review/kai-unit-k/README.md']:assert (repo/p).read_text().startswith(old(p))
jp='04-Dev-Plan/06-Nhat-ky-phien.md';assert len(re.findall(r'^## 20',(repo/jp).read_text(),re.M))==3;oldest=re.split(r'(?=^## 20)',old(jp),flags=re.M)[-1];ap='04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md';archive=(repo/ap).read_text();assert oldest in archive and archive.replace(oldest,'',1)==old(ap)
assert (repo/'game/CONTEXT.md').stat().st_size<=20480 and len((repo/'04-Dev-Plan/00-Bat-dau.md').read_text().splitlines())<=60
new_scripts={f'game/scripts/{name}' for name in ['asset-animation-check-lib.mjs','asset-animation-check.mjs','asset-animation-check.test.mjs']}
allowed=lambda p:p in guard['allowedMutableFiles'] or p in new_scripts or p.startswith('04-Dev-Plan/qa/ST-22-90/') or p=='04-Dev-Plan/stories/ST-22-90-unit-k-animation-export-preflight.md' or p.startswith('05-Assets/prototype-3d/review/kai-unit-k/export-animation-policy/')
changed=git('diff','--name-only',base).splitlines()+git('ls-files','--others','--exclude-standard').splitlines();assert all(allowed(p) for p in changed),changed
links=0
for f in [qa/'README.md',policy_dir/'README.md',repo/'04-Dev-Plan/stories/ST-22-90-unit-k-animation-export-preflight.md']:
 for m in re.finditer(r'\]\(([^)]+)\)',f.read_text()):
  ref=m.group(1)
  if '://' not in ref and not ref.startswith('#'):assert (f.parent/ref.split('#')[0]).exists(),(f,ref);links+=1
assert not any(f.suffix in ['.glb','.blend','.png','.mp4','.pyc','.npy'] for folder in [qa,policy_dir] for f in folder.rglob('*'))
status=json.loads((qa/'review-scope.json').read_text());assert status['completedIndependentReviewers']==status['humanArtApprovals']==0 and status['G1']=='OPEN_NOT_ACCEPTED'
print(json.dumps({'status':'PASS_ROOT_SCOPE_INTEGRATION_NOT_MODEL_OR_INDEPENDENT_REVIEW_APPROVAL','baseCommit':base,'protectedOtherTrackedFiles':3948,'oldQA88QA89SourceCandidateProductionAssetsManifestLockRuntimeControllerVfxPreserved':True,'cases':cases,'policy':policy,'codePinsAndActualNodeThreeVersionsExact':True,'onlyTwoNewNpmCommands':True,'gameReadmeOnlyOneUsageParagraph':True,'oldMotionNodes':207,'newMotionNodes':209,'canvasOnlyTwoFileRefsAppended':True,'oldCanvasNodesAssetsJobsIndexEdgesLayoutViewportPreserved':True,'sourceIndexCanonicalAppendOnly':True,'journalEntries':3,'ST87ArchivedUnchanged':True,'contextBytes':(repo/'game/CONTEXT.md').stat().st_size,'startLines':60,'localMarkdownLinksChecked':links,'productGLBExportSourceSaveWrites':0,'independentReview89And90':'NOT_VERIFIED','rootIsIndependentReviewer':False,'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'},indent=2))
