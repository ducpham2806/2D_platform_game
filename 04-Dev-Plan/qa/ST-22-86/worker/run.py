"""Readonly same-frozen-candidate reproduction: run.py REPO CANDIDATE NEW_RESULTS NEW_TRANSIENT."""
import sys,time
from pathlib import Path
import infra as f
sys.dont_write_bytecode=True

def inspect(repo,candidate,out,tmp,deadline,commands=None):
    from reduce_fresh import reduce
    commands=[] if commands is None else commands
    env=f.env_for(tmp);h=f.sha(candidate)
    args=['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(f.HERE/'reopen_bpy.py'),'--',str(repo),str(candidate),str(out/'bpy.json'),str(tmp)]
    f.process('reopen',args,tmp,out,env,deadline,commands,candidate,h)
    f.process('native',['node',str(f.HERE/'native.mjs'),str(repo),str(out/'native.json'),str(tmp),str(out/'bpy.json')],tmp,out,env,deadline,commands,candidate,h)
    assert time.monotonic()<deadline
    reduce(repo,out,tmp);assert f.sha(candidate)==h and time.monotonic()<deadline
    return h

def main(repo,candidate,out,tmp):
    deadline=time.monotonic()+420;repo=f.safe(repo,True);candidate=f.safe(candidate,True)
    assert candidate.is_file() and candidate.suffix=='.blend'
    out,tmp=f.outputs(repo,[out,tmp]);before={};h=f.sha(candidate)
    try:
        before=f.check(repo);inspect(repo,candidate,out,tmp,deadline)
    except Exception as e:f.failure(out,e);raise
    finally:
        if before:f.preserve(repo,before,out,candidate,h)

if __name__=='__main__':main(*map(Path,sys.argv[1:]))
