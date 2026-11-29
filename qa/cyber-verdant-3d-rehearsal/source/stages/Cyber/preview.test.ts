import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {Box3,Vector3,type Mesh,type MeshBasicMaterial,type RingGeometry,type Group} from "three";
import {cp2,exit,gates,log,type VerdantVb} from "./layout";
type VbRoom=VerdantVb["room"];
import {takeEntry} from "./transport";
const h=vi.hoisted(()=>({
 room:undefined as VbRoom|undefined,scene:undefined as Group|undefined,
 realValve:undefined as (()=>Promise<unknown>)|undefined, loads:[] as string[], pad:undefined as ReturnType<typeof vi.fn>|undefined, cp2Load:undefined as ((url:string)=>Promise<void>)|undefined
}));
vi.mock("three/addons/loaders/GLTFLoader.js",async()=>{
 const {AnimationClip,Group}=await import("three");
 return {GLTFLoader:class{async loadAsync(url:string){
  h.loads.push(url);
  if(url.endsWith("VerdantValve.glb"))return h.realValve?await h.realValve():{scene:new Group(),animations:[new AnimationClip("Valve_Open",1,[])]};
  await h.cp2Load?.(url);
  return {scene:new Group(),animations:[]};
 }}};
});
vi.mock("../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/models",()=>({loadModels:async()=>({})}));
vi.mock("../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view",async()=>{
 const {Group}=await import("three");
 return {PrototypeView:class{
  scene=new Group();
  constructor(){h.scene=this.scene;h.pad=this.setCheckpointVisualVisible;}
  setCheckpointVisualVisible=vi.fn();
  size(){}
  reset(){}
  render(room:VbRoom){h.room=room;}
 }};
});
const markup=readFileSync(new URL("./index.html",import.meta.url),"utf8");
type Pointer={pointerId:number;clientX:number;clientY:number};
type Key={target:unknown;code:string;repeat:boolean;preventDefault:()=>void;stopImmediatePropagation:()=>void};
type Node={
 hidden:boolean;disabled:boolean;textContent:string;clientWidth:number;clientHeight:number;onclick?:()=>void;
 blur:()=>void;querySelector:()=>{style:{transform:string}};
 getBoundingClientRect:()=>{width:number;height:number;x:number;y:number};setPointerCapture:()=>void;
 addEventListener:(name:string,fn:(event:Pointer)=>void)=>void;
 pointer:(name:string,x?:number,y?:number)=>void;setAttribute:(key:string,value:string)=>void;
};
const ignore=()=>{};
function setup(art=false,fold=false,extra="",reduced=false,initiallyHidden=false){
 vi.resetModules();
 const ids:Record<string,Node>=Object.fromEntries([...markup.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)].map(([tag,id])=>{
  const events=new Map<string,(event:Pointer)=>void>();
  const el:Node={hidden:/ hidden/.test(tag),disabled:/ disabled/.test(tag),textContent:"",
   clientWidth:844,clientHeight:390,blur:ignore,querySelector:()=>({style:{transform:""}}),
   getBoundingClientRect:()=>({width:100,height:100,x:0,y:0}),setPointerCapture:ignore,setAttribute:ignore,
   addEventListener:(n,fn)=>{events.set(n,fn);},
   pointer:(n,x=50,y=50)=>events.get(n)?.({pointerId:1,clientX:x,clientY:y})};
  return [id,el];
 }));
 const navigate=vi.fn();
 const slots=new Map<string,string>();
 const storage={getItem:(k:string)=>slots.get(k)??null,setItem:(k:string,v:string)=>{slots.set(k,v);},removeItem:(k:string)=>{slots.delete(k);}};
 let frame:FrameRequestCallback|undefined,ms=100;
 let afterDraw=()=>{};
 const docEvents=new Map<string,()=>void>();
 const doc={getElementById:(id:string)=>ids[id],hidden:initiallyHidden,addEventListener:(n:string,f:()=>void)=>docEvents.set(n,f)};
 vi.stubGlobal("document",doc);
 function setHidden(hidden:boolean){doc.hidden=hidden;docEvents.get("visibilitychange")?.();}
 const search=extra|| (art?"?cp2art=1&vcway=1&brambleread=1"+(fold?"&foldin=1&seedfocus=1&seedfeedback=1&chargepattern=1&chargelaunch=1&vcvent=1&vcpause=1&seedpetals=1&breatherglass=1&breatheranchor=2&build=local-review&unrelated=1":""):"");
 vi.stubGlobal("location",{href:"http://localhost/index.html"+search,search,assign:navigate});
 const keys:{name:string;fn:(event:Key)=>void;capture:boolean}[]=[];
 const fixtureWindow={addEventListener:(name:string,fn:(event:Key)=>void,capture=false)=>keys.push({name,fn,capture}),location,cvb:undefined as undefined|(()=>{valveTime:number})};
 vi.stubGlobal("window",fixtureWindow);
 function press(name:string,code:string,target:Node,repeat=false){
  let canceled=false,stopped=false;
  const ev:Key={target,code,repeat,preventDefault(){canceled=true;},stopImmediatePropagation(){stopped=true;}};
  for(const capture of [true,false])for(const k of keys){
   if(stopped)return canceled;
   if(k.name===name&&k.capture===capture)k.fn(ev);
  }
  return canceled;
 }
 function space(node:Node){
  const canceled=press("keydown","Space",node);
  press("keyup","Space",node);
  // Approximate the UA default only for an enabled native action; no browser here.
  if(!canceled&&!node.disabled&&!node.hidden)node.onclick?.();
  return canceled;
 }
 vi.stubGlobal("matchMedia",()=>({matches:reduced}));
 vi.stubGlobal("sessionStorage",storage);
 vi.stubGlobal("requestAnimationFrame",(cb:FrameRequestCallback)=>{frame=cb;return 1;});
 function frames(n=1){for(let i=0;i<n;i++){expect(frame).toBeTypeOf("function");frame!(ms);afterDraw();ms+=16.7;}}
 const pos=()=>h.room!.position;
 async function boot(){await import("./preview");await vi.waitFor(()=>expect(frame).toBeTypeOf("function"));frames(2);}
 function move(x:number,z:number,jump=false,y=0){
  const stick=ids.steer,yaw=h.room!.config.camera.yawDeg*Math.PI/180;
  const falls=h.room!.falls;
  stick.pointer("pointerdown");
  for(let i=0;i<450;i++){
   const dx=x-pos().x,dz=z-pos().z,d=Math.hypot(dx,dz);
   if((d<.08&&h.room!.grounded&&Math.abs(pos().y-y)<.0001&&(!jump||i>0))||h.room!.finished){
    stick.pointer("pointerup");frames(16);expect(h.room!.falls).toBe(falls);return;
   }
   const r=34/Math.max(.5,d);
   stick.pointer("pointermove",50+r*(Math.cos(yaw)*dx-Math.sin(yaw)*dz),50+r*(Math.sin(yaw)*dx+Math.cos(yaw)*dz));
   if(jump&&i===0)ids.jump.pointer("pointerdown");
   frames();
   if(h.room!.falls!==falls)break;
  }
  throw new Error("Unable to reach V-B waypoint: "+JSON.stringify({x,z,y,position:pos(),falls:h.room!.falls}));
 }
 return {ids,navigate,storage,frames,pos,boot,move,space,press,setHidden,skip:(gap:number)=>{ms+=gap;},valveTime:()=>fixtureWindow.cvb!().valveTime,observe:(fn:()=>void)=>afterDraw=fn};
}
afterEach(()=>{h.room=undefined;h.scene=undefined;h.loads=[];h.pad=undefined;h.cp2Load=undefined;h.realValve=undefined;vi.unstubAllGlobals();});
it.each([["low",false],["high",false],["low",true],["high",true]] as const)(
 "keeps %s lane handoff and CP2 presentation (art=%s)",async(lane,art)=>{
 const fold=art&&lane==="high";
 const p=setup(art,fold);await p.boot();
 expect(h.scene!.getObjectByName("vb-switch-dial")).toBeUndefined();
 expect(h.scene!.getObjectByName("vb-journal-read-fx")).toBeUndefined();
 const unrecorded=h.scene!.getObjectByName("v-b-cp2-inlay-unrecorded");
 const recorded=h.scene!.getObjectByName("v-b-cp2-inlay-recorded");
 if(art){
  expect(h.loads.filter(url=>url.includes("/art/"))).toHaveLength(2);
  expect(h.pad).toHaveBeenCalledExactlyOnceWith(cp2.id,false);
  expect(unrecorded?.position.toArray()).toEqual([cp2.x,cp2.y+.035,cp2.z]);
  expect(recorded?.position.toArray()).toEqual([cp2.x,cp2.y+.035,cp2.z]);
 }else{
  expect(h.loads).toHaveLength(1);
  expect(h.pad).not.toHaveBeenCalled();
  expect(unrecorded).toBeUndefined();
  expect(recorded).toBeUndefined();
 }
 const {ids,move,frames}=p;
 const x=lane==="low"?-3:3,landing=lane==="low"?0:.32;
 expect(ids[lane].disabled).toBe(false);ids[lane].onclick?.();frames();
 move(x,-2.62);move(x,-5.1,true,landing);
 if(lane==="low"){
  move(-3,-9.3);move(-7,-9.3);move(-7,-17.6);move(-7,-20.15,true);move(-4,-22.6);
 }else{
  move(3,-10.7,false,.32);move(3.93,-10.7,false,.32);move(log.x,log.z,true,.32);
  move(5.45,-10.7,false,.32);move(3,-10.7,true,.32);
  move(3,-17.55,false,.32);move(3,-20.1,true);move(3,-22.6);
 }
 expect(h.room!.checkpoint).toBe(0);
 expect(ids.status.textContent).not.toContain("Chưa ghi CP2");
 move(exit.x,exit.z);
 expect(h.room!.checkpoint).toBe(0);
 expect(h.room!.finished).toBe(false);
 expect(ids.continue.hidden).toBe(true);
 expect(ids.status.textContent).toContain("Chưa ghi CP2. Quay lại vòng vàng trên sàn nhập.");
 expect(p.navigate).not.toHaveBeenCalled();
 ids.jump.pointer("pointerdown");frames();
 expect(h.room!.grounded).toBe(false);
 expect(ids.status.textContent).not.toContain("Chưa ghi CP2");
 expect(ids.continue.hidden).toBe(true);
 frames(75);
 expect(h.room!.grounded).toBe(true);
 expect(ids.status.textContent).toContain("Chưa ghi CP2");
 move(1.2,-22.6);
 expect(ids.status.textContent).not.toContain("Chưa ghi CP2");
 const ring=h.scene!.getObjectByName("v-b-cp2-ring") as Mesh<RingGeometry,MeshBasicMaterial>|undefined;
 expect(ring).toBeDefined();
 expect(ring!.position.toArray()).toEqual([cp2.x,cp2.y+.055,cp2.z]);
 expect(ring!.geometry.parameters.outerRadius).toBe(cp2.radius);
 expect(ring!.material.color.getHex()).toBe(0xffde87);
 expect(ring!.visible).toBe(!art);
 if(art){expect(unrecorded!.visible).toBe(true);expect(recorded!.visible).toBe(false);}
 move(cp2.x,cp2.z);
 expect(h.room!.checkpoint).toBe(1);
 expect(ring!.material.color.getHex()).toBe(0x81eff0);
 if(art){expect(unrecorded!.visible).toBe(false);expect(recorded!.visible).toBe(true);expect(ring!.visible).toBe(false);}
 move(exit.x,exit.z);
 expect(ids.status.textContent).not.toContain("Chưa ghi CP2");
 expect(ids.continue.hidden).toBe(false);
 const key="cv-vb-vc-fixture-v1";
 const old=lane==="high"?' {"old":true} ':null;
 if(old!==null)p.storage.setItem(key,old);
 p.navigate.mockImplementationOnce(()=>{throw Error("same-tab navigation blocked");});
 expect(()=>ids.continue.onclick?.()).not.toThrow();
 expect(p.storage.getItem(key)).toBe(old);
 expect(ids["transfer-error"].textContent).toContain("Có thể thử lại");
 expect(ids.continue.disabled).toBe(false);
 expect(h.room!.checkpoint).toBe(1);
 p.navigate.mockClear();
 p.navigate.mockImplementationOnce(()=>ids.continue.onclick?.()); // synchronous reentry before assign returns
 ids.continue.onclick?.();
 ids.continue.onclick?.(); // a second activation before the first navigation lands
 expect(ids["transfer-error"].textContent).toBe("");
 expect(p.navigate).toHaveBeenCalledExactlyOnceWith(new URL("http://localhost/greenhouse.html"+(art?"?vcway=1&brambleread=1"+(fold?"&foldin=1&seedfocus=1&seedfeedback=1&chargepattern=1&chargelaunch=1&vcvent=1&vcpause=1&seedpetals=1&breatherglass=1&breatheranchor=2":""):"")));
 expect(ids.continue.disabled).toBe(true);
 expect(JSON.parse(p.storage.getItem(key)!)).toEqual({room:"verdant-vc",lastCheckpoint:"vb-cp2",memoryLog1:lane==="high"});
 expect(takeEntry(p.storage)).toEqual({room:"verdant-vc",lastCheckpoint:"vb-cp2",memoryLog1:lane==="high"});
 ids.reset.onclick?.();frames(2);
 expect(ring!.material.color.getHex()).toBe(0xffde87);
 expect(ids.continue.hidden).toBe(true);
 expect(ids.continue.disabled).toBe(false);
 if(art){expect(unrecorded!.visible).toBe(true);expect(recorded!.visible).toBe(false);expect(ring!.visible).toBe(false);}
});

