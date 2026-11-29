import {outlook} from "./greenhouse";
type Pos={x:number;y:number;z:number};
export const cueStrip={minX:-.85,maxX:.85,minZ:-5.9,maxZ:-1.25};
export const WINDUP=48, SWEEP=24, RECOVERY=36;
export type CueStage="idle"|"warn"|"sweep"|"recover"|"done";
export function overStrip(p:Pos,r=.31) {
 return p.y>=0 && p.y<.18 && p.x+r>cueStrip.minX && p.x-r<cueStrip.maxX &&
 p.z+r>cueStrip.minZ && p.z-r<cueStrip.maxZ;
}
export class GreenhouseCue {
 private tick=-1;
 crossed=false;
 get windupTick(){return this.stage==="warn"?this.tick:null;}
 get stage():CueStage {
  if(this.tick<0)return "idle";
  if(this.tick<WINDUP)return "warn";
  if(this.tick<WINDUP+SWEEP)return "sweep";
  if(this.tick<WINDUP+SWEEP+RECOVERY)return "recover";
  return "done";
 }
 step(p:Pos,grounded:boolean) {
  if(this.tick<0){
   if(!grounded||Math.abs(p.y-outlook.y)>.001||Math.hypot(p.x-outlook.x,p.z-outlook.z)>.65)return;
   this.tick=0;
  } else if(this.stage!=="done") this.tick++;
  if(this.stage==="sweep" && overStrip(p)) this.crossed=true;
 }
}
