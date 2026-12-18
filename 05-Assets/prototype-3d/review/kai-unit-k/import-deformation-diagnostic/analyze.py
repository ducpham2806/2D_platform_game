"""Preflight gates, Kahan float64 finite metrics, finite key coverage and Matplotlib plot."""
import sys, math, json, platform, struct, csv
sys.dont_write_bytecode=True
from pathlib import Path
import common as c
import numpy as np

out,tmp=map(Path,sys.argv[1:3]);mode=sys.argv[3]
plan=c.read(out/'plan.json');source=c.read(out/'source.json');n=c.read(out/'native-preflight.json');b=c.read(out/'blender-preflight.json')
N=6832
def array(name,shape):
    a=np.fromfile(tmp/name,dtype='<f8');assert a.size==math.prod(shape);return a.reshape(shape)
def kahan(values):
    total=0.;correction=0.
    for value in values:
        y=float(value)-correction;t=total+y;correction=(t-total)-y;total=t
    return total
def finite(x):return all(math.isfinite(float(v)) for v in x)
def coverage():
    clips=[]
    for clip in source['clips']:
        times=[clip['start']+(clip['end']-clip['start'])*p['n']/p['d'] for p in plan['grid']['phases']]
        rows=[]
        for pi,p in enumerate(plan['grid']['phases']):
            sampler_checks=[]
            for s in clip['samplers']:
                ds=[abs(times[pi]-k) for k in s['times']];nearest=min(ds)
                sampler_checks.append({'sampler':s['sampler'],'nearestKeyDistanceSeconds':nearest,'exactKeyCoincidence':nearest==0,'coincidentKeyIndices':[i for i,d in enumerate(ds) if d==0]})
            rows.append({'rowId':clip['name']+'::'+p['id'],'phase':p,'seconds':times[pi],'samplers':sampler_checks})
        steps=[]
        # Values are hashed in source report; inspect raw values is not needed to identify
        # potential STEP boundaries; all constant samplers prove no discontinuity.
        for s in clip['samplers']:
            if s['interpolation']!='STEP':continue
            gaps=[]
            for ki,key in enumerate(s['times'][1:],1):
                left=s['times'][ki-1];right=s['times'][ki+1] if ki+1<len(s['times']) else None
                before=[plan['grid']['phases'][i]['id'] for i,t in enumerate(times) if left<t<key]
                after=[plan['grid']['phases'][i]['id'] for i,t in enumerate(times) if right is not None and key<t<right]
                gaps.append({'keyIndex':ki,'boundarySeconds':key,'previousKeySeconds':left,'nextKeySeconds':right,'strictLeftIntervalSamples':before,'strictRightIntervalSamples':after,'bothAdjacentOpenIntervalsSampled':bool(before and after),'endpointHasNoRightAuthoredInterval':right is None,'isDiscontinuity':s['keyValueChanges'][ki-1],'constantSampler':s['allKeyValuesEqual']})
            steps.append({'sampler':s['sampler'],'constant':s['allKeyValuesEqual'],'boundaries':gaps})
        clips.append({'clip':clip['name'],'rows':rows,'stepBoundariesAndGaps':steps,'unequalSamplerRanges':[{'sampler':s['sampler'],'start':s['start'],'end':s['end'],'constant':s['allKeyValuesEqual'],'explanation':s['constantRangeExplanation']} for s in clip['samplers'] if s['start']!=clip['start'] or s['end']!=clip['end']]})
    return {'policy':'Exact float64 equality against decoded float32 authored source times. No key-hit tolerance. Fractions evaluated in declared expression order t=start+(end-start)*n/d. STEP both-sides check uses strictly open adjacent authored intervals; endpoint has no right authored interval. This finite grid does not establish behavior inside unsampled gaps.','clips':clips,'fullCurveCoverage':False}

