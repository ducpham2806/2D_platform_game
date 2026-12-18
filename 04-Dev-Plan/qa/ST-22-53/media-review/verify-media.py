"""Independent encoded metadata, all-frame timeline/PTS and sampled decode review.
python3 verify-media.py MEDIA_DIR OUT_DIR REPO (OUT outside REPO). Uses ffmpeg/ffprobe/Pillow; no installations/source writes.
"""
from pathlib import Path
import json,subprocess,hashlib,math,sys,re
from PIL import Image,ImageDraw
assert len(sys.argv)==4
base,out,repo=(Path(x).resolve() for x in sys.argv[1:]);assert out!=repo and repo not in out.parents
out.mkdir(parents=True,exist_ok=True)
r=json.loads((base/'plant-render-report.json').read_text());assert r['status']=='PASS_RENDER_MAPPING_ONLY' and not r['errors']
movie=base/r['movie']['path'];digest=hashlib.sha256(movie.read_bytes()).hexdigest();assert digest==r['movie']['sha256']=='32a1058229569f17e114a88cf20a0a4395659df1cf07113a36e85923edbc8082'
def probe(path):return json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(path)]))['streams'][0]
s=probe(movie);assert(s['codec_name'],s['width'],s['height'],s['r_frame_rate'],int(s['nb_read_frames']))==('h264',960,540,'60/1',680);assert abs(float(s['duration'])-680/60)<1e-5
pts=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',str(movie)]))['frames'];assert len(pts)==680
max_pts_error=max(abs(float(x['best_effort_timestamp_time'])-i/60) for i,x in enumerate(pts));assert max_pts_error<1e-5
f,l,idle,total=(r['info'][k] for k in ['fallDuration','landDuration','idleHoldDuration','sequenceDuration']);assert idle==.3 and total==f+l+idle
plant=r['info']['packedPlantTimeSeconds'];assert plant>0 and plant<l
previous=0;segments=[];mapping=['frame,video_time_s,segment,sequence_time_s,view,rate,end_hold,clip,clip_time_s']
for k,(view,rate) in enumerate([('three-quarter',1),('three-quarter',.5),('side',1),('side',.5)]):
 seg=r['segments'][k];count=math.ceil(total/rate*60)+1;assert(seg['view'],seg['rate'],seg['startFrame'],seg['frameCount'],seg['endHoldFrames'],seg['endFrameExclusive'])==(view,rate,previous,count+15,15,previous+count+15)
 for i,x in enumerate(r['frames'][previous:seg['endFrameExclusive']]):
  t=total if i>=count else min(i/60*rate,total);clip='Fall' if t<f else 'Land' if t<f+l else 'Idle';ct=t if clip=='Fall' else t-f if clip=='Land' else 0
  assert x['frame']==previous+i and abs(x['videoTime']-x['frame']/60)<1e-12 and abs(x['time']-t)<1e-12 and x['hold']==(i>=count)
  assert x['landStage']==(('target-lock' if ct>=plant else 'air-recenter') if clip=='Land' else None)
  assert x['clip']==clip and abs(x['clipTime']-ct)<1e-12 and abs(x['clipElapsed']-ct)<1e-12 and x['displayOffset']==[0,0,0]
  mapping.append(','.join(map(str,[x['frame'],x['videoTime'],k,t,view,rate,int(x['hold']),clip,ct])))
 segments.append(seg);previous=seg['endFrameExclusive']
assert previous==680
stills=[]
for x in r['samples']:
 p=base/x['path'];pr=probe(p);assert(pr['width'],pr['height'])==(960,540)
 stills.append({'id':x['id'],'path':x['path'],'view':x['view'],'sequenceTimeS':x['time'],'clip':x['clip'],'clipTimeS':x['clipTime'],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
assert len(stills)==12

def decode(n,p):subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(movie),'-vf',f'select=eq(n\\,{n})','-frames:v','1',str(p)])
def ssim(a,b):
 cmd=['ffmpeg','-hide_banner','-i',str(a),'-i',str(b),'-filter_complex','[0:v]crop=960:360:0:75,format=gray[a];[1:v]crop=960:360:0:75,format=gray[b];[a][b]ssim','-f','null','-'];p=subprocess.run(cmd,capture_output=True,text=True,check=True);return float(re.search(r'All:([0-9.]+)',p.stderr).group(1))
