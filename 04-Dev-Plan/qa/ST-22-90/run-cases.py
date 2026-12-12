from pathlib import Path
import json,subprocess,hashlib,sys
r=Path('/workspace/work/2D_platform_game');base=r/'05-Assets/prototype-3d/review/kai-unit-k';out=Path(sys.argv[1]);assert out.is_absolute() and not out.exists() and not out.is_relative_to(r);out.mkdir();sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
cases=[('bad88-sign',base/'shoot-glb-roundtrip-study/Unit-K-Shoot-Roundtrip-draft.glb',False),('fixed89-sign',base/'shoot-sign-continuity-study/Unit-K-Shoot-SignContinuity-draft.glb',False),('fixed89-kai',base/'shoot-sign-continuity-study/Unit-K-Shoot-SignContinuity-draft.glb',True),('original11-kai',base/'land-plant-study/Unit-K-Land-Plant-draft.glb',True),('shipped-kai',r/'game/public/assets/prototype3d/kai.glb',True)]
receipts=[]
for name,file,required in cases:
 before=sha(file);args=['node',str(r/'game/scripts/asset-animation-check.mjs'),str(file)]+(['--require-kai-clips'] if required else []);p=subprocess.run(args,cwd=out,capture_output=True,text=True,timeout=30);assert p.stderr=='';report=json.loads(p.stdout);assert report['scanComplete'] and report['errors']==[] and report['sha256']==before and sha(file)==before
 assert p.returncode==(0 if report['ok'] else 1)
 (out/(name+'.json')).write_text(p.stdout);signs=[f for f in report['findings'] if f['code']=='CUBIC_ROTATION_SIGN_DISCONTINUITY']
 if name=='bad88-sign':assert [(f['nodeName'],f['keys']) for f in signs]==[('Arm.R',[0,1]),('Arm.R',[6,7])]
 if name=='fixed89-sign':assert report['ok']
 if name=='fixed89-kai':assert not signs and report['missingRequiredClips']==['Idle','Run','Jump','Fall','Land','Dash']
 if name in ['original11-kai','shipped-kai']:assert not report['missingRequiredClips']
 receipts.append({'case':name,'argv':args,'exitCode':p.returncode,'report':name+'.json','sourceSha256':before,'sourceUnchanged':True,'clipCount':len(report['clipNames']),'rotationChannels':report['summary']['rotationChannels'],'cubicRotationChannels':report['summary']['cubicRotationChannels'],'signFindings':len(signs),'missingRequiredClips':report['missingRequiredClips'],'status':report['status']})
(out/'commands.json').write_text(json.dumps(receipts,indent=2)+'\n');print(json.dumps(receipts))
