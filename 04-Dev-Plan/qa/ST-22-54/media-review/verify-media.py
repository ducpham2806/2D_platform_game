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
report=base/'blend-render-report.json';r=json.loads(report.read_text());assert r['status']=='PASS_RENDER_MAPPING_ONLY' and not r['errors']
assert hashlib.sha256(report.read_bytes()).hexdigest()=='6c1f494b2ef4a8432d584fba7f4d523618f6ed69c8a54efe46cfc8a087a4252b'
movie=base/r['movie']['path'];digest=hashlib.sha256(movie.read_bytes()).hexdigest();assert digest==r['movie']['sha256']=='85df9c7f5acdb06b6d83872f1ee7f5d941e8935578a893a67d128b197516c5b1'
def probe(p):return json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(p)]))['streams'][0]
s=probe(movie);assert(s['codec_name'],s['width'],s['height'],s['r_frame_rate'],int(s['nb_read_frames']))==('h264',1280,720,'60/1',392);assert abs(float(s['duration'])-392/60)<1e-5
pts=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time','-of','json',str(movie)]))['frames'];assert len(pts)==392
max_pts_error=max(abs(float(x['best_effort_timestamp_time'])-i/60) for i,x in enumerate(pts));assert max_pts_error<1e-5
cfg=r['settings']['preview'];pre,fade,post=(cfg[x] for x in ['preRollSeconds','fadeSeconds','postHoldSeconds']);l=r['info']['targetDuration'];end=l+post;total=pre+end;plant=r['settings']['plantTimeSeconds']
previous=0;segments=[];mapping=['frame,video_time_s,segment,sequence_time_s,elapsed_from_fade_s,view,rate,end_hold,linear_alpha,quintic_alpha']
for k,(view,rate) in enumerate([('three-quarter',1),('three-quarter',.5),('side',1),('side',.5)]):
 seg=r['segments'][k];count=math.ceil(total/rate*60)+1;assert(seg['view'],seg['rate'],seg['startFrame'],seg['frameCount'],seg['endHoldFrames'],seg['endFrameExclusive'])==(view,rate,previous,count+15,15,previous+count+15)
 for i,x in enumerate(r['frames'][previous:seg['endFrameExclusive']]):
  seq=total if i>=count else min(i/60*rate,total);t=seq-pre
  assert x['frame']==previous+i and abs(x['videoTime']-x['frame']/60)<1e-12 and abs(x['sequenceTime']-seq)<1e-12 and abs(x['elapsedFromFade']-t)<1e-12 and x['hold']==(i>=count)
  assert x['view']==view and x['rate']==rate and len(x['panels'])==2
  u=max(0,min(1,t/fade));expected=[u,6*u**5-15*u**4+10*u**3]
  for p,a,name in zip(x['panels'],expected,['linear','quintic']):assert p['envelope']==name and abs(p['alpha']-a)<1e-12 and abs(p['sourceWeight']-(1-a))<1e-12 and abs(p['targetWeight']-a)<1e-12 and not p['sourcePaused']
  mapping.append(','.join(map(str,[x['frame'],x['videoTime'],k,seq,t,view,rate,int(x['hold']),*expected])))
 segments.append(seg);previous=seg['endFrameExclusive']
assert previous==392 and len(r['frames'])==392
stills=[]
for x in r['samples']:
 p=base/x['path'];pr=probe(p);assert(pr['width'],pr['height'])==(1280,720)
 stills.append({'id':x['id'],'path':x['path'],'view':x['view'],'elapsedFromFadeS':x['elapsedFromFade'],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
assert len(stills)==12

def decode(n,p):subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(movie),'-vf',f'select=eq(n\\,{n})','-frames:v','1',str(safe(p))])
def ssim(a,b):
 cmd=['ffmpeg','-hide_banner','-i',str(a),'-i',str(b),'-filter_complex','[0:v]crop=1280:470:0:105,format=gray[a];[1:v]crop=1280:470:0:105,format=gray[b];[a][b]ssim','-f','null','-'];p=subprocess.run(cmd,capture_output=True,text=True,check=True);return float(re.search(r'All:([0-9.]+)',p.stderr).group(1))
