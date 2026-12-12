"""Independent ST71/72 evidence audit; no parent audit imports or source writes.
Usage: python3 review_raw.py /workspace/work/2D_platform_game /workspace/work/unit-k-review73
"""
from pathlib import Path
import csv,gzip,hashlib,io,json,math,struct,subprocess,sys,collections
import numpy as np
from PIL import Image
R,O=map(Path,sys.argv[1:]);R=R.resolve();O=O.absolute()
assert O!=Path('/') and O!=R and R not in O.parents and O not in R.parents
assert not O.exists() and not any(p.is_symlink() for p in [O,*O.parents]), 'Fresh external output required'
O.mkdir(parents=True)
pins=json.loads(Path(__file__).with_name('input-pins.json').read_text())
S=R/'05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study'; Q=R/'04-Dev-Plan/qa'; hashes={}; groups=[]; stats={}
def read(p):
 b=p.read_bytes();name=str(p.relative_to(R));h=hashlib.sha256(b).hexdigest();assert pins[name]==h, 'Changed tested input: '+name;hashes[name]=h;return b
def js(p):return json.loads(read(p))
def check(name,fn):
 try:
  detail=fn();groups.append(dict(name=name,status='PASS',detail=detail))
 except Exception as e:
  groups.append(dict(name=name,status='NEEDS WORK',error=str(e))); raise
cfg=js(S/'single-rig-aim-cue-scenarios.json'); c70=js(R/cfg['recipe70Relative']); audit=js(S/'aim-cue-audit.json'); preview=js(R/cfg['previewEventsRelative']); profiles=js(R/cfg['diagnostic69RecipeRelative'])['scenarios']
for p in [S/'single-rig-aim-reference.mjs',S/'run-single-rig-aim-cue.mjs',Q/'ST-22-71/plot-aim-cue.py',Q/'ST-22-72/render-aim-guide.mjs',Q/'ST-22-72/audit-media.py',R/cfg['helper67Relative'],R/cfg['helper70Relative'],R/c70['vfxRelative'],R/c70['weightHelperRelative']]:read(p)
rows=list(csv.DictReader(io.StringIO(gzip.decompress(read(S/'aim-cue-trace.csv.gz')).decode()))); ledger=list(csv.DictReader(io.StringIO(read(S/'aim-cue-ledger.csv').decode())))
for row in rows:
 for k,v in row.copy().items():
  if v=='':row[k]=None
  elif v in ['true','false']:row[k]=v=='true'
  elif v[0] in '[{':row[k]=json.loads(v)
  else:
   try:row[k]=float(v) if any(t in v for t in '.eE') else int(v)
   except ValueError:pass
