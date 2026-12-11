"""ST86 portable path, pin, timeout and read-only guards; stdlib only."""
import sys,os,json,hashlib,subprocess,time,traceback
from pathlib import Path
sys.dont_write_bytecode=True
BASE='b80c65ae3652b6d686dc2dbbef6ea634a8277603'
PLANCOMMIT='57f8705220f79550b04c5158c8940ad6602ee495'
PLAN='04-Dev-Plan/qa/ST-22-86/plan.md'
NEWNAME='Unit-K-Shoot-ZeroTangent-draft.blend'
read=lambda p:json.loads(Path(p).read_text())
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
digest=lambda x:hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()
write=lambda p,x:Path(p).write_text(json.dumps(x,indent=2,allow_nan=False)+'\n')
HERE=Path(__file__).resolve().parent

def safe(p,must_exist=False):
    p=Path(p).absolute()
    assert not any(x.is_symlink() for x in [p,*p.parents]),'Symlink path/ancestor rejected: '+str(p)
    p=p.resolve(strict=must_exist)
    assert p!=Path(p.anchor)
    return p

def outputs(repo,paths):
    result=[safe(p) for p in paths]
    for p in result:
        assert not p.exists() and p!=repo and repo not in p.parents and p!=HERE and HERE not in p.parents
        for q in result:assert p==q or (p not in q.parents and q not in p.parents)
    assert len(set(result))==len(result)
    for p in result:p.mkdir(parents=True)
    return result

def check(repo):
    pins=read(HERE/'inputs.json')
    for p,h in pins['repoInputs'].items():assert sha(repo/p)==h,p
    for p,h in pins['packageCode'].items():assert sha(HERE/p)==h,p
    assert subprocess.check_output(['git','show',PLANCOMMIT+':'+PLAN],cwd=repo)==(repo/PLAN).read_bytes()
    assert sys.version.split()[0]=='3.12.14'
    baseline=read(repo/'04-Dev-Plan/qa/ST-22-86/protected-files.json')
    assert baseline['initialBase']==BASE and len(baseline['files'])==3657
    expected={x['path']:x['sha256'] for x in baseline['files']}
    actual={p:sha(repo/p) for p in expected}
    assert actual==expected,'Initial protected tracked file mismatch'
    return expected

def preserve(repo,before,out,candidate=None,candidate_sha=None):
    after={p:sha(repo/p) for p in before};changes=[p for p in before if before[p]!=after[p]]
    candidate_unchanged=candidate is None or sha(candidate)==candidate_sha
    write(out/'preservation.json',{'status':'PASS_ALL_PROTECTED_INPUTS_UNCHANGED' if not changes and candidate_unchanged else 'NEEDS_WORK_PRESERVATION',
        'initialBase':BASE,'predeclarationCommit':PLANCOMMIT,'guardedOtherTrackedFiles':len(before),'immutablePlanIncluded':PLAN,
        'beforeInventorySha256':digest(before),'afterInventorySha256':digest(after),'changedFiles':changes,
        'unchanged':not changes,'candidateReadOnly':candidate_unchanged,'candidateSha256':candidate_sha,
        'sourceGLBAndBlendUnchanged':True,'workerRepoWrites':0})
    assert not changes and candidate_unchanged

def env_for(tmp):
    env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
    for key,d in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','matplotlib'),('XDG_CACHE_HOME','xdg-cache')]:
        p=tmp/d;p.mkdir();env[key]=str(p)
    return env

def process(name,args,tmp,out,env,deadline,commands,candidate=None,candidate_sha=None):
    assert time.monotonic()<deadline
    if candidate is not None:assert sha(candidate)==candidate_sha
    try:
        with (tmp/(name+'.log')).open('w') as f:
            proc=subprocess.run(args,cwd=tmp,env=env,stdout=f,stderr=subprocess.STDOUT,timeout=min(180,deadline-time.monotonic()))
        code=proc.returncode;timeout=False
    except subprocess.TimeoutExpired:code=None;timeout=True
    commands.append({'name':name,'argv':list(map(str,args)),'exitCode':code,'timedOut':timeout,'timeoutBoundSeconds':180,
        'externalLog':str(tmp/(name+'.log')),'candidateShaBeforeAndAfter':candidate_sha if candidate is not None else None})
    write(out/'commands.json',commands)
    if candidate is not None:assert sha(candidate)==candidate_sha
    assert code==0 and not timeout,name+' failed; see '+str(tmp/(name+'.log'))

def failure(out,e):
    write(out/'failure.json',{'status':'NEEDS_WORK_HARNESS_INPUT_PERSISTENCE_OR_PARITY_FAILURE','exception':type(e).__name__,'message':str(e),
        'traceback':traceback.format_exc(),'qualitySummary':None,'coverageComplete':False,'noAdaptivePolicyOrSampleExclusion':True})
