"""Independent encoded metadata/PTS/timeline and sampled decode checks.
python3 verify-media.py MEDIA_DIR OUT_DIR REPO. Output must be outside repository.
"""
from pathlib import Path
import json,subprocess,hashlib,math,sys,re
from PIL import Image,ImageDraw
assert len(sys.argv)==4
base,out,repo=(Path(x).resolve() for x in sys.argv[1:]);assert out!=repo and repo not in out.parents
out.mkdir(parents=True,exist_ok=True)
def safe(p):
 assert not p.is_symlink();assert p.resolve()!=repo and repo not in p.resolve().parents
 return p
report=base/'overlay-render-report.json';r=json.loads(report.read_text());assert r['status']=='PASS_RENDER_MAPPING_ONLY' and not r['errors']
assert hashlib.sha256(report.read_bytes()).hexdigest()=='8b418ae18058e5eabd2423cee5bcdac384519fb8b9ef63eda1903c3c80a39c10'
movie=base/r['movie']['path'];digest=hashlib.sha256(movie.read_bytes()).hexdigest();assert digest==r['movie']['sha256']=='1985916e97836bfa0b4c350040c6c11cfc625ee9b68e0cce65ede77fb959a7cb'
def probe(p):return json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(p)]))['streams'][0]
s=probe(movie);assert(s['codec_name'],s['width'],s['height'],s['r_frame_rate'],int(s['nb_read_frames']))==('h264',1280,720,'60/1',476);assert abs(float(s['duration'])-476/60)<1e-5
pts=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',str(movie)]))['frames'];assert len(pts)==476
max_pts_error=max(abs(float(x['best_effort_timestamp_time'])-i/60) for i,x in enumerate(pts));assert max_pts_error<1e-5
cfg=r['settings']['preview'];pre,fade,post=(cfg[x] for x in ['preRollSeconds','fadeSeconds','postHoldSeconds']);l=r['info']['targetDuration'];end=max(max(x['targetEndElapsedSeconds'],x['shootEndElapsedSeconds']) for x in r['info']['events'])+post;total=pre+end;plant=r['settings']['plantTimeSeconds'];retimedplant=r['info']['events'][1]['plantElapsedSeconds'];retimedend=r['info']['events'][1]['targetEndElapsedSeconds'];catchup=r['settings']['catchUpSeconds'];trigger=cfg['overlayTriggerSeconds'];shotDuration=r['info']['shootDuration'];fire=trigger+r['settings']['fireTimeSeconds'];flashEnd=trigger+r['settings']['flashEndSeconds'];shotEnd=trigger+shotDuration
previous=0;segments=[];mapping=['frame,video_time_s,segment,sequence_time_s,elapsed_from_fade_s,view,rate,end_hold,alpha,baseline_target_clock_s,retimed_target_clock_s']
for k,(view,rate) in enumerate([('three-quarter',1),('three-quarter',.5),('side',1),('side',.5)]):
 seg=r['segments'][k];count=math.ceil(total/rate*60)+1;assert(seg['view'],seg['rate'],seg['startFrame'],seg['frameCount'],seg['endHoldFrames'],seg['endFrameExclusive'])==(view,rate,previous,count+15,15,previous+count+15)
 for i,x in enumerate(r['frames'][previous:seg['endFrameExclusive']]):
  seq=total if i>=count else min(i/60*rate,total);t=seq-pre
  assert x['frame']==previous+i and abs(x['videoTime']-x['frame']/60)<1e-12 and abs(x['sequenceTime']-seq)<1e-12 and abs(x['elapsedFromFade']-t)<1e-12 and x['hold']==(i>=count)
  assert x['view']==view and x['rate']==rate and len(x['panels'])==2
  u=max(0,min(1,t/fade));a=6*u**5-15*u**4+10*u**3
  for p,mode in zip(x['panels'],['full-body','right-arm']):
   assert p['envelope']=='quintic' and p['overlayMode']==mode and abs(p['baseAlpha']-a)<1e-12 and not p['sourcePaused']
   assert p['flashVisible']==(fire<=t<flashEnd) and p['fx']['visible']==p['flashVisible']
   if p['flashVisible']:assert abs(p['overlayWeight']-1)<1e-12
  mapping.append(','.join(map(str,[x['frame'],x['videoTime'],k,seq,t,view,rate,int(x['hold']),a,*[p['targetClockUnclamped'] for p in x['panels']]])))
 segments.append(seg);previous=seg['endFrameExclusive']
