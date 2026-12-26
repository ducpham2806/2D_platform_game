"""Independent encoded PTS/timeline/still/decode checks for one ST62 guided case.
python3 verify-media.py MEDIA_DIR OUT_DIR REPO EXPECTED_REPORT_SHA [REPORT_FILE]
"""
from pathlib import Path
import json,subprocess,hashlib,math,sys,re
from PIL import Image,ImageDraw
assert len(sys.argv) in [5,6]
base,out,repo=(Path(x).resolve() for x in sys.argv[1:4]);expected_sha=sys.argv[4]
assert re.fullmatch('[0-9a-f]{64}',expected_sha)
assert out!=repo and repo not in out.parents;out.mkdir(parents=True,exist_ok=True)
def safe(p):
 assert not p.is_symlink() and p.resolve()!=repo and repo not in p.resolve().parents
 return p
report=base/(sys.argv[5] if len(sys.argv)==6 else 'aim-reference-render-report.json');r=json.loads(report.read_text());assert r['status']=='PASS_RENDER_MAPPING_ONLY' and not r['errors']
assert hashlib.sha256(report.read_bytes()).hexdigest()==expected_sha
case=r['caseName'];assert case in ['default','rapid']
movie=base/r['movie']['path'];digest=hashlib.sha256(movie.read_bytes()).hexdigest();assert digest==r['movie']['sha256']
def probe(p):return json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(p)]))['streams'][0]
s=probe(movie);nframes=len(r['frames']);assert(s['codec_name'],s['width'],s['height'],s['r_frame_rate'],int(s['nb_read_frames']))==('h264',1280,720,'60/1',nframes);assert abs(float(s['duration'])-nframes/60)<1e-5
pts=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',str(movie)]))['frames'];assert len(pts)==nframes
max_pts_error=max(abs(float(x['best_effort_timestamp_time'])-i/60) for i,x in enumerate(pts));assert max_pts_error<1e-5
cfg=r['info']['scenario'];pre,post=(cfg[x] for x in ['preRollSeconds','postHoldSeconds']);duration=r['info']['shootDuration'];fire=r['settings']['fireTimeSeconds'];flash_end=r['settings']['flashEndSeconds']
requests=[{'id':chr(65+i),'time':t} for i,t in enumerate([.24,.44] if case=='default' else [.24,.28,.32])]
assert cfg['requests']==requests and cfg['modes']==['velocity-carry','tapered-velocity-carry']
bridge=cfg['bridgeDurationSeconds'];assert bridge==.12 and cfg['captureStepSeconds']==1/15360 and r['settings']['aimWindowStartSeconds']==.13
shots=[]
for i,q in enumerate(requests):
 start=q['time'];end=start+duration;effective=min(end,requests[i+1]['time']) if i+1<len(requests) else end
 shots.append({'id':q['id'],'start':start,'end':end,'effectiveEnd':effective,'fire':start+fire,'flashEnd':start+flash_end,'allowed':start+fire<effective})
end=max(max(x['effectiveEnd'] for x in shots),r['info']['events'][0]['targetEndElapsedSeconds'])+post;total=pre+end
assert abs(r['info']['sequenceEnd']-end)<1e-12 and abs(r['info']['sequenceDuration']-total)<1e-12
previous=0;segments=[];mapping=['frame,video_time_s,segment,sequence_time_s,elapsed_from_fade_s,view,rate,end_hold,constant_active,taper3_active,constant_flash,taper3_flash']
for k,(view,rate) in enumerate([('three-quarter',1),('three-quarter',.5),('side',1),('side',.5)]):
 seg=r['segments'][k];count=math.ceil(total/rate*60)+1;assert(seg['view'],seg['rate'],seg['startFrame'],seg['frameCount'],seg['endHoldFrames'],seg['endFrameExclusive'])==(view,rate,previous,count+15,15,previous+count+15)
 for i,x in enumerate(r['frames'][previous:seg['endFrameExclusive']]):
  seq=total if i>=count else min(i/60*rate,total);t=seq-pre
  assert x['frame']==previous+i and abs(x['videoTime']-x['frame']/60)<1e-12 and abs(x['sequenceTime']-seq)<1e-12 and abs(x['elapsedFromFade']-t)<1e-12 and x['hold']==(i>=count)
  assert x['view']==view and x['rate']==rate and len(x['panels'])==2
  active=next((q for q in reversed(shots) if q['start']<=t<q['effectiveEnd']),None)
  visible=bool(active and active['allowed'] and active['fire']<=t<min(active['flashEnd'],active['effectiveEnd']))
  for p,mode in zip(x['panels'],cfg['modes']):
   assert p['policy']=='restart' and p['carryMode']==mode and p['activeId']==(active['id'] if active else None) and p['selectedActorId']==p['activeId']
   assert p['flashVisible']==visible and p['fx']['visible']==visible
   assert sum(a['visible'] for a in p['actorStates'])==1 and sum(a['mountVisible'] for a in p['actorStates'])==int(visible)
  mapping.append(','.join(map(str,[x['frame'],x['videoTime'],k,seq,t,view,rate,int(x['hold']),*[p['activeId'] or 'base' for p in x['panels']],*[int(p['flashVisible']) for p in x['panels']]])))
 segments.append(seg);previous=seg['endFrameExclusive']
