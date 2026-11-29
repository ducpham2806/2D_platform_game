import {readFileSync} from "node:fs";
import {it,expect} from "vitest";
import {PrototypeRoom,STILL_3D} from "../../round-1100-preflight/exact-stock/game/src/logic/prototype3d/room";
import {arena,covered,draft} from "./arena";
import * as T from "three";
const stock=JSON.parse(readFileSync(new URL("../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json",import.meta.url),"utf8"));
const c=arena(stock);
it.each([-1,1])("clears the warning strip by side walking %s after 12 steps hesitation",sign=>{
 const w=new PrototypeRoom(c);
 while(w.position.z>.05)w.step({...STILL_3D,z:-1});
 for(let i=0;i<24;i++)w.step(STILL_3D);
 expect(w.grounded).toBe(true);expect(covered(w.position,c.radius)).toBe(true);
 let clearAt=-1;
 for(let i=0;i<draft.leadTicks;i++){
  w.step({...STILL_3D,x:i<12?0:sign});
  if(clearAt<0&&!covered(w.position,c.radius))clearAt=i+1;
 }
 expect(clearAt).toBeGreaterThan(12);expect(clearAt).toBeLessThan(draft.leadTicks);
 expect(Math.abs(w.position.x)-c.radius-draft.maxX).toBeGreaterThanOrEqual(.55);
 expect(w.falls).toBe(0);expect(w.grounded).toBe(true);
 console.log(JSON.stringify({sign,clearAt,margin:Number((Math.abs(w.position.x)-c.radius-draft.maxX).toFixed(3))}));
});
it("does not threaten the entry before the trial",()=>{
 const w=new PrototypeRoom(c);
 for(let i=0;i<draft.leadTicks;i++)w.step(STILL_3D);
 expect(covered(w.position,c.radius)).toBe(false);expect(w.finished).toBe(false);
});
it.each([844/390,1280/720])("keeps boss and both escape anchors in camera view at aspect %s",aspect=>{
 const conf=c.camera, yaw=conf.yawDeg*Math.PI/180;
 const focus=new T.Vector3(0,conf.lookHeight,-conf.lookAhead);
 const cam=new T.PerspectiveCamera(conf.fovDeg,aspect,.14,106);
 cam.position.copy(focus).add(new T.Vector3(Math.sin(yaw)*conf.distance,conf.height,Math.cos(yaw)*conf.distance));
 cam.lookAt(focus);cam.updateMatrixWorld(true);
 for(const a of [draft.perch,{x:-2,y:0,z:0},{x:2,y:0,z:0}]){
   const n=new T.Vector3(a.x,a.y,a.z).project(cam);
   expect(Math.abs(n.x)).toBeLessThan(.85);expect(Math.abs(n.y)).toBeLessThan(.85);expect(Math.abs(n.z)).toBeLessThan(1);
 }
});
