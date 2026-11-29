import {FixedStep} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/fixed-step";
const moves=new Set(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD","Space","ShiftLeft","ShiftRight","KeyJ"]);
export const suppressRepeat=(code:string,repeat:boolean)=>repeat && moves.has(code);
export class BrambleClock {
 private last:number|undefined;
 private readonly fixed:FixedStep;
 paused=false;
 ticks=0;
 constructor(readonly stepMs:number,private readonly clearInput:()=>void){
  this.fixed=new FixedStep(stepMs,5);
 }
 setPaused(value:boolean){
  if(this.paused===value)return;
  this.paused=value;this.rebase();
 }
 reset(){
  this.ticks=0;this.rebase();
 }
 private rebase(){this.last=undefined;this.fixed.reset();this.clearInput();}
 advance(time:number,step:()=>void){
  if(this.paused)return 0;
  const elapsed=this.last===undefined?0:Math.max(0,time-this.last);
  this.last=time;
  const steps=this.fixed.advance(elapsed);
  for(let i=0;i<steps;i++){step();this.ticks++;}
  return steps*this.stepMs/1000;
 }
 get visualSeconds(){return this.ticks*this.stepMs/1000;}
}