assert previous==476 and len(r['frames'])==476
stills=[]
for x in r['samples']:
 p=base/x['path'];pr=probe(p);assert(pr['width'],pr['height'])==(1280,720)
 stills.append({'id':x['id'],'path':x['path'],'view':x['view'],'elapsedFromFadeS':x['elapsedFromFade'],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
assert len(stills)==14
witness=r['sampledFloorWitness'];assert witness['sourceFrame'] in [x['frame'] for x in r['frames'] if x['view']=='side'];assert witness['elapsedFromFade']<fire

def decode(n,p):subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(movie),'-vf',f'select=eq(n\\,{n})','-frames:v','1',str(safe(p))])
def ssim(a,b):
 cmd=['ffmpeg','-hide_banner','-i',str(a),'-i',str(b),'-filter_complex','[0:v]crop=1280:470:0:105,format=gray[a];[1:v]crop=1280:470:0:105,format=gray[b];[a][b]ssim','-f','null','-'];p=subprocess.run(cmd,capture_output=True,text=True,check=True);return float(re.search(r'All:([0-9.]+)',p.stderr).group(1))
checks=[]
for rate,label in [(1,'1x'),(.5,'05x')]:
 seg=next(x for x in segments if x['view']=='side' and x['rate']==rate);frames=r['frames'][seg['startFrame']:seg['endFrameExclusive']]
 sample=min(frames,key=lambda x:abs(x['elapsedFromFade']-witness['elapsedFromFade']));late=min(frames,key=lambda x:abs(x['elapsedFromFade']-fade))
 a=out/f'decoded-side-witness-{label}.png';b=out/f'decoded-side-late-{label}.png';decode(sample['frame'],a);decode(late['frame'],b)
 correct=ssim(a,base/'frames/sampled-floor-witness.png');alternate=ssim(b,base/'frames/sampled-floor-witness.png');assert 0<=correct<=1 and correct>alternate
 checks.append({'view':'side','rate':rate,'decodedWitnessFrame':sample['frame'],'elapsedFromFadeS':sample['elapsedFromFade'],'phaseTimeDifferenceS':sample['elapsedFromFade']-witness['elapsedFromFade'],'witnessStillSsim':correct,'differentPoseDecodedFadeEndFrame':late['frame'],'fadeEndToWitnessStillSsim':alternate,'files':[a.name,b.name],'method':'Two-panel scene-luma crop1280x470 at0,105 excludes headings/HUD. Nearest encoded witness matches its separate exact-time still better than fade-end sample. Lossy and quantized, not pixel-exact.'})
# Second sampled decode check focuses on the visible MuzzleBurst at burst peak.
peakTime=fire+1/30
for rate,label in [(1,'1x'),(.5,'05x')]:
 seg=next(x for x in segments if x['view']=='three-quarter' and x['rate']==rate);frames=r['frames'][seg['startFrame']:seg['endFrameExclusive']]
 sample=min(frames,key=lambda x:abs(x['elapsedFromFade']-peakTime));late=min(frames,key=lambda x:abs(x['elapsedFromFade']-flashEnd))
 assert sample['panels'][0]['flashVisible'] and sample['panels'][1]['flashVisible']
 a=out/f'decoded-threequarter-burst-{label}.png';b=out/f'decoded-threequarter-flash-end-{label}.png';decode(sample['frame'],a);decode(late['frame'],b)
 correct=ssim(a,base/'frames/burst-peak.png');alternate=ssim(b,base/'frames/burst-peak.png');assert 0<=correct<=1 and correct>alternate
 checks.append({'view':'three-quarter','rate':rate,'decodedBurstFrame':sample['frame'],'elapsedFromFadeS':sample['elapsedFromFade'],'phaseTimeDifferenceS':sample['elapsedFromFade']-peakTime,'burstStillSsim':correct,'differentPoseDecodedFlashEndFrame':late['frame'],'flashEndToBurstStillSsim':alternate,'files':[a.name,b.name],'method':'Two-panel scene-luma crop excludes headings/HUD. Burst-near sample matches exact-time still better than flash-end. Lossy and quantized, not pixel-exact.'})
