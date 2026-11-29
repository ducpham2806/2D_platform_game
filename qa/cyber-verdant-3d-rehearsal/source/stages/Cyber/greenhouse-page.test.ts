import {readFileSync} from "node:fs";
import {Box3,Vector3,type Group,type Mesh} from "three";
import {afterEach,expect,it,vi} from "vitest";
import type {VcCheckpointFixture} from "./cp3";
import {takeBramble} from "./bramble-link";
import {verdantCEntry} from "./handoff";
import {stageEntry} from "./transport";
import {arrival,outlook,plinth,retreat,floor,walls,figures} from "./greenhouse";
import {cueStrip,WINDUP,SWEEP} from "./cue";
const h=vi.hoisted(()=>({room:undefined as VcCheckpointFixture|undefined, models:vi.fn(), render:vi.fn(), paint:vi.fn(), scene:undefined as Group|undefined,lost:false}));
vi.mock("three/addons/loaders/GLTFLoader.js",()=>({
 GLTFLoader:class {loadAsync(url:string){return h.paint(url);}}
}));
vi.mock("../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/models",()=>({loadModels:()=>h.models()}));
vi.mock("../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view",async()=>{
 const {Group}=await import("three");
 return {PrototypeView:class{
  scene=new Group();
  constructor(){h.scene=this.scene;}
  renderer={getContext:()=>({isContextLost:()=>h.lost})};
  size(){}
  reset(){}
  render(room:VcCheckpointFixture){h.room=room;h.render(room);}
 }};
});
const markup=readFileSync(new URL("./greenhouse.html",import.meta.url),"utf8");
type Pointer={pointerId:number;clientX:number;clientY:number};
type Key={code:string;target?:unknown;preventDefault:()=>void;stopImmediatePropagation:()=>void};
type Node={
 hidden:boolean;disabled:boolean;textContent:string;clientWidth:number;clientHeight:number;onclick?:()=>void;
 blur:()=>void;querySelector:()=>{style:{transform:string}};
 getBoundingClientRect:()=>{width:number;height:number;x:number;y:number};setPointerCapture:()=>void;
 addEventListener:(name:string,fn:(event:Pointer)=>void)=>void;
 pointer:(name:string,x?:number,y?:number)=>void;
};
const ignore=()=>{};
const KEY="cv-vb-vc-fixture-v1";
function memory(){
 const slots=new Map<string,string>();
 return {getItem:(k:string)=>slots.get(k)??null,setItem:(k:string,v:string)=>{slots.set(k,v);},removeItem:(k:string)=>{slots.delete(k);}};
}
function setup(storage=memory(),search=""){
 vi.resetModules();
 const ids:Record<string,Node>=Object.fromEntries([...markup.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)].map(([tag,id])=>{
  const events=new Map<string,(event:Pointer)=>void>();
  const el:Node={hidden:/ hidden/.test(tag),disabled:/ disabled/.test(tag),textContent:"",
   clientWidth:844,clientHeight:390,blur:ignore,querySelector:()=>({style:{transform:""}}),
   getBoundingClientRect:()=>({width:100,height:100,x:0,y:0}),setPointerCapture:ignore,
   addEventListener:(n,fn)=>{events.set(n,fn);},
   pointer:(n,x=50,y=50)=>events.get(n)?.({pointerId:1,clientX:x,clientY:y})};
  return [id,el];
 }));
 const listeners:{kind:string;fn:(event:Key)=>void;capture:boolean}[]=[];
 const navigate=vi.fn(),reload=vi.fn();
 let frame:FrameRequestCallback|undefined,ms=100;
 const documentEvents=new Map<string,()=>void>();
 const testDoc={hidden:false,getElementById:(id:string)=>ids[id],addEventListener:(type:string,fn:()=>void)=>{documentEvents.set(type,fn);}};
 vi.stubGlobal("document",testDoc);
 const setHidden=(hidden:boolean)=>{testDoc.hidden=hidden;documentEvents.get("visibilitychange")?.();};
 vi.stubGlobal("window",{addEventListener(kind:string,fn:(event:Key)=>void,capture=false){listeners.push({kind,fn,capture});}});
 vi.stubGlobal("location",{href:"http://localhost/greenhouse.html"+search,search,assign:navigate,reload});
 vi.stubGlobal("sessionStorage",storage);
 vi.stubGlobal("requestAnimationFrame",(cb:FrameRequestCallback)=>{frame=cb;return 1;});
 function dispatch(kind:string,code:string,target?:Node){
  let stopped=false,canceled=false;
  const ev:Key={code,target,preventDefault(){canceled=true;},stopImmediatePropagation(){stopped=true;}};
  for(const capture of [true,false])for(const listener of listeners){
   if(stopped)return canceled;
   if(listener.kind===kind&&listener.capture===capture)listener.fn(ev);
  }
  return canceled;
 }
 // Model native activation, not browser event delivery: canceled keydown suppresses click;
 // a disabled/hidden button cannot activate even if Space was not canceled.
 function space(el:Node){
  const canceled=dispatch("keydown","Space",el);
  dispatch("keyup","Space",el);
  if(!canceled&&!el.hidden&&!el.disabled)el.onclick?.();
  return canceled;
 }
 function delay(delta:number){ms+=delta;frames();}
 function frames(n=1){for(let i=0;i<n;i++){expect(frame).toBeTypeOf("function");frame!(ms);ms+=16.7;}}
 const pos=()=>h.room!.position;
 async function boot(){await import("./greenhouse-page");await vi.waitFor(()=>expect(frame).toBeTypeOf("function"));frames();}
 function walk(x:number,z:number,until?:()=>boolean){
  const stick=ids.steer, yaw=h.room!.config.camera.yawDeg*Math.PI/180;
  stick.pointer("pointerdown");
  for(let i=0;i<580;i++){
   const dx=x-pos().x,dz=z-pos().z,d=Math.hypot(dx,dz);
   if(d<.08){stick.pointer("pointerup");frames(16);return;}
   const r=34/Math.max(.5,d);
   stick.pointer("pointermove",50+r*(Math.cos(yaw)*dx-Math.sin(yaw)*dz),50+r*(Math.sin(yaw)*dx+Math.cos(yaw)*dz));
   frames();
   if(until?.()){stick.pointer("pointerup");return;}
  }
  throw new Error("Unable to walk via real V-C stick: "+JSON.stringify(pos()));
 }
 return {ids,navigate,reload,storage,space,dispatch,frames,delay,setHidden,pos,boot,walk,scheduled:()=>!!frame};
}
afterEach(()=>{h.room=undefined;h.models.mockReset();h.render.mockReset();h.paint.mockReset();h.scene=undefined;h.lost=false;vi.unstubAllGlobals();});
it("activates focused V-C reset through uncanceled native Space",async()=>{
 const p=setup();await p.boot();
 p.walk(outlook.x,outlook.z);
 expect(p.pos().z).toBeLessThan(-.6);
 expect(p.space(p.ids.reset)).toBe(false);
 p.frames();
 expect(p.pos()).toEqual(arrival);
 expect(h.paint).not.toHaveBeenCalled();
 expect(h.scene?.getObjectByName("v-c-retreat-paint")).toBeUndefined();
});
it("uses focused Space to clear the real rehearsal, record CP3, and transfer the existing V-B log",async()=>{
 const p=setup();
 expect(stageEntry(p.storage,verdantCEntry(true))).toBe(true);
 await p.boot();
 expect(p.ids["clear-room"].hidden).toBe(true);
 expect(p.ids.bramble.hidden).toBe(true);
 expect(p.navigate).not.toHaveBeenCalled();
 p.walk(outlook.x,outlook.z);p.frames(115);
 expect(p.ids["clear-room"].hidden).toBe(false);
 expect(p.space(p.ids["clear-room"])).toBe(false);
 p.frames();
 expect(p.ids["clear-room"].hidden).toBe(true);
 expect(p.ids.bramble.hidden).toBe(true);
 expect(takeBramble(p.storage)).toBeUndefined();
 p.walk(plinth.x,plinth.z);
 expect(h.room!.localRecovery).toBe("vc-cp3");
 expect(p.ids.bramble.hidden).toBe(false);
 const departureKey="cv-vc-bramble-fixture-v1";
 const old='{"older receipt" : 1}';
 p.storage.setItem(departureKey,old);
 p.navigate.mockImplementationOnce(()=>{throw Error("same-tab navigation blocked");});
 expect(p.space(p.ids.bramble)).toBe(false);
 expect(p.ids.bramble.disabled).toBe(false);
 expect(p.ids["link-error"].textContent).toContain("Có thể thử lại");
 expect(p.storage.getItem(departureKey)).toBe(old);
 expect(h.room!.localRecovery).toBe("vc-cp3");
 p.navigate.mockClear();
 expect(p.space(p.ids.bramble)).toBe(false);
 expect(p.ids["link-error"].textContent).toBe("");
 expect(p.ids.bramble.disabled).toBe(true);
 expect(p.navigate).toHaveBeenCalledExactlyOnceWith(new URL("http://localhost/bramble.html"));
 expect(takeBramble(p.storage)).toEqual({room:"bramble-fixture",checkpoint:"vc-cp3",memoryLog1:true});
 expect(takeBramble(p.storage)).toBeUndefined();
});
it("does not cancel the room keyboard routing except for its focused native actions",async()=>{
 const p=setup();await p.boot();
 expect(p.dispatch("keydown","Space",p.ids.scene)).toBe(true);
 p.dispatch("keyup","Space",p.ids.scene);
 expect(p.dispatch("keydown","KeyW",p.ids.reset)).toBe(true);
 p.frames(14);
 p.dispatch("keyup","KeyW",p.ids.reset);
 expect(p.pos().z).toBeLessThan(arrival.z-.15);
 expect(p.navigate).not.toHaveBeenCalled();
});