it("boots with a fallback even while the optional pair is pending; switching is all or nothing",async()=>{
 const finish:{unrecorded?:()=>void; recorded?:()=>void}={};
 h.cp2Load=url=>new Promise<void>(resolve=>{
  finish[url.includes("_unrecorded.")?"unrecorded":"recorded"]=resolve;
 });
 const p=setup(true);await p.boot();
 expect(p.ids.low.disabled).toBe(false);
 const ring=h.scene!.getObjectByName("v-b-cp2-ring")!;
 expect(ring.visible).toBe(true);
 expect(h.pad).not.toHaveBeenCalled();
 finish.unrecorded!();
 await Promise.resolve();await Promise.resolve();
 expect(ring.visible).toBe(true);
 expect(h.scene!.getObjectByName("v-b-cp2-inlay-unrecorded")).toBeUndefined();
 finish.recorded!();
 await vi.waitFor(()=>expect(ring.visible).toBe(false));
 expect(h.pad).toHaveBeenCalledExactlyOnceWith(cp2.id,false);
 expect(h.scene!.getObjectByName("v-b-cp2-inlay-unrecorded")?.visible).toBe(true);
 expect(h.scene!.getObjectByName("v-b-cp2-inlay-recorded")?.visible).toBe(false);
});
it.each(["_unrecorded.","_recorded."])("keeps the original ring and gameplay if optional %s load fails",async(name)=>{
 h.cp2Load=async url=>{if(url.includes(name))throw new Error("test: unavailable optional art");};
 const p=setup(true);await p.boot();
 const ring=h.scene!.getObjectByName("v-b-cp2-ring") as Mesh<RingGeometry,MeshBasicMaterial>;
 expect(ring.visible).toBe(true);
 expect(ring.material.color.getHex()).toBe(0xffde87);
 expect(h.scene!.getObjectByName("v-b-cp2-inlay-unrecorded")).toBeUndefined();
 expect(h.scene!.getObjectByName("v-b-cp2-inlay-recorded")).toBeUndefined();
 expect(p.ids.low.disabled).toBe(false);
 expect(p.ids.status.textContent).not.toContain("Không mở được");
 expect(h.pad).not.toHaveBeenCalled();
});

