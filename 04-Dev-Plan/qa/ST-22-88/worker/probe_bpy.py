import sys,json,hashlib,struct
from pathlib import Path
sys.dont_write_bytecode=True
import bpy
repo,out=map(Path,sys.argv[sys.argv.index('--')+1:]);sys.path.insert(0,str(repo/'04-Dev-Plan/qa/ST-22-86/worker'));import bpy_common as common,authoring_snapshot as snap
candidate=repo/'05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/Unit-K-Shoot-ZeroTangent-draft.blend';bpy.ops.wm.open_mainfile(filepath=str(candidate),load_ui=False,use_scripts=False)
before=snap.snapshot();ids=common.ids();refs=common.references();opening=common.opening();assert snap.digest(before)=='1accae94e15b92d4c86763fa224eea1cf23c706796738091dff5b3e7307cfefc'
model=bpy.data.objects['Unit-K Skin'];original=model.data;owned=None;result={}
try:
 owned=original.copy();attribute=owned.attributes.new(name='_ST88_SOURCE_VERTEX',type='FLOAT',domain='POINT');n=len(owned.vertices);assert n==6832
 attribute.data.foreach_set('value',list(range(n)));values=[0.0]*n;attribute.data.foreach_get('value',values);assert values==list(range(n))
 model.data=owned;assert model.data.attributes['_ST88_SOURCE_VERTEX'].domain=='POINT'
 triangles=sorted((model.material_slots[p.material_index].material.name,*sorted(p.vertices)) for p in owned.polygons);assert len(triangles)==3626
 weights={str(v.index):[[model.vertex_groups[g.group].name,g.weight] for g in v.groups if g.weight!=0] for v in owned.vertices}
 result={'status':'PASS_TEMPORARY_VERTEX_ID_AND_ROLLBACK','sourceVertices':n,'sourceTriangles':len(triangles),'sourceMaterials':[m.name for m in original.materials],'attribute':{'name':attribute.name,'domain':attribute.domain,'dataType':attribute.data_type,'count':len(values),'float32Sha256':hashlib.sha256(struct.pack('<'+str(n)+'f',*values)).hexdigest(),'allIntegerIdsUniqueAndComplete':True},'triangleMultisetDigest':snap.digest(triangles),'jointNamedWeightsDigest':snap.digest(weights),'originalMeshAttributeAbsent':'_ST88_SOURCE_VERTEX' not in original.attributes,'exportInvocations':0,'saved':False,'phase':'Memory-only method probe; not independent review'}
finally:
 model.data=original
 if owned is not None:bpy.data.meshes.remove(owned)
 assert common.ids()==ids and common.references()==refs and common.opening()==opening
 assert snap.snapshot()==before
 result['fullAuthoringOpeningIdsRestoredExact']=True
out.write_text(json.dumps(result,indent=2)+'\n')