it.each([true,false])("commits V-B handoff once only after the first V-C frame: journal %s",async(flag)=>{
 const p=setup();
 expect(stageEntry(p.storage,verdantCEntry(flag))).toBe(true);
 const before=p.storage.getItem(KEY);
 let resolve!:()=>void;
 h.models.mockImplementationOnce(()=>new Promise<void>(r=>{resolve=r;}));
 await import("./greenhouse-page");
 await vi.waitFor(()=>expect(h.models).toHaveBeenCalledTimes(1));
 expect(p.storage.getItem(KEY)).toBe(before);
 expect(p.ids.handoff.textContent).toBe("");
 expect(p.ids.reset.disabled).toBe(true);
 expect(p.scheduled()).toBe(false);
 h.render.mockImplementationOnce(()=>{
  expect(p.storage.getItem(KEY)).toBe(before);
  expect(p.ids.reset.disabled).toBe(true);
  expect(p.ids.handoff.textContent).toBe("");
 });
 resolve();
 await vi.waitFor(()=>expect(p.scheduled()).toBe(true));
 expect(h.render).toHaveBeenCalledTimes(1);
 expect(p.storage.getItem(KEY)).toBeNull();
 expect(p.ids.handoff.textContent).toBe(`Từ V-B · CP2 · nhật ký ${flag?1:0}/1`);
 expect(p.ids.reset.disabled).toBe(false);
 p.frames();
 expect(h.room!.carried?.memoryLog1).toBe(flag);
 const refresh=setup(p.storage);
 await refresh.boot();
 expect(refresh.ids.handoff.textContent).toBe("Phòng đi thử riêng, không có tiến độ từ V-B.");
 expect(h.room!.carried).toBeUndefined();
});

