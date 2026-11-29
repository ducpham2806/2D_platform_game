import type {Position3} from "../../round-1100-preflight/exact-stock/game/src/core/prototype3d-config";
import {dashTakeoff} from "./pump";
export function atDashStripe(p:Position3):boolean{
 return Math.abs(p.x-dashTakeoff.x)<.9&&Math.abs(p.z-dashTakeoff.z)<.28;
}
export function dashTrainingHint(p:Position3,v:Position3,grounded:boolean,dashing:boolean,cp4:boolean):"align"|"jump"|"air"|"dash"|"carry"|undefined{
 if(!cp4||p.z< -12.3)return;
 if(dashing)return "carry";
 if(grounded)return atDashStripe(p)?"jump":"align";
 if(Math.abs(p.x)<1.1&&p.y>.9&&p.z<dashTakeoff.z&&Math.abs(v.y)<=1.4)return "dash";
 if(Math.abs(p.x)<1.1&&v.y>0&&p.z<dashTakeoff.z)return "air";
}
