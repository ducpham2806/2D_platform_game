"""Three-asset timing/contact diagnostic from independent actual-playback CSV.
Usage: python3 plot-smooth.py review-temporal.csv review-contact.csv output.png
"""
import csv,os,sys,tempfile
from pathlib import Path
os.environ.setdefault('MPLCONFIGDIR',str(Path(tempfile.gettempdir())/'cv-motion-plot-cache'))
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
speed_path,contact_path,target=map(Path,sys.argv[1:4])
with speed_path.open() as f: speed=list(csv.DictReader(f))
with contact_path.open() as f: contact=list(csv.DictReader(f))
variants=[('source','#758493','Recovered source'),('v1','#cf7721','Previous IK draft'),('candidate','#007d86','Smooth-profile draft')]
fig,axes=plt.subplots(2,2,figsize=(12,8),layout='constrained')
for col,(name,limit,key,ylo) in enumerate([('Pose_Check',1.5,.824999988079071,-15),('Jump',.06,.02916666679084301,-6.5)]):
 rows=[r for r in speed if r['clip']==name and float(r['t1_s'])<=limit+1e-9]
 times=[(float(r['t0_s'])+float(r['t1_s']))/2 for r in rows]
 for variant,color,label in variants:axes[0,col].plot(times,[float(r[variant+'_shin_deg_s']) for r in rows],color=color,lw=1.4,label=label)
 axes[0,col].set_title(name+(' · first 60 ms' if name=='Jump' else ' · full clip'))
 axes[0,col].set_ylabel('Shin angular speed (degrees/s)')
 axes[0,col].legend(frameon=False,fontsize=8)
 rows=[r for r in contact if r['clip']==name and float(r['time_s'])<=limit+1e-9]
 for variant,color,label in variants:axes[1,col].plot([float(r['time_s']) for r in rows],[float(r[variant+'_min_y'])*1000 for r in rows],color=color,lw=1.2,label=label)
 axes[1,col].axhline(-.1,color='#893f56',ls='--',lw=1,label='Sampled limit−0.1mm')
 axes[1,col].axhspan(-.1,2,color='#dcebe4',alpha=.45)
 axes[1,col].set_ylim(ylo,2)
 axes[1,col].set_ylabel('Foot minimum Y (mm) · contact range')
 axes[1,col].text(.98,.06,'Above +2 mm is clipped',transform=axes[1,col].transAxes,ha='right',fontsize=8,bbox={'facecolor':'white','edgecolor':'none','alpha':.9})
 for row in range(2):
  ax=axes[row,col];ax.set_xlim(0,limit);ax.axvline(key,color='#77838a',ls=':',lw=1);ax.set_xlabel('Clip time (seconds)');ax.grid(alpha=.18);ax.spines[['top','right']].set_visible(False)
fig.suptitle('Unit-K · smoother local rotations, bounded contact tradeoff · DRAFT',fontsize=15,fontweight='bold')
fig.supxlabel('Three r170 · finite samples · fixed root / asset Y=0 · foot orientation and ankle XZ are allowed to differ from source',fontsize=9)
target.parent.mkdir(parents=True,exist_ok=True);fig.savefig(target,dpi=140);plt.close(fig);print(target)