it.each(["assets","render","before context loss","during context loss"] as const)(
 "offers a same-tab retry without spending CP2/Journal after %s",async(mode)=>{
 const search="?vcway=1&brambleread=1#room";
 const p=setup(memory(),search);
 const hasJournal=mode==="render"||mode==="during context loss";
 expect(p.ids["retry-boot"].hidden).toBe(true);
 expect(stageEntry(p.storage,verdantCEntry(hasJournal))).toBe(true);
 const before=p.storage.getItem(KEY);
 if(mode==="assets")h.models.mockRejectedValueOnce(new Error("model load failed"));
 if(mode==="render")h.render.mockImplementationOnce(()=>{throw new Error("first V-C draw failed");});
 if(mode==="before context loss")h.lost=true;
 if(mode==="during context loss")h.render.mockImplementationOnce(()=>{h.lost=true;});
 await import("./greenhouse-page");
 await vi.waitFor(()=>expect(h.models).toHaveBeenCalledTimes(1));
 // A failure must retain the same bytes and keep actions/RAF unavailable.
 expect(p.storage.getItem(KEY)).toBe(before);
 await vi.waitFor(()=>expect(p.ids.status.textContent).toContain("Không mở được bản đi thử"));
 expect(p.ids.handoff.textContent).toBe("");
 expect(p.ids.reset.disabled).toBe(true);
 expect(p.scheduled()).toBe(false);
 expect(h.render).toHaveBeenCalledTimes(mode==="render"||mode==="during context loss"?1:0);
 expect(p.ids["retry-boot"].hidden).toBe(false);
 expect(p.reload).not.toHaveBeenCalled();
 expect(p.space(p.ids["retry-boot"])).toBe(false);
 expect(p.reload).toHaveBeenCalledTimes(1);
 expect(p.navigate).not.toHaveBeenCalled();
 expect(location.href).toContain(search);
 expect(p.storage.getItem(KEY)).toBe(before);
 h.lost=false;
 const retry=setup(p.storage,search);await retry.boot();
 expect(retry.ids["retry-boot"].hidden).toBe(true);
 expect(retry.ids.handoff.textContent).toBe(`Từ V-B · CP2 · nhật ký ${hasJournal?1:0}/1`);
 expect(h.room!.carried?.memoryLog1).toBe(hasJournal);
 expect(p.storage.getItem(KEY)).toBeNull();
});

