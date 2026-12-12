"""ST71 same-author plots, from retained numeric rows only; no extra animation samples."""
import csv
import os
os.environ.setdefault("MPLCONFIGDIR", "/tmp/cyber-st71-matplotlib")
import gzip
import hashlib
import json
import math
import sys
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np

study, out_arg = map(Path, sys.argv[1:])
study = study.resolve()
repo = study.parents[4]
out = out_arg.absolute()
assert out != Path('/') and out != repo and repo not in out.parents and out not in repo.parents
assert not out.exists(), 'Fresh external output required'
assert not any(p.is_symlink() for p in [out, *out.parents]), 'No output symlink ancestry'
out.mkdir(parents=True)
sha = lambda b: hashlib.sha256(b).hexdigest()
blob = (study / 'aim-cue-trace.csv.gz').read_bytes()
raw = gzip.decompress(blob)
audit_bytes = (study / 'aim-cue-audit.json').read_bytes()
audit = json.loads(audit_bytes)
assert sha(raw) == audit['raw']['trace']['sha256']
assert sha(blob) == audit['raw']['trace']['gzipSha256']
rows = list(csv.DictReader(raw.decode().splitlines()))
assert len(rows) == audit['counts']['traceRows']
colors = {'pose67': '#2067b1', 'velocity70': '#a4369c'}
variants = list(colors)
manual = next(s['scenario'] for s in audit['summaries'] if s['profileType'] == 'manual-wall-paused')
lineage = []

def selected(variant, scenario):
    return [r for r in rows if r['variant'] == variant and r['scenario'] == scenario and r['angle_rad']]

def retain(name, records, fields):
    lineage.append({'series': name, 'variant': records[0]['variant'] if records else None,
                    'scenario': records[0]['scenario'] if records else None,
                    'sample_ids': [int(r['sample_id']) for r in records], 'fields': fields,
                    'filter': 'live rows in recorded order, including same-time before/after snapshots'})

def intervals(records, key):
    # Conservative spans between consecutive sampled wall times; transitions are sampled commands.
    values = [r for r in records if r['sample_kind'] == 'sample']
    result = []
    for a, b in zip(values, values[1:]):
        if a[key] == 'true': result.append((float(a['time_s']), float(b['time_s'])))
    return result

plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 10, 'axes.spines.top': False,
                     'axes.spines.right': False, 'svg.hashsalt': 'ST71-aim-cue'})
fig, axes = plt.subplots(2, 2, figsize=(14, 9), layout='constrained')
ax = axes[0, 0]
for v in variants:
    rr = selected(v, 'rapid'); retain('rapid-angle-' + v, rr, ['time_s', 'angle_rad'])
    ax.plot([float(r['time_s']) for r in rr], [math.degrees(float(r['angle_rad'])) for r in rr], color=colors[v], label=v)
for t in [.30, .34, .38]: ax.axvline(t, color='gray', lw=.7, ls=':')
ax.set(xlim=(.28, .65), xlabel='wall / authored time (s, unpaused)', ylabel='actual vs same-time native angle (deg)', title='Rapid: early carry can rotate farther from native')
ax.legend(); ax.grid(alpha=.2)
ax = axes[0, 1]
profiles = [s['scenario'] for s in audit['summaries'] if s['variant'] == 'pose67' and s['profileType'] == 'unpaused-shoot-stream']
y = np.arange(len(profiles))
for i, v in enumerate(variants):
    ss = [next(s for s in audit['summaries'] if s['variant'] == v and s['scenario'] == p) for p in profiles]
    witnesses = [next(r for r in selected(v, s['scenario']) if int(r['sample_id']) == s['maxAngle']['sample_id']) for s in ss]
    lineage.append({'series': 'profile-angle-max-' + v, 'witnesses': [{'scenario': r['scenario'], 'sample_id': int(r['sample_id']), 'sample_kind': r['sample_kind'], 'time_s': float(r['time_s']), 'angle_rad': float(r['angle_rad'])} for r in witnesses], 'aggregation': 'maximum over all retained live rows per profile'})
    ax.barh(y + (i-.5)*.34, [math.degrees(s['maxAngle']['value']) for s in ss], .34, color=colors[v], label=v)
ax.set(yticks=y, yticklabels=profiles, xlabel='sampled maximum angle (deg)', title='10 profiles: maximum is not an acceptance threshold')
ax.invert_yaxis(); ax.grid(axis='x', alpha=.2); ax.legend(loc='lower right')
ax = axes[1, 0]
for v in variants:
    rr = selected(v, manual); retain('manual-angle-' + v, rr, ['time_s', 'angle_rad', 'actual_fx_visible', 'paused'])
    ax.plot([float(r['time_s']) for r in rr], [math.degrees(float(r['angle_rad'])) for r in rr], color=colors[v], label=v)
    fx = [r for r in rr if r['actual_fx_visible'] == 'true']
    ax.scatter([float(r['time_s']) for r in fx], [math.degrees(float(r['angle_rad'])) for r in fx], s=8, color=colors[v], alpha=.6)
for a, b in [(.42,.70),(.78,.90)]: ax.axvspan(a,b,color='#dde2e7',alpha=.7)
ax.set(xlim=(.28,1.5), xlabel='wall time (s; gray = character paused)', ylabel='actual vs same-time native angle (deg)', title='Manual early Burst fixture: dots = actual FX visible')
ax.legend(); ax.grid(alpha=.2)
ax = axes[1, 1]
rr = selected('velocity70', manual)
for key, level, color, label in [('source_flash_age_annotation',1,'#d98420','source flash AGE annotation'),('actual_fx_visible',0,'#218252','actual manual Burst visibility')]:
    for a,b in intervals(rr,key): ax.plot([a,b],[level,level],color=color,lw=9,solid_capstyle='butt')
    retain('manual-timing-' + key, [r for r in rr if r['sample_kind']=='sample'], ['time_s',key])
