/** Read-only Three170 temporal comparison, no artistic threshold. */
import assert from 'node:assert/strict';import{readFileSync,writeFileSync}from'node:fs';import{resolve,join}from'node:path';import{pathToFileURL}from'node:url';
const[repoArg,candidateArg,outArg]=process.argv.slice(2);const repo=resolve(repoArg),out=resolve(outArg);assert(out!==repo&&!out.startsWith(repo+'/'));
const T=await import(pathToFileURL(join(repo,'game/node_modules/three/build/three.module.js')));const{GLTFLoader}=await import(pathToFileURL(join(repo,'game/node_modules/three/examples/jsm/loaders/GLTFLoader.js')));
const base=join(repo,'05-Assets/prototype-3d/review/kai-unit-k'),paths={source:join(base,'motion-library-draft/Unit-K-Motion-Library-draft.glb'),v1:join(base,'clearance-study/Unit-K-Motion-Clearance-draft.glb'),candidate:resolve(candidateArg)};
function delta(q0,q1){const a=q0.clone().normalize(),b=q1.clone().normalize();if(a.dot(b)<0)b.set(-b.x,-b.y,-b.z,-b.w);const r=b.multiply(a.invert()).normalize(),n=Math.hypot(r.x,r.y,r.z);return n<1e-15?new T.Vector3():new T.Vector3(r.x,r.y,r.z).multiplyScalar(2*Math.atan2(n,r.w)/n*180/Math.PI);}
const report={scope:'Finite actualThree local joint kinematics; no motion-quality/G1 acceptance',hz:3840,assets:{}};
for(const[label,path]of Object.entries(paths)){
 const bytes=readFileSync(path),g=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');const defs=[];g.scene.traverse(n=>defs.push([n,n.position.clone(),n.quaternion.clone(),n.scale.clone()]));const mixer=new T.AnimationMixer(g.scene);const clips={};
 for(const[name,side]of[['Pose_Check','L'],['Jump','R']]){
  const clip=g.animations.find(c=>c.name===name),bones=['Thigh','Shin','Foot'].map(n=>g.scene.getObjectByName(n+side));
  const set=t=>{mixer.stopAllAction();for(const[n,p,q,s]of defs){n.position.copy(p);n.quaternion.copy(q);n.scale.copy(s);}const a=mixer.clipAction(clip).reset().setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.play();mixer.setTime(t);return bones.map(n=>n.quaternion.clone());};
  let previous=set(0),last=0,max=[0,0,0],first,lastValues,maxTimes=[0,0,0];const n=Math.ceil(clip.duration*3840);
  for(let k=1;k<=n;k++){const t=Math.min(k/3840,clip.duration),dt=t-last;if(dt<1e-8)continue;const current=set(t),vel=current.map((q,i)=>delta(previous[i],q).length()/dt);if(!first)first=vel;lastValues=vel;vel.forEach((v,i)=>{if(v>max[i]){max[i]=v;maxTimes[i]=last;}});previous=current;last=t;}
  const keys=[...new Set(clip.tracks.filter(t=>bones.some(n=>t.name===n.name+'.quaternion')).flatMap(t=>Array.from(t.times)))].filter(t=>t>.0001&&t<clip.duration-.0001);const boundary={};
  for(const h of[1/1920,.0001,.00001]){let maxJump=0,where;for(const t of keys){const p=set(t-h),q=set(t),r=set(t+h);for(let i=0;i<3;i++){const jump=delta(q[i],r[i]).divideScalar(h).sub(delta(p[i],q[i]).divideScalar(h)).length();if(jump>maxJump){maxJump=jump;where={time:t,bone:bones[i].name};}}}boundary[h]={maxJumpDegS:maxJump,...where};}
  clips[name]={maxSpeedDegS:max,maxTimes,firstIntervalSpeedDegS:first,lastIntervalSpeedDegS:lastValues,boundary};
 }
 report.assets[label]=clips;
}
writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
