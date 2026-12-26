"""ST74 exact retained-row plots; no new animation samples or weighted winner score."""
import os
os.environ.setdefault('MPLCONFIGDIR','/tmp/cyber-st74-matplotlib')
import sys,json,gzip,csv,hashlib,math
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
study,out=[Path(x).absolute() for x in sys.argv[1:]];study=study.resolve();repo=study.parents[4]
assert out!=Path('/') and out!=repo and repo not in out.parents and out not in repo.parents
assert not out.exists() and not any(p.is_symlink() for p in [out,*out.parents])
out.mkdir(parents=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
report_bytes=(study/'short-bridge-report.json').read_bytes();report=json.loads(report_bytes)
packed=(study/'short-bridge-raw.csv.gz').read_bytes();raw=gzip.decompress(packed)
assert sha(packed)==report['raw']['sha256'] and sha(raw)==report['raw']['uncompressedSha256']
rows=[]
for r in csv.DictReader(raw.decode().splitlines()):r['p']=json.loads(r.pop('payload_json'));rows.append(r)
assert len(rows)==report['counts']['combinedRawRows']
colors={'control70':'#2067b1','short74':'#a4369c'};labels={'control70':'control T=.12','short74':'candidate T=.08'};series=[]
def ids(rr):return [{k:r[k] for k in ['record_type','variant','population','record_id']} for r in rr]
def keep(name,rr,fields,aggregation='retained order, no interpolation/resampling'):
 series.append({'name':name,'records':ids(rr),'fields':fields,'aggregation':aggregation})
def trace(v,scenario):return [r for r in rows if r['record_type']=='trace' and r['variant']==v and r['p']['scenario']==scenario and r['p']['angle_rad'] is not None]
profiles=list(dict.fromkeys(r['p']['scenario'] for r in rows if r['record_type']=='trace' and r['variant']=='control70' and r['population']=='unpaused-shoot-stream'))
assert len(profiles)==10
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'svg.hashsalt':'ST74-short-bridge','axes.spines.top':False,'axes.spines.right':False})
fig,axes=plt.subplots(2,2,figsize=(14,9),layout='constrained')
ax=axes[0,0]
for v in colors:
 rr=trace(v,'rapid');keep('rapid-native-angle-'+v,rr,['time_s','angle_rad'])
 ax.plot([r['p']['time_s'] for r in rr],[math.degrees(r['p']['angle_rad']) for r in rr],label=labels[v],color=colors[v])
for t in [.30,.34,.38]:ax.axvline(t,color='gray',ls=':',lw=.6)
ax.set(xlim=(.28,.55),xlabel='wall / authored time (s, unpaused)',ylabel='actual vs same-time native angle (deg)',title='Rapid angle: shorter bridge reduces this sampled deviation');ax.grid(alpha=.2);ax.legend()
ax=axes[0,1]
rr=sorted([r for r in rows if r['record_type']=='branch-pair' and r['p']['seam']=='rapid-cut-1' and r['p']['kind']=='marker' and r['p']['name']=='Muzzle'],key=lambda r:-r['p']['h_s'])
assert len(rr)==5
for v,field in [('control70','control_gap'),('short74','short_gap')]:
 keep('rapid-cut-finite-gap-'+v,rr,['h_s',field,'holdout'],'one-sided finite velocity gap at19seam protocol;selected rapid.34,4primaryh +declaredholdout')
 ax.loglog([r['p']['h_s'] for r in rr],[r['p'][field] for r in rr],marker='o',label=labels[v],color=colors[v])
 for r in rr:
  if r['p']['holdout']:ax.plot(r['p']['h_s'],r['p'][field],marker='*',markersize=13,color=colors[v])