assert previous==nframes and nframes==(548 if case=='default' else 506)
samples={x['id']:x for x in r['samples']};assert len(samples)==(19 if case=='default' else 22)
a,last=shots[0],shots[-1];eps=1/1920;cut=last['start'];bridge_end=cut+bridge
expected=[('pre-roll-start',-pre,'three-quarter'),('first-start',a['start'],'three-quarter')]
for q in shots[1:]:expected.extend([('cut-'+q['id']+'-before',q['start']-eps,'side'),('cut-'+q['id'],q['start'],'side'),('cut-'+q['id']+'-after',q['start']+eps,'side')])
expected.extend([('last-bridge-quarter',cut+bridge/4,'side'),('last-bridge-mid',cut+bridge/2,'side'),('base-plant',r['info']['events'][0]['plantElapsedSeconds'],'three-quarter'),('last-bridge-end-before',bridge_end-eps,'side'),('last-bridge-end',bridge_end,'side'),('last-aim-start',cut+r['settings']['aimWindowStartSeconds'],'three-quarter'),('last-fire-before',last['fire']-eps,'three-quarter'),('last-fire',last['fire'],'three-quarter'),('last-burst',last['fire']+1/30,'three-quarter'),('last-flash-end',last['flashEnd'],'three-quarter'),('last-shot-end',last['end'],'three-quarter'),('sequence-end',end,'three-quarter')])
if a['allowed']:expected.extend([('first-fire',a['fire'],'three-quarter'),('first-flash-before-cut',shots[1]['start']-eps,'three-quarter')])
if case=='rapid':expected.extend([('taper3-arc-vs-c0-witness',.3375,'side'),('taper3-vs-constant-witness',.36,'side')])
assert len(expected)==len(samples)
stills=[]
for id,t,view in expected:
 x=samples[id];assert abs(x['elapsedFromFade']-t)<1e-12 and x['view']==view and x['rate']==1 and not x['hold'] and x['path']=='frames/'+id+'.png'
 p=base/x['path'];im=Image.open(p);assert im.size==(1280,720)
 stills.append({'id':id,'path':x['path'],'view':view,'elapsedFromFadeS':t,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
def decode(n,p):subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(movie),'-vf',f'select=eq(n\\,{n})','-frames:v','1',str(safe(p))])
def ssim(a,b):
 cmd=['ffmpeg','-hide_banner','-i',str(a),'-i',str(b),'-filter_complex','[0:v]crop=1280:470:0:105,format=gray[a];[1:v]crop=1280:470:0:105,format=gray[b];[a][b]ssim','-f','null','-'];p=subprocess.run(cmd,capture_output=True,text=True,check=True);return float(re.search(r'All:([0-9.]+)',p.stderr).group(1))
checks=[]
targets=[('side','cut-'+q['id'],'first-start') for q in shots[1:]]+[('three-quarter','last-burst','last-flash-end')]
for rate,label in [(1,'1x'),(.5,'05x')]:
 for view,id,control in targets:
  seg=next(x for x in segments if x['view']==view and x['rate']==rate);frames=r['frames'][seg['startFrame']:seg['endFrameExclusive']];target=samples[id];control_t=samples[control]['elapsedFromFade']
  sample=next(x for x in frames if x['elapsedFromFade']>=target['elapsedFromFade']) if id.startswith('cut-') else min(frames,key=lambda x:abs(x['elapsedFromFade']-target['elapsedFromFade']))
  alternate=min(frames,key=lambda x:abs(x['elapsedFromFade']-control_t));pa=out/f'decoded-{id}-{label}.png';pb=out/f'control-{id}-{control}-{label}.png';decode(sample['frame'],pa);decode(alternate['frame'],pb)
  correct=ssim(pa,base/target['path']);different=ssim(pb,base/target['path']);assert 0<=correct<=1 and correct>different,(case,id,rate,correct,different)
  checks.append({'view':view,'rate':rate,'stillId':id,'decodedFrame':sample['frame'],'elapsedFromFadeS':sample['elapsedFromFade'],'phaseTimeDifferenceS':sample['elapsedFromFade']-target['elapsedFromFade'],'selection':'first-at-or-after-boundary' if id.startswith('cut-') else 'nearest-encoded-sample','ssimToExactStill':correct,'differentPoseControlFrame':alternate['frame'],'controlSsimToExactStill':different,'files':[pa.name,pb.name],'method':'Scene luma crop1280x470 at0,105 excludes HUD. Cut uses first encoded sample at/after boundary versus same-view initial source pose. Burst uses nearest frame versus flash-end. Correspondence evidence, not an art-quality or continuous smoothness metric.'})
