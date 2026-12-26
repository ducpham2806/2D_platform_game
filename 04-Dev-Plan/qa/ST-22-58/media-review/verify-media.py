"""Independent encoded metadata/PTS/timeline/sample decode checks.
python3 verify-media.py MEDIA_DIR OUT_DIR REPO EXPECTED_REPORT_SHA
No Worker/helper imports; output stays outside repo.
"""
from pathlib import Path
import json,subprocess,hashlib,math,sys,re
from PIL import Image,ImageDraw
assert len(sys.argv)==5
base,out,repo=(Path(x).resolve() for x in sys.argv[1:4]);expected_sha=sys.argv[4]
assert re.fullmatch('[0-9a-f]{64}',expected_sha)
assert out!=repo and repo not in out.parents
out.mkdir(parents=True,exist_ok=True)
def safe(p):
 assert not p.is_symlink() and p.resolve()!=repo and repo not in p.resolve().parents
 return p
report=base/'pose-carry-render-report.json';r=json.loads(report.read_text());assert r['status']=='PASS_RENDER_MAPPING_ONLY' and not r['errors']
assert hashlib.sha256(report.read_bytes()).hexdigest()==expected_sha
movie=base/r['movie']['path'];digest=hashlib.sha256(movie.read_bytes()).hexdigest();assert digest==r['movie']['sha256']
def probe(p):return json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(p)]))['streams'][0]
s=probe(movie);nframes=len(r['frames']);assert(s['codec_name'],s['width'],s['height'],s['r_frame_rate'],int(s['nb_read_frames']))==('h264',1280,720,'60/1',nframes);assert abs(float(s['duration'])-nframes/60)<1e-5
pts=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',str(movie)]))['frames'];assert len(pts)==nframes
max_pts_error=max(abs(float(x['best_effort_timestamp_time'])-i/60) for i,x in enumerate(pts));assert max_pts_error<1e-5
cfg=r['settings']['preview'];pre,fade,post=(cfg[x] for x in ['preRollSeconds','fadeSeconds','postHoldSeconds']);duration=r['info']['shootDuration'];fire=r['settings']['fireTimeSeconds'];flash_end=r['settings']['flashEndSeconds']
assert cfg['requests']==[{'id':'A','time':.24},{'id':'B','time':.44}] and cfg['modes']==['hard-restart','pose-carry']
bridge_duration=cfg['bridgeDurationSeconds'];assert bridge_duration==.12 and r['settings']['aimWindowStartSeconds']==.13
# Both modes retain the exact finite immediate-restart request schedule.
shots=[]
for i,q in enumerate(cfg['requests']):
 start=q['time'];end=start+duration;effective_end=min(end,cfg['requests'][i+1]['time']) if i+1<len(cfg['requests']) else end
 shots.append({'id':q['id'],'request':q['time'],'start':start,'end':end,'effectiveEnd':effective_end,'fire':start+fire,'flashEnd':start+flash_end})
plans=[shots,shots]
end=max(max(x['effectiveEnd'] for p in plans for x in p),r['info']['events'][0]['targetEndElapsedSeconds'])+post;total=pre+end
assert abs(r['info']['sequenceEnd']-end)<1e-12 and abs(r['info']['sequenceDuration']-total)<1e-12
previous=0;segments=[];mapping=['frame,video_time_s,segment,sequence_time_s,elapsed_from_fade_s,view,rate,end_hold,hard_active,carry_active,hard_flash,carry_flash']
for k,(view,rate) in enumerate([('three-quarter',1),('three-quarter',.5),('side',1),('side',.5)]):
 seg=r['segments'][k];count=math.ceil(total/rate*60)+1;assert(seg['view'],seg['rate'],seg['startFrame'],seg['frameCount'],seg['endHoldFrames'],seg['endFrameExclusive'])==(view,rate,previous,count+15,15,previous+count+15)
 for i,x in enumerate(r['frames'][previous:seg['endFrameExclusive']]):
  seq=total if i>=count else min(i/60*rate,total);t=seq-pre
  assert x['frame']==previous+i and abs(x['videoTime']-x['frame']/60)<1e-12 and abs(x['sequenceTime']-seq)<1e-12 and abs(x['elapsedFromFade']-t)<1e-12 and x['hold']==(i>=count)
  assert x['view']==view and x['rate']==rate and len(x['panels'])==2
  for p,mode,shots in zip(x['panels'],['hard-restart','pose-carry'],plans):
   active=next((q for q in reversed(shots) if q['start']<=t<q['effectiveEnd']),None)
   visible=bool(active and active['fire']<active['effectiveEnd'] and active['fire']<=t<min(active['flashEnd'],active['effectiveEnd']))
   assert p['policy']=='restart' and p['bridgeMode']==mode and p['activeId']==(active['id'] if active else None) and p['selectedActorId']==p['activeId']
   assert p['flashVisible']==visible and p['fx']['visible']==visible
   assert sum(a['visible'] for a in p['actorStates'])==1 and sum(a['mountVisible'] for a in p['actorStates'])==int(visible)
  mapping.append(','.join(map(str,[x['frame'],x['videoTime'],k,seq,t,view,rate,int(x['hold']),*[p['activeId'] or 'base' for p in x['panels']],*[int(p['flashVisible']) for p in x['panels']]])))
 segments.append(seg);previous=seg['endFrameExclusive']
