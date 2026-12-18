"""Fresh independent ST74 numeric audit. REPO STUDY FRESH_EXTERNAL_OUTPUT.
Only raw GLB sampler/FK utility is reused verbatim from frozen independent73 review_raw.py
(lines Direct glTF through oracle_matrix); assertions and candidate results are new.
No Worker CLI/math/observer imported. NumPy is installed, no network/install.
"""
from pathlib import Path
import csv,gzip,hashlib,io,json,math,struct,subprocess,sys,collections
import numpy as np
R,S=map(lambda x:Path(x).resolve(),sys.argv[1:3]);O=Path(sys.argv[3]).absolute();assert O!=Path('/') and O!=R and R not in O.parents and O not in R.parents
assert not O.exists() and not any(p.is_symlink() for p in [O,*O.parents]);O.mkdir(parents=True)
pins=json.loads(Path(__file__).with_name('input-pins.json').read_text());hashes={};groups=[];stats={}
def read(p):
 b=p.read_bytes();n=str(p.relative_to(R));h=hashlib.sha256(b).hexdigest();assert pins[n]==h, 'Changed pin '+n;hashes[n]=h;return b
def js(p):return json.loads(read(p))
def check(name,f):
 d=f();groups.append(dict(name=name,status='PASS',detail=d));print('PASS',name,flush=True)
def near(a,b,e=1e-10):
 d=float(np.max(np.abs(np.array(a,dtype=float)-np.array(b,dtype=float))));assert d<e,(d,a,b);return d
st=js(S/'short-bridge-study.json');cfg=js(S/'single-rig-short-bridge-scenarios.json');c70=js(R/st['pins']['canonical70']['relative']);report=js(S/'short-bridge-report.json');recipe=js(R/st['pins']['recipe69']['relative']);cfg71=js(R/st['pins']['recipe71']['relative']);profiles=recipe['scenarios'];preview=js(R/cfg71['previewEventsRelative'])
for x in st['pins'].values():assert hashlib.sha256(read(R/x['relative'])).hexdigest()==x['sha256']
for p in [S/'run-short-bridge-study.mjs',R/c70['vfxRelative'],R/c70['weightHelperRelative']]:read(p)
raw=read(S/'short-bridge-raw.csv.gz');plain=gzip.decompress(raw);assert hashlib.sha256(plain).hexdigest()==report['raw']['uncompressedSha256']
envelope=list(csv.DictReader(io.StringIO(plain.decode())));assert list(envelope[0])==['record_type','variant','population','record_id','payload_json'];keys=[tuple(x[k] for k in ['record_type','variant','population','record_id']) for x in envelope];assert len(set(keys))==len(keys)
allrows=collections.defaultdict(list);index={}
for e in envelope:
 p=json.loads(e['payload_json']);allrows[e['record_type'],e['variant'],e['population']].append(p);index[e['record_type'],e['variant'],e['population'],e['record_id']]=p
variants=['control70','short74'];pose={v:{p['row_id']:p for p in allrows['pose',v,'unpaused-branch']} for v in variants};metrics={v:{p['row_id']:p for p in allrows['metric',v,'unpaused-branch']} for v in variants};rows=[r for v in variants for pop in ['unpaused-shoot-stream','manual-wall-paused'] for r in allrows['trace',v,pop]];by=collections.defaultdict(list)
for x in rows:by[x['variant'],x['scenario']].append(x)
def isolation():
 assert c70['bridgeDurationSeconds']==.12 and cfg==dict(c70,bridgeDurationSeconds=.08)
 assert report['counts']==dict(unpausedProfiles=10,variants=2,triggerReceiptsPerVariant=23,seamsPerVariant=19,primaryStencilsPerVariant=76,holdoutStencilsPerVariant=4,poseRows=960,metricRows=960,traceRows=7784,liveTraceRows=7682,cueRows=322,trajectoryRows=3841,rateIntervals=5346,combinedRawRows=19693)
 assert len(envelope)==19693 and len(rows)==7784 and sum(x['state']!='disposed' for x in rows)==7682
 assert all(len(pose[v])==480 and len(metrics[v])==480 for v in variants)
 return dict(candidateOnlyChangedField='bridgeDurationSeconds .12→.08',rawRows=len(envelope),types={str(k):len(v) for k,v in allrows.items()},helper=st['pins']['helper70'])
