import {readFileSync} from "node:fs";
import {describe,it,expect} from "vitest";
import * as T from "three";
import {PrototypeRoom,STILL_3D} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import {arrival,candidate,detectionDraft,figures,outlook,plinth,retreat,sight} from "./greenhouse";
const conf=candidate(JSON.parse(readFileSync(new URL("../../recover-cp3/old/source/cyber-verdant-mang-va/game/public/data/prototype3d.json",import.meta.url),"utf8")));
function walk(room:PrototypeRoom,x:number,z:number) {
 for(let n=0;n<360;n++){
  const dx=x-room.position.x,dz=z-room.position.z,d=Math.hypot(dx,dz);
  if(d<.065){
   for(let i=0;i<14;i++)room.step(STILL_3D);
   return;
  }
  const w=Math.max(.8,d);
  room.step({...STILL_3D,x:dx/w,z:dz/w});
 }
 throw Error("Walk blocked: "+JSON.stringify(room.position));
}
describe("V-C greenhouse isolated entry geometry",()=>{
 it("starts and observes outside draft detection radius",()=>{
  for(const m of Object.values(figures)){
   expect(Math.hypot(m.x-arrival.x,m.z-arrival.z)).toBeGreaterThan(detectionDraft);
   expect(Math.hypot(m.x-outlook.x,m.z-outlook.z)).toBeGreaterThan(detectionDraft);
  }
 });
 it.each([844/390,1280/720])("keeps both marked figures visible from the camera at aspect %d",aspect=>{
  const c=conf.camera, yaw=c.yawDeg*Math.PI/180;
  const focus=new T.Vector3(outlook.x,c.lookHeight,outlook.z-c.lookAhead);
  const cam=new T.PerspectiveCamera(c.fovDeg,aspect,.14,106);
  cam.position.copy(focus).add(new T.Vector3(Math.sin(yaw)*c.distance,c.height,Math.cos(yaw)*c.distance));
  cam.lookAt(focus);cam.updateMatrixWorld(true);
  for(const m of Object.values(figures)){
   const q=new T.Vector3(m.x,m.y,m.z).project(cam);
   expect(Math.abs(q.x)).toBeLessThan(.9);
   expect(Math.abs(q.y)).toBeLessThan(.9);
   expect(Math.abs(q.z)).toBeLessThan(1);
   expect(sight(cam.position,m)).toBe(true);
  }
 });
 it("can retreat around the left column and return by walking with real collision",()=>{
  const room=new PrototypeRoom(conf);
  walk(room,outlook.x,outlook.z); walk(room,retreat.x,-1.5);
  walk(room,retreat.x,retreat.z);
  expect(room.grounded).toBe(true);expect(room.falls).toBe(0);
  expect(sight({...retreat,y:1.15},figures.cocoon)).toBe(false);
  walk(room,retreat.x,-1.5);walk(room,outlook.x,outlook.z);
  expect(room.falls).toBe(0);
 });
 it("does not grant CP3 or finish merely by walking to the placeholder",()=>{
  const room=new PrototypeRoom(conf);
  walk(room,plinth.x,plinth.z);
  expect(room.finished).toBe(false);
  expect(conf.checkpoints.map(c=>c.id)).toEqual(["vc-entry-fixture"]);
 });
});
