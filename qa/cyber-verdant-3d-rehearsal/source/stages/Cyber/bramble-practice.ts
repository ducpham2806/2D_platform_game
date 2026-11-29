import {BrambleWaveTrial} from "./waves";
import {SeedsChargeTrial} from "./seeds-charge";
type Mode="waves"|"seeds"|"both";
type Pos=Parameters<BrambleWaveTrial["step"]>[0];
export const breatherTicks=48;
export class BramblePractice{
 #waves=new BrambleWaveTrial();
 #seeds=new SeedsChargeTrial();
 #gap=0;
 #stage:"ready"|"waves"|"breather"|"seeds"|"complete"="ready";
 #mode:Mode|null=null;
 get wave(){return this.#waves;}
 get phase2(){return this.#seeds;}
 get stage(){return this.#stage;}
 get mode(){return this.#mode;}
 get busy(){return this.#stage!=="ready"&&this.#stage!=="complete";}
 get gapLeft(){return this.#gap;}
 start(mode:Mode){
  if(this.busy)return false;
  this.#waves=new BrambleWaveTrial();this.#seeds=new SeedsChargeTrial();this.#mode=mode;this.#gap=0;
  if(mode==="seeds"){this.#stage="seeds";this.#seeds.start();}
  else {this.#stage="waves";this.#waves.start();}
  return true;
 }
 step(p:Pos,r:number){
  if(this.#stage==="waves"){
   this.#waves.step(p,r);
   if(this.#waves.state==="done"){
    if(this.#mode==="both"){this.#stage="breather";this.#gap=breatherTicks;}
    else this.#stage="complete";
   }
  }else if(this.#stage==="breather"){
   if(--this.#gap===0){this.#stage="seeds";this.#seeds.start();}
  }else if(this.#stage==="seeds"){
   this.#seeds.step(p,r);
   if(this.#seeds.state==="done")this.#stage="complete";
  }
 }
}
