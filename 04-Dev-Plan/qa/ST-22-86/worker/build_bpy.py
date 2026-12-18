"""ST86 one source-copy/patch/SaveAs; source and originals immutable."""
import sys,copy
sys.dont_write_bytecode=True
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import bpy
import bpy_common as c
repo,artifact,out,tmp=map(Path,sys.argv[sys.argv.index('--')+1:])
src,ns=c.source(repo,tmp);old=c.read(repo/(c.QA85+'results/bpy.json'))
assert c.NEW not in bpy.data.actions and len(bpy.data.actions)==11
original_refs=c.references();opening=c.opening()
a=bpy.data.actions[c.OLD];owned=a.copy();owned.name=c.NEW;owned.use_fake_user=True
eligible={f'pose.bones["{n}"].rotation_quaternion' for n in ['Arm.R','Forearm.R']}
for f in owned.fcurves:
    if f.data_path not in eligible:continue
    keys=f.keyframe_points;assert len(keys)==8
    for k in keys:k.handle_left_type='FREE';k.handle_right_type='FREE'
    for i,k in enumerate(keys):
        x,y=map(float,k.co)
        k.handle_left=[x,y] if i==0 else [x-(x-float(keys[i-1].co.x))/3,y]
        k.handle_right=[x,y] if i==7 else [x+(float(keys[i+1].co.x)-x)/3,y]
    f.update()
actual=c.snap.snapshot();expected=c.expected_candidate(src,old)
c.exact(expected,actual,tmp/'presave-authoring-diff.json','Pre-save candidate authoring')
d,handles=c.policy_readback(src,actual,old,tmp)
refs=c.references();c.exact(original_refs,{k:v for k,v in refs.items() if k!=c.NEW},tmp/'refs-diff.json','Original refs after one copy')
assert refs[c.NEW]=={'users':1,'useFakeUser':True,'activeObjectRefs':[],'nlaStripRefs':[]}
c.exact(opening,c.opening(),tmp/'opening-diff.json','Pre-save reference opening')
candidate=artifact/'Unit-K-Shoot-ZeroTangent-draft.blend'
assert not candidate.exists() and not candidate.is_symlink()
options={'check_existing':False,'compress':False,'relative_remap':False,'copy':False}
result=bpy.ops.wm.save_as_mainfile(filepath=str(candidate),**options)
assert result=={'FINISHED'} and candidate.is_file()
c.exact(actual,c.snap.snapshot(),tmp/'after-save-authoring-diff.json','Authoring after one SaveAs')
c.exact(opening,c.opening(),tmp/'after-save-opening-diff.json','Saved reference opening')
c.write(tmp/'builder-presave-authoring.json',actual)
c.write(out,{'status':'PASS_ONE_DRAFT_SAVE_AS_PENDING_FRESH_REOPEN','candidateSha256':c.sha(candidate),'candidateBytes':candidate.stat().st_size,
    'sourceCanonicalDigest':c.snap.digest(src),'candidateCanonicalDigest':c.snap.digest(actual),'domainDigests':{k:c.snap.digest(v) for k,v in actual.items()},
    'originalActionCount':11,'savedActionCount':12,'allActionCurves':{a.name:len(a.fcurves) for a in bpy.data.actions},
    'newAction':c.NEW,'actionCopyCount':1,'policyPatchCount':1,'SaveAsCount':1,'saveOptions':options,
    'newActionReferenceReadback':refs[c.NEW],'originalActionRefsExactSource':True,'allOriginalActionsExact85':True,
    'sourceOnlyIntentionalDiffNewAction':True,'frozen85CurveDiffAndAll64HandlesExact':True,'opening':opening,
    'sourceGLBSha256':c.sha(repo/c.GLB),'sourceBlendSha256':c.sha(repo/c.BLEND),'noGLBExportOrRuntimePromotion':True,
    'humanArtApprovals':0,'G1':'OPEN_NOT_ACCEPTED'})
print('ST86_SAVED',c.sha(candidate),candidate.stat().st_size,flush=True)