by=collections.defaultdict(list)
for x in rows:by[x['variant'],x['scenario']].append(x)
# Direct glTF JSON + binary accessor oracle; never uses parent caches for native rotations.
b=read(R/c70['sourceRelative']); jn=struct.unpack_from('<I',b,12)[0]; gltf=json.loads(b[20:20+jn]); binary=b[28+jn:]; nodes=gltf['nodes']; parents={c:i for i,n in enumerate(nodes) for c in n.get('children',[])}
def acc(i):
 a=gltf['accessors'][i];v=gltf['bufferViews'][a['bufferView']]; n={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];assert a['componentType']==5126
 return np.frombuffer(binary,dtype='<f4',count=a['count']*n,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape((-1,n)).astype(float)
clips={}
for animation in gltf['animations']:
 tracks={}
 for channel in animation['channels']:
  s=animation['samplers'][channel['sampler']];tracks[channel['target']['node'],channel['target']['path']]=(acc(s['input'])[:,0],acc(s['output']),s.get('interpolation','LINEAR'))
 clips[animation['name']]=tracks
run_duration=max(t[-1] for t,v,mode in clips['Run'].values()); shoot_duration=max(t[-1] for t,v,mode in clips['Shoot'].values())
def slerp(a,b,u):
 a,b=np.array(a),np.array(b)
 if u==0:return a.copy()
 if u==1:return b.copy()
 if np.array_equal(a,b):return a.copy()
 dot=np.dot(a,b);direction=1 if dot>=0 else -1;sq=1-dot*dot
 if sq>np.finfo(float).eps:
  sine=math.sqrt(sq);angle=math.atan2(sine,abs(dot));return (math.sin((1-u)*angle)*a+math.sin(u*angle)*direction*b)/sine
 c=(1-u)*a+u*direction*b;return c/np.linalg.norm(c)

def sample(clip,i,path,t):
 if (i,path) not in clips[clip]:return np.array(nodes[i].get(path,{'translation':[0,0,0],'rotation':[0,0,0,1],'scale':[1,1,1]}[path]))
 ts,vs,mode=clips[clip][i,path]
 if mode=='CUBICSPLINE':vs=vs.reshape(len(ts),3,-1)
 if t<=ts[0]:return vs[0,1] if mode=='CUBICSPLINE' else vs[0]
 if t>=ts[-1]:return vs[-1,1] if mode=='CUBICSPLINE' else vs[-1]
 k=np.searchsorted(ts,t,side='right')-1;dt=ts[k+1]-ts[k];u=(t-ts[k])/dt
 if mode=='STEP':return vs[k]
 if mode=='CUBICSPLINE':
  v=(2*u**3-3*u*u+1)*vs[k,1]+(u**3-2*u*u+u)*dt*vs[k,2]+(-2*u**3+3*u*u)*vs[k+1,1]+(u**3-u*u)*dt*vs[k+1,0]
  return v/np.linalg.norm(v) if path=='rotation' else v
 return slerp(vs[k],vs[k+1],u) if path=='rotation' else vs[k]*(1-u)+vs[k+1]*u

def compose(p,q,s):
 x,y,z,w=q; m=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),p[0]],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),p[1]],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),p[2]],[0,0,0,1]],float);m[:3,:3]*=s;return m
def mat(a):return np.array(a).reshape(4,4,order='F')
def residual(a,b):return float(np.max(np.abs(np.array(a)-np.array(b))))
def metrics(a,n,L=2):
 a,n=mat(a),mat(n);p,q=a[:3,3],n[:3,3];u,v=a[:3,1],n[:3,1];u=u/np.linalg.norm(u);v=v/np.linalg.norm(v);at,nt=p+L*u,q+L*v
 return {'angle_rad':math.atan2(np.linalg.norm(np.cross(u,v)),np.dot(u,v)),'socket_gap_m':np.linalg.norm(p-q),'tip_gap_m':np.linalg.norm(at-nt),'actual_position_m':p,'native_position_m':q,'actual_forward':u,'native_forward':v,'actual_tip_m':at,'native_tip_m':nt}
chain=[];i=next(i for i,n in enumerate(nodes) if n.get('name')=='Muzzle')
while True:
 chain.insert(0,i)
 if i not in parents:break
 i=parents[i]
mask=[next(i for i,n in enumerate(nodes) if n.get('name')==n2) for n2 in ['Arm.R','Forearm.R']]
def envelope(age):
 smooth=lambda x:x*x*(3-2*x)
 return smooth(age/.06) if age<.06 else smooth((shoot_duration-age)/.08) if age>shoot_duration-.08 else 1.
def oracle_matrix(run_t,age,weight):
 m=np.eye(4);qq=[]
 for i in chain:
  p,q,s=[sample('Run',i,k,run_t) for k in ['translation','rotation','scale']]
  if i in mask:
   q=slerp(q,sample('Shoot',i,'rotation',age),weight);qq.append(q)
  m=m@compose(p,q,s)
 return m,qq