checks=[]
for rate,label in [(1,'1x'),(.5,'05x')]:
 seg=next(x for x in segments if x['view']=='side' and x['rate']==rate);frames=r['frames'][seg['startFrame']:seg['endFrameExclusive']]
 quarter=min(frames,key=lambda x:abs(x['elapsedFromFade']-fade/4));late=min(frames,key=lambda x:abs(x['elapsedFromFade']-3*fade/4))
 a=out/f'decoded-side-quarter-{label}.png';b=out/f'decoded-side-late-{label}.png';decode(quarter['frame'],a);decode(late['frame'],b)
 correct=ssim(a,base/'frames/fade-quarter.png');alternate=ssim(b,base/'frames/fade-quarter.png');assert correct>.95 and correct>alternate
 checks.append({'view':'side','rate':rate,'decodedQuarterFrame':quarter['frame'],'elapsedFromFadeS':quarter['elapsedFromFade'],'phaseTimeDifferenceS':quarter['elapsedFromFade']-fade/4,'quarterStillSsim':correct,'differentPoseDecodedLateFrame':late['frame'],'lateToQuarterStillSsim':alternate,'files':[a.name,b.name],'method':'Two-panel scene-luma crop1280x470 at0,105 excludes headings/HUD. Nearest encoded quarter matches its separate exact-time still better than late-fade sample. Lossy and quantized, not pixel-exact.'})
seg=next(x for x in segments if x['view']=='three-quarter' and x['rate']==.5)
times=[-pre,-pre/2,-1/120,0,fade/8,fade/4,3*fade/8,fade/2,5*fade/8,3*fade/4,fade,plant,(plant+l)/2,l,l+post/2,end]
sequence=[];sheet=Image.new('RGB',(1920,1160),(8,21,30));draw=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 n=seg['startFrame']+min(max(0,round((t+pre)/.5*60)),seg['frameCount']-16);p=out/f'decoded-sequence-{i:02}.png';decode(n,p);x=r['frames'][n];sequence.append({'cell':i,'frame':n,'videoTimeS':x['videoTime'],'elapsedFromFadeS':x['elapsedFromFade'],'alphas':[p['alpha'] for p in x['panels']]});im=Image.open(p).convert('RGB').resize((480,270));xy=((i%4)*480,(i//4)*290);sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"cell{i} / frame{n} / elapsed {x['elapsedFromFade']:.5f}s",fill='white');p.unlink()
sheet.save(safe(out/'decoded-threequarter-sequence.png'))
still_sheet=Image.new('RGB',(1440,1160),(8,21,30));draw=ImageDraw.Draw(still_sheet)
for i,x in enumerate(r['samples']):
 im=Image.open(base/x['path']).convert('RGB').resize((480,270));xy=((i%3)*480,(i//3)*290);still_sheet.paste(im,xy);draw.text((xy[0]+7,xy[1]+272),f"{x['id']} / elapsed {x['elapsedFromFade']:.6f}s",fill='white')
still_sheet.save(safe(out/'exact-time-stills.png'))
result={'status':'PASS_ENCODED_METADATA_PTS_ALL_FRAME_TIMELINE_AND_SAMPLED_DECODE','reportSha256':hashlib.sha256(report.read_bytes()).hexdigest(),'movie':{'path':r['movie']['path'],'sha256':digest,'codec':s['codec_name'],'width':s['width'],'height':s['height'],'fps':s['r_frame_rate'],'decodedFrames':392,'durationS':float(s['duration']),'allFramePtsMaxErrorS':max_pts_error},'allFrameTimelineChecks':392,'segments':segments,'stills':stills,'decodedCrosschecks':checks,'decodedSequence':sequence,'contactSheet':'decoded-threequarter-sequence.png','exactStillSheet':'exact-time-stills.png','visualReviewStatus':'Separate image observations required; script does not inspect appearance.','limits':['All declared and encoded PTS timestamps checked; selected decoded image samples only.','Two panels are manual LINEAR/QUINTIC effective weights, moving source even at zero weight.','Finite12still/16decodedframe evidence is not continuous animation/art/contact/G1 acceptance.','Only default phase.4/fade.12 is rendered; longerfadeoverspilldiagnostics belong separatecorestudy.']}
safe(out/'media-verification.json').write_text(json.dumps(result)+'\n');safe(out/'media-timeline.csv').write_text('\n'.join(mapping)+'\n');print(json.dumps(result,indent=2))
