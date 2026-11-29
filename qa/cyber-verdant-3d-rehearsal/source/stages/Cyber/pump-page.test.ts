import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {Box3,type Group,type Mesh,type MeshBasicMaterial} from "three";
import {bridge,cp4,dashFarBank,dashTakeoff,entryBank,pumpEntry,type PumpFixture} from "./pump";

import {bankStampTicks} from "./vd-far-bank-markers";
const h=vi.hoisted(()=>({housing:vi.fn(),scene:undefined as Group|undefined,room:undefined as PumpFixture|undefined,frame:undefined as FrameRequestCallback|undefined,fail:undefined as "models"|"draw"|"context"|undefined,draws:0}));
vi.mock("three/addons/loaders/GLTFLoader.js",()=>({GLTFLoader:class{loadAsync(url:string){return h.housing(url);}}}));
vi.mock("../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/models",()=>({loadModels:async()=>{if(h.fail==="models")throw Error("model boot");}}));
vi.mock("../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view",async()=>{
 const {Group}=await import("three");
 return {PrototypeView:class{
  readonly scene:Group=new Group();constructor(){h.scene=this.scene;}size(){}reset(){}
  renderer={getContext:()=>({isContextLost:()=>h.fail==="context"&&h.draws>0})};
  render(room:PumpFixture){h.draws++;if(h.fail==="draw")throw Error("first draw");h.room=room;}
 }};
});
const markup=readFileSync(new URL("./pump.html",import.meta.url),"utf8");
const noop=()=>{};
type Pointer={clientX:number;clientY:number;pointerId:number};
type Key={target:unknown;code:string;repeat:boolean;preventDefault:()=>void;stopImmediatePropagation:()=>void};
async function open(hidden=false,search="",reduced=false,bootOk=true){
 vi.resetModules();
 const nodes=Object.fromEntries([...markup.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)].map(([tag,id])=>{
  const listeners=new Map<string,(e:Pointer)=>void>();
  return [id,{textContent:"",hidden:/ hidden/.test(tag),disabled:/ disabled/.test(tag),addEventListener:(n:string,f:(e:Pointer)=>void)=>{listeners.set(n,f);},
   pointer:(n:string,x=50,y=50)=>listeners.get(n)?.({clientX:x,clientY:y,pointerId:1}),
   setPointerCapture:noop,querySelector:()=>({style:{}}),getBoundingClientRect:()=>({width:100,height:100,x:0,y:0}),
   clientWidth:844,clientHeight:390,blur:noop,onclick:undefined as (()=>void)|undefined}];
 }));
 const keys:{n:string;f:(e:Key)=>void;c:boolean}[]=[];
 const events=new Map<string,()=>void>();
 const doc={getElementById:(name:string)=>nodes[name],hidden,
  addEventListener:(type:string,callback:()=>void)=>{events.set(type,callback);}};
 vi.stubGlobal("document",doc);
 function setHidden(value:boolean){doc.hidden=value;events.get("visibilitychange")?.();}
 vi.stubGlobal("window",{addEventListener:(n:string,f:(e:Key)=>void,c=false)=>keys.push({n,f,c})});
 const reload=vi.fn();
 vi.stubGlobal("location",{href:"http://localhost/pump.html"+search,reload});
 vi.stubGlobal("matchMedia",()=>({matches:reduced}));
 vi.stubGlobal("requestAnimationFrame",(f:FrameRequestCallback)=>{h.frame=f;return 1;});
 await import("./pump-page");
 if(bootOk)await vi.waitFor(()=>expect(h.frame).toBeTypeOf("function"));
 else await vi.waitFor(()=>expect(nodes.status.textContent).toContain("Không mở được"));
 let now=0,early=false;
 const frame=(ticks=1)=>{for(let i=0;i<ticks;i++){
  h.frame!(now+=1000/60+.001);
  early ||= !h.room?.reachedDashEnd&&h.scene?.getObjectByName("vd-landing-stamp")?.visible===true;
 }};
 if(bootOk)frame(2);
 function press(n:string,code:string,target:unknown){
  let canceled=false,stop=false;
  const e={target,code,repeat:false,preventDefault(){canceled=true;},stopImmediatePropagation(){stop=true;}};
  for(const c of [true,false])for(const a of keys){
   if(stop)return canceled;
   if(n===a.n&&c===a.c)a.f(e);
  }
  return canceled;
 }
 const stick=nodes.steer;
 function move(dx:number,dz:number){
  const yaw=h.room!.config.camera.yawDeg*Math.PI/180;
  const x=Math.cos(yaw)*dx-Math.sin(yaw)*dz,z=Math.sin(yaw)*dx+Math.cos(yaw)*dz;
  stick.pointer("pointermove",50+34*x,50+34*z);
 }
 function walkTo(x:number,z:number){
  stick.pointer("pointerdown");
  for(let i=0;i<260;i++){
   const p=h.room!.position;
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<.09){stick.pointer("pointerup");frame(14);return;}
   move(dx/Math.max(.42,d),dz/Math.max(.42,d));frame();
  }
  throw Error("V-D walk failed at "+JSON.stringify(h.room!.position));
 }
 function toCp4(){
  walkTo(3.25,1.6);walkTo(3.25,-4.4);walkTo(0,-4.4);walkTo(0,cp4.z);
  expect(h.room!.recoveredAtCp4).toBe(true);
  expect(h.room!.falls).toBe(0);
 }
 function atTakeoff(){
  stick.pointer("pointerdown");move(0,-1);
  for(let i=0;i<60&&h.room!.position.z>dashTakeoff.z+.01;i++)frame();
  expect(nodes.status.textContent).toContain("Đến vạch rồi");
 }
 return {nodes,stick,frame,press,toCp4,atTakeoff,move,walkTo,setHidden,reload,prematureStamp:()=>early,room:()=>h.room!};
}
afterEach(()=>{vi.unstubAllGlobals();h.room=undefined;h.frame=undefined;h.scene=undefined;h.housing.mockReset();h.fail=undefined;h.draws=0;vi.restoreAllMocks();});
it("walks the actual V-D side bridge, recovers at CP4 after a missed dash, then clears the gap using the hint",async()=>{
 const p=await open();
 expect(h.scene!.getObjectByName("vd-far-bank-markers")).toBeUndefined();
 expect(h.scene!.getObjectByName("vd-entry-fork")).toBeUndefined();
 p.toCp4();p.atTakeoff();p.nodes.jump.pointer("pointerdown");
 for(let i=0;i<130&&!p.room().falls;i++)p.frame();
 expect(p.room().falls).toBe(1);expect(p.room().reachedDashEnd).toBe(false);
 expect(p.nodes.status.textContent).toContain("hồi về CP4");
 p.stick.pointer("pointerup");
 for(let i=0;i<100&&p.room().respawnLeft>0;i++)p.frame();
 expect(p.room().position).toEqual({x:cp4.x,y:cp4.y,z:cp4.z});
 p.atTakeoff();p.nodes.jump.pointer("pointerdown");
 for(let i=0;i<100&&!p.nodes.status.textContent.includes("bấm Lướt");i++)p.frame();
 expect(p.nodes.status.textContent).toContain("bấm Lướt");
 p.nodes.dash.pointer("pointerdown");
 for(let i=0;i<130&&!p.room().reachedDashEnd;i++)p.frame();
 expect(p.room().reachedDashEnd).toBe(true);expect(p.room().falls).toBe(1);
 expect(p.nodes.status.textContent).toContain("hoàn tất bài tập");
});
it("lets focused Space activate native reset without swallowing jump in the arena",async()=>{
 const p=await open();p.toCp4();
 const reset=p.nodes.reset;
 expect(reset.disabled).toBe(false);
 const wasCanceled=p.press("keydown","Space",reset);
 p.press("keyup","Space",reset);
 if(!wasCanceled)reset.onclick!();
 p.frame();expect(wasCanceled).toBe(false);
 expect(p.room().position).toEqual(pumpEntry);
 expect(p.room().recoveredAtCp4).toBe(false);
 expect(p.press("keydown","Space",p.nodes.scene)).toBe(true);
 p.frame(2);p.press("keyup","Space",p.nodes.scene);
 expect(p.room().position.y).toBeGreaterThan(0);
});
it("falling before CP4 goes to the entry and does not award the far ledge",async()=>{
 const p=await open();
 p.stick.pointer("pointerdown");p.move(0,-1);
 for(let i=0;i<120&&!p.room().falls;i++)p.frame();
 expect(p.room().falls).toBe(1);
 expect(p.nodes.status.textContent).toContain("trở lại lối vào");
 p.stick.pointer("pointerup");
 for(let i=0;i<100&&p.room().respawnLeft>0;i++)p.frame();
 expect(p.room().position).toEqual(pumpEntry);
 expect(p.room().recoveredAtCp4).toBe(false);
 expect(p.room().reachedDashEnd).toBe(false);
});