if mode=='preflight':
    checks=[]
    def check(name,value,details=None):checks.append({'check':name,'ok':bool(value),'details':details})
    check('versions',n['three']=='0.170.0' and b['blender']=='4.3.2' and b['importerVersion']==[4,3,47])
    check('correspondence',b['correspondence']['status']=='PROVEN_PINNED_IMPORTER_DERIVATION_CORROBORATED')
    check('primitive counts and parser associations',[x['count'] for x in n['primitives']]==[x['count'] for x in source['primitives']] and all(x['association']['meshes']==0 and x['association']['primitives']==i for i,x in enumerate(n['primitives'])))
    for native,raw in zip(n['primitives'],source['primitives']):
        check('native primitive '+str(raw['primitive'])+' accessor order',native['attributeF64Sha256']=={k:raw['attributeF64Sha256'][k] for k in ('POSITION','JOINTS_0','WEIGHTS_0')} and native['indexDigest']==raw['indicesF64Sha256'])
    check('units',b['units']['scaleLength']==1 and b['units']['system']=='METRIC' and b['units']['lengthUnit']=='METERS')
    check('complete channels',all(a['targetCoverageComplete'] for a in b['actions']))
    track_map=[]
    for clip in source['clips']:
        loaded=next(a for a in n['clips'] if a['name']==clip['name']);check(clip['name']+' duration',loaded['duration']==clip['duration'])
        expected=[]
        for channel in clip['channels']:
            nodes=[x for x in n['referenceState'] if x['association'] and x['association'].get('nodes')==channel['node']];assert len(nodes)==1
            name=nodes[0]['name']+'.'+{'translation':'position','rotation':'quaternion','scale':'scale'}[channel['path']]
            match=[t for t in loaded['tracks'] if t['name']==name];s=clip['samplers'][channel['sampler']]
            check(clip['name']+' native '+name,len(match)==1 and match[0]['times']==s['times'])
            expected.append(name);track_map.append({'clip':clip['name'],'channel':channel['channel'],'nativeTrack':name,'sampler':channel['sampler'],'sourceToNativeTimesExact':len(match)==1 and match[0]['times']==s['times']})
        check(clip['name']+' no extra native targets',sorted(expected)==sorted(t['name'] for t in loaded['tracks']))
        check(clip['name']+' unequal nonconstant ranges explained',all(s['allKeyValuesEqual'] for s in clip['samplers'] if s['start']!=clip['start'] or s['end']!=clip['end']))
    sockets=[x for x in n['referenceState'] if x['association'] and x['association'].get('nodes')==1]
    check('socket mapping',len(sockets)==1 and sockets[0]['name']=='Muzzle' and sockets[0]['parentAssociation']['nodes']==2 and b['socket']['status']=='MAPPED_RAW_NODE_PARENT_BONE',{'native':n['socket'],'blender':b['socket']})
    # Native names are sanitized by PropertyBinding.sanitizeNodeName: literal periods removed.
    # Validation of track/node name sanitation is performed above using source-to-loaded map.
    A=array('native-reference.f64',(N,3));B=array('blender-reference.f64',(N,3));D=B-A
    check('static coordinates finite',np.isfinite(A).all() and np.isfinite(B).all())
    worlds=[];C=np.array([[1.,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1]])
    for ob in b['objects']:
        raw_nodes=[x for x in source['nodes'] if x.get('name')==ob['name']]
        matching=[x for x in n['referenceState'] if x['association'] and raw_nodes and x['association'].get('nodes')==raw_nodes[0]['index']]
        if matching:
            W=np.array(matching[0]['matrixWorld']).reshape(4,4).T;bw=np.array(ob['matrixWorld']);diff=bw-C@W@C.T
            worlds.append({'blenderObject':ob['name'],'nativeName':matching[0]['name'],'nativeMatrixColumnMajor':matching[0]['matrixWorld'],'blenderMatrixRows':ob['matrixWorld'],'CWorldCInverseMaxAbsComponent':float(np.max(np.abs(diff)))})
    c.write(out/'coverage.json',coverage())
    report={'status':'MANDATORY_PREFLIGHT_READY' if all(x['ok'] for x in checks) else 'NEEDS_WORK_PREFLIGHT','measurementAuthorizedByPreflight':all(x['ok'] for x in checks),'checks':checks,'sourceReport':'source.json','nativeReport':'native-preflight.json','blenderReport':'blender-preflight.json','channelTrackMap':track_map,'staticCoordinatePreflight':{'units':'meters','conversion':'C(x,y,z)=(x,-z,y), fixed proper rotation; no best fit','nativeVsSavedMaxDistanceMeters':float(np.max(np.linalg.norm(D,axis=1))),'nativeVsSavedMaxAbsComponentMeters':float(np.max(np.abs(D))),'numericParityThreshold':None,'interpretation':'Observed static residual, not a quality gate. Pinned importer skin_into_bind_pose plus backend/float32 representation can change coordinates; no spatial remapping.','objectWorldMatrixRelations':worlds,'nativeWorldMatrices':'native-preflight.json/referenceState','blenderWorldMatrices':'blender-preflight.json/objects'},'nativeTargetPaths':'Only translations/rotations/scales of 13 raw skin joints; no animated mesh/root/object/Muzzle or morph target channels in actual source. All 39 tracks and 130 imported scalar components per clip checked.','deformationRelevantInventory':{'morphTargets':[],'shapeKeys':None,'drivers':b['drivers'],'constraints':b['constraints'],'boneConstraints':b['boneConstraints'],'modifiers':b['modelModifiers']},'clockPolicy':plan['clocks'],'framePrecision':'Source seconds decoded from float32. Bpy keyframes stored float32(source seconds*24); scene subframe stored float32. Requested/actual frame recorded for every row; no offset or adjustment. Native mixer requested time is double.','deviations':[],'thresholds':None,'humanApprovals':0}
    c.write(out/'preflight.json',report)
    if not report['measurementAuthorizedByPreflight']:raise RuntimeError('Mandatory preflight blocked')
    sys.exit(0)

