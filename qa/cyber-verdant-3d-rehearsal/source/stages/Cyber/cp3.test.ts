import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {STILL_3D} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import {arrival} from "./greenhouse";
import {cp3,VcCheckpointFixture} from "./cp3";
import {verdantCEntry} from "./handoff";
const stock=JSON.parse(readFileSync(new URL("../../recover-cp3/old/source/cyber-verdant-mang-va/game/public/data/prototype3d.json",import.meta.url),"utf8"));
function go(v:VcCheckpointFixture,x:number,z:number){
 for(let n=0;n<360;n++){
  const dx=x-v.position.x,dz=z-v.position.z,d=Math.hypot(dx,dz);
  if(d<.065&&v.grounded){
   for(let i=0;i<14;i++)v.step(STILL_3D);return;
  }
  const w=Math.max(.8,d);v.step({...STILL_3D,x:dx/w,z:dz/w});
 }
 throw Error("unreachable "+JSON.stringify(v.position));
}
function fall(v:VcCheckpointFixture){
 const prev=v.falls;
 for(let i=0;i<250&&v.falls===prev;i++)v.step({...STILL_3D,x:1});
 expect(v.falls).toBe(prev+1);
 for(let i=0;i<120&&v.respawnLeft>0;i++)v.step(STILL_3D);
 expect(v.respawnLeft).toBe(0);
}
it.each([true,false])("keeps CP2/log %s separate; actual fall before CP3 returns to entry and after CP3 to its local anchor",log=>{
 const receipt=verdantCEntry(log), v=new VcCheckpointFixture(stock,receipt);
 v.step(STILL_3D);expect(v.checkpoint).toBe(0);
 go(v,cp3.x,cp3.z);expect(v.localRecovery).toBe("vc-entry");
 fall(v);expect(v.position).toEqual(arrival);
 expect(v.finishSyntheticEncounter()).toBe(true);
 go(v,cp3.x,cp3.z);
 expect(v.localRecovery).toBe("vc-cp3");expect(v.checkpoint).toBe(1);expect(v.finished).toBe(false);
 fall(v);expect(v.position).toEqual({x:cp3.x,y:cp3.y,z:cp3.z});
 expect(v.carried).toBe(receipt);expect(v.carried?.lastCheckpoint).toBe("vb-cp2");expect(v.carried?.memoryLog1).toBe(log);
});
it("does not take CP3 if standing there before the synthetic completion",()=>{
 const v=new VcCheckpointFixture(stock,undefined);
 go(v,cp3.x,cp3.z);
 v.finishSyntheticEncounter();
 for(let i=0;i<180;i++)v.step(STILL_3D);
 expect(v.localRecovery).toBe("vc-entry");
 go(v,1.7,cp3.z);go(v,cp3.x,cp3.z);
 expect(v.localRecovery).toBe("vc-cp3");
 expect(v.finishSyntheticEncounter()).toBe(false);
 expect(v.config.checkpoints.map(c=>c.id)).toEqual(["vc-entry-fixture","vc-cp3"]);
});
it("does not turn passing above the marker into a checkpoint",()=>{
 const v=new VcCheckpointFixture(stock,verdantCEntry(false));
 v.finishSyntheticEncounter();go(v,0,-6.9);
 let crossed=false;
 for(let i=0;i<25;i++){
  v.step({...STILL_3D,z:-1,jump:i===0});
  if(Math.abs(v.position.z-cp3.z)<cp3.radius&&!v.grounded)crossed=true;
  expect(v.localRecovery).toBe("vc-entry");
 }
 expect(crossed).toBe(true);
});

import {readBrambleDoor,stageBramble,takeBramble} from "./bramble-link";
it.each([true,false,null])("only grounded CP3 opens Bramble; transfer memory flag %s is once per tab",flag=>{
 const incoming=flag===null?undefined:verdantCEntry(flag), v=new VcCheckpointFixture(stock,incoming);
 go(v,cp3.x,cp3.z);expect(readBrambleDoor(v)).toBeUndefined();
 v.finishSyntheticEncounter();go(v,1.7,cp3.z);go(v,cp3.x,cp3.z);
 const data=readBrambleDoor(v);
 expect(data).toEqual({room:"bramble-fixture",checkpoint:"vc-cp3",memoryLog1:flag});
 const mem=new Map<string,string>();const s={getItem:(k:string)=>mem.get(k)??null,setItem:(k:string,t:string)=>mem.set(k,t),removeItem:(k:string)=>{mem.delete(k);}};
 expect(stageBramble(s,data)).toBe(true);expect(takeBramble(s)).toEqual(data);expect(takeBramble(s)).toBeUndefined();
 go(v,1.7,cp3.z);expect(readBrambleDoor(v)).toBeUndefined();
});
