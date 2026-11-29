import {atDashStripe} from "./dash-window";
import {dashFarBank,type PumpFixture} from "./pump";
import type {RoomInput} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";

type Outcome="no-dash"|"dash-miss"|"landed";
const copy=(room:PumpFixture)=>({
 grounded:room.grounded,hasCp4:room.recoveredAtCp4,
 position:{...room.position},dashLeft:room.dashLeft,falls:room.falls,done:room.reachedDashEnd
});
export class VdAttemptFeedback{
 private attempt:{dashed:boolean}|undefined;
 private outcome:Outcome|undefined;
 reset(){this.attempt=undefined;this.outcome=undefined;}
 step(room:PumpFixture,input:RoomInput,simulate:()=>void){
  const prev=copy(room);
  simulate();
  if(!prev.done&&prev.hasCp4&&prev.grounded&&input.jump&&!room.grounded&&room.velocity.y>0&&atDashStripe(prev.position)){
   this.attempt={dashed:false};this.outcome=undefined;
  }
  const attempt=this.attempt;
  if(!attempt)return;
  // Only a movement accepted by stock physics counts, not a touch/keyboard press.
  if(input.dash&&room.dashLeft>prev.dashLeft)attempt.dashed=true;
  if(room.reachedDashEnd){
   this.outcome="landed";this.attempt=undefined;
  }else if(room.falls>prev.falls){
   this.outcome=attempt.dashed?"dash-miss":"no-dash";this.attempt=undefined;
  }else if(room.grounded&&room.position.z>dashFarBank.z+dashFarBank.depth/2+room.config.radius*.5){
   // It returned to the near ledge; on the far ledge keep counting until the marker.
   this.attempt=undefined;
  }
 }
 text(room:PumpFixture){
  if(!this.outcome||room.respawnLeft>0)return "";
  return this.outcome==="landed"?"Đã tới bờ đích ở lượt vừa rồi.":
   this.outcome==="dash-miss"?"Đã kích hoạt Lướt, nhưng chưa tới bờ đích.":
   "Đã nhảy, nhưng chưa kích hoạt Lướt trong lượt đó.";
 }
}