check('parameter isolation, immutable inputs, CSV envelope and exact population counts',isolation)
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
def metrics_fn(a,n,L=2):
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

def quat_mul(q,p):return np.r_[q[3]*p[:3]+p[3]*q[:3]+np.cross(q[:3],p[:3]),q[3]*p[3]-np.dot(q[:3],p[:3])]
def rot(q,p):
 q=np.array(q)/np.linalg.norm(q);p=np.array(p)/np.linalg.norm(p);d=quat_mul(q,p*np.array([-1,-1,-1,1]));d/=np.linalg.norm(d)
 if d[3]<0:d=-d
 n=np.linalg.norm(d[:3]);return d[:3]*(2 if n<1e-15 else 2*math.atan2(n,d[3])/n)
def vec(p,name):return np.array([p[name+'_'+k] for k in 'xyz'])
def qvec(p,name):return np.array([p[name+'_'+k] for k in 'xyzw'])
def derivative(a,b,c,h,side):return (-3*a+4*b-c)/(2*h) if side=='right' else (3*a-4*b+c)/(2*h)
def calculate(ps,n,kind,prefix=''):
 p=[qvec(x,prefix+n) if kind=='angular' else vec(x,prefix+n) for x in ps];m2,m1,a,b,p1,p2=p;h=ps[0]['h_s']
 if kind=='angular':left=(rot(m1,a)*-4+rot(m2,a))/(2*h);right=(4*rot(p1,b)-rot(p2,b))/(2*h);jump=rot(b,a)
 else:left=derivative(a,m1,m2,h,'left');right=derivative(b,p1,p2,h,'right');jump=b-a
 delta=right-left;return dict(jump=jump,left=left,right=right,delta=delta,jump_norm=np.linalg.norm(jump),left_speed=np.linalg.norm(left),right_speed=np.linalg.norm(right),velocity_gap=np.linalg.norm(delta))
def branch_metrics():
 err=0;witness=[];flags=collections.Counter()
 for v in variants:
  stencils=collections.defaultdict(list)
  for p in pose[v].values():stencils[p['seam'],p['h_s']].append(p)
  assert len(stencils)==80 and len({s for s,h in stencils})==19
  assert sum(h==st['holdoutStepSeconds'] for s,h in stencils)==4
  for m in metrics[v].values():
   ps=[pose[v][i] for i in m['pose_row_ids']];assert [p['slot'] for p in ps]==['minus2','minus1','old-anchor','new-anchor','plus1','plus2']
   assert ps[2]['time_s']==ps[3]['time_s'] and ps[2]['last_event_index']<=ps[3]['last_event_index'];want=calculate(ps,m['name'],m['kind'])
   for k,val in want.items():err=max(err,near(vec(m,k) if np.ndim(val) else m[k],val,2e-9))
   if m['kind']=='marker':
    base=calculate(ps,m['name'],m['kind'],'base_')
    for k in ['left','right','delta']:err=max(err,near(vec(m,'native_run_'+k),base[k],2e-9))
    for k,bk in [('native_run_velocity_gap','velocity_gap'),('native_run_left_speed','left_speed'),('native_run_right_speed','right_speed')]:err=max(err,near(m[k],base[bk],2e-9))
   if m['seam_kind']=='cut':assert m['jump_norm']<1e-10
   if m['name']=='Muzzle' and m['seam'] in st['holdoutSeamIds'] and m['h_s'] in [1/15360,1/61440]:witness.append(dict(variant=v,**{k:m[k] for k in ['row_id','seam_time_s','h_s','velocity_gap','native_run_velocity_gap']}))
  # Independent annotations from direct source Float32 keys, run duration, and same-side event index.
  for p in pose[v].values():
   side='left' if p['slot'] in ['minus2','minus1','old-anchor'] else 'right';s=p['seam_time_s'];h=p['h_s'];idx=p['last_event_index'];sc=next(x for x in profiles if x['id']==p['scenario']);c=[]
   for cycle in range(-1,math.ceil((s+2*h+c70['basePhaseSeconds'])/run_duration)+2):
    for key in sorted(set(float(t) for ts,vs,mode in clips['Run'].values() for t in ts)):c.append((key-c70['basePhaseSeconds']+cycle*run_duration,'Run-key'))
   for cycle in range(0,math.ceil((s+2*h+c70['basePhaseSeconds'])/run_duration)+2):c.append((cycle*run_duration-c70['basePhaseSeconds'],'Run-wrap'))
   if idx>=0:
    start=sc['shootTimesSeconds'][idx]
    for key in sorted(set(float(t) for ts,vs,mode in clips['Shoot'].values() for t in ts)):c.append((start+key,'Shoot-key'))
    for d,label in [(c70['overlayFadeInSeconds'],'Shoot-fade-in-end'),(shoot_duration-c70['overlayFadeOutSeconds'],'Shoot-fade-out-start'),(shoot_duration,'Shoot-end'),(report['experiment'][v],'carry-nominal-end')]:c.append((start+d,label))
   c.extend((t,'trigger-'+str(i)) for i,t in enumerate(sc['shootTimesSeconds']))
   at=[lab for t,lab in c if abs(t-s)<1e-12];close=[dict(label=lab,deltaSeconds=t-s) for t,lab in c if abs(t-s)<=recipe['nearKeyToleranceSeconds']];cross=[dict(label=lab,deltaSeconds=t-s) for t,lab in c if (s-2*h<t<s if side=='left' else s<t<s+2*h) and abs(t-s)>=1e-12];nearest=min(abs(t-s) for t,lab in c if abs(t-s)>=1e-12)
   expected=dict(anchor=at,nearAnchor=close,crossings=cross,nearestNonAnchorDistanceSeconds=nearest);assert p['boundaries']==expected,(p['row_id'],p['boundaries'],expected)
   for label in at:flags['anchor '+label]+=1
   for x in cross:flags['cross '+x['label']]+=1
   for n in ['Pelvis','FootL','FootR']:err=max(err,near(vec(p,n),vec(p,'base_'+n),2e-12))
 stats['branch']=dict(maxRecomputationResidual=err,finiteWitnesses=witness,flags=dict(flags));return dict(metricRows=960,poseRows=960,stencils=160,separateAnchorRows=320,maxResidual=err)
