"""Portable finite runner. Existing dependencies only; all writes in fresh external dirs."""
import sys, os, subprocess, time, shutil, platform
sys.dont_write_bytecode=True
from pathlib import Path
import common as c

repo,out,tmp=map(lambda s:Path(s).absolute(),sys.argv[1:]);scripts=Path(__file__).resolve().parent
repo=repo.resolve(strict=True)
for p in (out,tmp):
    for ancestor in (p,*p.parents):assert not ancestor.is_symlink(),'Symlink output rejected'
    assert repo not in p.resolve().parents and p.resolve()!=repo and not p.exists(),'Fresh external directory required'
    p.mkdir(parents=True)
plan=c.read(repo/c.QA/'ST-22-81/measurement-plan.json')
assert c.sha(repo/c.GLB)==plan['sourcePins']['glbSha256'] and c.sha(repo/c.BLEND)==plan['sourcePins']['blendSha256']
assert c.sha(repo/c.PACKET/'SHA256SUMS')==plan['sourcePins']['packetShaListSha256']
readme_blob=subprocess.check_output(['git','hash-object',str(repo/c.PACKET/'README.md')],cwd=repo,text=True).strip()
assert readme_blob==plan['sourcePins']['readmeGitBlob']
commit='a488c2565917f2602ba4b883c03de1b38e469a32';proof=[]
for name in ('measurement-plan.json','plan-review.json','predeclaration.md'):
    rel=c.QA+'/ST-22-81/'+name;original=subprocess.check_output(['git','show',commit+':'+rel],cwd=repo)
    assert original==(repo/rel).read_bytes();proof.append({'path':rel,'sha256':c.sha(repo/rel),'committedBeforeImplementation':True})
c.write(out/'predeclaration-proof.json',{'commit':commit,'files':proof,'baseline':plan['basedOnRepositoryCommit'],'sourceReadmeGitBlob':readme_blob})
packet_files=sorted(str(p.relative_to(repo/c.PACKET)) for p in (repo/c.PACKET).rglob('*') if p.is_file())
assert len(packet_files)==13
for line in (repo/c.PACKET/'SHA256SUMS').read_text().splitlines():
    h,p=line.split('  ',1);assert c.sha(repo/c.PACKET/p)==h
before=c.inventory(repo);c.write(out/'preservation-before.json',before)
shutil.copyfile(repo/c.QA/'ST-22-81/measurement-plan.json',out/'plan.json')
source=c.describe(repo,plan);c.write(out/'source.json',source)
assert source['vertices']==6832 and len(source['primitives'])==6 and len(source['clips'])==11 and len(plan['grid']['phases'])==19
commands=[];env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1',MPLCONFIGDIR=str(tmp/'matplotlib'))
for key,name in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa')]:
    p=tmp/name;p.mkdir();env[key]=str(p)
def execute(name,args,extra=None):
    start=time.monotonic()
    with (out/(name+'.log')).open('w') as log:
        r=subprocess.run(args,stdout=log,stderr=subprocess.STDOUT,env=dict(env,**(extra or {})),cwd=str(tmp))
    commands.append({'name':name,'argv':args,'exitCode':r.returncode,'elapsedSeconds':time.monotonic()-start,'log':name+'.log'})
    c.write(out/'commands.json',commands)
    if r.returncode:raise RuntimeError(name+' failed; see log')
native=['node',str(scripts/'native.mjs'),str(repo),str(out),str(tmp)]
blender=['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(scripts/'blender_sample.py'),'--',str(repo),str(out),str(tmp)]
try:
    execute('native-preflight',native+['preflight'])
    execute('blender-preflight',blender,{'ST81_PREFLIGHT_ONLY':'1'})
    execute('mandatory-preflight',[sys.executable,str(scripts/'analyze.py'),str(out),str(tmp),'preflight'])
    assert c.read(out/'preflight.json')['measurementAuthorizedByPreflight'] is True
    execute('native-sample',native+['sample'])
    execute('blender-sample',blender)
    execute('metrics-and-plot',[sys.executable,str(scripts/'analyze.py'),str(out),str(tmp),'metrics'])
finally:
    after=c.inventory(repo);c.write(out/'preservation.json',{'scope':'closed inventories of source GLB, frozen ST79 packet, QA79, QA80, and all predeclared QA81 files present before this run','before':before,'after':after,'unchanged':before==after,'packetFiles':packet_files,'packetFileCount':len(packet_files),'sourceSha256':c.sha(repo/c.GLB),'blendSha256':c.sha(repo/c.BLEND),'packetShaListSha256':c.sha(repo/c.PACKET/'SHA256SUMS'),'noSaveNoExport':True})
    assert before==after,'Protected files changed'
c.write(out/'execution.json',{'status':'MEASURED_DIAGNOSTIC_DRAFT','python':sys.version,'platform':platform.platform(),'rows':209,'sourceBaselineCommit':plan['basedOnRepositoryCommit'],'predeclarationCommit':'a488c2565917f2602ba4b883c03de1b38e469a32','noSourceModelClipVfxRuntimeEdits':True,'noProviderInstallNetwork':True,'humanApprovals':0,'G1':'OPEN_NOT_ACCEPTED','timings':'Diagnostic command durations only; not performance certification','transientArraysRetainedOutsidePackage':str(tmp),'sourceCopies':0})
