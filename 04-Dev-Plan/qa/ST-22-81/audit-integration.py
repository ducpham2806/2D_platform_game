"""Read-only ST81 integration audit; print JSON, no application mutations."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

repo = Path(sys.argv[1]).resolve(strict=True)
qa = repo / '04-Dev-Plan/qa/ST-22-81'
pins = json.loads((qa / 'protected-files.json').read_text())
base = pins['baseCommit']

def git(*args):
    return subprocess.check_output(['git', *args], cwd=repo, text=True)

def old_json(path):
    return json.loads(git('show', f'{base}:{path}'))

for row in pins['files']:
    assert hashlib.sha256((repo / row['path']).read_bytes()).hexdigest() == row['sha256'], row['path']
for path, oid in pins['protectedGitObjectIds'].items():
    assert git('rev-parse', f'{base}:{path}').strip() == oid, path
    assert not git('diff', base, '--', path), path
board_path = 'canvas/boards/kai-motion-library.json'
old = old_json(board_path)
new = json.loads((repo / board_path).read_text())
assert new['nodes'][:len(old['nodes'])] == old['nodes']
for key in old:
    if key != 'nodes':
        assert new[key] == old[key], key
assets_path = 'canvas/assets.json'
old_assets = old_json(assets_path)
new_assets = json.loads((repo / assets_path).read_text())
for key, value in old_assets['assets'].items():
    assert new_assets['assets'][key] == value, key
assert new_assets['version'] == old_assets['version']
for path in ['canvas/index.json', 'canvas/jobs.json', 'canvas/editor', '.ohmygame/jobs.json']:
    assert not git('diff', base, '--', path), path
context_bytes = (repo / 'game/CONTEXT.md').stat().st_size
start_lines = len((repo / '04-Dev-Plan/00-Bat-dau.md').read_text().splitlines())
assert context_bytes <= 20480
assert start_lines <= 60
journal_path = '04-Dev-Plan/06-Nhat-ky-phien.md'
journal = (repo / journal_path).read_text()
entries = re.findall(r'^## 20.*', journal, re.M)
assert len(entries) == 3 and 'ST-22-81' in journal
old_journal = git('show', f'{base}:{journal_path}')
old_entries = re.split(r'(?=^## 20)', old_journal, flags=re.M)[1:]
assert len(old_entries) == 3
assert old_entries[-1] in (repo / '04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md').read_text(), 'oldest entry archived unchanged'
package = repo / '05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff'
source_files = [p for p in package.rglob('*') if p.is_file()]
assert source_files
assert hashlib.sha256((package / 'SHA256SUMS').read_bytes()).hexdigest() == '0a06ca023fa235d95da63b8262387987d80caf98827d7caf04b0107475014d47'
assert not list(package.rglob('*.glb')), 'no new or duplicated GLB'
assert len(list(package.rglob('*.blend'))) == 1, 'one editable import'
source_checksums = (package / 'SHA256SUMS').read_text().splitlines()
assert {str(f.relative_to(package)) for f in source_files} == {line.split('  ', 1)[1] for line in source_checksums} | {'SHA256SUMS'}, 'closed source inventory'
for line in source_checksums:
    digest, relative = line.split('  ', 1)
    assert hashlib.sha256((package / relative).read_bytes()).hexdigest() == digest, relative
assert (repo / 'canvas/documents/unit-k-production.md').read_text().startswith(git('show', f'{base}:canvas/documents/unit-k-production.md'))
diagnostic = repo / '05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic'
assert diagnostic.exists(), 'new diagnostic packet'
assert hashlib.sha256((diagnostic / 'SHA256SUMS').read_bytes()).hexdigest() == '818c865037ebfc8f71fb76e83e69605800c04098f16754a795464b930fd777ba'
diagnostic_rows = (diagnostic / 'SHA256SUMS').read_text().splitlines()
diagnostic_files = [p for p in diagnostic.rglob('*') if p.is_file()]
assert {str(p.relative_to(diagnostic)) for p in diagnostic_files} == {line.split('  ', 1)[1] for line in diagnostic_rows} | {'SHA256SUMS'}, 'closed V2 inventory'
for line in diagnostic_rows:
    digest, relative = line.split('  ', 1)
    assert hashlib.sha256((diagnostic / relative).read_bytes()).hexdigest() == digest, relative
assert len(diagnostic_files) == 37 and sum(p.stat().st_size for p in diagnostic_files) == 7898259
reviewer = qa / 'reviewer'
assert hashlib.sha256((reviewer / 'SHA256SUMS').read_bytes()).hexdigest() == '382ef15df1139c6923ac2ec7347b550f012618c89cd8ebd41a6c77b6b2aaaa21'
reviewer_rows = (reviewer / 'SHA256SUMS').read_text().splitlines()
reviewer_files = [p for p in reviewer.rglob('*') if p.is_file()]
assert {str(p.relative_to(reviewer)) for p in reviewer_files} == {line.split('  ', 1)[1] for line in reviewer_rows} | {'SHA256SUMS'}
for line in reviewer_rows:
    digest, relative = line.split('  ', 1)
    assert hashlib.sha256((reviewer / relative).read_bytes()).hexdigest() == digest, relative
assert len(reviewer_files) == 23 and sum(p.stat().st_size for p in reviewer_files) == 233116

assert not any(p.suffix in {'.f64', '.npy', '.npz', '.pyc'} for p in diagnostic_files), 'no transient arrays/cache'
assert not list(diagnostic.rglob('*.glb')) and not list(diagnostic.rglob('*.blend')), 'no new asset exports'
changed = git('diff', '--name-only', base).splitlines()
assert all(not p.startswith(('game/src/', 'game/public/', '03-Data/')) for p in changed)
print(json.dumps({'status':'PASS','baseCommit':base,'frozenOldFiles':len(pins['files']),'protectedGitRoots':len(pins['protectedGitObjectIds']),'sourcePackageFiles':len(source_files),'sourcePayloadHashes':len(source_checksums),'canonicalDocumentAppendOnly':True,'oldCanvasNodesPreserved':len(old['nodes']),'addedCanvasNodes':len(new['nodes'])-len(old['nodes']),'oldCanvasAssetsPreserved':len(old_assets['assets']),'addedCanvasAssets':len(new_assets['assets'])-len(old_assets['assets']),'oldEdgesViewportLayoutIndexJobsUnchanged':True,'contextBytes':context_bytes,'startLines':start_lines,'journalEntries':len(entries),'oldestEntryArchivedUnchanged':True,'diagnosticRevision':2,'diagnosticFiles':len(diagnostic_files),'diagnosticHashes':len(diagnostic_rows),'runtimeOrDataChanged':False,'g1':'OPEN_NOT_ACCEPTED'},indent=2))