check('independent six-slot spatial derivatives, nativeRun baselines and source/key/wrap/fade/carry flags',branch_metrics)
def branch_pairs():
 pairs=allrows['branch-pair','paired','unpaused-branch'];assert len(pairs)==480
 for p in pairs:
  a=next(m for m in metrics['control70'].values() if (m['seam'],m['h_s'],m['kind'],m['name'])==(p['seam'],p['h_s'],p['kind'],p['name']));b=metrics['short74'][a['row_id']]
  assert p['control_time_s']==a['seam_time_s'] and p['short_time_s']==b['seam_time_s'];near(p['control_gap'],a['velocity_gap']);near(p['short_gap'],b['velocity_gap']);near(p['delta_gap'],b['velocity_gap']-a['velocity_gap']);assert p['holdout']==(p['h_s']==st['holdoutStepSeconds'])
  near(p['control_native_run_gap'],a['native_run_velocity_gap'] or 0) if a['native_run_velocity_gap'] is not None else None
 return dict(pairs=480,homologousBridgeEnds='different wall time retained; cut wall times equal')
check('branch pairs retain gap signs, h and homologous boundary times',branch_pairs)
def branch_report():
 expected_keys={name:sorted(set(float(t) for ts,vs,mode in clips[name].values() for t in ts)) for name in ['Run','Shoot']};assert report['sourceKeysAssetSeconds']==expected_keys
 for v in variants:
  br=report['branch'][v];T=report['experiment'][v];expected=[]
  for sc in profiles:
   times=sc['shootTimesSeconds']
   for i,t in enumerate(times):
    active=i>0 and t-times[i-1]<shoot_duration
    rec=next(x for x in br['triggerReceipts'] if x['scenario']==sc['id'] and x['eventIndex']==i);assert rec['timeSeconds']==t and rec['afterCarryActive']==active
    if active:
     assert rec['jumpM']<1e-12
     if (i==0 or times[i-1]!=t) and (i+1==len(times) or times[i+1]!=t):expected.append((sc['id']+'-cut-'+str(i),'cut',t))
     if i+1==len(times) or times[i+1]>t+T+recipe['seamEpsilonSeconds']:expected.append((sc['id']+'-bridge-end-'+str(i),'bridge-end',t+T))
  assert [(x['id'],x['kind'],x['timeSeconds']) for x in br['seams']]==expected and len(expected)==19
  for summary in br['summary']:
   ms=[m for m in metrics[v].values() if m['seam']==summary['seamId']];finest=[m for m in ms if m['h_s']==1/15360];assert len(finest)==6
   for f,m in zip(summary['finest'],finest):
    for k,mk in [('jump','jump_norm'),('leftSpeed','left_speed'),('rightSpeed','right_speed'),('velocityGap','velocity_gap')]:near(f[k],m[mk],1e-12)
   series=[m for m in ms if m['name']=='Muzzle'];assert len(summary['muzzleHSeries'])==len(series)
   for a,b in zip(summary['muzzleHSeries'],series):assert a['h']==b['h_s'];near(a['gap'],b['velocity_gap'],1e-12)
 return dict(triggerReceipts=46,independentlySelectedSeams=38,summaryEntries=38,sourceKeys='direct binary Float32 key times',holdout='finer h retained, estimator h fixed')