async function realPaint(){
 const {GLTFLoader}=await vi.importActual<typeof import("three/addons/loaders/GLTFLoader.js")>("three/addons/loaders/GLTFLoader.js");
 const bytes=new Uint8Array(readFileSync(new URL("./art/CV_VC_Retreat_Paint.glb",import.meta.url)));
 return new GLTFLoader().parseAsync(bytes.buffer,"");
}
it("uses the real flat GLB as optional retreat guidance and keeps the real CP3 path and carried log",async()=>{
 h.paint.mockImplementation(realPaint);
 const p=setup(memory(),"?vcway=1&brambleread=1&foldin=1&seedfocus=1&seedfeedback=1&chargepattern=1&chargelaunch=1&seedpetals=1&breatherglass=1&breatheranchor=2&vcvent=1&unrelated=1");
 expect(stageEntry(p.storage,verdantCEntry(true))).toBe(true);
 await p.boot();
 await vi.waitFor(()=>expect(h.scene!.getObjectByName("v-c-retreat-paint")).toBeDefined());
 expect(new URL(h.paint.mock.calls[0][0]).pathname).toMatch(/CV_VC_Retreat_Paint\.glb$/);
 const model=h.scene!.getObjectByName("v-c-retreat-paint")!;
 const bounds=new Box3().setFromObject(model);
 expect(bounds.min.y).toBeCloseTo(.007,5);expect(bounds.max.y).toBeCloseTo(.007,5);
 expect(bounds.min.x).toBeGreaterThan(floor.x-floor.width/2);
 expect(bounds.max.x).toBeLessThan(cueStrip.minX-1);
 expect(bounds.max.x).toBeLessThan(floor.x+floor.width/2);
 expect(bounds.min.z).toBeGreaterThan(walls[0].z+walls[0].depth/2+1);
 expect(bounds.max.z).toBeLessThan(floor.z+floor.depth/2);
 const dir=new Vector3(0,0,-1).applyQuaternion(model.quaternion);
 const toRetreat=new Vector3(retreat.x-model.position.x,0,retreat.z-model.position.z).normalize();
 expect(dir.dot(toRetreat)).toBeCloseTo(1,6);
 p.walk(model.position.x,model.position.z);
 expect(p.pos().y).toBe(0);expect(h.room!.grounded).toBe(true);
 expect(p.ids["clear-room"].hidden).toBe(true);
 expect(p.ids.bramble.hidden).toBe(true);
 p.walk(retreat.x,retreat.z);
 expect(h.room!.falls).toBe(0);
 p.walk(-4.4,.6);p.walk(0,.6);p.walk(outlook.x,outlook.z);p.frames(115);
 expect(p.ids["clear-room"].hidden).toBe(false);
 expect(p.space(p.ids["clear-room"])).toBe(false);p.frames();
 p.walk(plinth.x,plinth.z);
 expect(h.room!.localRecovery).toBe("vc-cp3");
 expect(p.space(p.ids.bramble)).toBe(false);
 expect(p.navigate).toHaveBeenCalledExactlyOnceWith(new URL("http://localhost/bramble.html?brambleread=1&foldin=1&seedfocus=1&seedfeedback=1&chargepattern=1&chargelaunch=1&seedpetals=1&breatherglass=1&breatheranchor=2"));
 expect(JSON.parse(p.storage.getItem("cv-vc-bramble-fixture-v1")!)).toEqual({room:"bramble-fixture",checkpoint:"vc-cp3",memoryLog1:true});
 expect(takeBramble(p.storage)).toEqual({room:"bramble-fixture",checkpoint:"vc-cp3",memoryLog1:true});
});
it("does not postpone the core play loop for slow or missing optional paint",async()=>{
 let fail:(e:Error)=>void=()=>{};
 h.paint.mockImplementation(()=>new Promise((_resolve,reject)=>{fail=reject;}));
 const p=setup(memory(),"?vcway=1");
 expect(stageEntry(p.storage,verdantCEntry(false))).toBe(true);
 await p.boot();
 expect(h.paint).toHaveBeenCalledOnce();
 expect(p.storage.getItem(KEY)).toBeNull();
 expect(p.ids.handoff.textContent).toContain("nhật ký 0/1");
 expect(h.scene!.getObjectByName("v-c-retreat-paint")).toBeUndefined();
 fail(new Error("test: optional GLB not available"));await Promise.resolve();p.frames(2);
 expect(h.scene!.getObjectByName("v-c-retreat-paint")).toBeUndefined();
 p.walk(outlook.x,outlook.z);p.frames(115);
 expect(p.ids["clear-room"].hidden).toBe(false);
 expect(h.room!.falls).toBe(0);
});
it("ignores a non-planar replacement without blocking V-C",async()=>{
 h.paint.mockImplementation(async()=>{const model=await realPaint();model.scene.scale.y=2;model.scene.position.y=1;return model;});
 const p=setup(memory(),"?vcway=1");await p.boot();await h.paint.mock.results[0].value;await Promise.resolve();
 expect(h.scene!.getObjectByName("v-c-retreat-paint")).toBeUndefined();
 expect(p.ids.reset.disabled).toBe(false);
});

