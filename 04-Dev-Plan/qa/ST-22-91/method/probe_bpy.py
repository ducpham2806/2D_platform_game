"""Memory-only full action-copy/filter method probe. No export/save/frame mutation."""
import sys
sys.dont_write_bytecode=True
from pathlib import Path
import json,copy
from types import SimpleNamespace
import bpy,io_scene_gltf2
repo,out,tmp=map(Path,sys.argv[sys.argv.index('--')+1:]);sys.path.insert(0,str(repo/'04-Dev-Plan/qa/ST-22-86/worker'));import bpy_common as common,authoring_snapshot as snap
candidate=repo/'05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/Unit-K-Shoot-ZeroTangent-draft.blend';bpy.ops.wm.open_mainfile(filepath=str(candidate),load_ui=False,use_scripts=False)
before=snap.snapshot();ids=common.ids();refs=common.references();opening=common.opening();assert snap.digest(before)=='1accae94e15b92d4c86763fa224eea1cf23c706796738091dff5b3e7307cfefc'
scene=bpy.data.scenes[0];names=['gltf_action_filter','gltf_action_filter_active'];assert all(not hasattr(bpy.types.Scene,n) and n not in scene.keys() for n in names)
maprows=common.read(repo/'04-Dev-Plan/qa/ST-22-87/preflight/clip-map.json')['fullSourceClipMapping'];owned=[];created_filter=False;rows=[]
try:
 for row in maprows:
  assert row['clip'] not in bpy.data.actions;src=bpy.data.actions[row['action']];a=src.copy();owned.append(a);a.name=row['clip'];a.use_fake_user=src.use_fake_user
  expected=copy.deepcopy(before['actions'][src.name]);expected['properties']['name']=a.name;common.exact(expected,snap.action(a),tmp/(a.name+'-diff.json'),'Copied action metadata/curves except name')
  rows.append({'clip':a.name,'sourceAction':src.name,'curves':len(a.fcurves),'frameRange':list(a.frame_range),'copiedDataExactExceptName':True})
 io_scene_gltf2.on_export_action_filter_changed(SimpleNamespace(export_action_filter=True),bpy.context);created_filter=True
 for item in scene.gltf_action_filter:item.keep=item.action in owned
 selected=lambda:sorted(i.action.name for i in scene.gltf_action_filter if i.keep)
 first=selected();assert first==sorted(r['clip'] for r in maprows)
 # Simulate the exact second BoolProperty update that the export operator may call.
 io_scene_gltf2.on_export_action_filter_changed(SimpleNamespace(export_action_filter=True),bpy.context)
 second=selected();assert second==first and len(scene.gltf_action_filter)==23
 rna=bpy.ops.export_scene.gltf.get_rna_type().properties
 for name in ['export_animation_mode','export_action_filter','export_anim_single_armature','export_attributes']:assert name in rna
 report={'status':'PASS_MEMORY_ACTION_COPY_FILTER_AND_REENTRY_METHOD_ONLY','sourceActions':12,'temporaryCopies':11,'filterRows':len(scene.gltf_action_filter),'selectedCopies':first,'originalActionsExcluded':all(not i.keep for i in scene.gltf_action_filter if i.action not in owned),'callbackReentryPreservesKeeps':True,'mapping':rows,'RNAOptionsSupported':True,'exportCalls':0,'sourceSaves':0,'framesSampled':0,'limits':'Collection/filter/static-source method probe only, not actual exporter action gathering/GLB or independent review'}
finally:
 if created_filter:
  io_scene_gltf2.on_export_action_filter_changed(SimpleNamespace(export_action_filter=False),bpy.context)
  for n in names:
   if n in scene.keys():del scene[n]
 for a in owned:bpy.data.actions.remove(a)
 assert all(not hasattr(bpy.types.Scene,n) and n not in scene.keys() for n in names)
 assert common.ids()==ids and common.references()==refs and common.opening()==opening
 common.exact(before,snap.snapshot(),tmp/'cleanup-diff.json','Full source authoring after temporary copies/filter cleanup')
report['fullAuthoringOpeningIdsRefsRestoredExact']=True;common.write(out,report)
