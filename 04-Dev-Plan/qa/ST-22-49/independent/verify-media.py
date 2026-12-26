from pathlib import Path
import json,subprocess,hashlib,math,sys
assert len(sys.argv)==3, 'Usage: python3 verify-media.py MEDIA_DIRECTORY OUTPUT_DIRECTORY'
base=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
out.mkdir(parents=True,exist_ok=True)
report=json.loads((base/'temporal-render-report.json').read_text())
assert report['status']=='PASS_RENDER_AND_ENCODE_ONLY' and not report['errors']
checks=[]
for v in report['videos']:
 p=base/v['path'];sha=hashlib.sha256(p.read_bytes()).hexdigest();assert sha==v['sha256']
 t=json.loads((base/v['timeline']).read_text());frames=t['frames'];assert len(frames)==v['frameCount']
 probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(p)]))['streams'][0]
 assert probe['width']==960 and probe['height']==540 and probe['r_frame_rate']=='60/1' and int(probe['nb_read_frames'])==len(frames)
 assert abs(float(probe['duration'])-len(frames)/60)<1e-5
 assert len(t['segments'])==2
 assert [s['view'] for s in t['segments']]==['three-quarter','side']
 assert all(s['rate']==(1 if t['name']=='Pose_Check' else .25) for s in t['segments'])
 for seg in t['segments']:
  first,end=seg['startFrame'],seg['endFrameExclusive'];slice_=frames[first:end]
  assert len(slice_)==seg['frameCount'] and sum(f['hold'] for f in slice_)==15
  for i,f in enumerate(slice_):
   assert f['frame']==first+i and abs(f['videoTime']-f['frame']/60)<1e-12
   assert f['view']==seg['view'] and f['rate']==seg['rate']
   expected=t['duration'] if f['hold'] else min(i/60*seg['rate'],t['duration'])
   assert abs(f['time']-expected)<1e-12
   assert f['name']==t['name'] and f['side']==('L' if t['name']=='Pose_Check' else 'R')
  assert slice_[0]['time']==0 and slice_[-1]['time']==t['duration']
 checks.append({'video':v['path'],'sha256':sha,'decodedFrames':int(probe['nb_read_frames']),'durationS':float(probe['duration']),'timelineSegments':2,'allFrameTimesMatchDeclaredRate':True,'width':probe['width'],'height':probe['height'],'fps':probe['r_frame_rate'],'codec':probe['codec_name']})
# Cross-check actual encoded Jump side/0.25x frame at source 1/60 s against separately rendered side sequence frame.
v=next(v for v in report['videos'] if v['path'].startswith('jump'))
t=json.loads((base/v['timeline']).read_text());seg=next(s for s in t['segments'] if s['view']=='side' and s['rate']==.25)
frame=seg['startFrame']+4;assert abs(t['frames'][frame]['time']-1/60)<1e-12
image=out/'decoded-jump-side-slow-1over60.png'
subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(base/v['path']),'-vf',f'select=eq(n\\,{frame})','-frames:v','1',str(image)])
reference=base/'sequence/jump-takeoff-06.png'
r=subprocess.run(['ffmpeg','-hide_banner','-i',str(image),'-i',str(reference),'-filter_complex','[0:v]crop=960:380:0:80,format=gray[a];[1:v]crop=960:380:0:80,format=gray[b];[a][b]ssim','-f','null','-'],capture_output=True,text=True,check=True)
import re
m=re.search(r'All:([0-9.]+)',r.stderr);assert m;ssim=float(m.group(1));neighbors=[]
for index in [5,7]:
 p=base/f'sequence/jump-takeoff-{index:02}.png'
 vrun=subprocess.run(['ffmpeg','-hide_banner','-i',str(image),'-i',str(p),'-filter_complex','[0:v]crop=960:380:0:80,format=gray[a];[1:v]crop=960:380:0:80,format=gray[b];[a][b]ssim','-f','null','-'],capture_output=True,text=True,check=True)
 neighbors.append({'reference':str(p.relative_to(base)),'ssim':float(re.search(r'All:([0-9.]+)',vrun.stderr).group(1))})
assert all(ssim>n['ssim'] for n in neighbors), 'Declared source time matches better than adjacent sequence time samples'
result={'status':'PASS_MEDIA_STRUCTURE_AND_TIMELINE','videos':checks,'decodedFrameCrosscheck':{'video':v['path'],'frame':frame,'sourceTimeS':1/60,'view':'side','rate':.25,'reference':'sequence/jump-takeoff-06.png','method':'Luma SSIM over rendered scene crop excluding captions/rate overlay. Encoded frame matches separately rendered declared time more closely than both adjacent sequence timestamps; lossy encode is not pixel-equal.','crop':'960x380 at0,80','ssim':ssim,'adjacentReferenceScores':neighbors},'limits':['Frame mapping validated against timeline plus one decoded scene cross-check. This does not prove every encoded pixel or constitute continuous-video human review.','Contact sheets and individual frames are sampled visual evidence.']}
# Additional decoded views for independent sampled inspection.
for video_name,frame_index,output_name in [('pose-temporal-comparison.mp4',78,'decoded-pose-3q-1.3s.png'),('jump-temporal-comparison.mp4',4,'decoded-jump-3q-1over60.png')]:
 subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(base/video_name),'-vf',f'select=eq(n\\,{frame_index})','-frames:v','1',str(out/output_name)])
(out/'media-verification.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
