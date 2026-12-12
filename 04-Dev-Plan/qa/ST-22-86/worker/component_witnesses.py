"""Pure reduction of already captured ST85 points; adds component witness/ties, no backend calls."""
import json,math
from pathlib import Path
def ordinal_ranges(ids):
 out=[]
 for i in ids:
  if out and i==out[-1][1]+1:out[-1][1]=i
  else:out.append([i,i])
 return out
def complete_component_witnesses(summary,primitives,transient):
 for effect in summary:
  maximum=effect['overallMaxAbsoluteComponentMeters'];tieRows=[];witness=None
  for rowId in effect['exactMaxAbsoluteComponentRowTies']:
   left=json.loads((Path(transient)/(rowId+'-'+effect['left']+'-points.json')).read_text());right=json.loads((Path(transient)/(rowId+'-'+effect['right']+'-points.json')).read_text())
   assert len(left)==len(right)==6832
   byAxis={axis:[] for axis in ['x','y','z']};lowest=None
   for ordinal,(a,b) in enumerate(zip(left,right)):
    d=[x-y for x,y in zip(a,b)];assert len(d)==3 and all(math.isfinite(v) for v in d)
    for component,axis in enumerate(['x','y','z']):
     if abs(d[component])==maximum:
      byAxis[axis].append(ordinal)
      if lowest is None:lowest=(ordinal,component)
      if witness is None:
       p=next(p for p in primitives if p['offset']<=ordinal<p['offset']+p['count'])
       witness={'rowId':rowId,'globalOrdinal':ordinal,'primitive':p['primitive'],'localOrdinal':ordinal-p['offset'],'axis':axis,'axisIndex':component,'left':a,'right':b,'delta':d,'absoluteComponentMeters':abs(d[component])}
   assert lowest is not None
   tieRows.append({'rowId':rowId,'tiedComponentCount':sum(len(v) for v in byAxis.values()),'lowestGlobalOrdinal':lowest[0],'lowestAxisIndexAtLowestOrdinal':lowest[1],'inclusiveGlobalOrdinalRangesByAxis':{axis:ordinal_ranges(ids) for axis,ids in byAxis.items()}})
  effect['deterministicMaxAbsoluteComponentWitness']=witness;effect['exactMaxAbsoluteComponentTiesByRow']=tieRows