def audit71():
 assert len(rows)==7688 and len(ledger)==322 and len(by)==22
 err=collections.defaultdict(float);count=0; summaries=[];nativeWitness=None
 for key,rr in by.items():
  assert [x['sample_id'] for x in rr]==list(range(len(rr)))
  reset_clock=0
  for x in rr:
   if x['epoch']==1 and x['sample_kind']=='command-after':
    # only reset command at wall 1.8 changes epoch; dispose later does not alter clock.
    if x['time_s']==1.8:reset_clock=x['character_clock_s']
   if x['state']=='disposed':
    assert x['angle_rad'] is None and x['actual_world_matrix'] is None and x['helper_mixers']==0;continue
   count+=1;assert x['reference_mixers']==0 and x['helper_mixers']==2
   mm=metrics(x['actual_world_matrix'],x['native_world_matrix'])
   for k,v in mm.items():err[k]=max(err[k],residual(v,x[k]))
   rt=(.12+x['character_clock_s']-reset_clock)%run_duration
   native,qq=oracle_matrix(rt,x['shot_age_s'],x['shot_weight'])
   delta=residual(native,mat(x['native_world_matrix']))
   if delta>err['rawGLB_native_FK']:nativeWitness=dict(variant=x['variant'],scenario=x['scenario'],sample_id=x['sample_id'],time=x['time_s'],shotAge=x['shot_age_s'],shotWeight=x['shot_weight'],runTime=rt,expectedQ=[q.tolist() for q in qq],actualQ=x['native_arm_quaternions'],residual=delta)
   err['rawGLB_native_FK']=max(err['rawGLB_native_FK'],delta)
   err['rawGLB_native_quaternions']=max(err['rawGLB_native_quaternions'],max(min(residual(a,b),residual(a,-np.array(b))) for a,b in zip(qq,x['native_arm_quaternions'])))
   age=x['shot_age_s'];active=x['shot_active']
   assert x['source_aim_window_annotation']==(active and .13<=age<.38)
   assert x['source_aim_to_fire_annotation']==(active and .13<=age<.18)
   assert x['source_flash_age_annotation']==(active and .18<=age<.38)
   if x['source_fire_age_delta_s'] is not None:assert abs(x['source_fire_age_delta_s']-(age-.18))<1e-15
   if x['profile_type']=='unpaused-shoot-stream':assert not x['actual_fx_visible'] and x['actual_fx_count']==0
   if not x['carry_active']:assert x['angle_rad']<1e-10 and x['tip_gap_m']<1e-10
  valid=[x for x in rr if x['angle_rad'] is not None]; sa=next(s for s in audit['summaries'] if (s['variant'],s['scenario'])==key)
  result=dict(variant=key[0],scenario=key[1],rows=len(rr))
  for k,a in [('angle_rad','maxAngle'),('socket_gap_m','maxSocket'),('tip_gap_m','maxTip')]:
   w=max(valid,key=lambda x:x[k]);assert residual(w[k],sa[a]['value'])<1e-12;assert w['sample_id']==sa[a]['sample_id'];result[a]=dict(value=w[k],sample_id=w['sample_id'],time_s=w['time_s'],sample_kind=w['sample_kind'])
  for name,pred in [('sourceAimToFire',lambda x:x['source_aim_to_fire_annotation']),('sourceFlashAgeWindow',lambda x:x['source_flash_age_annotation']),('actualManualFx',lambda x:x['actual_fx_visible']),('outsideBridge',lambda x:not x['carry_active'])]:
   sub=[x for x in valid if pred(x)];v=dict(rows=len(sub),maxAngleRad=max([x['angle_rad'] for x in sub]+[0]),maxTipM=max([x['tip_gap_m'] for x in sub]+[0]));assert v==sa[name];result[name]=v
  summaries.append(result)
 assert err['rawGLB_native_FK']<2e-7 and err['rawGLB_native_quaternions']<1e-7,err
 assert max(v for k,v in err.items() if not k.startswith('rawGLB'))<1e-12,err
 stats['71']=dict(nativeOracleMaxWitness=nativeWitness,rows=len(rows),liveRows=count,groups=len(by),maxResiduals=dict(err),summaries=summaries,rawGlbChain=[nodes[i]['name'] for i in chain],sourceShootDuration=shoot_duration)
 return dict(rows=len(rows),liveRows=count,maxResidual=max(err.values()),nativeOracle='direct GLB binary sampler + independently composed FK, no helper66/cache source')
check('71 rows, metrics, 22 summaries and direct raw GLB native oracle',audit71)

