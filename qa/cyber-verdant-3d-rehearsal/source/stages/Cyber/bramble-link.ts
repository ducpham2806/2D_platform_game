import {departWithTicket} from "./departure";
import {cp3,type VcCheckpointFixture} from "./cp3";
type Slot=Pick<Storage,"setItem"|"getItem"|"removeItem">;
const key="cv-vc-bramble-fixture-v1";
export type BrambleEntry=Readonly<{room:"bramble-fixture";checkpoint:"vc-cp3";memoryLog1:boolean|null}>;
const entry=(memoryLog1:boolean|null):BrambleEntry=>Object.freeze({room:"bramble-fixture",checkpoint:"vc-cp3",memoryLog1});
export function readBrambleDoor(w:VcCheckpointFixture){
 const p=w.position;
 if(w.localRecovery!=="vc-cp3"||!w.grounded||w.respawnLeft>0||Math.abs(p.y-cp3.y)>1e-6||
    Math.hypot(p.x-cp3.x,p.z-cp3.z)>cp3.radius)return undefined;
 return entry(w.carried?.memoryLog1??null);
}
export function stageBramble(s:Slot,v:BrambleEntry|undefined){
 if(!v)return false;
 try{s.setItem(key,JSON.stringify(v));return true;}catch{return false;}
}
export function departBramble(s:Slot,value:BrambleEntry|undefined,assign:()=>void){
 return departWithTicket(s,key,value,assign);
}
export function takeBramble(s:Slot):BrambleEntry|undefined{
 try{
   const v=s.getItem(key);if(v==null)return undefined;
   s.removeItem(key);
   const o=JSON.parse(v);
   return o?.room==="bramble-fixture"&&o.checkpoint==="vc-cp3"&&(o.memoryLog1===null||typeof o.memoryLog1==="boolean")?entry(o.memoryLog1):undefined;
 }catch{return undefined;}
}