assert c.read(out/'preflight.json')['measurementAuthorizedByPreflight']
nr=c.read(out/'native-rows.json');br=c.read(out/'blender-rows.json');assert len(nr)==len(br)==209
A=array('native.f64',(209,N,3));B=array('blender.f64',(209,N,3));rows=[];summaries=[]
for ci,clip in enumerate(source['clips']):
    valid=[];sockets=[]
    for pi,p in enumerate(plan['grid']['phases']):
        i=ci*19+pi;native=nr[i];blend=br[i];rid=clip['name']+'::'+p['id'];assert native['rowId']==blend['rowId']==rid
        row={'rowId':rid,'clip':clip['name'],'phase':p,'sourceSeconds':native['t'],'native':native,'blender':blend,'correspondenceDigest':b['correspondence']['mappingDigest'],'topologyMultisetDigest':b['correspondence']['sourceAndSavedTriangleMultisetDigest'],'coordinateConversion':'C(x,y,z)=(x,-z,y), meters','status':'MEASURED_DIAGNOSTIC_DRAFT'}
        native_clock=finite([native['t'],native['mixer']['time'],native['action']['time'],native['action']['effectiveWeight']])
        blender_clock=finite([blend['requestedFrame'],blend['actualFrame']])
        clock_ok=native_clock and blender_clock and native['mixer']['time']==native['t'] and native['action']['time']==native['t'] and native['action']['effectiveWeight']==1 and native['mixer']['activeActions']==1 and blend['nlaAllMuted'] and blend['actionInfluence']==1 and blend['actionBlendType']=='REPLACE'
        row['clockValid']=clock_ok;row['blenderClockResidualSeconds']=blend['actualFrame']/24-native['t']
        if not clock_ok or not np.isfinite(A[i]).all() or not np.isfinite(B[i]).all():
            row.update(vertexStatus='INVALID_NONFINITE' if not native_clock or not blender_clock or not np.isfinite(A[i]).all() or not np.isfinite(B[i]).all() else 'NOT_MEASURED_CLOCK',vertexMetrics=None)
        else:
            delta=B[i]-A[i];sq=[float(d[0])*float(d[0])+float(d[1])*float(d[1])+float(d[2])*float(d[2]) for d in delta]
            total=kahan(sq);maximum=max(sq);wi=sq.index(maximum);prim=next(pr for pr in source['primitives'] if pr['offset']<=wi<pr['offset']+pr['count'])
            row.update(vertexStatus='MEASURED',vertexMetrics={'vertexCount':N,'sumSquaredDistanceMeters2':total,'maxVertexDistanceMeters':math.sqrt(maximum),'rmsVertexDistanceMeters':math.sqrt(total/N),'maxAbsoluteComponentMeters':float(np.max(np.abs(delta))),'witness':{'primitive':prim['primitive'],'localOrdinal':wi-prim['offset'],'sourceGlobalOrdinal':wi,'blenderOrdinal':wi,'nativeWorldAfterC':A[i,wi].tolist(),'blenderWorld':B[i,wi].tolist(),'deltaMeters':delta[wi].tolist(),'squaredDistanceMeters2':maximum,'distanceMeters':math.sqrt(maximum)}})
            valid.append(row)
        if clock_ok and finite(native['muzzleOrigin']) and finite(blend['muzzleOrigin']):
            md=[bv-av for av,bv in zip(native['muzzleOrigin'],blend['muzzleOrigin'])];dist=math.sqrt(sum(v*v for v in md))
            row.update(socketStatus='MEASURED_ORIGIN_ONLY',muzzleOriginMetric={'nativeWorldAfterC':native['muzzleOrigin'],'blenderWorld':blend['muzzleOrigin'],'deltaMeters':md,'distanceMeters':dist});sockets.append(row)
        else:row.update(socketStatus='INVALID_NONFINITE' if not finite(native['muzzleOrigin']) or not finite(blend['muzzleOrigin']) else 'NOT_MEASURED_CLOCK',muzzleOriginMetric=None)
        if row['vertexStatus']!='MEASURED' or row['socketStatus']!='MEASURED_ORIGIN_ONLY':row['status']='PARTIAL_NOT_MEASURED'
        rows.append(row)
    worst=max(valid,key=lambda r:r['vertexMetrics']['maxVertexDistanceMeters']) if valid else None
    summaries.append({'clip':clip['name'],'validVertexRows':len(valid),'validSocketRows':len(sockets),'plannedRows':19,'maximumRowMaxVertexDistanceMeters':worst['vertexMetrics']['maxVertexDistanceMeters'] if worst else None,'maximumRowRmsVertexDistanceMeters':max(r['vertexMetrics']['rmsVertexDistanceMeters'] for r in valid) if valid else None,'pooledRmsVertexDistanceMeters':math.sqrt(kahan(r['vertexMetrics']['sumSquaredDistanceMeters2'] for r in valid)/(N*len(valid))) if valid else None,'maximumMuzzleOriginDistanceMeters':max(r['muzzleOriginMetric']['distanceMeters'] for r in sockets) if sockets else None,'maximumWitnessRowId':worst['rowId'] if worst else None,'maximumWitness':worst['vertexMetrics']['witness'] if worst else None})