assert previous==nframes
samples={x['id']:x for x in r['samples']};assert len(samples)==19
a,b=plans[0];eps=1/1920;bridge_end=b['start']+bridge_duration
expected=[('pre-roll-start',-pre,'three-quarter'),('first-start',a['start'],'three-quarter'),('first-fire-before',a['fire']-eps,'three-quarter'),('first-fire',a['fire'],'three-quarter'),('replacement-before',b['start']-eps,'side'),('replacement',b['start'],'side'),('replacement-after',b['start']+eps,'side'),('bridge-quarter',b['start']+bridge_duration/4,'side'),('bridge-mid',b['start']+bridge_duration/2,'side'),('base-plant',r['info']['events'][0]['plantElapsedSeconds'],'three-quarter'),('bridge-end-before',bridge_end-eps,'side'),('bridge-end',bridge_end,'side'),('second-aim-start',b['start']+r['settings']['aimWindowStartSeconds'],'three-quarter'),('second-fire-before',b['fire']-eps,'three-quarter'),('second-fire',b['fire'],'three-quarter'),('second-burst',b['fire']+1/30,'three-quarter'),('second-flash-end',b['flashEnd'],'three-quarter'),('second-end',b['end'],'three-quarter'),('sequence-end',end,'three-quarter')]
stills=[]
for id,t,view in expected:
 x=samples[id];assert abs(x['elapsedFromFade']-t)<1e-12 and x['view']==view and x['rate']==1 and x['hold']==False and x['path']=='frames/'+id+'.png'
 p=base/x['path'];pr=probe(p);assert(pr['width'],pr['height'])==(1280,720)
 stills.append({'id':id,'path':x['path'],'view':view,'elapsedFromFadeS':t,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
def decode(n,p):subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(movie),'-vf',f'select=eq(n\\,{n})','-frames:v','1',str(safe(p))])
def ssim(a,b):
 cmd=['ffmpeg','-hide_banner','-i',str(a),'-i',str(b),'-filter_complex','[0:v]crop=1280:470:0:105,format=gray[a];[1:v]crop=1280:470:0:105,format=gray[b];[a][b]ssim','-f','null','-'];p=subprocess.run(cmd,capture_output=True,text=True,check=True);return float(re.search(r'All:([0-9.]+)',p.stderr).group(1))
checks=[]
for rate,label in [(1,'1x'),(.5,'05x')]:
 for view,id,control in [('side','replacement','first-fire'),('three-quarter','second-burst','second-flash-end')]:
  seg=next(x for x in segments if x['view']==view and x['rate']==rate);frames=r['frames'][seg['startFrame']:seg['endFrameExclusive']];target=samples[id];control_t=samples[control]['elapsedFromFade']
  # A replacement is discontinuous: its nearest encoded frame may be from before
  # the cut. Compare the first frame on the same side of the boundary instead.
  sample=next(x for x in frames if x['elapsedFromFade']>=target['elapsedFromFade']) if id=='replacement' else min(frames,key=lambda x:abs(x['elapsedFromFade']-target['elapsedFromFade']))
  alternate=min(frames,key=lambda x:abs(x['elapsedFromFade']-control_t))
  pa=out/f'decoded-{id}-{label}.png';pb=out/f'decoded-{control}-{label}.png';decode(sample['frame'],pa);decode(alternate['frame'],pb)
  correct=ssim(pa,base/target['path']);different=ssim(pb,base/target['path']);assert 0<=correct<=1 and correct>different,(id,rate,correct,different)
  checks.append({'view':view,'rate':rate,'stillId':id,'decodedFrame':sample['frame'],'elapsedFromFadeS':sample['elapsedFromFade'],'phaseTimeDifferenceS':sample['elapsedFromFade']-target['elapsedFromFade'],'selection':'first-at-or-after-boundary' if id=='replacement' else 'nearest-encoded-sample','ssimToExactStill':correct,'differentPoseControlFrame':alternate['frame'],'controlSsimToExactStill':different,'files':[pa.name,pb.name],'method':'Scene luma crop1280x470 at0,105 excludes HUD. Replacement uses first encoded sample at/after the discontinuous boundary, compared against old first-fire pose. Burst uses nearest sample versus flash-end. This is correspondence evidence, not an art-quality metric.'})
