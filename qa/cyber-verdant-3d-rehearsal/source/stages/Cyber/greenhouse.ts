import {parsePrototype3d, type Position3, type Wall3} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/core/prototype3d-config";
import {segmentHit,wallBounds} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/geometry";
const p=(x:number,z:number,y=0)=>({x,y,z});
export const arrival=p(0,1);
export const outlook=p(0,-1);
export const retreat=p(-4.4,-2.9);
export const plinth=p(0,-8.1);
export const figures={cocoon:p(1.8,-6.5,1.15),drone:p(-1.6,-6.6,1.7)};
export const detectionDraft=4.2;
export const walls:Wall3[]=[{x:-2.7,y:0,z:-3.55,width:1.1,depth:2.0,height:2.4}];
export const floor={id:"vc-entry",x:0,y:0,z:-3,width:12,depth:12,kind:"floor"};
export const candidate=(stock:unknown)=>parsePrototype3d({
 ...parsePrototype3d(stock),spawn:arrival,platforms:[floor],walls,
 checkpoints:[{id:"vc-entry-fixture",...arrival,radius:.75}],
 gate:{x:40,y:0,z:40,width:1,depth:1,height:1},
 relay:{x:40,y:1.2,z:40,radius:.4},
 finish:{...plinth,radius:.3}
});
export function sight(from:Position3,to:Position3){return !walls.some(w=>segmentHit(from,to,wallBounds(w))!==undefined);}