it.each([false,true])("CP1 dial reflects actual selected gate without changing valve or lane gates; reduced %s",async reduced=>{
 let valve:Group|undefined,maxY=0;
 h.realValve=async()=>{
  const {GLTFLoader}=await vi.importActual<typeof import("three/addons/loaders/GLTFLoader.js")>("three/addons/loaders/GLTFLoader.js");
  const a=new Uint8Array(readFileSync(new URL("./public/models/VerdantValve.glb",import.meta.url)));
  const g=await new GLTFLoader().parseAsync(a.buffer,"");
  valve=g.scene;maxY=new Box3().setFromObject(valve,true).max.y;
  return g;
 };
 const p=setup(false,false,"?vbswitchread=1",reduced);await p.boot();
 const dial=h.scene!.getObjectByName("vb-switch-dial")!;
 const ptr=dial.getObjectByName("vb-switch-pointer")!;
 const neutral=dial.getObjectByName("vb-switch-neutral")!;
 expect(dial.visible).toBe(true);expect(ptr.visible).toBe(false);expect(neutral.visible).toBe(true);
 expect(dial.position.x).toBeCloseTo(.85);expect(dial.position.z).toBeCloseTo(-1);
 expect(dial.position.y-maxY).toBeCloseTo(.22,6);
 expect(dial.parent).toBe(h.scene);expect(valve!.getObjectByName("vb-switch-dial")).toBeUndefined();
 function aim(lane:"low"|"high"){
  const b=gates[lane];
  const toward=new Vector3((b.min.x+b.max.x)/2-dial.position.x,0,(b.min.z+b.max.z)/2-dial.position.z).normalize();
  const look=new Vector3(0,0,1).applyAxisAngle(new Vector3(0,1,0),ptr.rotation.y);
  return look.dot(toward);
 }
 p.ids.low.onclick!();p.frames();
 expect(h.room!.obstacles).toContainEqual(gates.high);expect(h.room!.obstacles).not.toContainEqual(gates.low);
 expect(ptr.visible).toBe(true);expect(neutral.visible).toBe(false);
 const first=aim("low");
 if(reduced)expect(first).toBeCloseTo(1,7);else expect(first).toBeLessThan(.97);
 p.frames(9);expect(aim("low")).toBeCloseTo(1,7);
 p.ids.high.onclick!();p.frames();
 expect(h.room!.obstacles).toContainEqual(gates.low);expect(h.room!.obstacles).not.toContainEqual(gates.high);
 if(reduced)expect(aim("high")).toBeCloseTo(1,7);else expect(aim("high")).toBeLessThan(.9);
 p.frames(9);expect(aim("high")).toBeCloseTo(1,7);
 p.move(0,2.4);expect(dial.visible).toBe(false);
 p.ids.low.onclick!();p.frames();
 expect(h.room!.obstacles).toContainEqual(gates.low);
 p.move(0,1);expect(dial.visible).toBe(true);expect(aim("high")).toBeCloseTo(1,7);
 p.ids.reset.onclick!();p.frames();
 expect(neutral.visible).toBe(true);expect(ptr.visible).toBe(false);
 expect(h.room!.obstacles).toContainEqual(gates.low);expect(h.room!.obstacles).toContainEqual(gates.high);
});