def cues():
 want=[]
 ages=[('aim-start',.13),('fire',.18),('aim-end',.38),('flash-start',.18),('flash-end',.38),('nominal-preview-end',.6),('actual-clip-end',shoot_duration)]
 for variant in ['pose67','velocity70']:
  for profile in profiles:
   for i,time in enumerate(profile['shootTimesSeconds']):
    nxt=profile['shootTimesSeconds'][i+1] if i+1<len(profile['shootTimesSeconds']) else None
    for cue,age in ages:
     at=time+age;delta=at-nxt if nxt is not None else None;tie=delta is not None and abs(delta)<=1e-12
     want.append(dict(variant=variant,scenario=profile['id'],event_index=str(i),cue=cue,source_age_s=str(age),scheduled_time_s=str(at),next_trigger_s='' if nxt is None else str(nxt),delta_to_next_s='' if delta is None else str(delta),status='TIE_NOT_DISPATCHED' if tie else 'REACHABLE_ANNOTATION_ONLY' if nxt is None or at<nxt else 'SUPERSEDED_BEFORE_CUE',tie_kind=('EXACT_DOUBLE' if at==nxt else 'NEAR_EQUAL_DOUBLE') if tie else '',dispatched='false'))
 for a,b in zip(ledger,want):
  for k in a:
   if k in ['source_age_s','scheduled_time_s','next_trigger_s','delta_to_next_s']:
    assert (a[k]==b[k]=='') or float(a[k])==float(b[k]),(k,a,b)
   else:assert a[k]==b[k],(k,a,b)
 ties=[x for x in want if x['tie_kind']];status=collections.Counter(x['status'] for x in want)
 # Exact row references must equal doubles; tolerant equality would incorrectly merge near-equal rows.
 for x in rows:
  expected=[a for a in want if a['variant']==x['variant'] and a['scenario']==x['scenario'] and float(a['scheduled_time_s'])==x['time_s']]
  got=x['exact_scheduled_cues'];assert len(got)==len(expected)
  assert [(a['event_index'],a['cue'],a['tie_kind']) for a in got]==[(int(a['event_index']),a['cue'],a['tie_kind']) for a in expected]
 eq=[x for x in by['velocity70','equal-time'] if x['time_s']==.55 and x['sample_kind']=='command-after'];assert len(eq)==2 and eq[1]['shot_count']==eq[0]['shot_count']+1
 stats['ledger']=dict(count=len(want),statuses=dict(status),ties=ties,equalTimeSampleIds=[x['sample_id'] for x in eq]);return dict(count=len(want),statusCounts=dict(status),tieCounts=dict(collections.Counter(x['tie_kind'] for x in ties)))
check('71 independent cue ledger, double ties and same-time command order',cues)

def manual():
 witnesses=[]
 for variant in ['pose67','velocity70']:
  rr=by[variant,'manual-pause-fx'];cmds=cfg['manualFixture']['commands']
  for i,c in enumerate(cmds):
   before=next(x for x in rr if x['sample_kind']=='command-before' and x['event_index']==i);after=next(x for x in rr if x['sample_kind']=='command-after' and x['event_index']==i)
   assert before['time_s']==after['time_s']==c['time'];assert (after['character_clock_s'] is None and after['fx_clock_s'] is None) if c['type']=='dispose' else (before['character_clock_s']==after['character_clock_s'] and before['fx_clock_s']==after['fx_clock_s'])
   if c['type']=='burst':assert after['actual_fx_visible'] and after['actual_fx_count']==before['actual_fx_count']+1 and after['actual_fx_time_s']==0
   if c['type']=='reset':assert after['epoch']==1 and after['shot_count']==0 and after['actual_fx_count']==0
  # Pause affects authored character clock; real FX ages on wall clock and expires.
  held=[x for x in rr if .42<x['time_s']<.7];assert len(set(x['character_clock_s'] for x in held))==1 and len(set(x['shot_age_s'] for x in held))==1 and len(set(x['angle_rad'] for x in held))==1
  assert held[0]['actual_fx_visible'] and not held[-1]['actual_fx_visible'] and held[-1]['fx_clock_s']>held[0]['fx_clock_s']
  witness=next(x for x in rr if x['actual_fx_visible'] and not x['source_flash_age_annotation'] and x['carry_active']);witnesses.append({k:witness[k] for k in ['variant','sample_id','time_s','shot_age_s','angle_rad','source_flash_age_annotation','actual_fx_visible']})
 stats['manualWitnesses']=witnesses;return witnesses
