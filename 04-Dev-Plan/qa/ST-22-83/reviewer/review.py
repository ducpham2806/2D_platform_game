"""Portable runtime review using a frozen Worker result directory and new independent backend probes."""
import sys,os,json,subprocess
from pathlib import Path
sys.dont_write_bytecode=True
from audit import snapshot,audit,write
repo,package,worker,out,tmp=[Path(s).absolute() for s in sys.argv[1:]]
here=Path(__file__).resolve().parent
assert out!=tmp and out not in tmp.parents and tmp not in out.parents
for path in [out,tmp]:
 assert not path.exists() and repo not in path.parents and package not in path.parents and here not in path.parents
 assert not any(p.is_symlink() for p in [path,*path.parents])
 path.mkdir(parents=True)
write(out/'before.json',snapshot(repo,package))
env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
for key,name in [('BLENDER_USER_CONFIG','config'),('BLENDER_USER_EXTENSIONS','extensions'),('MESA_SHADER_CACHE_DIR','mesa'),('MPLCONFIGDIR','matplotlib')]:
 path=tmp/name;path.mkdir();env[key]=str(path)
commands=[]
for name,args in [('independent-native',['node',str(here/'probe-native.mjs'),str(repo),str(out/'native.json')]),('independent-bpy',['blender','--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',str(here/'probe-bpy.py'),'--',str(repo),str(out/'bpy.json')])]:
 with (tmp/(name+'.log')).open('w') as log:completed=subprocess.run(args,cwd=tmp,env=env,stdout=log,stderr=subprocess.STDOUT)
 commands.append({'name':name,'argv':args,'exitCode':completed.returncode,'log':str(tmp/(name+'.log'))})
 write(out/'commands.json',commands)
 assert completed.returncode==0,name
result=audit(repo,package,worker,out/'native.json',out/'bpy.json',out/'before.json',out/'audit.json')
print(json.dumps({'status':result['status'],'rows':13,'selectedBackendJoints':len(result['targetedBackendCorroboration']['selected']),'maxReportNumericDifference':result['numericAudit']['maxReportNumericDifference']}))