it.each([false,true])("shows one page only on original grounded journal pickup, hands CP2 log to V-C, reduced=%s",async reduced=>{
 const p=setup(false,false,"?vblogread=1",reduced);await p.boot();
 const root=h.scene!.getObjectByName("vb-journal-read-fx")!;
 const page=h.scene!.getObjectByName("vb-journal-read-page")!;
 const stock=h.scene!.getObjectByName("vb-journal-stock-marker")!;
 root.updateWorldMatrix(true,true);
 const box=new Box3().setFromObject(root.getObjectByName("vb-journal-plinth")!,true);
 expect(root.position.toArray()).toEqual([log.x,log.y,log.z]);
 expect(box.min.y).toBeGreaterThan(log.y);
 expect(box.max.y).toBeLessThan(log.y+.06);
 expect(box.min.x).toBeGreaterThan(5.1);expect(box.max.x).toBeLessThan(7.5);
 expect(box.min.z).toBeGreaterThan(-13);expect(box.max.z).toBeLessThan(-10);
 expect(stock.visible).toBe(true);expect(page.visible).toBe(false);
 const samples:{y:number;angle:number;grounded:boolean;stock:boolean}[]=[];
 p.observe(()=>{if(page.visible)samples.push({y:page.position.y,angle:page.rotation.y,grounded:h.room!.grounded,stock:stock.visible});});
 p.ids.high.onclick!();p.frames();
 p.move(3,-2.62);p.move(3,-5.1,true,.32);
 p.move(3,-10.7,false,.32);p.move(3.93,-10.7,false,.32);
 expect(samples).toHaveLength(0);
 p.move(log.x,log.z,true,.32);
 expect(samples[0]).toEqual({y:reduced ? .30 : .10,angle:0,grounded:true,stock:false});
 expect(p.ids.status.textContent).toContain("Nhật ký 1/1");
 p.frames(26);
 expect(page.visible).toBe(false);
 expect(samples.length).toBeGreaterThanOrEqual(23);
 expect(samples.length).toBeLessThanOrEqual(24);
 if(reduced)expect(samples.every(x=>x.y===.30&&x.angle===0)).toBe(true);
 else{
  expect(Math.max(...samples.map(x=>x.y))).toBeCloseTo(.47,6);
  expect(Math.max(...samples.map(x=>x.angle))).toBeCloseTo(.40,6);
 }
 const count=samples.length;
 p.move(5.45,-10.7,false,.32);p.move(3,-10.7,true,.32);
 p.move(3,-17.55,false,.32);p.move(3,-20.1,true);p.move(3,-22.6);
 p.move(0,-20.65);expect(h.room!.checkpoint).toBe(1);
 p.move(exit.x,exit.z);expect(p.ids.continue.hidden).toBe(false);
 p.ids.continue.onclick!();
 expect(p.navigate).toHaveBeenCalledExactlyOnceWith(new URL("http://localhost/greenhouse.html"));
 expect(takeEntry(p.storage)).toEqual({room:"verdant-vc",lastCheckpoint:"vb-cp2",memoryLog1:true});
 expect(samples).toHaveLength(count);
 p.ids.reset.onclick!();p.frames();
 expect(stock.visible).toBe(true);expect(page.visible).toBe(false);
 expect(p.ids.status.textContent).toContain("Nhật ký 0/1");
});