check('71 manual burst, authored pause, FX expiry, reset and dispose semantics',manual)

reports={k:json.loads(gzip.decompress(read(Q/f'ST-22-72/media/{k}/render-report.json.gz'))) for k in ['candidate','control']}
def render():
 errs=collections.defaultdict(float);live=0;checks=[]
 for variant,rep in reports.items():
  assert not rep['errors'] and len(rep['frames'])==81
  old=js(Q/f'ST-22-70/media/{variant}/render-report.json');assert len(old['frames'])==81
  for f,f70 in zip(rep['frames'],old['frames']):
   assert f['receipt']==f70['receipt'] and f['frame']==f70['frame'] and f['wallTime']==f70['wallTime']
   if f['raw']:
    assert f['raw']['nodes']==f70['raw']['nodes'] and f['raw']['characterMatrix']==f70['raw']['characterMatrix'] and f['raw']['effectLocal']==f70['raw']['effectLocal']
   m=f['aimReference']; receipt=f['receipt'];g=f['guideGeometry']
   layout=f['uiLayout'];w,h=f['viewport']['width'],f['viewport']['height'];text=layout['statsText'];assert text['left']>=w-224 and text['top']>=layout['header']['bottom']-1 and text['right']<=w and text['bottom']<layout['footer']['top']
   for button in layout['buttons']:assert button['width']>=44 and button['height']>=44 and button['left']>=0 and button['right']<=w and button['bottom']<=h
   if f['raw']:assert all(abs(x)<=1 for k in ['ndcMin','ndcMax'] for x in f['raw']['visibleBounds'][k])
   if m is None:
    assert receipt['state']=='disposed' and g is None and f['guideNdc'] is None and not f['guides']['visible'];continue
   live+=1;assert f['guides']['visible'] and f['guides']['primitives']==6 and receipt['resources']['totalMixerCount']==2
   raw=f['raw']; rt=next(a['time'] for a in receipt['actions'] if a['clip']=='Run.body'); nm,qq=oracle_matrix(rt,receipt['shot']['ageSeconds'],receipt['shot']['weight']);errs['nativeRawGLB']=max(errs['nativeRawGLB'],residual(nm,mat(m['nativeWorldMatrix'])));errs['nativeQuaternionRawGLB']=max(errs['nativeQuaternionRawGLB'],max(min(residual(a,b),residual(a,-np.array(b))) for a,b in zip(qq,receipt['carry']['nativeLocalQuaternions'])))
   # actual FK from raw local TRS and GLB parent topology, never trusting parent stored world matrices.
   actual=np.eye(4)
   for i in chain:
    name=''.join(c for c in nodes[i]['name'] if c not in '. []:/')
    d=raw['nodes'].get(name)
    if d is None:
     d=dict(position=nodes[i].get('translation',[0,0,0]),quaternion=nodes[i].get('rotation',[0,0,0,1]),scale=nodes[i].get('scale',[1,1,1]))
    actual=actual@compose(d['position'],d['quaternion'],d['scale'])
   errs['actualRawFK']=max(errs['actualRawFK'],residual(actual,mat(m['actualWorldMatrix'])))
   mm=metrics(m['actualWorldMatrix'],m['nativeWorldMatrix']);
   for k,original in [('angle_rad','angleRadians'),('socket_gap_m','socketSeparationM'),('tip_gap_m','tipSeparationM')]:errs['metrics']=max(errs['metrics'],residual(mm[k],m[original]))
   for name,prefix,color in [('actual','actual','45efff'),('native','native','ffc254')]:
    gg=g[name];assert gg['color']==color and gg['depthTest'] is False
    if name=='native':assert gg['dashSize']==.09 and gg['gapSize']==.05
    start,end=m[prefix+'MuzzleM'],m[prefix+'TipM'];errs['float32Buffers']=max(errs['float32Buffers'],residual(gg['positions'],np.array(start+end,dtype=np.float32).astype(float)));errs['bufferEndpointM']=max(errs['bufferEndpointM'],residual(gg['positions'],start+end))
    for point,matrix in zip([start,end],gg['markerWorld']):errs['markersM']=max(errs['markersM'],residual(point,mat(matrix)[:3,3]))
    assert residual(mat(gg['worldMatrix']),np.eye(4))==0
   # Independent camera projection, matching documented review camera/viewport only.
   eye=np.array([3.8,2.3,5.8]);target=np.array([-.2,.25,.5]);z=eye-target;z/=np.linalg.norm(z);x=np.cross([0,1,0],z);x/=np.linalg.norm(x);y=np.cross(z,x);world=np.eye(4);world[:3,:3]=np.array([x,y,z]).T;world[:3,3]=eye
   aspect=(f['viewport']['width']-224)/(f['viewport']['height']-116);a=1/math.tan(math.radians(40)/2);P=np.array([[a/aspect,0,0,0],[0,a,0,0],[0,0,-(40+.05)/(40-.05),-2*40*.05/(40-.05)],[0,0,-1,0]])
   projected=[]
   for point in [m['actualMuzzleM'],m['actualTipM'],m['nativeMuzzleM'],m['nativeTipM']]:
    v=P@np.linalg.inv(world)@np.r_[point,1];projected.append(v[:3]/v[3])
   errs['NDC']=max(errs['NDC'],residual(projected,f['guideNdc']));assert np.max(np.abs(projected))<1
   ann=f['sourceAnnotations'];age=receipt['shot']['ageSeconds'];active=receipt['shot']['active'];assert ann==dict(aimAge=active and .13<=age<.38,flashAge=active and .18<=age<.38,dispatched=False)
  pc=rep['frames'][:79];held=[pc[i] for i in [13,17,19]];assert all(f['paused'] for f in held) and held[0]['aimReference']==held[1]['aimReference']==held[2]['aimReference'];assert held[0]['receipt']['burst']['visible'] and not held[-1]['receipt']['burst']['visible']
  checks.append(dict(variant=variant,rows=len(rep['frames']),liveRows=sum(f['aimReference'] is not None for f in rep['frames']),maxSampledAngleDegrees=max(math.degrees(f['aimReference']['angleRadians']) for f in pc if f['aimReference'])))
 assert live==148 and errs['bufferEndpointM']<2e-7 and max(v for k,v in errs.items() if k!='bufferEndpointM')<1e-11,errs
 stats['72']=dict(rows=162,liveRows=live,maxResiduals=dict(errs),checks=checks);return stats['72']