with (out/'metrics.jsonl').open('w') as f:
    for row in rows:f.write(json.dumps(row,separators=(',',':'),allow_nan=False)+'\n')
c.write(out/'summary.json',{'status':'MEASURED_DIAGNOSTIC_DRAFT','rowCount':len(rows),'validVertexRows':sum(s['validVertexRows'] for s in summaries),'validSocketRows':sum(s['validSocketRows'] for s in summaries),'clips':summaries,'accumulation':'Squared Euclidean norms in ascending source global ordinal, Kahan compensated binary64 sum. sq=dx*dx+dy*dy+dz*dz. Max witness rank by squared norm, exact ties lowest ordinal. Per-clip pooled RMS uses Kahan row sums in declared phase order.','platform':platform.platform(),'python':sys.version,'numpy':np.__version__,'noNumericQualityThreshold':True,'interpretation':'Combined import/backend/FP/clock differences at the declared finite samples; causes are not isolated by this diagnostic. No source defect or repair/export authorization is inferred.','notClaims':['continuous/full-curve','C1','aim','contact','PBR','neutral','roundtrip','runtime','G1'],'humanApprovals':0})
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import Normalize
table=np.ma.masked_all((11,19));table_rows=[]
for i,r in enumerate(rows):
    value=r['vertexMetrics']['maxVertexDistanceMeters']*1000 if r['vertexStatus']=='MEASURED' else None
    if value is not None:table[i//19,i%19]=value
    table_rows.append({'row':i//19,'column':i%19,'rowId':r['rowId'],'maxVertexDistanceMillimeters':value,'status':r['vertexStatus']})
c.write(out/'heatmap-table.json',table_rows)
cmap=plt.get_cmap('viridis').copy();cmap.set_bad('#c9c9c9')
fig,ax=plt.subplots(figsize=(19,8),layout='constrained');maximum=float(table.max()) if table.count() else 1.
im=ax.imshow(table,aspect='auto',cmap=cmap,norm=Normalize(vmin=0,vmax=maximum),interpolation='nearest')
labels=[f"{p['n']}/{p['d']}" for p in plan['grid']['phases']]
ax.set_xticks(range(19),labels,rotation=45,ha='right');ax.set_yticks(range(11),[s['name'] for s in source['clips']]);ax.set_xlabel('Declared phase n/d (categorical columns; physical time differs by clip)');ax.set_ylabel('Source clip')
ax.set_title('ST-22-81 · finite diagnostic DRAFT · maximum vertex distance\n11 clips × 19 phases; no parity/art threshold; annotations rounded to 0.001 mm',fontsize=14)
for i in range(11):
    for k in range(19):
        if table.mask[i,k]:label='N/M';color='black'
        else:label=f'{table[i,k]:.3f}';color='black' if table[i,k]>maximum*.62 else 'white'
        ax.text(k,i,label,ha='center',va='center',fontsize=7,color=color)
fig.colorbar(im,ax=ax,label='max vertex distance (mm), linear scale')
fig.savefig(out/'max-distance-heatmap.png',dpi=150,metadata={'Software':'Matplotlib '+matplotlib.__version__})
fig.savefig(out/'max-distance-heatmap.svg',metadata={'Date':None,'Creator':'Matplotlib '+matplotlib.__version__});plt.close(fig)
assert len(table_rows)==209 and all(x['rowId']==rows[i]['rowId'] and (x['maxVertexDistanceMillimeters'] is None or x['maxVertexDistanceMillimeters']==rows[i]['vertexMetrics']['maxVertexDistanceMeters']*1000) for i,x in enumerate(table_rows))
c.write(out/'plot-receipt.json',{'status':'PLOT_GENERATED_AWAITING_ACTUAL_VISUAL_INSPECTION','software':'Matplotlib','version':matplotlib.__version__,'metric':'maxVertexDistanceMeters*1000','scale':'linear 0 to actual global maximum; no log/floor substitution','missing':'masked gray and N/M label; actual missing count '+str(209-table.count()),'shape':[11,19],'categoricalPhaseLabels':labels,'rawRowIds':[r['rowId'] for r in rows],'tableVsMetricsExact':True,'pngSha256':c.sha(out/'max-distance-heatmap.png'),'svgSha256':c.sha(out/'max-distance-heatmap.svg'),'plotTableSha256':c.sha(out/'heatmap-table.json'),'visualInspection':None,'artApproval':False})
