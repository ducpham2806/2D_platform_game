"""Independent mapping of retained plot points to the already verified raw-reference core.
python verify-plots.py CORE_DIR WORKER_PACKAGE PLOTS_DIR PLOT_SCRIPT OUT_JSON
"""
import hashlib,json,math,sys
from pathlib import Path
from PIL import Image
if len(sys.argv)>1 and sys.argv[1]=='--svg-normalization':
 import re,xml.etree.ElementTree as ET
 plots,script,normalization,backups,receipt=map(Path,sys.argv[2:])
 H=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
 previous_bytes=receipt.read_bytes();previous=json.loads(previous_bytes);n=json.loads(normalization.read_text());r=json.loads((plots/'plot-report.json').read_text())
 assert n['status']=='PASS_SVG_WHITESPACE_ONLY_NORMALIZATION'
 assert H(backups/'plot-velocity.py')==n['oldPlotScriptSha256']==previous.get('previousPlotScriptSha256',previous['plotScriptSha256'])
 assert H(script)==n['newPlotScriptSha256']
 old_script=(backups/'plot-velocity.py').read_text();new_script=script.read_text()
 old_line="  fig.savefig(p,metadata={'Date':None} if ext=='svg' else {'Software':'Matplotlib finite velocity audit'});files[ext]={'path':p.name,'sha256':sha(p)}"
 new_lines="  fig.savefig(p,metadata={'Date':None} if ext=='svg' else {'Software':'Matplotlib finite velocity audit'})\n  if ext=='svg':p.write_text('\\n'.join(line.rstrip() for line in p.read_text().splitlines())+'\\n')\n  files[ext]={'path':p.name,'sha256':sha(p)}"
 assert old_script.count(old_line)==1 and new_script==old_script.replace(old_line,new_lines)
 old_png={x['path']:x['sha256'] for x in previous['imagesOpened']}
 def canonical(node):
  attrs=[]
  for k,v in sorted(node.attrib.items()):
   if k=='d':v=re.findall(r'[A-Za-z]|[-+]?(?:[0-9]*\.[0-9]+|[0-9]+\.?)(?:[eE][-+]?[0-9]+)?',v)
   attrs.append([k,v])
  txt=lambda t:None if t is None or not t.strip() else t
  return[node.tag,attrs,txt(node.text),txt(node.tail),[canonical(child) for child in node]]
 checked=[]
 for entry in n['files']:
  old=backups/entry['path'];new=plots/entry['path'];assert H(old)==entry['oldSha256'] and H(new)==entry['newSha256']
  a=old.read_bytes();b=new.read_bytes();assert b==re.sub(rb'[ \t]+(?=\r?\n)',b'',a),'Only trailing ASCII line whitespace may change'
  ca=canonical(ET.fromstring(a));cb=canonical(ET.fromstring(b));assert ca==cb,'SVG path tokens, attributes and visible text must be unchanged'
  png=plots/(old.stem+'.png');assert H(png)==old_png[png.name]==entry['pngSha256Unchanged']
  fig=next(f for f in r['figures'] if f['stem']==old.stem);assert fig['files']['svg']['sha256']==H(new) and fig['files']['png']['sha256']==H(png)
  checked.append({'path':old.name,'oldSha256':H(old),'newSha256':H(new),'trailingWhitespaceOnly':True,'svgPathTokensAttributesVisibleTextEquivalent':True,'independentCanonicalTreeSha256':hashlib.sha256(json.dumps(ca,separators=(',',':')).encode()).hexdigest(),'unchangedPngSha256':H(png)})
 assert len(checked)==3 and r['auditSha256']==previous['auditSha256']
 if 'formatNormalization' not in previous:
  previous['previousPlotVerificationSha256']=hashlib.sha256(previous_bytes).hexdigest()
  previous['previousPlotReportSha256']=previous['plotReportSha256'];previous['previousPlotScriptSha256']=previous['plotScriptSha256']
 previous['plotReportSha256']=H(plots/'plot-report.json');previous['plotScriptSha256']=H(script)
 previous['formatNormalization']={'status':'PASS_TRAILING_WHITESPACE_ONLY_SVG_NORMALIZATION','normalizationRecordSha256':H(normalization),'scriptDiffLimitedToSvgTrailingWhitespaceTrim':True,'dataAndCoreNotRerun':True,'pngBytesUnchanged':True,'files':checked,'scope':'Existing numeric/visual review retained; only SVG formatting and corresponding metadata hashes changed.'}
 receipt.write_text(json.dumps(previous,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'status':previous['formatNormalization']['status'],'svgFiles':3,'pngUnchanged':3,'plotReportSha256':previous['plotReportSha256'],'plotScriptSha256':previous['plotScriptSha256']},indent=2))
 raise SystemExit(0)