for a,b in [(.42,.70),(.78,.90)]: ax.axvspan(a,b,color='#dde2e7',alpha=.7)
for t in [.40,.76,1.08]: ax.plot(t,-.22,'^',color='#218252',clip_on=False)
ax.set(xlim=(.28,1.5),ylim=(-.4,1.5),yticks=[0,1],yticklabels=['actual manual FX','source AGE annotation'],xlabel='wall time (s; triangles = explicit Burst commands)',title='Source cue annotations never dispatch FX')
ax.text(.32,1.34,'Shoot age pauses; FX clock continues. Source .18-.38 s; FX clip ~.20 s.',fontsize=9)
fig.suptitle('ST-22-71 | DRAFT diagnostic | SELF-VERIFIED; independent review NOT VERIFIED (agent credit)',fontsize=13)
fig.supxlabel('Frozen67 / candidate70 unchanged. 240 Hz grid + declared event boundaries. Finite samples only; no gameplay cadence or art/G1 acceptance.',fontsize=10)
fig.savefig(out/'angle-and-cue.png',dpi=145)
fig.savefig(out/'angle-and-cue.svg',metadata={'Date': None})
plt.close(fig)

fig = plt.figure(figsize=(13,6.7),layout='constrained')
for panel, scenario in enumerate(['rapid',manual],1):
    s = next(s for s in audit['summaries'] if s['variant']=='velocity70' and s['scenario']==scenario)
    witness = next(r for r in selected('velocity70',scenario) if int(r['sample_id'])==s['maxAngle']['sample_id'])
    # Pair by exact wall time and sample kind/event index; no nearest-time substitution.
    paired = [next(r for r in selected(v,scenario) if r['time_s']==witness['time_s'] and r['sample_kind']==witness['sample_kind'] and r['event_index']==witness['event_index']) for v in variants]
    ax=fig.add_subplot(1,2,panel,projection='3d'); points=[]
    native_matrices=[json.loads(r['native_world_matrix']) for r in paired]
    assert max(abs(a-b) for a,b in zip(*native_matrices)) < 1e-10
    for r in paired:
        p=np.array(json.loads(r['actual_position_m'])); t=np.array(json.loads(r['actual_tip_m'])); points.extend([p,t])
        # Matplotlib vertical Z displays world Y; horizontal axes display world X/Z.
        ax.plot([p[0],t[0]],[p[2],t[2]],[p[1],t[1]],color=colors[r['variant']],label=f"{r['variant']} actual {math.degrees(float(r['angle_rad'])):.2f} deg",lw=2,marker='o',markersize=4)
        retain('guide-'+scenario+'-'+r['variant'],[r],['actual_position_m','actual_tip_m','native_position_m','native_tip_m','angle_rad'])
    r=witness; p=np.array(json.loads(r['native_position_m']));t=np.array(json.loads(r['native_tip_m']));points.extend([p,t])
    ax.plot([p[0],t[0]],[p[2],t[2]],[p[1],t[1]],color='#be7b00',ls='--',lw=2,marker='s',markersize=4,label='same-time native masked reference')
    pts=np.array(points);center=(pts.min(axis=0)+pts.max(axis=0))/2; span=max(np.ptp(pts,axis=0))*.60
    ax.set(xlim=(center[0]-span,center[0]+span),ylim=(center[2]-span,center[2]+span),zlim=(center[1]-span,center[1]+span),xlabel='world X (m)',ylabel='world Z (m)',zlabel='world Y (m)',title=f"{scenario}\nwall {float(r['time_s']):.9f}s; {r['sample_kind']}; age {float(r['shot_age_s']):.6f}s")
    ax.set_box_aspect((1,1,1));ax.view_init(elev=22,azim=-55);ax.legend(fontsize=8,loc='upper left')
fig.suptitle('2 m guide witnesses | socket translation + normalized world Muzzle +Y\nDRAFT geometry only: guide length is NOT range, target, miss distance or hit evidence',fontsize=12)
fig.supxlabel('No model render / no new animation sampling. Two actual variants and one shared same-time native FK reference. Independent review NOT VERIFIED.',fontsize=10)
fig.savefig(out/'guide-witnesses.png',dpi=145)
fig.savefig(out/'guide-witnesses.svg',metadata={'Date':None})
plt.close(fig)
manifest={'status':'SELF_VERIFIED_PLOT_LINEAGE_INDEPENDENT_REVIEW_NOT_VERIFIED','traceGzipSha256':sha(blob),'traceCsvSha256':sha(raw),'auditSha256':sha(audit_bytes),'scriptSha256':sha(Path(__file__).read_bytes()),'traceRows':len(rows),'axisUnits':{'angle':'degrees converted from angle_rad','position':'meters in world X/Z/Y','time':'seconds; wall vs authored explicitly labeled'},'guideLengthM':2,'series':lineage,'outputs':{p.name:sha(p.read_bytes()) for p in sorted(out.iterdir()) if p.suffix in ('.png','.svg')},'limits':'Same-author graphs from retained rows, no rendered character/extra samples, no continuous bounds/target aim/art/runtime/G1 acceptance.'}
(out/'plot-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps({'plots':2,'lineageSeries':len(lineage),'traceRows':len(rows)}))