check('independently selected carried seams, explicit skip semantics and branch report summaries',branch_report)

def trace_audit():
 err=collections.defaultdict(float);maxw=None;sums=[]
 for key,rr in by.items():
  assert [x['sample_id'] for x in rr]==list(range(len(rr)));reset=0
  for x in rr:
   if x['epoch']==1 and x['sample_kind']=='command-after' and x['time_s']==1.8:reset=x['character_clock_s']
   if x['state']=='disposed':assert x['angle_rad'] is None and x['actual_world_matrix'] is None and x['helper_mixers']==0;continue
   assert x['helper_mixers']==2 and x['reference_mixers']==0 and x['character_action_count']==3 and x['effect_action_count']==1
   mm=metrics_fn(x['actual_world_matrix'],x['native_world_matrix'])
   for k,val in mm.items():err[k]=max(err[k],near(val,x[k],2e-12))
   rt=(.12+x['character_clock_s']-reset)%run_duration;native,qq=oracle_matrix(rt,x['shot_age_s'],x['shot_weight']);res=residual(native,mat(x['native_world_matrix']))
   if res>err['rawGLB_native_FK']:maxw={k:x[k] for k in ['variant','scenario','sample_id','time_s','sample_kind','shot_age_s','shot_weight']};maxw['residual']=res
   err['rawGLB_native_FK']=max(err['rawGLB_native_FK'],res)
   err['rawGLB_native_quaternions']=max(err['rawGLB_native_quaternions'],max(min(residual(a,b),residual(a,-np.array(b))) for a,b in zip(qq,x['native_arm_quaternions'])))
   age=x['shot_age_s'];active=x['shot_active'];assert x['source_aim_window_annotation']==(active and .13<=age<.38) and x['source_aim_to_fire_annotation']==(active and .13<=age<.18) and x['source_flash_age_annotation']==(active and .18<=age<.38)
   if x['source_fire_age_delta_s'] is not None:near(x['source_fire_age_delta_s'],age-.18,1e-15)
   if x['profile_type']=='unpaused-shoot-stream':assert not x['actual_fx_visible'] and x['actual_fx_count']==0
   if not x['carry_active']:assert x['angle_rad']==0 and x['tip_gap_m']==0
  valid=[x for x in rr if x['state']!='disposed'];sa=next(s for s in report['aim']['summaries'] if (s['variant'],s['scenario'])==key);assert len(rr)==sa['rows']
  for field,label in [('angle_rad','maxAngle'),('socket_gap_m','maxSocket'),('tip_gap_m','maxTip')]:
   w=max(valid,key=lambda x:x[field]);near(w[field],sa[label]['value'],1e-12);assert all(w[k]==sa[label][k] for k in ['sample_id','sample_kind','time_s'])
  for label,pred in [('sourceAimToFire',lambda x:x['source_aim_to_fire_annotation']),('sourceFlashAgeWindow',lambda x:x['source_flash_age_annotation']),('actualManualFx',lambda x:x['actual_fx_visible']),('outsideBridge',lambda x:not x['carry_active'])]:
   sub=[x for x in valid if pred(x)];assert len(sub)==sa[label]['rows'];near(max([x['angle_rad'] for x in sub]+[0]),sa[label]['maxAngleRad'],1e-12);near(max([x['tip_gap_m'] for x in sub]+[0]),sa[label]['maxTipM'],1e-12)
  sums.append(dict(variant=key[0],scenario=key[1],population=rr[0]['profile_type'],rows=len(valid),manualFx=sum(x['actual_fx_visible'] for x in valid),sourceAimToFire=sum(x['source_aim_to_fire_annotation'] for x in valid),sourceFlashAge=sum(x['source_flash_age_annotation'] for x in valid)))
 assert err['rawGLB_native_FK']<2e-7 and err['rawGLB_native_quaternions']<1e-7
 stats['trace']=dict(maxResiduals=dict(err),nativeOracleMaxWitness=maxw,summaries=sums);return dict(rows=len(rows),liveRows=7682,maxResiduals=dict(err),nativeOracle='independent raw GLB binary sampling/FK; known tinyweight residual retained')