seg=next(x for x in segments if x['view']=='three-quarter' and x['rate']==.5)
times=[-pre,0,trigger-.02,trigger,trigger+.03,trigger+.06,fire-1/60,fire,peakTime,trigger+.25,retimedplant,flashEnd-.0083333333,flashEnd,shotEnd-.04,shotEnd,end]
sequence=[];sheet=Image.new('RGB',(1920,1160),(8,21,30));draw=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 n=seg['startFrame']+min(max(0,round((t+pre)/.5*60)),seg['frameCount']-16);p=out/f'decoded-sequence-{i:02}.png';decode(n,p);x=r['frames'][n];sequence.append({'cell':i,'frame':n,'videoTimeS':x['videoTime'],'elapsedFromFadeS':x['elapsedFromFade'],'targetClipTimes':[p['targetClipTime'] for p in x['panels']]});im=Image.open(p).convert('RGB').resize((480,270));xy=((i%4)*480,(i//4)*290);sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"cell{i} / frame{n} / elapsed {x['elapsedFromFade']:.5f}s",fill='white');p.unlink()
sheet.save(safe(out/'decoded-threequarter-sequence.png'))
still_sheet=Image.new('RGB',(1440,1450),(8,21,30));draw=ImageDraw.Draw(still_sheet)
for i,x in enumerate(r['samples']):
 im=Image.open(base/x['path']).convert('RGB').resize((480,270));xy=((i%3)*480,(i//3)*290);still_sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"{x['id']} / elapsed {x['elapsedFromFade']:.6f}s",fill='white')
still_sheet.save(safe(out/'exact-time-stills.png'))
result={'status':'PASS_ENCODED_METADATA_PTS_ALL_FRAME_TIMELINE_AND_SAMPLED_DECODE','reportSha256':hashlib.sha256(report.read_bytes()).hexdigest(),'movie':{'path':r['movie']['path'],'sha256':digest,'codec':s['codec_name'],'width':s['width'],'height':s['height'],'fps':s['r_frame_rate'],'decodedFrames':476,'durationS':float(s['duration']),'allFramePtsMaxErrorS':max_pts_error},'allFrameTimelineChecks':476,'segments':segments,'stills':stills,'decodedCrosschecks':checks,'decodedSequence':sequence,'sampledFloorWitness':witness,'contactSheet':'decoded-threequarter-sequence.png','exactStillSheet':'exact-time-stills.png','visualReviewStatus':'Separate image observations required; script does not inspect appearance.','limits':['All declared and encoded PTS timestamps checked; selected decoded image samples only.','Same retimed base and shot clock; panels compare full-body versus only right-arm rotations. Partial-body overlay is not full-state cancellation.','Witness is worst sampled full-body SIDE frame only; masked pose retains base trajectory. Not a continuous minimum or pixel-depth measurement.','Finite14still/16decodedframe evidence is not continuous animation/art/contact/G1 acceptance.','Only default sourcephase.6/basefade.36/quintic/trigger.24 is rendered; no damage/projectile/audio/controller added.']}
safe(out/'media-verification.json').write_text(json.dumps(result)+'\n');safe(out/'media-timeline.csv').write_text('\n'.join(mapping)+'\n');print(json.dumps({'status':result['status'],'frames':476,'movieSha256':digest,'PTSmaxErrorS':max_pts_error,'decode':checks},indent=2))