checks=[]
for rate,label in[(1,'1x'),(.5,'05x')]:
 seg=next(x for x in segments if x['view']=='side' and x['rate']==rate);frames=r['frames'][seg['startFrame']:seg['endFrameExclusive']]
 target=(plant+l)/2
 mid=min((x for x in frames if x['clip']=='Land'),key=lambda x:abs(x['clipTime']-target));quarter=min((x for x in frames if x['clip']=='Land'),key=lambda x:abs(x['clipTime']-plant/2))
 a=out/f'decoded-side-recovery-{label}.png';b=out/f'decoded-side-approach-{label}.png';decode(mid['frame'],a);decode(quarter['frame'],b)
 correct=ssim(a,base/'frames/plant-recovery.png');alternate=ssim(b,base/'frames/plant-recovery.png');assert correct>.95 and correct>alternate
 checks.append({'view':'side','rate':rate,'decodedRecoveryFrame':mid['frame'],'sequenceTimeS':mid['time'],'clipTimeS':mid['clipTime'],'exactRecoveryTimeStill':'frames/plant-recovery.png','phaseTimeDifferenceS':mid['clipTime']-target,'recoveryStillSsim':correct,'differentPoseDecodedApproachFrame':quarter['frame'],'approachToRecoveryStillSsim':alternate,'files':[a.name,b.name],'method':'Luma scene crop960x360 at0,75 excludes caption/rate. Nearest recovery sample matches separate exact-time recovery still better than airborne approach sample. Lossy and quantized comparisons are not pixel-exact.'})

seg=next(x for x in segments if x['view']=='three-quarter' and x['rate']==.5)
times=[0,f/2,f-1/120,f,f+plant/4,f+plant/2,f+3*plant/4,f+plant-1/120,f+plant,f+plant+1/120,f+(plant+l)/2,f+l-1/120,f+l,f+l+idle/3,f+l+2*idle/3,total]
sequence=[];sheet=Image.new('RGB',(1920,1080),(8,21,30));draw=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 n=seg['startFrame']+min(round(t/.5*60),seg['frameCount']-16);p=out/f'decoded-sequence-{i:02}.png';decode(n,p);x=r['frames'][n];sequence.append({'cell':i,'frame':n,'videoTimeS':x['videoTime'],'sequenceTimeS':x['time'],'clip':x['clip'],'clipTimeS':x['clipTime']});im=Image.open(p).convert('RGB').resize((480,270));sheet.paste(im,((i%4)*480,(i//4)*270));draw.text(((i%4)*480+8,(i//4)*270+25),f"cell{i} / frame{n} / {x['clip']} {x['clipTime']:.4f}s",fill='white');p.unlink()
sheet.save(out/'decoded-threequarter-sequence.png')
still_sheet=Image.new('RGB',(1440,1080),(8,21,30));draw=ImageDraw.Draw(still_sheet)
for i,x in enumerate(r['samples']):
 im=Image.open(base/x['path']).convert('RGB').resize((480,270));still_sheet.paste(im,((i%3)*480,(i//3)*270));draw.text(((i%3)*480+8,(i//3)*270+25),f"{x['id']} / {x['clipTime']:.6f}s",fill='white')
still_sheet.save(out/'exact-time-stills.png')
result={'status':'PASS_ENCODED_METADATA_PTS_ALL_FRAME_TIMELINE_AND_SAMPLED_DECODE','reportSha256':hashlib.sha256((base/'plant-render-report.json').read_bytes()).hexdigest(),'movie':{'path':r['movie']['path'],'sha256':digest,'codec':s['codec_name'],'width':s['width'],'height':s['height'],'fps':s['r_frame_rate'],'decodedFrames':680,'durationS':float(s['duration']),'allFramePtsMaxErrorS':max_pts_error},'allFrameTimelineChecks':680,'segments':segments,'stills':stills,'decodedCrosschecks':checks,'decodedSequence':sequence,'contactSheet':'decoded-threequarter-sequence.png','exactStillSheet':'exact-time-stills.png','visualReviewStatus':'Separate visual observations required; numeric script alone does not inspect appearance.','limits':['All declared and encoded PTS timestamps checked; selected encoded images compared/viewed only.','Exact plant/recovery boundary stills are independent of encoded frame quantization.','16-frame half-speed sequence and12 exact-time stills are finite evidence, not continuous animation/art/contact/G1 acceptance.','Root/display fixed0; target-lock label describes authored asset constraint, no accepted gravity/contact/landing controller.']}
(out/'media-verification.json').write_text(json.dumps(result)+'\n');(out/'media-timeline.csv').write_text('\n'.join(mapping)+'\n');print(json.dumps(result,indent=2))