it.each(["low","high"] as const)("focus Space chooses V-B %s route without jumping; reset also uses native Space",async lane=>{
 const p=setup();await p.boot();
 expect(h.room!.grounded).toBe(true);
 expect(p.ids[lane].disabled).toBe(false);
 expect(p.space(p.ids[lane])).toBe(false);
 p.frames(2);
 expect(h.room!.lane).toBe(lane);
 expect(h.room!.grounded).toBe(true);
 expect(p.pos().y).toBe(0);
 expect(p.space(p.ids.reset)).toBe(false);
 p.frames(2);
 expect(h.room!.lane).toBeUndefined();
 expect(h.room!.grounded).toBe(true);
 // Hidden advance remains a native button but cannot submit or jump.
 expect(p.ids.continue.hidden).toBe(true);
 expect(p.space(p.ids.continue)).toBe(false);
 p.frames(2);
 expect(p.navigate).not.toHaveBeenCalled();
 expect(h.room!.grounded).toBe(true);
 // Gameplay may still jump when the arena is the focused target.
 expect(p.press("keydown","Space",p.ids.scene)).toBe(true);
 p.frames(2);p.press("keyup","Space",p.ids.scene);
 expect(h.room!.grounded).toBe(false);
 expect(p.pos().y).toBeGreaterThan(0);
});


