"""Independent bounded authored-data inventory. Does not import Worker code.
Writable scalar/array RNA and typed pointer names plus explicit domains below.
Nested non-ID pointers are typed-name stubs, not universal RNA coverage.
"""
import bpy,struct
from audit import digest

def val(x):
 if x is None or isinstance(x,(str,int,float,bool)):return x
 if isinstance(x,bpy.types.ID):return {'ID':x.bl_rna.identifier,'name':x.name}
 if hasattr(x,'bl_rna'):return {'RNA':x.bl_rna.identifier,'name':getattr(x,'name',None)}
 if hasattr(x,'items'):return {k:val(v) for k,v in x.items()}
 return [val(v) for v in x]
def p(x,omit=()):
 return {a.identifier:val(getattr(x,a.identifier)) for a in x.bl_rna.properties if not a.is_readonly and a.type!='COLLECTION' and a.identifier not in omit}
def extra(x):
 try:keys=list(x.keys())
 except TypeError:return None
 values={};ui={}
 for k in keys:
  values[k]=val(x[k])
  try:ui[k]=val(x.id_properties_ui(k).as_dict())
  except TypeError:ui[k]=None
 return {'values':values,'UI':ui}
def r(x,omit=()):return {'p':p(x,omit),'extra':extra(x)}
def fcurve(x):return {'p':p(x),'group':x.group.name if x.group else None,'keys':[{**p(k),'packedCo32':struct.pack('<2f',*k.co).hex()} for k in x.keyframe_points],'samples':[val(k.co) for k in x.sampled_points],'modifiers':[r(m) for m in x.modifiers]}
def action(x):return {**r(x),'groups':[r(g) for g in x.groups],'curves':[fcurve(f) for f in x.fcurves],'markers':[r(m) for m in x.pose_markers]}
def strip(x):return {**r(x),'curves':[fcurve(f) for f in x.fcurves],'modifiers':[r(m) for m in x.modifiers],'strips':[strip(s) for s in x.strips]}
def anim(x):
 a=getattr(x,'animation_data',None)
 return None if a is None else {**r(a),'drivers':[fcurve(f) for f in a.drivers],'tracks':[{**r(t),'strips':[strip(s) for s in t.strips]} for t in a.nla_tracks]}
def nodes(t):
 if t is None:return None
 return {**r(t),'nodes':[{**r(n),'in':[r(s) for s in n.inputs],'out':[r(s) for s in n.outputs],'ramp':None if not hasattr(n,'color_ramp') else {**r(n.color_ramp),'elements':[r(e) for e in n.color_ramp.elements]}} for n in t.nodes],'links':[[l.from_node.name,l.from_socket.identifier,l.to_node.name,l.to_socket.identifier,p(l)] for l in t.links],'animation':anim(t)}
def layer(l):return {**r(l),'collection':val(l.collection),'children':[layer(c) for c in l.children]}
def snapshot():
 d={}
 d['actions']={x.name:action(x) for x in bpy.data.actions}
 d['objects']={x.name:{**r(x,('matrix_world','matrix_local','dimensions','bound_box')),'parent':val(x.parent),'animation':anim(x),'modifiers':[r(m) for m in x.modifiers],'constraints':[r(c) for c in x.constraints],'groups':[r(g) for g in x.vertex_groups],'slots':[r(s) for s in x.material_slots],'pose':None if x.pose is None else {**r(x.pose),'bones':{b.name:{**r(b,('matrix','matrix_channel','head','tail','length')),'constraints':[r(c) for c in b.constraints]} for b in x.pose.bones}}} for x in bpy.data.objects}
 d['meshes']={x.name:{**r(x),'vertices':[[p(v),[[g.group,g.weight] for g in v.groups]] for v in x.vertices],'edges':[[p(e),list(e.vertices)] for e in x.edges],'loops':[[p(l),l.vertex_index,l.edge_index] for l in x.loops],'polygons':[[p(q),list(q.vertices),q.loop_start,q.loop_total] for q in x.polygons],'attributes':[[r(a),a.data_type,a.domain,[p(v) for v in a.data]] for a in x.attributes],'UV':[[r(u),[p(v) for v in u.data]] for u in x.uv_layers],'colors':[[r(a),a.data_type,a.domain,[p(v) for v in a.data]] for a in x.color_attributes],'materials':[val(m) for m in x.materials],'shapeKeys':val(x.shape_keys),'animation':anim(x)} for x in bpy.data.meshes}
 d['armatures']={x.name:{**r(x),'bones':{b.name:{**r(b),'head':val(b.head_local),'tail':val(b.tail_local),'rest':val(b.matrix_local),'collections':[c.name for c in b.collections]} for b in x.bones},'collections':[r(c) for c in x.collections_all],'animation':anim(x)} for x in bpy.data.armatures}
 d['materials']={x.name:{**r(x),'nodes':nodes(x.node_tree),'animation':anim(x)} for x in bpy.data.materials}
 d['worlds']={x.name:{**r(x),'nodes':nodes(x.node_tree),'animation':anim(x)} for x in bpy.data.worlds}
 d['collections']={x.name:{**r(x),'objects':[o.name for o in x.objects],'children':[c.name for c in x.children]} for x in bpy.data.collections}
 d['scenes']={x.name:{**r(x),'render':p(x.render),'units':p(x.unit_settings),'view':p(x.view_settings),'display':p(x.display),'shading':p(x.display.shading),'root':{**r(x.collection),'objects':[o.name for o in x.collection.objects],'children':[c.name for c in x.collection.children]},'layers':[[p(v),layer(v.layer_collection)] for v in x.view_layers],'animation':anim(x),'nodes':nodes(x.node_tree)} for x in bpy.data.scenes}
 for kind in ['cameras','lights','images','textures','curves','node_groups']:d[kind]={x.name:{**r(x),'animation':anim(x)} for x in getattr(bpy.data,kind)}
 d['texts']={x.name:{**r(x),'content':x.as_string()} for x in bpy.data.texts}
 d['IDOrder']={kind:[x.name for x in getattr(bpy.data,kind)] for kind in ['objects','actions','armatures','meshes','materials','worlds','collections','scenes','cameras','lights','images','textures','curves','node_groups','texts']}
 return d

def refs():
 return {a.name:{'rawUsers':a.users,'fakeUser':a.use_fake_user,'objectActionRefs':[o.name for o in bpy.data.objects if o.animation_data and o.animation_data.action==a],'nlaStripRefs':[[o.name,t.name,s.name] for o in bpy.data.objects if o.animation_data for t in o.animation_data.nla_tracks for s in t.strips if s.action==a]} for a in bpy.data.actions}