seg=next(x for x in segments if x['view']=='three-quarter' and x['rate']==.5)
times=[-pre,0,a['start'],a['fire']-1/60,a['fire'],b['start']-1/120,b['start'],b['start']+bridge_duration/4,b['start']+bridge_duration/2,bridge_end,b['start']+.13,b['fire']-1/60,b['fire'],b['fire']+1/30,b['flashEnd'],end]
sequence=[];sheet=Image.new('RGB',(1920,1160),(8,21,30));draw=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 n=seg['startFrame']+min(max(0,round((t+pre)/.5*60)),seg['frameCount']-16);p=out/f'decoded-sequence-{i:02}.png';decode(n,p);x=r['frames'][n];sequence.append({'cell':i,'frame':n,'videoTimeS':x['videoTime'],'elapsedFromFadeS':x['elapsedFromFade'],'activeIds':[p['activeId'] for p in x['panels']],'flashVisible':[p['flashVisible'] for p in x['panels']]});im=Image.open(p).convert('RGB').resize((480,270));xy=((i%4)*480,(i//4)*290);sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"cell{i} / frame{n} / elapsed {x['elapsedFromFade']:.5f}s",fill='white');p.unlink()
sheet.save(safe(out/'decoded-threequarter-sequence.png'))
still_sheet=Image.new('RGB',(1440,math.ceil(len(expected)/3)*290),(8,21,30));draw=ImageDraw.Draw(still_sheet)
for i,(id,_,_) in enumerate(expected):
 x=samples[id];im=Image.open(base/x['path']).convert('RGB').resize((480,270));xy=((i%3)*480,(i//3)*290);still_sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"{id} / elapsed {x['elapsedFromFade']:.6f}s",fill='white')
still_sheet.save(safe(out/'exact-time-stills.png'))
result={'status':'PASS_ENCODED_METADATA_PTS_ALL_FRAME_TIMELINE_AND_SAMPLED_DECODE','reportSha256':expected_sha,'movie':{'path':r['movie']['path'],'sha256':digest,'codec':s['codec_name'],'width':s['width'],'height':s['height'],'fps':s['r_frame_rate'],'decodedFrames':nframes,'durationS':float(s['duration']),'allFramePtsMaxErrorS':max_pts_error},'allFrameTimelineChecks':nframes,'segments':segments,'stills':stills,'decodedCrosschecks':checks,'decodedSequence':sequence,'contactSheet':'decoded-threequarter-sequence.png','exactStillSheet':'exact-time-stills.png','visualReviewStatus':'Separate image observations required; script does not inspect appearance.','limits':['All encoded and declared timeline timestamps checked; decoded images sampled separately.','Both panels use the same immediate-restart schedule and global base, comparing hard cut and finite local pose carry.','Both modes cut the old flash and fire B at0.62s. Candidate carries outgoing arm pose for0.12s; C0 only, velocity/C1 and gameplay cadence unaccepted.','Nineteen exact stills and16decoded sequence samples are not continuous animation, velocity/C1, contact/collision/art/G1 acceptance.','No provider jobs, model/runtime, damage/projectile/audio or full-state cancellation changes.']}
safe(out/'media-verification.json').write_text(json.dumps(result)+'\n');safe(out/'media-timeline.csv').write_text('\n'.join(mapping)+'\n');print(json.dumps({'status':result['status'],'frames':nframes,'movieSha256':digest,'PTSmaxErrorS':max_pts_error,'decode':checks},indent=2))
