"""One candidate SaveAs + distinct readonly reopen pipeline.
create.py REPO NEW_ARTIFACT_DIR NEW_RESULTS NEW_TRANSIENT
"""
import sys,time
from pathlib import Path
import infra as f
from run import inspect
sys.dont_write_bytecode=True

def main(repo,artifact,out,tmp):
    deadline=time.monotonic()+420;repo=f.safe(repo,True);artifact,out,tmp=f.outputs(repo,[artifact,out,tmp]);before={};candidate=None;h=None
    try:
        before=f.check(repo);bt=tmp/'builder';bt.mkdir();env=f.env_for(bt);commands=[]
        args=['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(f.HERE/'build_bpy.py'),'--',str(repo),str(artifact),str(out/'build.json'),str(bt)]
        f.process('builder',args,bt,out,env,deadline,commands)
        candidate=artifact/f.NEWNAME;h=f.sha(candidate)
        assert list(artifact.iterdir())==[candidate] and h==f.read(out/'build.json')['candidateSha256']
        rt=tmp/'readonly';rt.mkdir();inspect(repo,candidate,out,rt,deadline,commands)
        assert f.read(out/'build.json')['candidateCanonicalDigest']==f.read(out/'bpy.json')['persistence']['candidateCanonicalDigest']
        print('ST86_PASS',h,candidate.stat().st_size,flush=True)
    except Exception as e:
        if candidate is None and (artifact/f.NEWNAME).is_file():candidate=artifact/f.NEWNAME;h=f.sha(candidate)
        f.failure(out,e);raise
    finally:
        if before:f.preserve(repo,before,out,candidate,h)

if __name__=='__main__':main(*map(Path,sys.argv[1:]))
