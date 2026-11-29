import {PrototypeRoom,type RoomInput} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import {candidate,plinth} from "./greenhouse";
import type {VerdantCEntry} from "./handoff";
export const cp3={...plinth,id:"vc-cp3",radius:.65};
export class VcCheckpointFixture extends PrototypeRoom {
 private cleared=false;
 private armed=false;
 get localRecovery(): "vc-cp3" | "vc-entry" {
  return this.config.checkpoints[this.checkpoint]?.id===cp3.id ? "vc-cp3" : "vc-entry";
 }
 constructor(stock:unknown,readonly carried:VerdantCEntry|undefined) {
   super(candidate(stock));
 }
 private insideCp3(){
  return Math.hypot(this.position.x-cp3.x,this.position.z-cp3.z)<=cp3.radius;
 }
 finishSyntheticEncounter(){
   if(this.cleared) return false;
   this.cleared=true;
   this.armIfOutside();
   return true;
 }
 private armIfOutside(){
  if(!this.cleared||this.armed||this.insideCp3()||!this.grounded||this.respawnLeft>0)return;
  this.config.checkpoints.push({...cp3});
  this.armed=true;
 }
 override step(input:RoomInput){
  this.armIfOutside();
  super.step(input);
  this.armIfOutside();
 }
}