it("keeps the just-loaded standalone rehearsal still if the page opened hidden",async()=>{
 const p=await open(true);
 p.stick.pointer("pointerdown");p.move(0,-1);p.frame(90);
 expect(p.room().position).toEqual(pumpEntry);
 expect(p.room().falls).toBe(0);
 p.setHidden(false);p.frame(5);
 expect(p.room().position).toEqual(pumpEntry);
 p.stick.pointer("pointerdown");p.move(0,-1);p.frame(26);
 expect(p.room().position.z).toBeLessThan(pumpEntry.z-.5);
});

it.each([false,true])("shows far-bank markers only after CP4, then one step-timed, pause-safe stamp on real landing; reduced=%s",async reduced=>{
 const p=await open(false,"?vdlanding=1",reduced);
 const root=h.scene!.getObjectByName("vd-far-bank-markers")!;
 const stamp=root.getObjectByName("vd-landing-stamp") as Mesh<never,MeshBasicMaterial>;
 expect(root.visible).toBe(false);expect(stamp.visible).toBe(false);
 for(const side of ["left","right"]){
  const marker=root.getObjectByName("vd-far-bank-"+side)!;
  const bounds=new Box3().setFromObject(marker);
  const {x,z,width,depth}=dashFarBank;
  expect(bounds.min.x).toBeGreaterThan(x-width/2);
  expect(bounds.max.x).toBeLessThan(x+width/2);
  expect(bounds.min.z).toBeGreaterThan(z-depth/2);
  expect(bounds.max.z).toBeLessThan(z+depth/2);
  expect(bounds.max.y).toBeLessThan(.67);
 }
 const physicalIds=p.room().config.platforms.map(x=>x.id);
 const walls=p.room().config.walls.length;
 p.toCp4();expect(root.visible).toBe(true);expect(stamp.visible).toBe(false);
 expect(p.prematureStamp()).toBe(false);
 p.atTakeoff();p.nodes.jump.pointer("pointerdown");
 for(let i=0;i<100&&!p.nodes.status.textContent.includes("bấm Lướt");i++)p.frame();
 expect(stamp.visible).toBe(false);
 p.nodes.dash.pointer("pointerdown");
 for(let i=0;i<130&&!p.room().reachedDashEnd;i++)p.frame();
 expect(p.room().reachedDashEnd).toBe(true);expect(p.room().falls).toBe(0);
 expect(stamp.visible).toBe(true);
 expect(stamp.scale.x).toBeCloseTo(reduced?1:.76);
 const t=p.room().elapsed;
 p.setHidden(true);p.frame(90);
 expect(p.room().elapsed).toBe(t);expect(stamp.visible).toBe(true);
 expect(stamp.scale.x).toBeCloseTo(reduced?1:.76);
 p.setHidden(false);p.frame();expect(p.room().elapsed).toBe(t);
 p.frame(6);
 expect(stamp.visible).toBe(true);expect(stamp.scale.x).toBeCloseTo(1);
 p.frame(bankStampTicks-7);
 expect(stamp.visible).toBe(true);expect(stamp.material.opacity).toBeCloseTo(reduced?1:1/9);
 p.frame();expect(stamp.visible).toBe(false);expect(root.visible).toBe(true);
 p.frame(50);expect(stamp.visible).toBe(false);
 expect(p.room().config.platforms.map(x=>x.id)).toEqual(physicalIds);
 expect(p.room().config.walls).toHaveLength(walls);
 p.nodes.reset.onclick!();p.frame();
 expect(root.visible).toBe(false);expect(stamp.visible).toBe(false);expect(p.room().recoveredAtCp4).toBe(false);
});

