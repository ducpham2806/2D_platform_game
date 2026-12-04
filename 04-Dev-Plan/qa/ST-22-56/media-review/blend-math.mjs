/** Independent raw-track weighted local-pose/FK model. No worker imports. */
import assert from 'node:assert/strict';
import {trackMap,sampleTrack} from './gltf-audit-lib.mjs';
export const mod=(x,d)=>((x%d)+d)%d;
export function envelope(mode,u){const x=Math.max(0,Math.min(1,u));assert(['linear','quintic'].includes(mode));return mode==='linear'?x:6*x**5-15*x**4+10*x**3;}
export function flatSlerp(a,b,t){if(t===0)return [...a];if(t===1)return [...b];if(a.every((x,i)=>x===b[i]))return [...a];let cosine=a.reduce((s,x,i)=>s+x*b[i],0),direction=cosine>=0?1:-1,sqrSin=1-cosine*cosine,wa=1-t,wb=t;if(sqrSin>Number.EPSILON){const sin=Math.sqrt(sqrSin),angle=Math.atan2(sin,cosine*direction);wa=Math.sin((1-t)*angle)/sin;wb=Math.sin(t*angle)/sin;}const q=a.map((x,i)=>x*wa+b[i]*wb*direction);if(wa===1-wb){const n=Math.hypot(...q);return q.map(x=>x/n);}return q;}
export function createRawBlend(T,r){
 const tracks=Object.fromEntries(['Fall','Land'].map(n=>[n,trackMap(r,r.j.animations.find(a=>a.name===n))]));
 const durations=Object.fromEntries(Object.entries(tracks).map(([n,m])=>[n,Math.max(...[...m.values()].map(t=>t.times.at(-1)))]));
 const base=r.j.nodes.map(n=>({translation:[...(n.translation||[0,0,0])],rotation:[...(n.rotation||[0,0,0,1])],scale:[...(n.scale||[1,1,1])]})),parents=new Map;for(let i=0;i<r.j.nodes.length;i++)for(const c of r.j.nodes[i].children||[])parents.set(c,i);
 function pose(name,time){const locals=base.map(l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,[...v]])));for(const t of tracks[name].values())locals[t.node][t.path]=sampleTrack(T,t,time);return locals;}
 function fk(locals){const world=[];function calc(i){if(world[i])return world[i];const n=r.j.nodes[i],l=locals[i],m=n.matrix?new T.Matrix4().fromArray(n.matrix):new T.Matrix4().compose(new T.Vector3(...l.translation),new T.Quaternion(...l.rotation),new T.Vector3(...l.scale));world[i]=parents.has(i)?calc(parents.get(i)).clone().multiply(m):m;return world[i];}for(let i=0;i<locals.length;i++)calc(i);return{locals,world};}
 function weighted(source,target,ws,wt){const sum=ws+wt;return base.map((original,i)=>Object.fromEntries(Object.entries(original).map(([path,rest])=>{let v;if(ws>0&&wt>0)v=path==='rotation'?flatSlerp(source[i][path],target[i][path],wt/sum):source[i][path].map((x,k)=>x*(1-wt/sum)+target[i][path][k]*(wt/sum));else if(ws>0)v=[...source[i][path]];else if(wt>0)v=[...target[i][path]];else v=[...rest];if(sum<1)v=path==='rotation'?flatSlerp(v,rest,1-sum):v.map((x,k)=>x*sum+rest[k]*(1-sum));return[path,v];})));}
 function sample({phase,fade,mode,time,weights}){const sourceTime=mod(mod(phase,durations.Fall)+time,durations.Fall),targetTime=time<0?null:Math.min(time,durations.Land),alpha=time<0?0:envelope(mode,time/fade),ws=weights?weights[0]:1-alpha,wt=weights?weights[1]:alpha;const a=pose('Fall',sourceTime),b=pose('Land',targetTime??0),locals=time<0?a:weighted(a,b,ws,wt);return{...fk(locals),sourceTime,targetTime,alpha,weights:[ws,wt]};}
 return {sample,pose,fk,weighted,durations,base};
}
