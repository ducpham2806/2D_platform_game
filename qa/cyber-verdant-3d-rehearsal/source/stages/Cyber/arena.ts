import {parsePrototype3d,type Position3} from "../../round-1100-preflight/exact-stock/game/src/core/prototype3d-config";
export const draft={spawn:{x:0,y:0,z:2},read:{x:0,y:0,z:0},perch:{x:0,y:0.9,z:-4},minX:-1.15,maxX:1.15,minZ:-4,maxZ:1,leadTicks:42};
export function covered(p:Position3,r:number){
 return p.x+r>draft.minX&&p.x-r<draft.maxX&&p.z+r>draft.minZ&&p.z-r<draft.maxZ;
}
export function arena(stock:unknown){
 return parsePrototype3d({...parsePrototype3d(stock),spawn:draft.spawn,
  platforms:[{id:"bramble-floor",x:0,y:0,z:-1.5,width:12,depth:11,kind:"floor"}],
  walls:[],checkpoints:[{...draft.spawn,id:"arena-entry-fixture",radius:.55}],
  relay:{x:40,y:1.2,z:40,radius:.4},gate:{x:40,y:0,z:40,depth:1,width:1,height:1},finish:{x:0,y:0,z:-5.9,radius:.45}});
}