# Preserve independently defined metric utility before using the name for row maps.
check('native angles, sockets, diagnostic tips and distinct sourceAGE/manualFX population summaries',trace_audit)
def cues_grid():
 want=[];ages=[('aim-start',.13),('fire',.18),('aim-end',.38),('flash-start',.18),('flash-end',.38),('nominal-preview-end',.6),('actual-clip-end',shoot_duration)];nearPairs=0
 for v in variants:
  for sc in profiles:
   times=sc['shootTimesSeconds'];end=times[-1]+shoot_duration+cfg71['tailAfterActualClipSeconds'];grid={0.,end};uniform=set();i=0
   while i*cfg71['denseStepSeconds']<=end:uniform.add(i*cfg71['denseStepSeconds']);i+=1
   grid.update(uniform);cues=[]
   for i,t in enumerate(times):
    nxt=times[i+1] if i+1<len(times) else None
    for name,age in ages:
     at=t+age;delta=at-nxt if nxt is not None else None;tie=delta is not None and abs(delta)<=cfg71['timeTieToleranceSeconds'];cue=dict(variant=v,scenario=sc['id'],event_index=i,cue=name,source_age_s=age,scheduled_time_s=at,next_trigger_s=nxt,delta_to_next_s=delta,status='TIE_NOT_DISPATCHED' if tie else 'REACHABLE_ANNOTATION_ONLY' if nxt is None or at<nxt else 'SUPERSEDED_BEFORE_CUE',tie_kind=('EXACT_DOUBLE' if at==nxt else 'NEAR_EQUAL_DOUBLE') if tie else '',dispatched=False);want.append(cue);cues.append(cue)
     grid.update(x for x in [at-cfg71['boundaryOffsetSeconds'],at,at+cfg71['boundaryOffsetSeconds']] if 0<=x<=end)
    for dur in [.08,.12]:
     at=t+dur;grid.update(x for x in [at-cfg71['boundaryOffsetSeconds'],at,at+cfg71['boundaryOffsetSeconds']] if 0<=x<=end)
    grid.update(x for x in [t-cfg71['boundaryOffsetSeconds'],t,t+cfg71['boundaryOffsetSeconds']] if 0<=x<=end)
   rr=by[v,sc['id']];samples=[x for x in rr if x['sample_kind']=='sample'];assert [x['time_s'] for x in samples]==sorted(grid),(v,sc['id'])
   for x in rr:
    assert x['uniform_grid_sample']==(x['sample_kind']=='sample' and x['time_s'] in uniform)
    exact=[a for a in cues if a['scheduled_time_s']==x['time_s']];assert x['exact_scheduled_cues']==exact
   gg=sorted(grid);nearPairs+=sum(0<b-a<=1e-12 for a,b in zip(gg,gg[1:]))
  got=allrows['cue',v,'source-age-annotation'];assert got==[x for x in want if x['variant']==v]
  eq=[x for x in by[v,'equal-time'] if x['time_s']==.55 and x['sample_kind']=='command-after'];assert len(eq)==2 and eq[1]['shot_count']==eq[0]['shot_count']+1
 stats['cues']=dict(count=len(want),statusCounts=dict(collections.Counter(x['status'] for x in want)),ties=[x for x in want if x['tie_kind']],distinctNearDoubleGridPairs=nearPairs);return stats['cues']