it.each(["default","motion","reduced"] as const)("Cocoon vent uses only the exact windup ticks: %s",async(mode)=>{
 const media={matches:mode==="reduced"};vi.stubGlobal("matchMedia",()=>media);
 const p=setup(memory(),mode==="default"?"":"?vcvent=1");
 expect(stageEntry(p.storage,verdantCEntry(false))).toBe(true);
 await p.boot();
 const art=h.scene!.getObjectByName("vc-cocoon-vent") as Mesh|undefined;
 expect(!!art).toBe(mode!=="default");
 expect(art?.visible??false).toBe(false);
 if(art){
  expect(art.parent?.position.toArray()).toEqual([figures.cocoon.x,figures.cocoon.y,figures.cocoon.z]);
  expect(art.geometry.attributes.position.count).toBe(36);
 }
 const warning=()=>p.ids.status.textContent.includes("báo đòn · lùi sang trái");
 const values=()=>Array.from(art?.geometry.attributes.position.array??[]);
 const width=()=>values().length?Math.abs(values()[3]-values()[15]):0;
 p.walk(outlook.x,outlook.z,warning);expect(warning()).toBe(true);
 expect(art?.visible??false).toBe(mode!=="default");
 const first=values(),open=width();
 if(art)expect(open).toBeCloseTo(Math.sqrt(3)*(mode==="reduced"?.117:.029),5);
 p.frames(23);expect(warning()).toBe(true);
 const middle=width();
 if(mode==="motion")expect(middle).toBeGreaterThan(open+.04);
 if(mode==="reduced")expect(values()).toEqual(first);
 if(mode==="motion")media.matches=true;
 p.frames();
 if(mode==="motion")expect(width()).toBeCloseTo(Math.sqrt(3)*.117,5);
 if(mode==="motion")media.matches=false;
 p.frames();
 if(mode==="motion")expect(width()).toBeLessThan(Math.sqrt(3)*.117-.03);
 p.frames(WINDUP-26);expect(warning()).toBe(true);
 if(art){
  expect(width()).toBeCloseTo(Math.sqrt(3)*.117,5);
  const v=values(),normal=new Vector3();
  for(let j=0;j<6;j++){
   const a=(j+.5)*Math.PI/3;
   const outward=new Vector3(Math.sin(a),0,Math.cos(a));
   for(let i=j*18;i<(j+1)*18;i+=3){
    const p=new Vector3(v[i],v[i+1],v[i+2]);
    const radius=.50-(p.y+.8)/1.6*.28;
    expect(p.dot(outward)-radius*Math.cos(Math.PI/6)).toBeCloseTo(.012,5);
   }
   const tri=[0,3,6].map(k=>new Vector3(v[j*18+k],v[j*18+k+1],v[j*18+k+2]));
   normal.subVectors(tri[1],tri[0]).cross(tri[2].sub(tri[0]));
   expect(normal.dot(outward)).toBeGreaterThan(0);
  }
 }
 p.frames();
 expect(p.ids.status.textContent).toBe("Đòn mô phỏng · không mất máu.");
 expect(art?.visible??false).toBe(false);
 p.frames(SWEEP);
 expect(warning()).toBe(false);
 expect(art?.visible??false).toBe(false);
 expect(p.ids.handoff.textContent).toBe("Từ V-B · CP2 · nhật ký 0/1");
 expect(p.storage.getItem(KEY)).toBeNull();
 expect(h.room!.localRecovery).not.toBe("vc-cp3");
 p.ids.reset.onclick?.();p.frames();
 expect(art?.visible??false).toBe(false);
 p.walk(outlook.x,outlook.z,warning);expect(warning()).toBe(true);
 expect(values()).toEqual(first);
});

