import {parsePrototype3d,type Position3} from "../../round-1100-preflight/exact-stock/game/src/core/prototype3d-config";
import {PrototypeRoom,type RoomInput} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";

// Detached 3D V-D fixture reconstructed from the delivered 27-Nov build,
// not the original TypeScript. All positions match that rehearsal.
export const pumpEntry={x:0,y:0,z:1.6};
export const cp4={id:"vd-cp4-fixture",x:0,y:0,z:-6.25,radius:.52};
export const bridge={x:3.25,y:0,z:-2,width:1.32,depth:2.25};
export const dashTakeoff={x:0,y:0,z:-6.95};
export const dashEnd={x:0,y:0,z:-13.5,radius:.85};
export const dashFarBank={id:"vd-far-dash",x:0,y:0,z:-13.8,width:5.5,depth:3,kind:"floor"} as const;
export const cp4Floor={id:"pump-landing",x:0,y:0,z:-5,width:9,depth:4.2,kind:"floor"} as const;
export const entryBank={id:"pump-entry",x:0,y:0,z:.8,width:9,depth:4,kind:"floor"} as const;
export const pumpLayout=(stock:unknown)=>parsePrototype3d({
 ...parsePrototype3d(stock),spawn:pumpEntry,
 platforms:[
  entryBank,
  {id:"pump-side",...bridge,kind:"platform"},
  cp4Floor,
  dashFarBank,
 ],walls:[],
 checkpoints:[{...pumpEntry,id:"vd-entry-fixture",radius:.75}],
 gate:{x:40,y:0,z:40,width:1,height:1,depth:1},
 relay:{x:40,y:1.2,z:40,radius:.4},
 finish:{...cp4,radius:.4}
});
export class PumpFixture extends PrototypeRoom{
 reachedDashEnd=false;
 get recoveredAtCp4(){return this.config.checkpoints[this.checkpoint]?.id===cp4.id;}
 private onGroundAt(at:Position3&{radius:number}){
  const p=this.position;
  return this.grounded&&this.respawnLeft<=0&&Math.abs(p.y-at.y)<.001&&Math.hypot(p.x-at.x,p.z-at.z)<=at.radius;
 }
 override step(input:RoomInput){
  super.step({...input,shoot:false});
  if(!this.recoveredAtCp4&&this.onGroundAt(cp4)){
   this.config.checkpoints.push({...cp4});this.checkpoint=this.config.checkpoints.length-1;
  }
  if(this.recoveredAtCp4&&this.onGroundAt(dashEnd))this.reachedDashEnd=true;
 }
}