check('independent exact-double dense grid, cue ledger and ordered equal-time commands',cues_grid)
def paired_trajectory():
 err=0;trs=[]
 for pop in ['unpaused-shoot-stream','manual-wall-paused']:
  aa=allrows['trace','control70',pop];bb=allrows['trace','short74',pop];pp=iter(allrows['trajectory','paired',pop]);assert len(aa)==len(bb)
  for a,b in zip(aa,bb):
   for k in ['scenario','sample_id','sample_kind','event_index','time_s','epoch','paused','state','character_clock_s','fx_clock_s']:assert a[k]==b[k],k
   if a['state']=='disposed':continue
   p=next(pp);trs.append(p);assert p['scenario']==b['scenario'] and p['sample_id']==b['sample_id']
   expected={'Muzzle_deviation_m':np.linalg.norm(np.array(b['actual_position_m'])-a['actual_position_m']),'angle_delta_rad':b['angle_rad']-a['angle_rad'],'socket_gap_delta_m':b['socket_gap_m']-a['socket_gap_m'],'tip_gap_delta_m':b['tip_gap_m']-a['tip_gap_m']}
   for n in ['Pelvis','FootL','FootR']:
    expected[n+'_deviation_m']=np.linalg.norm(np.array(b['protected_markers_m'][n])-a['protected_markers_m'][n]);assert expected[n+'_deviation_m']<1e-12
   for j,n in enumerate(['ArmR','ForearmR']):expected[n+'_deviation_rad']=np.linalg.norm(rot(b['actual_arm_quaternions'][j],a['actual_arm_quaternions'][j]))
   for k,val in expected.items():err=max(err,near(p[k],val,2e-12))
   assert a['native_world_matrix']==b['native_world_matrix'] and a['native_arm_quaternions']==b['native_arm_quaternions']
  assert next(pp,None) is None
 assert len(trs)==3841;stats['trajectories']=dict(rows=len(trs),maxResidual=err);return stats['trajectories']
check('same-time paired trajectories, protected body/native reference and global clocks',paired_trajectory)
def rates_summary():
 allrates=[];witnesses=[];maxerr=0
 for v in variants:
  for sc in profiles:
   rr=[x for x in by[v,sc['id']] if x['uniform_grid_sample']];want=[]
   for a,b in zip(rr,rr[1:]):
    dt=b['time_s']-a['time_s'];assert dt>0 and abs(dt-1/240)<1e-12
    got=next(x for x in allrows['rate',v,'unpaused-fixed-grid'] if x['scenario']==sc['id'] and x['from_sample_id']==a['sample_id'] and x['to_sample_id']==b['sample_id']);want.append(got)
    assert got['delta_t_s']==dt and got['from_time_s']==a['time_s'] and got['time_s']==b['time_s'];assert got['command_crossings']==[t for t in sc['shootTimesSeconds'] if a['time_s']<t<=b['time_s']]
    for key,f in [('socket_rate_m_s','actual_position_m'),('native_socket_rate_m_s','native_position_m')]:maxerr=max(maxerr,near(got[key],np.linalg.norm(np.array(b[f])-a[f])/dt,2e-12))
    for j,n in enumerate(['ArmR','ForearmR']):maxerr=max(maxerr,near(got[n+'_configuration_rate_rad_s'],np.linalg.norm(rot(b['actual_arm_quaternions'][j],a['actual_arm_quaternions'][j]))/dt,2e-12))
   allrates+=want;pr=next(p for p in report['pairedUnpaused'] if p['scenario']==sc['id']);side=pr[v];live=by[v,sc['id']];assert side['rateIntervals']==len(want) and side['denseRows']==len(live)
   for label,field,sub in [('maxAngleRad','angle_rad',live),('maxSocketGapM','socket_gap_m',live),('maxTipGapM','tip_gap_m',live),('maxSocketRateMPerS','socket_rate_m_s',want),('maxArmRConfigurationRateRadPerS','ArmR_configuration_rate_rad_s',want),('maxForearmRConfigurationRateRadPerS','ForearmR_configuration_rate_rad_s',want)]:
    w=max(sub,key=lambda x:x[field]);receipt=side[label];near(receipt['value'],w[field],1e-12);assert receipt['recordId']==w.get('rate_id',w.get('sample_id')) and receipt['timeSeconds']==w['time_s'];assert receipt['deltaSeconds']==w.get('delta_t_s');witnesses.append(dict(variant=v,measure=label,**receipt))
 for p in report['pairedUnpaused']:
  for k,d in p['deltaShortMinusControl'].items():near(d,p['short74'][k]['value']-p['control70'][k]['value'],1e-12)
  tr=allrows['trajectory','paired','unpaused-shoot-stream'];w=max([t for t in tr if t['scenario']==p['scenario']],key=lambda t:t['Muzzle_deviation_m']);assert p['maxTrajectoryDifferenceM']['recordId']==w['sample_id'];near(p['maxTrajectoryDifferenceM']['value'],w['Muzzle_deviation_m'],1e-12)
 assert len(allrates)==5346
 stats['rates']=dict(intervals=len(allrates),maxResidual=maxerr,witnesses=witnesses,excludedTinyOrCommandRowsRemainRaw=sum(not x['uniform_grid_sample'] for x in rows if x['profile_type']=='unpaused-shoot-stream'))
 return dict(intervals=len(allrates),summaryWitnesses=len(witnesses),maxResidual=maxerr,population='finite 1/240 interval configuration proxy; not instantaneous/smoothness/game speed')
