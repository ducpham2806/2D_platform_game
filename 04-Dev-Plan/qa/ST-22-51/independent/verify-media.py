"""Independent encoded metadata, all-frame timeline and sampled decode review.
python3 verify-media.py MEDIA_DIRECTORY OUT_DIRECTORY REPO (OUT outside REPO)
Uses existing ffmpeg/ffprobe only. No installations or source writes.
"""
from pathlib import Path
import json,subprocess,hashlib,math,sys,re
assert len(sys.argv)==4
base,out,repo=(Path(x).resolve() for x in sys.argv[1:])
assert out!=repo and repo not in out.parents
out.mkdir(parents=True,exist_ok=True)
r=json.loads((base/'fall-render-report.json').read_text());assert r['status']=='PASS_RENDER_MAPPING_ONLY' and not r['errors']
movie=base/r['movie']['path'];digest=hashlib.sha256(movie.read_bytes()).hexdigest();assert digest==r['movie']['sha256']
def probe(path):
 return json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(path)]))['streams'][0]
s=probe(movie);assert (s['codec_name'],s['width'],s['height'],s['r_frame_rate'],int(s['nb_read_frames']))==('h264',960,540,'60/1',len(r['frames']));assert abs(float(s['duration'])-len(r['frames'])/60)<1e-5
j,d,total=(r['info'][k] for k in ['jumpDuration','fallDuration','sequenceDuration']);assert total==j+2*d
segments=[];previous=0;mapping=['frame,video_time_s,segment,sequence_time_s,view,rate,hold,clip,clip_time_s,completed_fall_loops']
for k,(view,rate) in enumerate([('three-quarter',1),('three-quarter',.5),('side',1),('side',.5)]):
 seg=r['segments'][k];assert (seg['view'],seg['rate'],seg['startFrame'])==(view,rate,previous)
 count=math.ceil(total/rate*60)+1;assert seg['frameCount']==count+15 and seg['endHoldFrames']==15;assert seg['endFrameExclusive']==previous+count+15
 for i,f in enumerate(r['frames'][previous:seg['endFrameExclusive']]):
  expected=total if i>=count else min(i/60*rate,total);assert abs(f['time']-expected)<1e-12 and f['hold']==(i>=count);assert f['frame']==previous+i and abs(f['videoTime']-f['frame']/60)<1e-12
  clip='Jump' if expected<j else 'Fall';ce=expected if clip=='Jump' else expected-j;ct=ce if clip=='Jump' else ce%d;loops=0 if clip=='Jump' else math.floor(ce/d+1e-10)
  assert f['clip']==clip and abs(f['clipTime']-ct)<1e-12 and f['completedLoops']==loops
  assert f['displayOffset']==[0,.35,0]
  mapping.append(','.join(map(str,[f['frame'],f['videoTime'],k,f['time'],view,rate,int(f['hold']),clip,f['clipTime'],loops])))
 segments.append(dict(seg));previous=seg['endFrameExclusive']
assert previous==len(r['frames'])
stills=[]
for sample in r['samples']:
 path=base/sample['path'];p=probe(path);assert (p['width'],p['height'])==(960,540)
 stills.append({'id':sample['id'],'path':sample['path'],'view':sample['view'],'sequenceTimeS':sample['time'],'clip':sample['clip'],'clipTimeS':sample['clipTime'],'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
assert len(stills)==10

def decode(frame,path):
 subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(movie),'-vf',f'select=eq(n\\,{frame})','-frames:v','1',str(path)])
def ssim(a,b):
 cmd=['ffmpeg','-hide_banner','-i',str(a),'-i',str(b),'-filter_complex','[0:v]crop=960:360:0:75,format=gray[a];[1:v]crop=960:360:0:75,format=gray[b];[a][b]ssim','-f','null','-']
 result=subprocess.run(cmd,capture_output=True,text=True,check=True);return float(re.search(r'All:([0-9.]+)',result.stderr).group(1))
