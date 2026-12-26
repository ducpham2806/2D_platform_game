"""Reopen saved ST79 Blender handoff in a fresh Blender process, read-only.
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python inspect_dcc.py -- REPO PACKET FRESH_EXTERNAL_REPORT.json
"""
import bpy
from pathlib import Path
import sys
sys.dont_write_bytecode = True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from dcc_common import *
import io_scene_gltf2

args=sys.argv[sys.argv.index('--')+1:]
assert len(args)==3,'Expected REPO PACKET FRESH_EXTERNAL_REPORT.json'
repo=Path(args[0]).resolve(strict=True)
packet=Path(args[1]).resolve(strict=True)
read_source(repo)
assert bpy.app.version_string=='4.3.2'
assert tuple(io_scene_gltf2.bl_info['version'])==(4,3,47)
for name in ['build_dcc.py','inspect_dcc.py','dcc_common.py']:
    expected=json.loads((packet/'input-pins.json').read_text())['scripts'][name]
    assert sha(packet/name)==expected,name
out=fresh_output(repo,args[2],is_dir=False)
blend=packet/BLEND_NAME
before=sha(blend)
expected=json.loads((packet/'import-report.json').read_text())
bpy.ops.wm.open_mainfile(filepath=str(blend),load_ui=False,use_scripts=False)
bpy.context.scene.frame_set(0,subframe=0)
bpy.context.view_layer.update()
actual=reference_snapshot(bpy)
assert actual==expected['savedSnapshot'],'Reopened snapshot differs from saved snapshot'
assert len(actual['actions'])==11
assert all(a['useFakeUser'] for a in actual['actions'])
assert actual['rigs'][0]['boneCount']==13
assert actual['rigs'][0]['activeAction'] is None
assert actual['rigs'][0]['allMatrixBasisIdentity']
assert len(actual['rigs'][0]['nlaTracks'])==11
assert all(t['mute'] for t in actual['rigs'][0]['nlaTracks'])
assert actual['meshes'][0]['vertices']==6832
assert actual['meshes'][0]['triangles']==3626
assert actual['sourceMetadata']['sha256']==SOURCE_SHA
assert all(helper['hideRender'] or all(c['hideRender'] for c in helper['collections']) for helper in actual['otherMeshDatablocks'])
assert sha(blend)==before
assert sha(repo/SOURCE_REL)==SOURCE_SHA
write_json(out,{'schema':'ST79_FRESH_DCC_REOPEN_REPORT_V1','status':'PASS_SAVED_EDITABLE_IMPORT_INVENTORY_ONLY','sourceSha256':SOURCE_SHA,'blender':bpy.app.version_string,'glTFImporterVersion':list(io_scene_gltf2.bl_info['version']),'snapshotMatchesSaved':True,'blendReadOnly':True,'sourceReadOnly':True,'checks':['11mappedactions retained with fake users/NLA tracks','13deform bones and one model mesh retained','allNLA muted, activeAction null, matrix_basis identity at0','model geometry/armature rest/material/action fingerprints match saved snapshot','Muzzle parent/socket inventory retained','Icosphere custom shape helper excluded from model and hidden by importer collection','source/tool/inspector pins correct; no source or blend writes'],'snapshot':actual,'neutralPoseVerified':False,'losslessMotionOrMaterialRoundtripVerified':False,'originalAuthoringHistoryRecovered':False,'humanArtApprovals':0,'g1':'OPEN_NOT_ACCEPTED'})
print('ST79_REOPEN',json.dumps({'status':'PASS_SAVED_EDITABLE_IMPORT_INVENTORY_ONLY','modelMeshes':len(actual['meshes']),'bones':actual['rigs'][0]['boneCount'],'actions':len(actual['actions']),'blendReadOnly':True}))
