import type {Position3} from "../../round-1100-preflight/exact-stock/game/src/core/prototype3d-config";
export const seedPositions=Object.freeze([{x:-2,z:-1.6},{x:0,z:0},{x:2,z:-1.6}] as const);
export const phase2={seedLead:42,burst:6,chargeLead:30,travel:16,seedRadius:.75,chargeHalf:.55,chargeDepth:.42,chargeFrom:-4,chargeTo:0};
export type Phase2State="ready"|"seed-warn"|"seed-burst"|"charge-warn"|"charge"|"done";
export class SeedsChargeTrial{
 #state:Phase2State="ready";
 #elapsed=0;
 #seedHit=false;
 #chargeHit=false;
 get state(){return this.#state;}
 get seedHit(){return this.#seedHit;}
 get chargeHit(){return this.#chargeHit;}
 get seedWarnTick(){return this.#state==="seed-warn"?this.#elapsed:null;}
 get seedBurstTick(){return this.#state==="seed-burst"?this.#elapsed:null;}
 get chargeWarnTick(){return this.#state==="charge-warn"?this.#elapsed:null;}
 get chargeTick(){return this.#state==="charge"?this.#elapsed:null;}
 get chargeZ(){return this.#state==="charge"?this.at(this.#elapsed):null;}
 start(){
  if(this.#state!=="ready")return false;
  this.#state="seed-warn";return true;
 }
 private at(n:number){return phase2.chargeFrom+(phase2.chargeTo-phase2.chargeFrom)*n/phase2.travel;}
 step(p:Position3,r:number){
  const overFloor=p.y<.38;
  const advance=(to:Phase2State)=>{this.#state=to;this.#elapsed=0;};
  const seedTouch=()=>{if(overFloor&&seedPositions.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<phase2.seedRadius+r))this.#seedHit=true;};
  const chargeTouch=(from:number,to:number)=>{
   const rad=phase2.chargeDepth+r;
   if(overFloor&&Math.abs(p.x)<phase2.chargeHalf+r&&p.z>from-rad&&p.z<to+rad)this.#chargeHit=true;
  };
  if(this.#state==="seed-warn"){
   if(++this.#elapsed===phase2.seedLead){advance("seed-burst");seedTouch();}
  }else if(this.#state==="seed-burst"){
   if(++this.#elapsed===phase2.burst)advance("charge-warn");else seedTouch();
  }else if(this.#state==="charge-warn"){
   if(++this.#elapsed===phase2.chargeLead){
    advance("charge");
    // The first rendered pose is already active, before the body has moved.
    chargeTouch(this.at(0),this.at(0));
   }
  }else if(this.#state==="charge"){
   const from=this.at(this.#elapsed),to=this.at(++this.#elapsed);
   chargeTouch(from,to);
   if(this.#elapsed===phase2.travel)advance("done");
  }
 }
}
