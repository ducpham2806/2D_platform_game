"""Portable data-only ST87 preflight. python3 PACKAGE/run.py REPO NEW_RESULTS NEW_TRANSIENT"""
import sys
sys.dont_write_bytecode = True
from pathlib import Path
import ast
import hashlib
import json
import os
import struct
import subprocess
import time
import traceback

BASE = '344e8e2a793d3b1aebb7f46e3f47f8337c83da2d'
QA = '04-Dev-Plan/qa/ST-22-87/'
EXPECTED_CANDIDATE = '8dc90067aed37b30bc9974edf55295eca2caaf64858248bcd00a722c0b70d892'
EXPECTED_GLB = 'c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    return json.loads(path.read_text())


def write(path, value):
    path.write_text(json.dumps(value, indent=2, allow_nan=False) + '\n')


def canonical_hash(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':')).encode()).hexdigest()


def main(repo_arg, out_arg, transient_arg):
    package = Path(__file__).resolve().parent
    repo = Path(repo_arg).resolve(strict=True)
    output, transient = Path(out_arg).absolute(), Path(transient_arg).absolute()
    deadline = time.monotonic() + 240
    assert output != transient and output not in transient.parents and transient not in output.parents
    for path in [repo, package, output, transient]:
        assert not any(p.is_symlink() for p in [path, *path.parents]), path
    for path in [output, transient]:
        assert not path.exists() and all(path != p and p not in path.resolve().parents for p in [repo, package])
        path.mkdir(parents=True)
    config = read(package / 'clip-map.json')
    proposal = read(package / 'proposed-settings.json')
    guard = read(repo / (QA + 'protected-files.json'))
    assert guard['initialBase'] == BASE and len(guard['files']) == 3751
    inventory = lambda: {row['path']: sha(repo / row['path']) for row in guard['files']}
    expected = {row['path']: row['sha256'] for row in guard['files']}
    before = inventory()
    assert before == expected
    candidate, source = repo / config['candidate']['path'], repo / config['originalGLB']['path']
    assert sha(candidate) == config['candidate']['sha256'] == EXPECTED_CANDIDATE
    assert sha(source) == config['originalGLB']['sha256'] == EXPECTED_GLB
    data = source.read_bytes()
    magic, version, size = struct.unpack_from('<4sII', data)
    length, kind = struct.unpack_from('<II', data, 12)
    assert magic == b'glTF' and version == 2 and size == len(data) and kind == 0x4e4f534a
    gltf = json.loads(data[20:20 + length])
    clip_names = [animation['name'] for animation in gltf['animations']]
    assert clip_names == [row['clip'] for row in config['fullSourceClipMapping']]
    assert len(clip_names) == 11 and len(set(clip_names)) == 11
    tree = ast.parse((package / 'inspect_bpy.py').read_text())
    forbidden = {'gltf', 'frame_set', 'copy', 'select_set', 'save_as_mainfile', 'save_mainfile'}
    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            assert node.func.attr not in forbidden, ast.unparse(node.func)
        if isinstance(node, ast.Assign):
            assert not any(isinstance(target, ast.Attribute) and target.attr in ['action', 'name', 'use_fake_user', 'frame_current']
                           for target in node.targets), 'Candidate mutating assignment is forbidden'
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1')
    for key, child in [('BLENDER_USER_CONFIG', 'config'), ('BLENDER_USER_EXTENSIONS', 'extensions'),
                       ('MESA_SHADER_CACHE_DIR', 'mesa'), ('MPLCONFIGDIR', 'matplotlib'), ('XDG_CACHE_HOME', 'xdg')]:
        path = transient / child
        path.mkdir()
        env[key] = str(path)
    command = ['blender', '--background', '--factory-startup', '--disable-autoexec', '--python-exit-code', '1',
               '--python', str(package / 'inspect_bpy.py'), '--', str(repo), str(package), str(output)]
    try:
        with (transient / 'blender.log').open('w') as log:
            proc = subprocess.run(command, cwd=transient, env=env, stdout=log, stderr=subprocess.STDOUT, timeout=180)
        write(output / 'commands.json', {'argv': command, 'exitCode': proc.returncode, 'timeoutSeconds': 180,
                                        'externalLog': str(transient / 'blender.log')})
        assert proc.returncode == 0, 'Blender read-only inspection failed'
        bpy_result, rna = read(output / 'source.json'), read(output / 'operator-rna.json')
        assert bpy_result['actionsUnchangedWithinProcess'] and rna['exportOperatorInvocations'] == 0
        assert rna['blender'] == '4.3.2' and rna['gltfExporterVersion'] == [4, 3, 47]
        module_path = Path('/usr/share/blender/scripts/addons_core/io_scene_gltf2')
        exporter_files = {str(p.relative_to(module_path)): sha(p) for p in sorted(module_path.rglob('*.py'))}
        code = {name: sha(package / name) for name in ['run.py', 'inspect_bpy.py', 'clip-map.json', 'proposed-settings.json']}
        write(output / 'pins.json', {'baseCommit': BASE, 'candidateSha256': sha(candidate), 'sourceGLBSha256': sha(source),
              'packageCodeAndConfiguration': code, 'installedGltfPythonFiles': exporter_files,
              'tools': {'orchestratorPython': sys.version.split()[0], 'blender': rna['blender'],
              'embeddedPython': rna['embeddedPython'], 'gltfVersion': rna['gltfExporterVersion']},
              'sharedActionSerializer': '04-Dev-Plan/qa/ST-22-86/worker/authoring_snapshot.py',
              'budgetsSeconds': {'subprocess': 180, 'overall': 240}, 'exportOperatorInvoked': False})
        write(output / 'report.json', {'status': 'PASS_READONLY_PREFLIGHT_EXPORT_NOT_RUN', 'baseCommit': BASE,
              'candidateSha256': sha(candidate), 'sourceClipRows': len(clip_names), 'mappedActionRows': bpy_result['sourceClipRows'],
              'selectedProposedClips': config['selectedClips'], 'validatedProposedRnaOptions': rna['checkedProposedOptions'],
              'profile': config['profile'], 'sourceActionsExact86': True, 'readonlyAstBoundaryChecked': True,
              'proposedSettingsApplied': False, 'exportInvocations': 0, 'posesEvaluated': 0, 'candidateSaved': False,
              'fullMapApplied': False, 'fullRuntimeKaiProfileAccepted': False, 'roundtrip': 'NOT_RUN',
              'independentReview': 'NOT_VERIFIED_WORKSPACE_AGENT_CREDIT_BLOCKED', 'rootIsIndependentReviewer': False,
              'candidateModelArt': 'DRAFT', 'humanArtApprovals': 0, 'G1': 'OPEN_NOT_ACCEPTED',
              'limits': ['RNA option support and source action presence only; no actual exporter, interpolation or roundtrip proof.',
                         'Vertex correspondence/sampling/axis/material/socket behavior require a separate predeclared reviewed export.',
                         'Shoot-only proposal is not the full eleven-clip map or production Kai asset contract.']})
        assert time.monotonic() < deadline
        print(json.dumps({'status': 'PASS_READONLY_PREFLIGHT_EXPORT_NOT_RUN', 'clipRows': 11, 'selected': ['Shoot'],
                          'validatedRnaOptions': len(proposal['settings']), 'exports': 0}))
    finally:
        after = inventory()
        write(output / 'preservation.json', {'guardedOtherTrackedFiles': len(before), 'beforeDigest': canonical_hash(before),
              'afterDigest': canonical_hash(after), 'unchanged': before == after, 'changedFiles': [p for p in before if before[p] != after[p]],
              'candidateSha256BeforeAfter': [config['candidate']['sha256'], sha(candidate)], 'sourceGLBSha256BeforeAfter': [EXPECTED_GLB, sha(source)],
              'sourceFilesSavedOrExported': False})
        assert before == after and sha(candidate) == EXPECTED_CANDIDATE and sha(source) == EXPECTED_GLB


if __name__ == '__main__':
    try:
        main(*sys.argv[1:])
    except Exception as error:
        if len(sys.argv) == 4 and Path(sys.argv[2]).is_dir():
            write(Path(sys.argv[2]) / 'failure.json', {'status': 'NEEDS_WORK', 'error': str(error),
                  'traceback': traceback.format_exc(), 'exportOrQualityApproval': False})
        raise