check('independent fixed-grid rates, all per-profile summary witnesses and signed deltas',rates_summary)
def manual():
 witnesses=[]
 for v in variants:
  rr=by[v,'manual-pause-fx'];assert len(rr)==683
  for i,c in enumerate(cfg71['manualFixture']['commands']):
   a=next(x for x in rr if x['sample_kind']=='command-before' and x['event_index']==i);b=next(x for x in rr if x['sample_kind']=='command-after' and x['event_index']==i);assert a['time_s']==b['time_s']==c['time']
   if c['type']!='dispose':assert a['character_clock_s']==b['character_clock_s'] and a['fx_clock_s']==b['fx_clock_s']
   if c['type']=='burst':assert b['actual_fx_visible'] and b['actual_fx_count']==a['actual_fx_count']+1 and b['actual_fx_time_s']==0
   if c['type']=='reset':assert b['epoch']==1 and b['shot_count']==0 and b['actual_fx_count']==0
  held=[x for x in rr if .42<x['time_s']<.7];assert len(set(x['character_clock_s'] for x in held))==1 and len(set(x['shot_age_s'] for x in held))==1 and len(set(x['angle_rad'] for x in held))==1
  assert held[0]['actual_fx_visible'] and not held[-1]['actual_fx_visible'] and held[-1]['fx_clock_s']>held[0]['fx_clock_s'];assert sum(x['actual_fx_visible'] for x in rr)==167
  w=next(x for x in rr if x['actual_fx_visible'] and not x['source_flash_age_annotation'] and x['carry_active']);witnesses.append({k:w[k] for k in ['variant','sample_id','time_s','shot_age_s','angle_rad','source_flash_age_annotation','actual_fx_visible']})
 stats['manual']=dict(witnesses=witnesses,rows=1366,visibleFxRowsPerVariant=167);return stats['manual']
check('separate manual pause/FX expiry/reset/dispose evidence',manual)
result=dict(status='PASS_WITH_LIMITS',testedBaseCommit=st['baseCommit'],scope='Frozen ST74 finite parameter-isolation/numeric evidence only; media/plot reviewed separately',groups=groups,stats=stats,inputHashes=hashes,utilityProvenance=dict(source='04-Dev-Plan/qa/ST-22-73/reviewer/review_raw.py',sha256=pins['04-Dev-Plan/qa/ST-22-73/reviewer/review_raw.py'],reused='raw GLB STEP/LINEAR/CUBICSPLINE sampler and FK only'),limits=['No parameter search, scalar score, profile/winner/policy/runtime selection','Finite data support mixed gains and regressions; no C1/C2 or universal gain','Raw GLB native tinyweight residual preserved, not exactness','2m is a diagnostic guide, no target/range/miss/hit','Manual sourceAGE and actual FX remain separate','Model/preview DRAFT; art/contact/performance/real-device/human/G1 not verified'])
(O/'core-report.json').write_text(json.dumps(result,indent=2,default=lambda x:x.item() if isinstance(x,np.generic) else x.tolist())+'\n');print(json.dumps(dict(status=result['status'],groups=len(groups),native=stats['trace']['nativeOracleMaxWitness']),indent=2))