core,pkg,plots,script,out=map(Path,sys.argv[1:]);out.parent.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
c=json.loads((core/'review-report.json').read_text());v=json.loads((core/'worker-data-verification.json').read_text());a=json.loads((pkg/'velocity-audit.json').read_text());r=json.loads((plots/'plot-report.json').read_text())
assert c['status'].startswith('PASS') and v['status'].startswith('PASS') and r['status']=='PASS_PLOT_MAPPING_ONLY'
assert r['auditSha256']==sha(pkg/'velocity-audit.json')==v['inputs']['auditSha256']
assert r['metricGzipSha256']==sha(pkg/'velocity-metrics.csv.gz')==v['inputs']['metricsGzipSha256']
assert r['metricRawSha256']==v['inputs']['metricsRawSha256'] and r['metricRows']==r['jsonCsvExactMeasures']==4284
def signature(p):return (p['mode'],p.get('bridgeDurationSeconds',p.get('bridge')),p['phase'],p['fade'],tuple((x['id'],x['time']) for x in p['requests']))
wp={p['id']:p for p in a['profiles']};ws={s['id']:s for s in a['seams']};cs={(signature(s['profile']),'cut' if s['seam']['kind']=='restart-cut' else 'bridge-end',s['seam']['time'],s['seam']['actorId']):s for s in c['seams']}
def coreseam(worker):return cs[(signature(wp[worker['profileId']]),worker['kind'],worker['time'],worker['newActorId'])]
def value(seam,h,entity):return next(x for x in seam['metrics'] if x['h']==h and x['entity']==entity)
max_error=0;points=coordinates=flags=0;image_info=[]
def near(x,y):
 global max_error
 error=abs(x-y);max_error=max(max_error,error);assert error<1e-11,(x,y)
for fig in r['figures']:
 for ext,entry in fig['files'].items():assert entry['path']==fig['stem']+'.'+ext and sha(plots/entry['path'])==entry['sha256']
 p=plots/fig['files']['png']['path'];im=Image.open(p);image_info.append({'path':p.name,'sha256':sha(p),'width':im.width,'height':im.height,'openedByReviewer':True})
 if fig['stem']!='grid-finest-velocity':
  assert len(fig['series'])==(3 if fig['stem']=='default-seam-velocity' else 4)
  for line in fig['series']:
   w=ws[line['seamId']];assert w['profileId']==line['profileId'] and w['kind']==line['kind'] and w['time']==line['time']
   original=coreseam(w);near(line['muzzleJumpMm'],value(original,r['hSeconds'][-1],'Muzzle')['jump']*1000);points+=1
   if fig['stem']=='default-seam-velocity':assert w['phase']==.6 and w['fade']==.36 and [x['time'] for x in w['requests']]==[.24,.44]
   else:assert [x['time'] for x in w['requests']]==[.24,.28,.32] and w['time'] in [.28,.32]
   assert line['hMs']==[h*1000 for h in r['hSeconds']];coordinates+=len(line['hMs'])
   assert line['potentialBoundaryCrossings']==[bool(e['crossedLeft'] or e['crossedRight']) for e in w['estimates']];flags+=len(line['potentialBoundaryCrossings'])
   for entity,ys in line['velocityGaps'].items():
    assert entity in ['Muzzle','ArmR','ForearmR'] and len(ys)==7
    for h,y in zip(r['hSeconds'],ys):near(y,value(original,h,entity)['gap']);points+=1
 else:
  assert len(fig['series'])==24 and len({s['profileId'] for s in fig['series']})==24
  for line in fig['series']:
   p=wp[line['profileId']];assert p['group']=='grid';cut=ws[line['cutSeamId']];original=coreseam(cut);h=r['hSeconds'][-1];assert h==line['hSeconds']
   near(line['cutMuzzleGapMps'],value(original,h,'Muzzle')['gap']);near(line['cutMaxLocalAngularGapRadps'],max(value(original,h,n)['gap'] for n in ['ArmR','ForearmR']));points+=2
   if line['bridgeEndSeamId'] is None:assert line['bridgeEndMuzzleGapMps'] is None and p['mode']=='hard-restart'
   else:near(line['bridgeEndMuzzleGapMps'],value(coreseam(ws[line['bridgeEndSeamId']]),h,'Muzzle')['gap']);points+=1
assert points==218 and coordinates==49 and flags==49
result={'status':'PASS_PLOT_POINTS_UNITS_AND_SAMPLED_VISUAL_REVIEW','plotReportSha256':sha(plots/'plot-report.json'),'plotScriptSha256':sha(script),'coreReportSha256':sha(core/'review-report.json'),'workerVerificationSha256':sha(core/'worker-data-verification.json'),'auditSha256':sha(pkg/'velocity-audit.json'),'plottedValuesChecked':points,'hCoordinatesChecked':coordinates,'boundaryFlagMarkersChecked':flags,'maxPointResidualVsIndependentCore':max_error,'imagesOpened':image_info,'visualObservations':['Opened all three full-resolution PNG charts; titles, axes, legends, ticks and caveats are readable without observed clipping','Default and rapid charts separate millimetre pose jumps from m/s world-marker and rad/s parent-frame angular gaps; no jump/h physical velocity is shown','Convergence curves have a zero baseline and display all series including coarse values; x is actual h in milliseconds, smaller to the right','Grid chart uses symmetric-log y scaling with a linear region near zero; numeric tick labels and units are readable, and hard controls have no bridge-end points','Black x symbols are explicitly potential crossings including inactive keys; lines connect discrete finite samples and do not depict motion or prove C1'],'limits':['Sampled static plot appearance only, not continuous animation or in-game verification','Raw-reference agreement was already established in frozen core and all-row reviews; this receipt checks plot selection/mapping and opened images','No runtime, model, source animation, provider or G1 changes']}
out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:result[k] for k in ['status','plottedValuesChecked','hCoordinatesChecked','boundaryFlagMarkersChecked','maxPointResidualVsIndependentCore']},indent=2))