seg=next(x for x in segments if x['view']=='three-quarter' and x['rate']==.5)
if case=='default':times=[-pre,0,a['start'],a['fire']-1/60,a['fire'],cut-1/120,cut,cut+bridge/4,cut+bridge/2,bridge_end,cut+.13,last['fire']-1/60,last['fire'],last['fire']+1/30,last['flashEnd'],end]
else:
 b=shots[1];times=[-pre,0,a['start'],b['start']-1/120,b['start'],b['start']+.015,cut-1/120,cut,cut+bridge/4,cut+bridge/2,bridge_end,cut+.13,last['fire']-1/60,last['fire'],last['fire']+1/30,end]
sequence=[];sheet=Image.new('RGB',(1920,1160),(8,21,30));draw=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 n=seg['startFrame']+min(max(0,round((t+pre)/.5*60)),seg['frameCount']-16);p=out/f'decoded-sequence-{i:02}.png';decode(n,p);x=r['frames'][n];sequence.append({'cell':i,'frame':n,'videoTimeS':x['videoTime'],'elapsedFromFadeS':x['elapsedFromFade'],'activeIds':[p['activeId'] for p in x['panels']],'flashVisible':[p['flashVisible'] for p in x['panels']]});im=Image.open(p).convert('RGB').resize((480,270));xy=((i%4)*480,(i//4)*290);sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"cell{i} / frame{n} / elapsed {x['elapsedFromFade']:.5f}s",fill='white');p.unlink()
sheet.save(safe(out/'decoded-threequarter-sequence.png'))
still_sheet=Image.new('RGB',(1440,math.ceil(len(expected)/3)*290),(8,21,30));draw=ImageDraw.Draw(still_sheet)
for i,(id,_,_) in enumerate(expected):
 x=samples[id];im=Image.open(base/x['path']).convert('RGB').resize((480,270));xy=((i%3)*480,(i//3)*290);still_sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"{id} / elapsed {x['elapsedFromFade']:.6f}s",fill='white')
still_sheet.save(safe(out/'exact-time-stills.png'))
result={'status':'PASS_ENCODED_METADATA_PTS_ALL_FRAME_TIMELINE_AND_SAMPLED_DECODE','case':case,'reportSha256':expected_sha,'movie':{'path':r['movie']['path'],'sha256':digest,'codec':s['codec_name'],'width':s['width'],'height':s['height'],'fps':s['r_frame_rate'],'decodedFrames':nframes,'durationS':float(s['duration']),'allFramePtsMaxErrorS':max_pts_error},'allFrameTimelineChecks':nframes,'segments':segments,'stills':stills,'decodedCrosschecks':checks,'decodedSequence':sequence,'contactSheet':'decoded-threequarter-sequence.png','exactStillSheet':'exact-time-stills.png','visualReviewStatus':'Separate opened-image observations required; script does not inspect appearance.','limits':['All encoded/report timeline timestamps checked; pixel samples are separate finite evidence.','Frozen ST61 restart schedule/global base and motion: constant carry versus power3 taper with current cyan/native amber guides. Diagnostic2m is not weapon range/target/miss.','Source-native pose restored before last aim/fire; events and effects do not inherit hidden outgoing mounts.','Current/reference guides are depth-test-disabled overlays, not occlusion/contact/target proof. Stills/sampled decode do not establish universal C1/C2/natural movement, continuous contact/collision/aim, runtime/performance/G1 acceptance.','No provider jobs, model/runtime/controller or weapon changes by reviewer.']}
safe(out/'media-verification.json').write_text(json.dumps(result)+'\n');safe(out/'media-timeline.csv').write_text('\n'.join(mapping)+'\n');print(json.dumps({'status':result['status'],'case':case,'frames':nframes,'movieSha256':digest,'PTSmaxErrorS':max_pts_error,'crosschecks':checks},indent=2))
