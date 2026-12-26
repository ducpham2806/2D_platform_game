"""Independent ST63 encoded timeline, boundary still and sampled scene correspondence.
python verify-media.py MEDIA OUTPUT REPO REPORT_SHA [REPORT_FILE]
"""
from pathlib import Path
import json,subprocess,hashlib,math,sys,re
from PIL import Image,ImageDraw
assert len(sys.argv) in [5,6]
base,out,repo=(Path(x).resolve() for x in sys.argv[1:4]);expected=sys.argv[4]
assert re.fullmatch('[0-9a-f]{64}',expected)
assert out!=repo and repo not in out.parents;out.mkdir(parents=True,exist_ok=True)
def safe(p):
 assert not p.is_symlink() and p.resolve()!=repo and repo not in p.resolve().parents
 return p
report=base/(sys.argv[5] if len(sys.argv)==6 else 'lifecycle-render-report.json');raw=report.read_bytes();assert hashlib.sha256(raw).hexdigest()==expected
r=json.loads(raw);assert r['status']=='PASS_RENDER_MAPPING_ONLY' and not r['errors']
movie=base/r['movie']['path'];movie_hash=hashlib.sha256(movie.read_bytes()).hexdigest();assert movie_hash==r['movie']['sha256']
def run(*a):return subprocess.check_output(list(a))
s=json.loads(run('ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(movie)))['streams'][0]
assert (s['codec_name'],s['width'],s['height'],s['r_frame_rate'],int(s['nb_read_frames']))==('h264',1280,720,'60/1',676)
assert len(r['frames'])==676 and abs(float(s['duration'])-676/60)<1e-5
pts=json.loads(run('ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',str(movie)))['frames'];assert len(pts)==676
pts_error=max(abs(float(x['best_effort_timestamp_time'])-i/60) for i,x in enumerate(pts));assert pts_error<1e-5
W={'cancel':.535,'reset':.82,'dispose':1.4,'end':1.7}
def state(w,k):
 if k==0:return 'active',1,w
 if w<W['cancel']:return 'active',1,w
 if w<W['reset']:return 'cancelled',1,w
 if w<W['dispose']:return 'active',2,w-W['reset']
 return 'disposed',2,W['dispose']-W['reset']
def flash(t):return .32+.18<=t<.32+.38
mapping=['frame,video_s,segment,wall_s,view,rate,hold,control_state,lifecycle_state,control_local_s,lifecycle_local_s,control_flash,lifecycle_flash']
previous=0;max_clock_error=0
for k,(view,rate) in enumerate([('three-quarter',1),('three-quarter',.5),('side',1),('side',.5)]):
 seg=r['segments'][k];count=math.ceil(W['end']/rate*60)+1
 assert(seg['view'],seg['rate'],seg['startFrame'],seg['endFrameExclusive'],seg['frameCount'],seg['endHoldFrames'])==(view,rate,previous,previous+count+15,count+15,15)
 for i,x in enumerate(r['frames'][previous:seg['endFrameExclusive']]):
  hold=i>=count;w=W['end'] if hold else min(i/60*rate,W['end']);assert x['frame']==previous+i and abs(x['videoTime']-x['frame']/60)<1e-12 and abs(x['wallTime']-w)<1e-12 and x['hold']==hold and x['view']==view and x['rate']==rate
  for j,p in enumerate(x['panels']):
   phase,g,t=state(w,j);assert(p['state'],p['generation'])==(phase,g);assert abs(p['timeSeconds']-t)<1e-12
   max_clock_error=max(max_clock_error,abs(p['timeSeconds']-t));visible=phase=='active' and flash(p['timeSeconds']);assert p['flashVisible']==visible and p['fx']['visible']==visible
   assert p['resources']['visibleActorCount']==int(phase!='disposed') and p['resources']['visibleMountCount']==int(visible)
  mapping.append(','.join(map(str,[x['frame'],x['videoTime'],k,w,view,rate,int(hold),*[p['state'] for p in x['panels']],*[p['timeSeconds'] for p in x['panels']],*[int(p['flashVisible']) for p in x['panels']]])))
 previous=seg['endFrameExclusive']
assert previous==676
eps=1/1920;c,z,d=W['cancel'],W['reset'],W['dispose']
expected_stills=[('start',0),('carry',.36),('fire',.5),('burst-before-cancel',.5+1/30),('cancel-before',c-eps),('cancel',c),('cancel-after',c+eps),('cancelled-live-base',.62),('reset-before',z-eps),('reset',z),('reset-after',z+eps),('replay-fire-before',z+.5-eps),('replay-fire',1.32),('replay-burst',z+.5+1/30),('dispose-before',d-eps),('dispose',d),('dispose-after',d+eps),('end',W['end'])]
assert len(r['samples'])==18
samples={x['id']:x for x in r['samples']};stills=[]
for id,w in expected_stills:
 x=samples[id];view='side' if id in ['carry','cancel-before','cancel','cancel-after','cancelled-live-base'] else 'three-quarter'
 assert abs(x['wallTime']-w)<1e-12 and x['view']==view and x['rate']==1 and not x['hold'] and x['path']=='frames/'+id+'.png'
 p=base/x['path'];assert Image.open(p).size==(1280,720)
 stills.append({'id':id,'wallTimeS':x['wallTime'],'rightLocalS':x['panels'][1]['timeSeconds'],'rightState':x['panels'][1]['state'],'rightFlash':x['panels'][1]['flashVisible'],'path':x['path'],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
def decode(n,p):subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(movie),'-vf',f'select=eq(n\\,{n})','-frames:v','1',str(safe(p))])
def ssim(a,b):
 # Right-side scene only; excludes labels/HUD and independent left control.
 p=subprocess.run(['ffmpeg','-hide_banner','-i',str(a),'-i',str(b),'-filter_complex','[0:v]crop=640:470:640:105,format=gray[a];[1:v]crop=640:470:640:105,format=gray[b];[a][b]ssim','-f','null','-'],capture_output=True,text=True,check=True)
 return float(re.search(r'All:([0-9.]+)',p.stderr).group(1))
crosschecks=[]
targets=[('side','cancel','cancel-before'),('three-quarter','reset','reset-before'),('three-quarter','replay-burst','dispose'),('three-quarter','dispose','dispose-before')]
for rate,label in [(1,'1x'),(.5,'05x')]:
 for view,id,alternate in targets:
  seg=next(x for x in r['segments'] if x['view']==view and x['rate']==rate);frames=r['frames'][seg['startFrame']:seg['endFrameExclusive']]
  target=samples[id]
  sample=next(x for x in frames if x['wallTime']>=target['wallTime']) if id in ['cancel','reset','dispose'] else min(frames,key=lambda x:abs(x['wallTime']-target['wallTime']))
  wrong=min(frames,key=lambda x:abs(x['wallTime']-samples[alternate]['wallTime']))
  # Before-boundary alternate must really be before the boundary at this rate.
  if alternate.endswith('-before'):wrong=max((x for x in frames if x['wallTime']<target['wallTime']),key=lambda x:x['wallTime'])
  pa=out/f'decoded-{id}-{label}.png';pb=out/f'control-{id}-{alternate}-{label}.png';decode(sample['frame'],pa);decode(wrong['frame'],pb)
  correct=ssim(pa,base/target['path']);different=ssim(pb,base/target['path']);assert 0<=correct<=1 and correct>different,(id,rate,correct,different)
  crosschecks.append({'stillId':id,'view':view,'rate':rate,'decodedFrame':sample['frame'],'decodedWallTimeS':sample['wallTime'],'stillWallTimeS':target['wallTime'],'deltaTimeS':sample['wallTime']-target['wallTime'],'rightState':sample['panels'][1]['state'],'ssimToStill':correct,'controlFrame':wrong['frame'],'controlWallTimeS':wrong['wallTime'],'controlSsimToStill':different,'files':[pa.name,pb.name],'method':'Right viewport scene luma640×470 at640,105, excluding HUD and left control. Boundary sample first at/after; replay burst nearest. Finite correspondence only, not image quality or continuous motion.'})
seg=next(x for x in r['segments'] if x['view']=='three-quarter' and x['rate']==.5);frames=r['frames'][seg['startFrame']:seg['endFrameExclusive']]
times=[0,.24,.32,.36,.5,.5+1/30,.535,.62,.82-eps,.82,.82+eps,1.32,.82+.5+1/30,1.4-eps,1.4,1.7]
sequence=[];sheet=Image.new('RGB',(1920,1160),(8,21,30));draw=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 if t in [z-eps,d-eps]:x=max((x for x in frames if x['wallTime']<(z if t==z-eps else d)),key=lambda x:x['wallTime'])
 elif t in [.535,.82,.82+eps,1.32,1.4]:x=next(x for x in frames if x['wallTime']>=t)
 else:x=min(frames,key=lambda x:abs(x['wallTime']-t))
 p=out/f'.decoded-cell-{i:02}.png';decode(x['frame'],p)
 im=Image.open(p).convert('RGB').resize((480,270));xy=((i%4)*480,(i//4)*290);sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"cell{i} / frame{x['frame']} / wall{x['wallTime']:.5f} / {x['panels'][1]['state']}",fill='white');p.unlink()
 sequence.append({'cell':i,'frame':x['frame'],'wallTimeS':x['wallTime'],'rightLocalS':x['panels'][1]['timeSeconds'],'rightGeneration':x['panels'][1]['generation'],'rightState':x['panels'][1]['state'],'flash':[p['flashVisible'] for p in x['panels']]})
sheet.save(safe(out/'decoded-sequence.png'))
sheet=Image.new('RGB',(1440,math.ceil(18/3)*290),(8,21,30));draw=ImageDraw.Draw(sheet)
for i,(id,_) in enumerate(expected_stills):
 x=samples[id];im=Image.open(base/x['path']).convert('RGB').resize((480,270));xy=((i%3)*480,(i//3)*290);sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"{id} / wall{x['wallTime']:.6f} / local{x['panels'][1]['timeSeconds']:.6f}",fill='white')
sheet.save(safe(out/'exact-stills.png'))
result={'status':'PASS_ENCODED_ALL_PTS_TIMELINE_STILLS_AND_SAMPLED_RIGHT_SCENE','reportSha256':expected,'movie':{'path':r['movie']['path'],'sha256':movie_hash,'codec':s['codec_name'],'width':s['width'],'height':s['height'],'fps':s['r_frame_rate'],'frames':676,'durationS':float(s['duration']),'allPtsMaxErrorS':pts_error},'maxClockMappingErrorS':max_clock_error,'segments':r['segments'],'stills':stills,'decodedCrosschecks':crosschecks,'decodedSequence':sequence,'visualReviewStatus':'Actual opened-image review required separately.','limits':['Fixed-root frozen rapid review-session lifecycle only, not a gameplay controller cancellation or resource/performance/art/G1 approval.','All PTS and report frame mapping checked; only specified decoded images are pixel evidence.','Cancel is an explicit hard cut to the same-time live base. Dispose leaves background; reset starts a fresh epoch.','Replay-fire wall1.32 maps to local0.5000000000000001s, at/after sourcefire by one floating-point step; it is not an exact-source-clock claim. Flash follows actual local clock without epsilon activation.','Scene comparison excludes HUD and the independent continuous control; no claim every pixel or continuous playback was inspected.']}
safe(out/'media-verification.json').write_text(json.dumps(result,indent=2)+'\n');safe(out/'media-timeline.csv').write_text('\n'.join(mapping)+'\n');print(json.dumps({'status':result['status'],'frames':676,'stills':18,'ptsMaxErrorS':pts_error,'SSIMchecks':len(crosschecks)},indent=2))
