"""Pinned ST85 reset/measure/savedParameters functions, reused verbatim; no independent implementation."""
def reset():
 for o in s.objects:
  if o.animation_data:
   o.animation_data.action=None
   for t in o.animation_data.nla_tracks:t.mute=True
 for p in rig.pose.bones:p.matrix_basis.identity()
 s.frame_set(0,subframe=0);bpy.context.view_layer.update()

def measure(label,act,row):
 reset();ad.action=act;ad.action_influence=1;ad.action_blend_type='REPLACE'
 seconds=row['requestedSeconds'];fps=s.render.fps;fpsBase=s.render.fps_base;f=seconds*fps/fpsBase
 s.frame_set(math.floor(f),subframe=f-math.floor(f));bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();dg.update()
 actualFrame=s.frame_current+s.frame_subframe;actualSeconds=actualFrame*fpsBase/fps
 e=model.evaluated_get(dg);me=e.to_mesh()
 try:
  assert len(me.vertices)==6832 and sorted((p.material_index,*sorted(p.vertices)) for p in me.polygons)==triangles
  points=[list(e.matrix_world@v.co) for v in me.vertices]
 finally:e.to_mesh_clear()
 muzzle=list(socket.evaluated_get(dg).matrix_world.translation)
 assert all(math.isfinite(v) for p in points+[muzzle] for v in p)
 clock={'requestedSeconds':seconds,'requestedFrame':f,'actualFrameCurrent':s.frame_current,'actualFrameSubframe':s.frame_subframe,'actualFrame':actualFrame,'actualSeconds':actualSeconds,'fps':fps,'fpsBase':fpsBase,'action':act.name,'influence':ad.action_influence,'blend':ad.action_blend_type,'allNlaMuted':all(t.mute for t in ad.nla_tracks)}
 raw.write(transient/(row['rowId']+'-'+label+'-points.json'),points)
 return {'state':label,'clock':clock,'coordinateF64Sha256':raw.f64sha(points),'vertex3934':points[3934],'muzzleOrigin':muzzle}

def savedParameters(row,states):
 c=states[0]['clock'];frame=c['actualFrame'];seconds=c['actualSeconds'];parameters=[];sides=[]
 for channel in static['channels']:
  kr=channel['keyRows'];frames=[k['savedFrame'] for k in kr];i=min(6,max(0,sum(v<=frame for v in frames)-1));f0,f1=frames[i:i+2]
  parameters.append({'name':channel['name'],'savedSegment':i,'savedFrameBracket':[f0,f1],'savedDeltaFrames':f1-f0,'uBpy':(frame-f0)/(f1-f0),'savedFrameOutOfDomain':frame<frames[0] or frame>frames[-1],'requestedKeyHits':[{'keyOrdinal':a['keyOrdinal'],'actualFrameEqualsSavedKey':frame==frames[a['keyOrdinal']],'actualSecondsEqualsSourceKey':seconds==kr[a['keyOrdinal']]['sourceSeconds']} for a in row['categoryAliases'] if a['category']=='source_cubic_key']})
  for alias in row['categoryAliases']:
   if alias['category']=='internal_key_offset':
    k=alias['keyOrdinal'];sign=-1 if alias['side']=='minus' else 1
    assert sign*(seconds-kr[k]['sourceSeconds'])>0 and sign*(frame-frames[k])>0
    sides.append({'name':channel['name'],'keyOrdinal':k,'side':alias['side'],'actualSecondsStrictlyOnIntendedSide':True,'actualFrameStrictlyOnIntendedSide':True})
 return parameters,sides
