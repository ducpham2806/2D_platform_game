"""Independent encoded-video metadata, timeline/event mapping and sampled decode audit.
python3 verify-media.py MEDIA_DIRECTORY OUTPUT_DIRECTORY
Requires existing ffmpeg/ffprobe only; no new installs.
"""
from pathlib import Path
import json, subprocess, hashlib, math, sys, re
assert len(sys.argv)==3
base,out=map(lambda p:Path(p).resolve(),sys.argv[1:]);out.mkdir(parents=True,exist_ok=True)
r=json.loads((base/'shoot-render-report.json').read_text());assert r['status']=='PASS_RENDER_EVENT_AND_SOCKET_ONLY' and not r['errors']
frames=r['frames'];movie=base/r['movie']['path'];digest=hashlib.sha256(movie.read_bytes()).hexdigest();assert digest==r['movie']['sha256']
s=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(movie)]))['streams'][0]
assert (s['width'],s['height'],s['r_frame_rate'],int(s['nb_read_frames']))==(960,540,'60/1',len(frames))
assert abs(float(s['duration'])-len(frames)/60)<1e-5
assert len(r['segments'])==4
segments=[];previous=0;visible_total=0;mapping_csv=['frame,video_time_s,segment,source_time_s,view,rate,hold,visible,effect_time_s']
for index,(seg,(view,rate)) in enumerate(zip(r['segments'],[('three-quarter',1),('three-quarter',.25),('side',1),('side',.25)])):
 assert seg['view']==view and seg['rate']==rate and seg['startFrame']==previous
 count=math.ceil(r['info']['duration']/rate*60)+1;first,end=seg['startFrame'],seg['endFrameExclusive'];part=frames[first:end]
 assert len(part)==seg['frameCount']==count+15 and seg['endHoldFrames']==15
 assert sum(f['hold'] for f in part)==15
 visible=[]
 for i,f in enumerate(part):
  assert f['frame']==first+i and abs(f['videoTime']-f['frame']/60)<1e-12
  expected=r['info']['duration'] if i>=count else min(i/60*rate,r['info']['duration'])
  assert abs(f['time']-expected)<1e-12 and f['hold']==(i>=count)
  assert f['view']==view and f['rate']==rate
  expected_visible=r['events']['fireTime']<=expected<r['events']['flashWindow'][1]
  expected_fx_time=max(0,min(expected-r['events']['fireTime'],r['info']['burstDuration']))
  assert f['fxVisible']==expected_visible and abs(f['fxTime']-expected_fx_time)<1e-12
  if expected_visible:visible.append(f)
  mapping_csv.append(','.join(map(str,[f['frame'],f['videoTime'],index,f['time'],view,rate,int(f['hold']),int(f['fxVisible']),f['fxTime']])))
 assert part[0]['time']==0 and part[-1]['time']==r['info']['duration']
 assert len(visible)==(12 if rate==1 else 48)
 visible_total+=len(visible);segments.append({'index':index,'view':view,'rate':rate,'firstFrame':first,'endFrameExclusive':end,'frameCount':len(part),'endHoldFrames':15,'visibleFrames':len(visible),'firstVisibleFrame':visible[0]['frame'],'firstVisibleSourceTime':visible[0]['time'],'lastVisibleFrame':visible[-1]['frame'],'lastVisibleSourceTime':visible[-1]['time']});previous=end
assert previous==len(frames)
# Independently-rendered exact event stills: ensure event/window boundary states are explicit,
# because the 60fps movies quantize .18 and .38 seconds to surrounding frame samples.
expected_samples={'idle':0,'aim':r['events']['aimWindow'][0],'fire':r['events']['fireTime'],'burst-peak':r['events']['fireTime']+1/30,'recoil':r['events']['recoilPeakTime'],'flash-end':r['events']['flashWindow'][1],'recover':.48,'end':r['info']['duration']}
assert len(r['samples'])==8
stills=[]
for item in r['samples']:
 assert item['id'] in expected_samples and abs(item['time']-expected_samples[item['id']])<1e-12
 assert item['fxVisible']==(r['events']['fireTime']<=item['time']<r['events']['flashWindow'][1])
 p=base/item['path'];stills.append({'id':item['id'],'path':item['path'],'sourceTimeS':item['time'],'fxVisible':item['fxVisible'],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})

