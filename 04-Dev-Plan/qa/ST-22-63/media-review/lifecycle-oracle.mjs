/** Independent ST63 display schedule and command/event oracle. No Worker imports. */
import assert from 'node:assert/strict';
export const WALL = Object.freeze({cancel:.535,reset:.82,dispose:1.4,end:1.7});
export function displayState(wall,panel){
 assert(Number.isFinite(wall)&&wall>=0&&wall<=WALL.end+1e-12);
 assert(panel===0||panel===1);
 if(panel===0)return {state:'active',generation:1,time:wall};
 if(wall<WALL.cancel)return {state:'active',generation:1,time:wall};
 if(wall<WALL.reset)return {state:'cancelled',generation:1,time:wall};
 if(wall<WALL.dispose)return {state:'active',generation:2,time:wall-WALL.reset};
 return {state:'disposed',generation:2,time:WALL.dispose-WALL.reset};
}
export function createCommandOracle(plan,initialGeneration=1){
 let state='active',generation=initialGeneration,time=0;
 const eventRange=(a,b,strictEnd=false)=>plan.filter(s=>s.allowed&&a<s.fire&&(strictEnd?s.fire<b:s.fire<=b)).map(s=>({id:s.id,timeSeconds:s.fire,generation}));
 function inspect(){return {state,generation,time};}
 function command(method,value,expectedGeneration){
  if(expectedGeneration!==undefined)assert.equal(expectedGeneration,generation,'stale generation must not mutate');
  if(method==='dispose'){state='disposed';return {...inspect(),events:[]};}
  assert.notEqual(state,'disposed','disposed session rejects mutation');
  if(method==='reset'){generation++;state='active';time=0;return {...inspect(),events:[]};}
  assert(['advance','cancelAt'].includes(method));assert(Number.isFinite(value));
  const next=method==='advance'?time+value:value;assert(value>=0&&Number.isFinite(next)&&next>=time);
  const events=state==='active'?eventRange(time,next,method==='cancelAt'):[];
  time=next;if(method==='cancelAt')state='cancelled';
  return {...inspect(),events};
 }
 return {inspect,command};
}
