import {readFileSync,writeFileSync} from "node:fs";
import {expect,it,vi} from "vitest";
import {Box3,PerspectiveCamera,Raycaster,Scene,Vector3} from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {PrototypeView} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view";
import {STILL_3D,type RoomInput} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import stock from "../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json";
import {cp4,dashTakeoff,PumpFixture,pumpLayout} from "./pump";
import {addOptionalCp4Housing} from "./vd-cp4-housing";

vi.mock("three",async(original)=>{
 const real=await original<typeof import("three")>();
 return {...real,WebGLRenderer:class{
  setPixelRatio(){}setSize(){}
  render(s:Scene,c:PerspectiveCamera){s.updateMatrixWorld(true);c.updateMatrixWorld(true);}
 }};
});
const rays=[
 ...Array.from({length:20},(_,n)=>new Vector3(.47*Math.cos(n*Math.PI/10),.058,cp4.z+.47*Math.sin(n*Math.PI/10))),
 ...Array.from({length:9},(_,n)=>new Vector3(-.8+n*.2,.048,dashTakeoff.z)),
];
it.each([["dry",844,390],["jump",844,390],["dry",1280,720],["jump",1280,720]] as const)(
 "current exact V-D camera follows %s approach at %dx%d without the housing occluding core targets",
 async(route,w,h)=>{
 const config=pumpLayout(stock);
 const view=new PrototypeView({} as HTMLCanvasElement,config,undefined,true);view.size(w,h);
 const room=new PumpFixture(config);const caster=new Raycaster();
 const bytes=new Uint8Array(readFileSync(new URL("./art/VD-CP4-Housing.glb",import.meta.url)));
 expect(await addOptionalCp4Housing(view.scene,"http://localhost/pump.html?cp4housing=1",()=>new GLTFLoader().parseAsync(bytes.buffer,""))).toBe(true);
 const model=view.scene.getObjectByName("vd-cp4-housing")!;
 const b=new Box3().setFromObject(model,true);
 let inView=0,occluded=0,pathSamples=0,minClear=Number.POSITIVE_INFINITY;
 function step(input:RoomInput){
  room.step(input);
  view.render(room,config.stepSec,room.elapsed,false);
  const p=room.position;
  if(p.z>-4.0||p.z< -7.05)return;
  pathSamples++;
  const dx=Math.max(b.min.x-p.x,0,p.x-b.max.x),dz=Math.max(b.min.z-p.z,0,p.z-b.max.z);
  minClear=Math.min(minClear,Math.hypot(dx,dz)-config.radius);
  for(const goal of rays){
   const q=goal.clone().project(view.camera);
   if(Math.abs(q.x)>1||Math.abs(q.y)>1||Math.abs(q.z)>1)continue;
   inView++;
   const dir=goal.clone().sub(view.camera.position);
   caster.set(view.camera.position,dir.clone().normalize());caster.far=dir.length()-.005;
   if(caster.intersectObject(model,true).length)occluded++;
  }
 }
 function walk(x:number,z:number){
  for(let n=0;n<320;n++){
   const dx=x-room.position.x,dz=z-room.position.z,d=Math.hypot(dx,dz);
   if(d<.09){for(let n=0;n<14;n++)step(STILL_3D);return;}
   step({...STILL_3D,x:dx/Math.max(d,.42),z:dz/Math.max(d,.42)});
  }
  throw Error("path did not reach its endpoint");
 }
 if(route==="dry"){walk(3.25,1.6);walk(3.25,-4.4);walk(0,-4.4);}
 else{
  for(let n=0;n<65&&room.position.z>-.85;n++)step({...STILL_3D,z:-1});
  step({...STILL_3D,z:-1,jump:true});
  for(let n=0;n<65&&!room.grounded;n++)step({...STILL_3D,z:-1});
  expect(room.position.z).toBeLessThan(-2.9);
 }
 walk(0,cp4.z);
 expect(room.recoveredAtCp4).toBe(true);expect(room.falls).toBe(0);
 expect(pathSamples).toBeGreaterThan(12);expect(inView).toBeGreaterThan(80);
 expect(occluded).toBe(0);expect(minClear).toBeGreaterThan(.9);
 const out=process.env.CYBER_CP4_EVIDENCE;
 if(out)writeFileSync(out+"/"+route+"-"+w+"x"+h+".json",JSON.stringify({route,w,h,pathSamples,inView,occluded,minClear:+minClear.toFixed(4)},null,2)+"\n");
});