def decode(n,p):
 subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(movie),'-vf',f'select=eq(n\\,{n})','-frames:v','1',str(p)])
def ssim(a,b):
 cmd=['ffmpeg','-hide_banner','-i',str(a),'-i',str(b),'-filter_complex','[0:v]crop=960:360:0:75,format=gray[a];[1:v]crop=960:360:0:75,format=gray[b];[a][b]ssim','-f','null','-']
 result=subprocess.run(cmd,capture_output=True,text=True,check=True);return float(re.search(r'All:([0-9.]+)',result.stderr).group(1))
checks=[]
for rate in [1,.25]:
 seg=next(s for s in r['segments'] if s['view']=='side' and s['rate']==rate)
 local_index=round(.25/rate*60);n=seg['startFrame']+local_index;assert abs(frames[n]['time']-.25)<1e-12
 path=out/('decoded-side-recoil-'+('1x' if rate==1 else '025x')+'.png');decode(n,path)
 correct=ssim(path,base/'frames/recoil.png');neighbors=[{'reference':name,'ssim':ssim(path,base/('frames/'+name+'.png'))}for name in ['fire','flash-end']]
 assert all(correct>x['ssim'] for x in neighbors)
 checks.append({'decodedFrame':n,'view':'side','rate':rate,'sourceTimeS':.25,'path':path.name,'reference':'frames/recoil.png','correctTimeSsim':correct,'alternateEventTimeScores':neighbors,'comparison':'Rendered scene luma crop960x360 at0,75 excludes caption/rate text; exact declared recoil time matches better than different fire/window-end poses. Lossy video is not pixel-exact.'})
# A sampled slow-motion sequence decoded from the movie for visual inspection.
seg=next(s for s in r['segments'] if s['view']=='three-quarter' and s['rate']==.25)
sequence=[]
for i,t in enumerate([0,.05,.10,.13,.18,.2133333333333,.25,.31,.38,.48,.55,.6]):
 local_index=min(round(t/.25*60),seg['frameCount']-16);n=seg['startFrame']+local_index;p=out/f'decoded-sequence-{i:02}.png';decode(n,p);sequence.append({'frame':n,'sourceTimeS':frames[n]['time'],'view':'three-quarter','rate':.25,'contactSheetCellIndex':i})
sheet=out/'decoded-threequarter-sequence.png'
subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','1','-i',str(out/'decoded-sequence-%02d.png'),'-vf','scale=480:270,tile=4x3:padding=4:margin=4:color=0x08151e','-frames:v','1',str(sheet)])
result={'status':'PASS_MEDIA_METADATA_TIMELINE_AND_SAMPLED_DECODE','movie':{'path':r['movie']['path'],'sha256':digest,'decodedFrames':int(s['nb_read_frames']),'durationS':float(s['duration']),'fps':s['r_frame_rate'],'width':s['width'],'height':s['height'],'codec':s['codec_name']},'frameTimeAndVisibilityCount':len(frames),'visibleFrames':visible_total,'segments':segments,'stills':stills,'decodedCrosschecks':checks,'decodedSequence':sequence,'contactSheet':sheet.name,'limits':['All metadata/event mappings are checked; two decoded frames are compared to independent exact-time stills. Not every encoded pixel is proved.','60fps output quantizes event onset/end; exact-time .18/.38 stills are separate samples.','Eight stills, two decoded recoil frames and a decoded12-frame sequence are sampled visual evidence, not human continuous-video or art acceptance.']}
for temporary in out.glob('decoded-sequence-[0-9][0-9].png'): temporary.unlink()
(out/'media-verification.json').write_text(json.dumps(result,indent=2)+'\n');(out/'media-timeline.csv').write_text('\n'.join(mapping_csv)+'\n');print(json.dumps(result,indent=2))