it("shows no-dash only after recovery, then clears it on the next jump and reports the actual far result",async()=>{
 const p=await open(false,"?vdfeedback=1");
 const note=p.nodes["vd-attempt-feedback"];
 expect(note.hidden).toBe(true);
 p.toCp4();p.atTakeoff();p.nodes.jump.pointer("pointerdown");
 for(let i=0;i<130&&!p.room().falls;i++)p.frame();
 expect(p.room().falls).toBe(1);expect(note.hidden).toBe(true);
 expect(p.nodes.status.textContent).toContain("hồi về CP4");
 p.stick.pointer("pointerup");
 for(let i=0;i<100&&p.room().respawnLeft>0;i++)p.frame();
 expect(note.hidden).toBe(false);
 expect(note.textContent).toBe("Đã nhảy, nhưng chưa kích hoạt Lướt trong lượt đó.");
 p.atTakeoff();p.nodes.jump.pointer("pointerdown");p.frame();
 expect(note.hidden).toBe(true);expect(note.textContent).toBe("");
 for(let i=0;i<100&&!p.nodes.status.textContent.includes("bấm Lướt");i++)p.frame();
 expect(p.nodes.status.textContent).toContain("bấm Lướt");
 p.nodes.dash.pointer("pointerdown");
 for(let i=0;i<130&&!p.room().reachedDashEnd;i++)p.frame();
 expect(p.room().reachedDashEnd).toBe(true);
 expect(note.hidden).toBe(false);
 expect(note.textContent).toBe("Đã tới bờ đích ở lượt vừa rồi.");
 p.nodes.reset.onclick!();p.frame();
 expect(note.hidden).toBe(true);expect(note.textContent).toBe("");
});
it("distinguishes an accepted dash that misses from a jump with no dash",async()=>{
 const p=await open(false,"?vdfeedback=1"),note=p.nodes["vd-attempt-feedback"];
 p.toCp4();p.atTakeoff();p.nodes.jump.pointer("pointerdown");p.frame(2);
 expect(p.room().grounded).toBe(false);
 // A real accepted dash toward the side, rather than toward the marked destination.
 p.move(1,0);p.nodes.dash.pointer("pointerdown");p.frame();
 expect(p.room().dashLeft).toBeGreaterThan(0);
 for(let i=0;i<150&&!p.room().falls;i++)p.frame();
 expect(p.room().falls).toBe(1);expect(note.hidden).toBe(true);
 p.stick.pointer("pointerup");
 for(let i=0;i<100&&p.room().respawnLeft>0;i++)p.frame();
 expect(note.hidden).toBe(false);
 expect(note.textContent).toBe("Đã kích hoạt Lướt, nhưng chưa tới bờ đích.");
 expect(p.room().recoveredAtCp4).toBe(true);expect(p.room().reachedDashEnd).toBe(false);
});
it.each(["","?vdfeedback=1"])("a plain walk off the runway is not mislabeled a jump trial: %s",async query=>{
 const p=await open(false,query),note=p.nodes["vd-attempt-feedback"];
 p.toCp4();p.atTakeoff();
 for(let i=0;i<130&&!p.room().falls;i++)p.frame();
 expect(p.room().falls).toBe(1);
 p.stick.pointer("pointerup");
 for(let i=0;i<100&&p.room().respawnLeft>0;i++)p.frame();
 expect(p.room().recoveredAtCp4).toBe(true);expect(note.hidden).toBe(true);expect(note.textContent).toBe("");
});

