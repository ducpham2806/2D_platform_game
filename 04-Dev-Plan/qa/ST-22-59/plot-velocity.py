"""Scientific plots of finite measurements; no animation or image edits.
python plot-velocity.py REPO AUDIT_PACKAGE EXTERNAL_OUTPUT
"""
import os
os.environ.setdefault('MPLCONFIGDIR','/workspace/work/unit-k-velocity-parent/mpl-cache')
import csv,gzip,hashlib,json,math,sys
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D

repo=Path(sys.argv[1]).resolve();pkg=Path(sys.argv[2]).resolve();out=Path(sys.argv[3]).resolve()
assert out!=Path('/') and out!=repo and repo not in out.parents
out.mkdir(parents=True,exist_ok=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
audit_path=pkg/'velocity-audit.json';report=json.loads(audit_path.read_text());assert report['status'].startswith('PASS')
raw=gzip.decompress((pkg/'velocity-metrics.csv.gz').read_bytes());assert hashlib.sha256(raw).hexdigest()==report['archive']['velocity-metrics.csv.gz']['uncompressedSha256']
metrics=list(csv.DictReader(raw.decode().splitlines()))
lookup={(r['profile_id'],r['seam_id'],float(r['h_s']),r['scope'],r['kind'],r['name']):r for r in metrics};assert len(lookup)==len(metrics)
for s in report['seams']:
 for e in s['estimates']:
  for m in e['measures']:
   r=lookup[(s['profileId'],s['id'],e['hSeconds'],m['scope'],m['kind'],m['name'])]
   for key,col in [('gap','velocity_gap'),('jumpMagnitude','jump_norm'),('leftSpeed','left_speed'),('rightSpeed','right_speed')]:assert m[key]==float(r[col]),(s['id'],key)
   for key,prefix in [('left','left'),('right','right'),('delta','delta'),('jump','jump')]:assert m[key]==[float(r[prefix+'_'+a]) for a in 'xyz']

plt.rcParams.update({'font.family':'DejaVu Sans','font.size':9,'axes.titlesize':11,'axes.labelsize':9,'svg.fonttype':'none','svg.hashsalt':'unit-k-velocity-st59','savefig.dpi':150,'figure.facecolor':'white','axes.spines.right':False,'axes.spines.top':False})
colors={'hard-restart':'#626b73','pose-carry-0.06':'#b65811','pose-carry-0.12':'#126a9c'}
styles={'hard-restart':('--','s'),'pose-carry-0.06':('-.','^'),'pose-carry-0.12':('-','o')}
def variant(s):return 'hard-restart' if s['mode']=='hard-restart' else 'pose-carry-'+str(s['bridgeDurationSeconds'])
def label(s):return 'Hard restart (diagnostic)' if s['mode']=='hard-restart' else f"Pose carry {s['bridgeDurationSeconds']:.2f} s"
def value(e,entity,scope='actual'):
 return next(m for m in e['measures'] if m['name']==entity and m['scope']==scope)
plot_receipt={'status':'PASS_PLOT_MAPPING_ONLY','auditSha256':sha(audit_path),'metricGzipSha256':sha(pkg/'velocity-metrics.csv.gz'),'metricRawSha256':hashlib.sha256(raw).hexdigest(),'metricRows':len(metrics),'matplotlibVersion':matplotlib.__version__,'hSeconds':report['method']['hSeconds'],'jsonCsvExactMeasures':sum(len(e['measures']) for s in report['seams'] for e in s['estimates']),'figures':[],'limits':['Discrete finite stencils connected for reading, no interpolated motion or C1 proof; black x marks potential key/boundary crossing including inactive keys','World marker m/s and spatial parent-frame angular rad/s are separate axes','Hard positional jump is not divided by h or presented as physical velocity','No new 3D render; ST58 motion referenced unchanged']}
def finish(fig,stem,title,series):
 fig.suptitle(title,fontsize=13,fontweight='bold',x=.06,ha='left',y=.98)
 fig.text(.06,.018,'Finite branch estimates; black x = potential boundary crossing (incl. inactive keys). C0 does not imply C1.\nSource velocity-audit SHA '+plot_receipt['auditSha256'][:16]+'… · no new motion / art acceptance',fontsize=8,color='#444')
 fig.subplots_adjust(top=.88,bottom=.14,hspace=.48,wspace=.28,left=.09,right=.97)
 files={}
 for ext in ['png','svg']:
  p=out/(stem+'.'+ext);assert not p.is_symlink() and (not p.exists() or p.stat().st_nlink==1)
  fig.savefig(p,metadata={'Date':None} if ext=='svg' else {'Software':'Matplotlib finite velocity audit'})
  if ext=='svg':p.write_text('\n'.join(line.rstrip() for line in p.read_text().splitlines())+'\n')
  files[ext]={'path':p.name,'sha256':sha(p)}
 plt.close(fig);plot_receipt['figures'].append({'stem':stem,'title':title,'files':files,'series':series})

def convergence(seams,stem,title):
 fig,ax=plt.subplots(2,2,figsize=(12,8));series=[]
 jumps=[value(s['estimates'][-1],'Muzzle')['jumpMagnitude']*1000 for s in seams]
 labels=[('Hard restart' if s['mode']=='hard-restart' else f"Carry {s['bridgeDurationSeconds']:.2f} s")+((' /'+s['newActorId']) if s['group']=='fixture' else '') for s in seams]
 ax[0,0].bar(range(len(seams)),jumps,color=[colors[variant(s)] for s in seams]);ax[0,0].set_xticks(range(len(seams)),labels,rotation=15,ha='right');ax[0,0].set_ylabel('Same-time Muzzle jump (mm)');ax[0,0].set_title('Position jump kept separate from branch velocity');ax[0,0].grid(axis='y',alpha=.25)
 for s in seams:
  key=variant(s);ls,mk=styles[key];x=[e['hSeconds']*1000 for e in s['estimates']];entry={'profileId':s['profileId'],'seamId':s['id'],'kind':s['kind'],'time':s['time'],'mode':s['mode'],'bridgeDurationSeconds':s['bridgeDurationSeconds'],'muzzleJumpMm':value(s['estimates'][-1],'Muzzle')['jumpMagnitude']*1000,'hMs':x,'potentialBoundaryCrossings':[bool(e['crossedLeft'] or e['crossedRight']) for e in s['estimates']],'velocityGaps':{}}
  for a,entity,unit in [(ax[0,1],'Muzzle','m/s'),(ax[1,0],'ArmR','rad/s'),(ax[1,1],'ForearmR','rad/s')]:
   y=[value(e,entity)['gap'] for e in s['estimates']];entry['velocityGaps'][entity]=y
   text=label(s)+((' /'+s['newActorId']) if s['group']=='fixture' else '')
   a.plot(x,y,linestyle=ls,marker=mk if s['newActorId']=='B' else 'D',color=colors[key],label=text,linewidth=1.7,markersize=4)
   flagged=[i for i,e in enumerate(s['estimates']) if e['crossedLeft'] or e['crossedRight']];a.scatter([x[i] for i in flagged],[y[i] for i in flagged],marker='x',color='black',s=18,zorder=5)
   a.set_xscale('log',base=2);a.set_xlim(max(x)*1.15,min(x)/1.15);a.set_ylim(bottom=0);a.set_xlabel('h (ms), smaller to the right');a.set_ylabel('Branch velocity gap ('+unit+')');a.set_title(entity+(' world position' if entity=='Muzzle' else ' local rotation / parent frame'));a.grid(alpha=.25,which='both')
  series.append(entry)
 for a,entity in [(ax[0,1],'Muzzle'),(ax[1,0],'ArmR'),(ax[1,1],'ForearmR')]:
  all_y=[value(e,entity)['gap'] for seam in seams for e in seam['estimates']];a.set_ylim(0,max(all_y)*1.08 if max(all_y)>0 else 1);a.set_xticks(x,[f'{v:.3f}' for v in x])
 ax[0,1].legend(fontsize=7,loc='best');finish(fig,stem,title,series)

default=[s for s in report['seams'] if s['group']=='grid' and s['kind']=='cut' and s['phase']==.6 and s['fade']==.36 and [r['time'] for r in s['requests']]==[.24,.44]]
assert len(default)==3
convergence(default,'default-seam-velocity','UNIT-K · default replacement at 0.44 s · finite velocity audit')
rapid=[s for s in report['seams'] if s['profileId'].startswith('fixture-rapid-') and s['kind']=='cut'];assert len(rapid)==4
convergence(rapid,'rapid-seam-velocity','UNIT-K · rapid requests 0.24 / 0.28 / 0.32 s · finite velocity audit')

grid=[p for p in report['profiles'] if p['group']=='grid'];assert len(grid)==24
fig,ax=plt.subplots(3,1,figsize=(12,10));series=[]
for i,p in enumerate(grid):
 seams=[s for s in report['seams'] if s['profileId']==p['id']];cut=next(s for s in seams if s['kind']=='cut');end=next((s for s in seams if s['kind']=='bridge-end'),None);e=cut['estimates'][-1];key=variant(cut);marker=styles[key][1]
 vals=[value(e,'Muzzle')['gap'],max(value(e,n)['gap'] for n in ['ArmR','ForearmR']),value(end['estimates'][-1],'Muzzle')['gap'] if end else None]
 for a,v in zip(ax,vals):
  if v is not None:a.scatter(i,v,color=colors[key],marker=marker,s=30,zorder=3)
 series.append({'profileId':p['id'],'mode':p['mode'],'phase':p['phase'],'fade':p['fade'],'bridgeDurationSeconds':p['bridgeDurationSeconds'],'requestTimes':[r['time'] for r in p['requests']],'cutSeamId':cut['id'],'bridgeEndSeamId':end['id'] if end else None,'hSeconds':e['hSeconds'],'cutMuzzleGapMps':vals[0],'cutMaxLocalAngularGapRadps':vals[1],'bridgeEndMuzzleGapMps':vals[2]})
for a,ylabel,title in zip(ax,['m/s','rad/s','m/s'],['Muzzle velocity gap at cut','Max of two local angular-velocity gaps at cut','Muzzle velocity gap at surviving bridge end (hard controls have no bridge)']):
 a.set_yscale('symlog',linthresh=1e-5);a.set_ylabel(ylabel);a.set_title(title,loc='left');a.set_xticks(range(len(grid)),[p['id'].replace('grid-','g') for p in grid],rotation=45);a.grid(alpha=.25,which='both');a.axvline(11.5,color='#aaa',linewidth=.6)
handles=[Line2D([0],[0],color=colors[k],marker=styles[k][1],linestyle='none',label=v) for k,v in [('hard-restart','Hard restart'),('pose-carry-0.06','Carry 0.06 s'),('pose-carry-0.12','Carry 0.12 s')]]
ax[0].legend(handles=handles,loc='upper right',fontsize=8)
finish(fig,'grid-finest-velocity','UNIT-K · 24 grid profiles · finest h = 1/15360 s (finite estimates)',series)
(out/'plot-report.json').write_text(json.dumps(plot_receipt,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'status':plot_receipt['status'],'figures':len(plot_receipt['figures']),'validatedMeasures':plot_receipt['jsonCsvExactMeasures']},indent=2))