it("opt-in V-C holds the last warning ticks on hidden or blur and never advances until explicit resume",async()=>{
 const p=setup(memory(),"?vcpause=1&debug=1");
 expect(stageEntry(p.storage,verdantCEntry(true))).toBe(true);
 await p.boot();
 const point=()=> (window as unknown as {greenhouse:()=>{cue:string}}).greenhouse().cue;
 expect(p.ids["vc-pause"].hidden).toBe(false);
 expect(p.ids["vc-pause"].disabled).toBe(false);
 p.walk(outlook.x,outlook.z,()=>point()==="warn");
 expect(point()).toBe("warn");
 p.frames(WINDUP-4);
 expect(point()).toBe("warn");
 const drone=h.scene!.children.find(o=>(o as Mesh).geometry?.type==="OctahedronGeometry")!;
 const beforeTime=drone.rotation.y;
 const beforePosition={...p.pos()};
 p.setHidden(true);
 p.delay(75_000);
 expect(drone.rotation.y).toBe(beforeTime);
 expect(point()).toBe("warn");
 expect(p.pos()).toEqual(beforePosition);
 expect(p.ids.status.textContent).toContain("Đã tạm dừng");
 expect(p.ids["clear-room"].hidden).toBe(true);
 expect(p.ids["vc-pause"].textContent).toBe("Tiếp tục");
 p.space(p.ids["vc-pause"]);p.delay(1_000);
 expect(point()).toBe("warn");
 expect(drone.rotation.y).toBe(beforeTime);
 p.setHidden(false);p.delay(65_000);
 expect(point()).toBe("warn");
 expect(drone.rotation.y).toBe(beforeTime);
 expect(p.space(p.ids["vc-pause"])).toBe(false);
 p.frames();expect(drone.rotation.y).toBe(beforeTime);
 p.frames(3);expect(point()).toBe("warn");
 p.frames();expect(point()).toBe("sweep");
 expect(p.ids.status.textContent).toContain("Đòn mô phỏng");
 p.dispatch("blur","");const nextTime=drone.rotation.y;
 p.delay(8000);expect(point()).toBe("sweep");expect(drone.rotation.y).toBe(nextTime);
 expect(p.ids.handoff.textContent).toBe("Từ V-B · CP2 · nhật ký 1/1");
 expect(p.navigate).not.toHaveBeenCalled();
});