async function realHousing(){
 const {GLTFLoader}=await vi.importActual<typeof import("three/addons/loaders/GLTFLoader.js")>("three/addons/loaders/GLTFLoader.js");
 const a=new Uint8Array(readFileSync(new URL("./art/VD-CP4-Housing.glb",import.meta.url)));
 expect(a.length).toBe(42468);
 expect(createHash("sha256").update(a).digest("hex")).toBe("75bbdef637553c20a5170b3b396d8d52af4477f47be3cb57c55c10bf7b4e59ed");
 return new GLTFLoader().parseAsync(a.buffer,"");
}
it("loads the exact original optional 542-triangle housing while retaining the stock CP4 ring",async()=>{
 h.housing.mockImplementation(realHousing);
 const p=await open(false,"?cp4housing=1");
 await vi.waitFor(()=>expect(h.scene!.getObjectByName("vd-cp4-housing")).toBeDefined());
 const model=h.scene!.getObjectByName("vd-cp4-housing")!;
 expect(model.position.toArray()).toEqual([-1.96,0,-6.12]);
 const bb=new Box3().setFromObject(model,true);
 expect(bb.min.x).toBeCloseTo(-2.384,4);expect(bb.max.x).toBeCloseTo(-1.536,4);
 expect(bb.min.y).toBeCloseTo(0,5);expect(bb.max.y).toBeCloseTo(.446,4);
 expect(bb.min.z).toBeCloseTo(-6.687,4);expect(bb.max.z).toBeCloseTo(-5.534,4);
 const ring=h.scene!.getObjectByName("vd-cp4-ring") as Mesh<never,MeshBasicMaterial>;
 expect(ring.visible).toBe(true);expect(ring.material.color.getHex()).toBe(0xffdb76);
 p.toCp4();expect(ring.visible).toBe(true);expect(ring.material.color.getHex()).toBe(0x8eebbe);
 expect(p.room().config.walls).toHaveLength(0);
});
it.each(["off","rejected","bad-origin"] as const)("never delays boot or removes the CP4 ring if housing is %s",async mode=>{
 let reject!:(e:Error)=>void;
 if(mode==="rejected")h.housing.mockImplementation(()=>new Promise((_ok,no)=>reject=no));
 if(mode==="bad-origin")h.housing.mockImplementation(async()=>{
  const g=await realHousing();g.scene.children[0].position.y+=.7;return g;
 });
 const p=await open(false,mode==="off"?"":"?cp4housing=1");
 expect(h.housing).toHaveBeenCalledTimes(mode==="off"?0:1);
 if(mode==="rejected")reject(Error("fixture missing"));
 if(mode==="bad-origin")await h.housing.mock.results[0].value;
 await Promise.resolve();p.frame();
 expect(h.scene!.getObjectByName("vd-cp4-housing")).toBeUndefined();
 const ring=h.scene!.getObjectByName("vd-cp4-ring")!;
 expect(ring.visible).toBe(true);p.toCp4();
 expect(ring.visible).toBe(true);
});