it("freezes V-B hidden simulation and valve, then drops held/repeated movement across a long restore gap",async()=>{
 const p=setup(false,false,"?debug=1");
 await p.boot();
 p.ids.high.onclick?.();
 p.frames(3);
 const before={...p.pos()}, elapsed=h.room!.elapsed, valve=p.valveTime();
 expect(valve).toBeGreaterThan(0);
 expect(p.press("keydown","KeyW",p.ids.scene)).toBe(true);
 p.setHidden(true); // Deliberately no window blur.
 p.skip(12_000);
 p.frames(30);
 expect(p.pos()).toEqual(before);
 expect(h.room!.elapsed).toBe(elapsed);
 expect(p.valveTime()).toBe(valve);
 expect(p.press("keydown","KeyW",p.ids.scene)).toBe(false);
 p.setHidden(false);
 p.skip(7_000);
 p.frames();
 expect(p.pos()).toEqual(before);
 expect(h.room!.elapsed).toBe(elapsed);
 expect(p.valveTime()).toBe(valve);
 // A repeated OS keydown is not a new deliberate input.
 p.press("keydown","KeyW",p.ids.scene,true);
 p.frames(7);
 expect(p.pos()).toEqual(before);
 p.press("keyup","KeyW",p.ids.scene);
 expect(p.press("keydown","KeyW",p.ids.scene)).toBe(true);
 p.frames(7);p.press("keyup","KeyW",p.ids.scene);
 expect(p.pos()).not.toEqual(before);
 expect(h.room!.lane).toBe("high");
 expect(h.room!.checkpoint).toBe(0);
});
it("opening V-B hidden starts no simulation or input, then accepts a fresh stick after becoming visible",async()=>{
 const p=setup(false,false,"",false,true);
 await p.boot();
 expect(h.room).toBeUndefined(); // hidden at load: no rendered or stepped room
 p.ids.steer.pointer("pointerdown");
 p.ids.steer.pointer("pointermove",50,12);
 p.frames(40);
 expect(h.room).toBeUndefined();
 p.setHidden(false);p.frames();
 const shown=h.room as VbRoom|undefined;
 expect(shown!.elapsed).toBe(0);
 const before={...p.pos()};
 p.frames(3);
 expect(p.pos()).toEqual(before);
 p.ids.steer.pointer("pointerdown");
 p.ids.steer.pointer("pointermove",50,12);
 p.frames(8);
 expect(p.pos()).not.toEqual(before);
});