keep('rapid-cut-native-run-baseline',rr,['h_s','control_native_run_gap','short_native_run_gap'])
assert all(r['p']['control_native_run_gap']==r['p']['short_native_run_gap'] for r in rr)
ax.loglog([r['p']['h_s'] for r in rr],[r['p']['control_native_run_gap'] for r in rr],color='#7e858c',ls=':',label='native Run baseline (not subtracted)')
ax.axvline(1/15360,color='#b2b2b2',lw=.7);ax.set_xticks([1/240,1/960,1/3840,1/15360,1/61440],['1/240','1/960','1/3840','1/15360','1/61440'],fontsize=8);ax.invert_xaxis();ax.set(xlabel='h (s); star = preselected finer holdout',ylabel='Muzzle finite branch gap (m/s)',title='Rapid cut .34: estimator h is fixed at1/15360; no C1 proof');ax.grid(alpha=.2);ax.legend(fontsize=8)
y=np.arange(len(profiles))
for ax,kind,title,xlabel in [(axes[1,0],'angle','10 unpaused profiles: maxima may occur at different times','sampled maximum native-relative angle (deg)'),(axes[1,1],'rate','Fixed1/240 grid: shorter carry can raise socket-rate proxy','maximum finite configuration socket rate (m/s)')]:
 for i,v in enumerate(colors):
  witnesses=[];vals=[]
  for p in profiles:
   if kind=='angle':
    rr=trace(v,p);w=max(rr,key=lambda r:r['p']['angle_rad']);value=math.degrees(w['p']['angle_rad']);fields=['angle_rad']
   else:
    rr=[r for r in rows if r['record_type']=='rate' and r['variant']==v and r['p']['scenario']==p and r['population']=='unpaused-fixed-grid'];assert rr
    assert all(abs(r['p']['delta_t_s']-1/240)<=1e-12 for r in rr);w=max(rr,key=lambda r:r['p']['socket_rate_m_s']);value=w['p']['socket_rate_m_s'];fields=['socket_rate_m_s','delta_t_s','from_sample_id','to_sample_id']
   witnesses.append(w);vals.append(value)
  keep('profile-max-'+kind+'-'+v,witnesses,fields,'maximum perprofile over declared population;IDs are individual maximum witnesses')
  ax.barh(y+(i-.5)*.34,vals,.34,label=labels[v],color=colors[v])
 ax.set(yticks=y,yticklabels=profiles,xlabel=xlabel,title=title);ax.invert_yaxis();ax.grid(axis='x',alpha=.2);ax.legend(fontsize=8,loc='lower right')
trajectories=[r for r in rows if r['record_type']=='trajectory' and r['population']=='unpaused-shoot-stream'];w=max(trajectories,key=lambda r:r['p']['Muzzle_deviation_m']);keep('max-paired-unpaused-socket-deviation',[w],['Muzzle_deviation_m','time_s','scenario'],'maximum retained paired socket separation between configs;not native-target error')
fig.suptitle('ST-22-74 | DRAFT predeclared .08 vs .12 experiment | SAME frozen helper/GLB; no profile selected',fontsize=13)
fig.supxlabel(f'Finite samples only; no art/target/contact/C1/runtime/G1 acceptance. Fixed-grid rate is a configuration proxy, not instantaneous or physical game speed.\nPaired unpaused socket deviation max {w["p"]["Muzzle_deviation_m"]*1000:.3f} mm ({w["p"]["scenario"]});2m aim guide is NOT range/miss/hit. Source curves/flags stay in raw.',fontsize=9)
fig.savefig(out/'short-bridge-tradeoff.png',dpi=145);fig.savefig(out/'short-bridge-tradeoff.svg',metadata={'Date':None});plt.close(fig)
manifest={'status':'PARENT_PLOT_LINEAGE_SELF_CHECKED','reportSha256':sha(report_bytes),'rawGzipSha256':sha(packed),'rawCsvSha256':sha(raw),'scriptSha256':sha(Path(__file__).read_bytes()),'combinedRows':len(rows),'series':series,'outputs':{p.name:sha(p.read_bytes()) for p in out.iterdir()},'noNewAnimationSamples':True,'limits':'Maxima not necessarily simultaneous; finite branchh andfixed1/240 rates have different populations. No scalar score/winner/continuous bound/target/art/G1 acceptance.'}
(out/'plot-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');print(json.dumps({'plots':1,'lineageSeries':len(series),'rawRows':len(rows)}))