it.each(["right-walk","center-jump"] as const)("uses two distinct inside-shelf fork marks and retains the real %s path",async route=>{
 const p=await open(false,"?vdfork=1");
 const root=h.scene!.getObjectByName("vd-entry-fork")!;
 const arrows=root.getObjectByName("vd-entry-jump-chevrons") as Mesh;
 const treads=root.getObjectByName("vd-entry-dry-treads") as Mesh;
 expect(root.visible).toBe(true);
 expect(root.children).toEqual([arrows,treads]);
 expect(arrows.geometry.attributes.position.count).toBe(24);
 expect(treads.geometry.attributes.position.count).toBe(30);
 for(const [mesh,bank] of [[arrows,entryBank],[treads,bridge]] as const){
  const b=new Box3().setFromObject(mesh,true);
  expect(b.min.x).toBeGreaterThan(bank.x-bank.width/2);
  expect(b.max.x).toBeLessThan(bank.x+bank.width/2);
  expect(b.min.z).toBeGreaterThan(bank.z-bank.depth/2);
  expect(b.max.z).toBeLessThan(bank.z+bank.depth/2);
  expect(b.min.y).toBeGreaterThan(bank.y);
  expect(b.max.y).toBeLessThan(bank.y+.06);
 }
 const state=p.room().config.platforms.map(({id,x,z,width,depth})=>({id,x,z,width,depth}));
 const initialWalls=p.room().config.walls.length;
 if(route==="right-walk"){p.toCp4();}
 else{
  p.stick.pointer("pointerdown");p.move(0,-1);
  for(let i=0;i<100&&p.room().position.z>-.85;i++)p.frame();
  expect(p.room().grounded).toBe(true);
  expect(root.visible).toBe(true);
  p.nodes.jump.pointer("pointerdown");p.frame();
  expect(p.room().grounded).toBe(false);
  for(let i=0;i<100&&!p.room().grounded;i++)p.frame();
  expect(p.room().position.z).toBeLessThan(-2.9);
  expect(root.visible).toBe(true);
  p.stick.pointer("pointerup");p.walkTo(0,cp4.z);
 }
 expect(p.room().recoveredAtCp4).toBe(true);
 expect(p.room().falls).toBe(0);
 expect(root.visible).toBe(false);
 expect(p.room().config.platforms.map(({id,x,z,width,depth})=>({id,x,z,width,depth}))).toEqual(state);
 expect(p.room().config.walls).toHaveLength(initialWalls);
 p.nodes.reset.onclick!();p.frame();
 expect(root.visible).toBe(true);expect(p.room().recoveredAtCp4).toBe(false);
});


it.each(["models","draw","context"] as const)("offers native same-tab retry before gameplay on V-D %s failure",async part=>{
 vi.spyOn(console,"warn").mockImplementation(()=>{});
 h.fail=part;
 const options="?vdfork=1&vdfeedback=1&vdlanding=1";
 const blocked=await open(false,options,false,false);
 const retry=blocked.nodes["retry-boot"];
 expect(retry?.hidden).toBe(false);
 expect(blocked.nodes.status.textContent).toContain("Hãy thử mở lại trong tab này");
 expect(h.frame).toBeUndefined();
 expect(blocked.nodes.reset.disabled).toBe(true);
 expect(blocked.press("keydown","Space",retry)).toBe(false);
 blocked.press("keyup","Space",retry);
 retry.onclick!();
 expect(blocked.reload).toHaveBeenCalledExactlyOnceWith();
 h.fail=undefined;h.draws=0;
 const recovered=await open(false,options);
 expect(recovered.nodes["retry-boot"].hidden).toBe(true);
 expect(recovered.nodes.reset.disabled).toBe(false);
 expect(recovered.room().position).toEqual(pumpEntry);
 expect(recovered.room().recoveredAtCp4).toBe(false);
 expect(recovered.room().falls).toBe(0);
 expect(recovered.room().reachedDashEnd).toBe(false);
 recovered.toCp4();
});
