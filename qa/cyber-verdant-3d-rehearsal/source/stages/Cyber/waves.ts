import {draft} from "./arena";
type Pos={x:number;y:number;z:number};
export const wave={duration:44,returnTicks:32,speed:.122,half:.19,yMax:.29};
export class BrambleWaveTrial {
 private age=-1;
 contact=false;
 get state(){
  if(this.age<0)return "ready";
  if(this.age<draft.leadTicks)return "warn";
  if(this.age<draft.leadTicks+wave.duration)return "sweep";
  if(this.age<draft.leadTicks+wave.duration+wave.returnTicks)return "recover";
  return "done";
 }
 get recoveryTick(){return this.state==="recover"?this.age-draft.leadTicks-wave.duration:null;}
 get bands(){
  if(this.state!=="sweep")return [];
  const offset=(this.age-draft.leadTicks)*wave.speed;
  return [-offset,offset];
 }
 start(){
  if(this.state!=="ready")return false;
  this.age=0;return true;
 }
 step(p:Pos,radius:number){
  if(this.age<0||this.state==="done")return;
  this.age++;
  if(p.y>=0&&p.y<wave.yMax&&p.z+radius>draft.minZ&&p.z-radius<draft.maxZ&&
     this.bands.some(x=>Math.abs(p.x-x)<wave.half+radius))this.contact=true;
 }
}