check('72 raw GLB native, local actual FK, rendered Float32 buffers, markers, style, NDC and frozen70 parity',render)

def plotlineage():
 pm=js(Q/'ST-22-71/plots/plot-manifest.json');assert len(pm['series'])==12
 for s in pm['series']:
  if 'sample_ids' in s:
   rr=by[s['variant'],s['scenario']];live=[r for r in rr if r['angle_rad'] is not None]
   if s['series'].startswith('manual-timing'):live=[r for r in live if r['sample_kind']=='sample']
   elif s['series'].startswith('guide-'):
    vel=by['velocity70',s['scenario']];w=max([r for r in vel if r['angle_rad'] is not None],key=lambda r:r['angle_rad']);live=[r for r in live if (r['time_s'],r['sample_kind'],r['event_index'])==(w['time_s'],w['sample_kind'],w['event_index'])]
   assert s['sample_ids']==[r['sample_id'] for r in live]
  else:
   variant=s['series'].split('max-')[1]
   for w in s['witnesses']:
    r=max(by[variant,w['scenario']],key=lambda r:r['angle_rad'] if r['angle_rad'] is not None else -1);assert w['sample_id']==r['sample_id'] and w['angle_rad']==r['angle_rad']
 for name,h in pm['outputs'].items():assert hashlib.sha256(read(Q/'ST-22-71/plots'/name)).hexdigest()==h
 return dict(series=12,outputs=4,derivation='independently reselected live rows and exact wall/kind/event witnesses')