it("blocks clear/reset/CP3 departure while paused and keeps exactly one carried receipt after resume",async()=>{
 const p=setup(memory(),"?vcpause=1&seedpetals=1");
 expect(stageEntry(p.storage,verdantCEntry(false))).toBe(true);
 await p.boot();
 p.walk(outlook.x,outlook.z);p.frames(115);
 expect(p.ids["clear-room"].hidden).toBe(false);
 p.space(p.ids["vc-pause"]);p.frames();
 expect(p.ids["clear-room"].disabled).toBe(true);
 expect(p.ids.reset.disabled).toBe(true);
 const pausedPosition={...p.pos()};
 p.ids.reset.onclick!();p.ids["clear-room"].onclick!();p.frames(4);
 expect(p.pos()).toEqual(pausedPosition);
 expect(h.room!.config.checkpoints).toHaveLength(1);
 expect(p.navigate).not.toHaveBeenCalled();
 p.space(p.ids["vc-pause"]);p.frames();
 expect(p.ids["clear-room"].disabled).toBe(false);
 p.space(p.ids["clear-room"]);p.frames();
 p.walk(plinth.x,plinth.z);
 expect(h.room!.localRecovery).toBe("vc-cp3");
 expect(p.ids.bramble.hidden).toBe(false);
 p.space(p.ids["vc-pause"]);p.frames(2);
 expect(p.ids.bramble.disabled).toBe(true);
 p.ids.bramble.onclick!();p.frames(2);
 expect(p.navigate).not.toHaveBeenCalled();
 expect(p.storage.getItem("cv-vc-bramble-fixture-v1")).toBeNull();
 p.space(p.ids["vc-pause"]);
 expect(p.ids.bramble.disabled).toBe(false);
 p.space(p.ids.bramble);p.space(p.ids.bramble);
 expect(p.navigate).toHaveBeenCalledExactlyOnceWith(new URL("http://localhost/bramble.html?seedpetals=1"));
 expect(takeBramble(p.storage)).toEqual({room:"bramble-fixture",checkpoint:"vc-cp3",memoryLog1:false});
 expect(takeBramble(p.storage)).toBeUndefined();
});

it("does not show or activate pause in the default V-C room",async()=>{
 const p=setup(memory(),"?debug=1");
 await p.boot();
 p.walk(outlook.x,outlook.z);
 expect(p.ids["vc-pause"].hidden).toBe(true);
 expect(p.ids["vc-pause"].disabled).toBe(true);
 const drone=h.scene!.children.find(o=>(o as Mesh).geometry?.type==="OctahedronGeometry")!;
 const before=drone.rotation.y;
 p.setHidden(true);
 p.dispatch("blur","");
 p.delay(2000);
 expect(drone.rotation.y).toBeGreaterThan(before);
 expect(p.ids.status.textContent).not.toContain("Đã tạm dừng");
});