checks=[]
for rate,label in [(1,'1x'),(.5,'05x')]:
 seg=next(s for s in r['segments'] if s['view']=='side' and s['rate']==rate)
 n=seg['startFrame']+round((j+d/2)/rate*60);q=seg['startFrame']+round((j+d/4)/rate*60)
 assert abs(r['frames'][n]['clipTime']-d/2)<1e-7 and abs(r['frames'][q]['clipTime']-d/4)<1e-7
 peak=out/f'decoded-side-peak-{label}.png';quarter=out/f'decoded-side-quarter-{label}.png';decode(n,peak);decode(q,quarter)
 correct=ssim(peak,base/'frames/fall-peak.png');alternate=ssim(quarter,base/'frames/fall-peak.png');assert correct>.99 and correct>alternate
 checks.append({'view':'side','rate':rate,'decodedPeakFrame':n,'sequenceTimeS':r['frames'][n]['time'],'clipTimeS':r['frames'][n]['clipTime'],'exactPeakTimeStill':'frames/fall-peak.png','peakStillSsim':correct,'differentPoseDecodedQuarterFrame':q,'quarterToPeakStillSsim':alternate,'files':[peak.name,quarter.name],'method':'Luma scene crop960x360 at0,75 excludes caption/rate text. Near-exact peak movie sample matches separate exact-time peak still better than quarter-cycle movie sample. Lossy frames are not pixel-exact.'})
# Decode a full pose-handoff/two-loop sequence at half speed, plus both seam neighborhoods.
seg=next(s for s in r['segments'] if s['view']=='three-quarter' and s['rate']==.5)
times=[0,j/2,j-1/120,j,j+d/8,j+d/4,j+d/2,j+3*d/4,j+d-1/120,j+d,j+d+1/120,j+1.25*d,j+1.5*d,j+1.75*d,j+2*d-1/120,j+2*d]
sequence=[]
for i,t in enumerate(times):
 n=seg['startFrame']+min(round(t/.5*60),seg['frameCount']-16);path=out/f'decoded-sequence-{i:02}.png';decode(n,path);f=r['frames'][n]
 sequence.append({'contactSheetCellIndex':i,'frame':n,'videoTimeS':f['videoTime'],'sequenceTimeS':f['time'],'clip':f['clip'],'clipTimeS':f['clipTime'],'completedLoops':f['completedLoops']})
sheet=out/'decoded-threequarter-sequence.png'
subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','1','-i',str(out/'decoded-sequence-%02d.png'),'-vf','scale=480:270,tile=4x4:padding=4:margin=4:color=0x08151e','-frames:v','1',str(sheet)])
result={'status':'PASS_ENCODED_METADATA_ALL_FRAME_TIMELINE_AND_SAMPLED_DECODE','movie':{'path':r['movie']['path'],'sha256':digest,'codec':s['codec_name'],'width':s['width'],'height':s['height'],'fps':s['r_frame_rate'],'decodedFrames':int(s['nb_read_frames']),'durationS':float(s['duration'])},'allFrameTimelineChecks':len(r['frames']),'segments':segments,'stills':stills,'decodedCrosschecks':checks,'decodedSequence':sequence,'contactSheet':sheet.name,'visualReviewStatus':'Visual observations are recorded separately in media-visual-review.json and review.md; this script establishes numeric checks only.','limits':['All declared frame times/phase/loops are checked; only selected encoded images are compared/viewed.','Ten exact-time stills include sourceJumpEND/FallSTART and loop±1/1920s independently of output frame quantization.','A16-frame half-speed decoded sequence is sampled evidence, not continuous human-video, complete self-intersection or art/gameplay/G1 acceptance.','Display root remains fixed +.35m; no gravity or real world falling trajectory.']}
for p in out.glob('decoded-sequence-[0-9][0-9].png'):p.unlink()
(out/'media-verification.json').write_text(json.dumps(result)+'\n');(out/'media-timeline.csv').write_text('\n'.join(mapping)+'\n');print(json.dumps(result,indent=2))