check('71 plot lineage and maximum witnesses',plotlineage)

def media():
 results=[];screens=[]
 def run(args):return subprocess.check_output(args,stderr=subprocess.PIPE)
 def decode(p,index):
  return np.array(Image.open(io.BytesIO(run(['ffmpeg','-v','error','-i',str(p),'-vf',f'select=eq(n\\,{index})','-frames:v','1','-f','image2pipe','-c:v','png','-']))).convert('RGB'))
 movies={v:Q/f'ST-22-72/media/{v}/single-rig-preview.mp4' for v in ['candidate','control']};movies['compare']=Q/'ST-22-72/media/compare.mp4'
 for v,p in movies.items():
  read(p);meta=json.loads(run(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames','-of','json',str(p)]))['streams'][0];assert meta==dict(codec_name='h264',width=1920 if v=='compare' else 960,height=576,r_frame_rate='30/1',nb_read_frames='79');results.append(dict(variant=v,**meta))
 labels={11:'early-carry',13:'paused-carry',23:'cut',34:'post-bridge',54:'retry',72:'disposed'}
 for v,indices in [('candidate',[11,13,23,34,54,72]),('control',[11,23])]:
  for n in indices:
   p=Q/f'ST-22-72/media/{v}/pc-{labels[n]}.png';read(p);a=np.array(Image.open(p).convert('RGB'));b=decode(movies[v],n);e=np.abs(a.astype(float)-b);assert a.shape==(576,960,3) and e.mean()<5;screens.append(dict(variant=v,frame=n,MAE=float(e.mean()),p99=float(np.percentile(e,99))));
   if (v,n) in [('candidate',13),('candidate',23),('control',23)]:Image.fromarray(b).save(O/f'decoded-{v}-{n}.png')
 for n in [13,23]:
  both=decode(movies['compare'],n)
  if n==23:Image.fromarray(both).save(O/'decoded-compare-23.png')
  for v,a in [('control',both[:,:960]),('candidate',both[:,960:])]:
   e=float(np.abs(a.astype(float)-decode(movies[v],n)).mean());assert e<5;screens.append(dict(variant=v,frame=n,hstackMAE=e))
 # Count/dimensions for all retained PNG, including touch raster sizes.
 pngs=[]
 for p in sorted((Q/'ST-22-72/media').rglob('*.png')):
  read(p);im=Image.open(p);pngs.append(dict(path=str(p.relative_to(R)),size=list(im.size)))
 assert len(pngs)==11;stats['media']=dict(streams=results,comparisons=screens,pngs=pngs);return dict(streams=3,retainedPNG=11,lossyComparisons=len(screens),maxMAE=max(x.get('MAE',x.get('hstackMAE')) for x in screens))
check('72 encoded media stream/frame/still/hstack correspondence',media)
report=dict(status='PASS_WITH_LIMITS',testedBaseCommit='6e9060fc9be5d43554b0ebcc72e4d54eaa2ae31d',observedHead=subprocess.check_output(['git','-C',str(R),'rev-parse','HEAD'],text=True).strip(),scope='Frozen ST71+72 diagnostic evidence; no game/controller/performance/human/art/G1 acceptance',groups=groups,stats=stats,inputHashes=hashes,limits=['240Hz dense samples and event boundaries are finite, 30fps media maxima differ','2m guide is diagnostic, no range/target/miss/hit; no cue dispatch','Observer reference may jump on retrigger, no C1 claim','Raw GLB native oracle independent of helper caches; actual carried pose parity still shares frozen helpers','Disposed debug objects retained but hidden; no GPU disposal/GC claim'])
(O/'raw-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(dict(groups=len(groups),statuses=collections.Counter(x['status'] for x in groups),stats71={k:v for k,v in stats['71'].items() if k!='summaries'},stats72=stats['72'],media=stats['media']['streams']),indent=2))
