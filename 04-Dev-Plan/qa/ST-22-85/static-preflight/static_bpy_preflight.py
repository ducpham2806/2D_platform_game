"""ST85 PHASE1: repeat pinned ST84 static preflight only; never copy/assign/evaluate action."""
import sys,runpy,hashlib,json
from pathlib import Path
sys.dont_write_bytecode=True
repo,out,tmp=map(Path,sys.argv[sys.argv.index('--')+1:])
script=repo/'04-Dev-Plan/qa/ST-22-84/static-preflight/preflight.py'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(script)=='87dcfaaff93a510f623b1470516a4a1e6010d0f5aeb5bdf19bbd0c5e3db39fbd'
args=sys.argv[:];sys.argv=['preflight.py','--',str(repo),str(tmp/'ST84-static-preflight-repeat.json')]
try:ns=runpy.run_path(str(script))
finally:sys.argv=args
raw=ns['raw'];bpy=ns['bpy'];static=raw.read(tmp/'ST84-static-preflight-repeat.json');expected=raw.read(repo/'04-Dev-Plan/qa/ST-22-84/static-preflight/static-preflight.json')
assert static==expected and len(bpy.data.actions)==11 and ns['a'].name=='Shoot_Unit-K Rig'
assert ns['idsBefore']==ns['ids']() and ns['frameBefore']==[ns['s'].frame_current,ns['s'].frame_subframe]
assert all(x==0 for ch in static['channels'] for row in ch['keyRows'] for field in ['mappedIncomingTangentWXYZPerSecond','mappedOutgoingTangentWXYZPerSecond'] for x in row[field])
anim=next(a for a in ns['gltf'].data.animations if a.name=='Shoot');BinaryData=ns['BinaryData'];gltf=ns['gltf'];rows=[]
for i,ch in enumerate(anim.channels):
 sm=anim.samplers[ch.sampler];t=[r[0] for r in BinaryData.get_data_from_accessor(gltf,sm.input)];v=BinaryData.get_data_from_accessor(gltf,sm.output)
 if sm.interpolation=='STEP':assert len(t)==len(v)==2 and v[0]==v[1];rows.append(i)
 else:assert sm.interpolation=='CUBICSPLINE' and all(x==0 for k,r in enumerate(v) if k%3!=1 for x in r)
assert len(rows)==37 and len(anim.channels)==39
assert sha(script)=='87dcfaaff93a510f623b1470516a4a1e6010d0f5aeb5bdf19bbd0c5e3db39fbd'
result={'status':'STATIC_PREFLIGHT_EXACT_ST84_REPEAT_NO_POSED_MEASUREMENT','blender':static['blender'],'importerVersion':static['importerVersion'],'ST84PreflightScriptSha256':sha(script),'ST84ReferenceJsonSha256':sha(repo/'04-Dev-Plan/qa/ST-22-84/static-preflight/static-preflight.json'),'freshRepeatJsonSha256':sha(tmp/'ST84-static-preflight-repeat.json'),'freshRepeatExactlyEqualsST84Reference':True,'matchedScalarValues':64,'matchedScalarFrames':64,'packedFloat32ValueAndFrameEquality':True,'targetCurveCount':8,'keysPerTargetCurve':8,'originalActionCount':11,'sourceStepChannels':37,'sourceStepAdjacentVectorsConstant':True,'all32Source4DTangentsZero':True,'all32Mapped4DTangentsZero':True,'allKeySequentialImporterSignsPlusOne':True,'originalShootUnassigned':ns['rig'].animation_data.action is None,'allNlaMuted':all(t.mute for t in ns['rig'].animation_data.nla_tracks),'identityPoseBases':True,'savedClockBefore':ns['frameBefore'],'savedClockAfter':[ns['s'].frame_current,ns['s'].frame_subframe],'bpyDatablockCountsBefore':{k:len(v) for k,v in ns['idsBefore'].items()},'bpyDatablockCountsAfter':{k:len(v) for k,v in ns['ids']().items()},'bpyDatablockIdentityBeforeAfterExact':True,'sourceGLBSha256':static['sourceGLBSha256'],'savedBlendSha256':static['savedBlendSha256'],'currentInstalledSourcePins':static['currentInstalledSourcePins'],'historicalST79ImporterSourceHashRetained':False,'scope':{'objectImportCalls':0,'createdBpyDatablocks':0,'activeActionAssignments':0,'actionCopies':0,'posedMeshEvaluations':0,'saveExport':False}}
raw.write(out,result);print(json.dumps({'status':result['status'],'packedMatches':64,'stepChannels':37,'originalActions':11,'idsUnchanged':True}))
