import {readFileSync,writeFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {Box3,BufferGeometry,Mesh,PerspectiveCamera,Raycaster,Scene,Vector3,type Material} from "three";
import {PrototypeView} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view";
import {STILL_3D,type PrototypeRoom} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import {draft} from "./arena";
import {breatherTicks} from "./bramble-practice";
import {phase2} from "./seeds-charge";
import {wave} from "./waves";

const h=vi.hoisted(()=>({frame:undefined as FrameRequestCallback|undefined, scene:undefined as Scene|undefined, camera:undefined as PerspectiveCamera|undefined}));
vi.mock("three",async(importOriginal)=>{
 const actual=await importOriginal<typeof import("three")>();
 return {...actual,WebGLRenderer:class{
  setPixelRatio(){}
  setSize(){}
  getContext(){return {isContextLost:()=>false};}
  render(scene:Scene,camera:PerspectiveCamera){h.scene=scene;h.camera=camera;scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);}
 }};
});
vi.mock("three/addons/loaders/GLTFLoader.js",async(importOriginal)=>{
 const {GLTFLoader}=await importOriginal<typeof import("three/addons/loaders/GLTFLoader.js")>();
 return {GLTFLoader:class extends GLTFLoader{
  override async loadAsync(url:string){
   const name=new URL(url).pathname.split("/").at(-1)!;
   const bytes=new Uint8Array(readFileSync(new URL("./public/models/"+name,import.meta.url)));
   return this.parseAsync(bytes.buffer,"");
  }
 }};
});

const markup=readFileSync(new URL("./bramble.html",import.meta.url),"utf8");
const noop=()=>{};
const screen=(v:Vector3,c:PerspectiveCamera,w:number,h:number)=>{
 const p=v.clone().project(c);
 return {x:(p.x+1)*w/2,y:(1-p.y)*h/2,z:p.z};
};
const round=(v:number)=>+v.toFixed(2);
type Rect={l:number;t:number;r:number;b:number};
const visible=(ob:Mesh)=>{for(let node:typeof ob|null=ob;node;node=node.parent as typeof ob|null)if(!node.visible)return false;return true;};
function audit(root:Mesh,w:number,height:number,hud:Rect,kind:"petals"|"glass"|"brace"){
 const scene=h.scene!,camera=h.camera!;
 const worldBounds=new Box3().setFromObject(root,true);
 const projected=[worldBounds.min.x,worldBounds.max.x].flatMap(x=>[worldBounds.min.y,worldBounds.max.y].flatMap(y=>[worldBounds.min.z,worldBounds.max.z].map(z=>screen(new Vector3(x,y,z),camera,w,height))));
 const bounds={l:round(Math.min(...projected.map(p=>p.x))),t:round(Math.min(...projected.map(p=>p.y))),
  r:round(Math.max(...projected.map(p=>p.x))),b:round(Math.max(...projected.map(p=>p.y)))};
 const rect=(p:{x:number;y:number},r:Rect)=>p.x>=r.l&&p.x<=r.r&&p.y>=r.t&&p.y<=r.b;
 const samples:Vector3[]=[];
 root.traverseVisible(o=>{
  const mesh=o as Mesh;
  if(!mesh.isMesh)return;
  const g=mesh.geometry as BufferGeometry,attr=g.attributes.position;
  for(let i=0;i<(g.index?.count??attr.count);i+=3){
   const a=[0,1,2].map(n=>new Vector3().fromBufferAttribute(attr,g.index?.getX(i+n)??i+n).applyMatrix4(mesh.matrixWorld));
   samples.push(a[0].add(a[1]).add(a[2]).divideScalar(3));
  }
 });
 if(kind==="glass")expect(samples.length).toBeGreaterThan(30);
 else expect(samples).toHaveLength(kind==="brace"?8:9);
 const hosts=new Set<Mesh>();root.traverse(x=>hosts.add(x as Mesh));
 const casters:Mesh[]=[];
 scene.traverseVisible(o=>{
  const mesh=o as Mesh;
  if(!mesh.isMesh||hosts.has(mesh))return;
  const m=Array.isArray(mesh.material)?mesh.material:[mesh.material];
  if(m.every((a:Material)=>a.visible&&!a.transparent&&a.opacity>=.99))casters.push(mesh);
 });
 const ray=new Raycaster();
 const classifications=samples.map(sample=>{
  const p=screen(sample,camera,w,height);
  let code="clear";
  if(p.z>1||p.z< -1||!rect(p,{l:0,t:0,r:w,b:height}))code="outside";
  else if(rect(p,hud))code="hud-envelope";
  else {
   const direction=sample.clone().sub(camera.position);
   ray.set(camera.position,direction.clone().normalize());
   ray.far=Math.max(.01,direction.length()-.008);
   if(ray.intersectObjects(casters,false).some(hit=>visible(hit.object as Mesh)))code="scene-ray";
  }
  return {x:round(p.x),y:round(p.y),code};
 });
 return {kind,bounds,samples:classifications.length,
  clear:classifications.filter(p=>p.code==="clear").length, points:classifications};
}

afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();h.frame=undefined;h.scene=undefined;h.camera=undefined;});

const cases=[
 [1280,720,0,false],[844,390,0,false],[390,844,0,false],[599,360,0,false],[600,360,0,false],[640,360,0,false],[700,360,0,false],
 [600,360,1,false],[640,360,1,false],[599,360,2,false],[600,360,2,false],[640,360,2,false],[700,360,2,false],[390,844,2,false],[844,390,2,false],
 [599,360,0,true],[600,360,0,true],[640,360,0,true],[700,360,0,true],
 [701,360,0,true],[600,844,0,true],
 ] as const;
it.each(cases)("projects real Bramble stage and both authored cues through existing camera %d×%d (anchor %s; compact %s)",async(w,height,anchor,companion)=>{
 vi.resetModules();
 // Dynamic import after reset is required: spy must instrument this page's actual module instance.
 const {PrototypeView:View}=await import("../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view");
 let room:PrototypeRoom|undefined;
 const render=View.prototype.render;
 vi.spyOn(View.prototype,"render").mockImplementation(function(this:PrototypeView,r,dt,time,p){room=r;return render.call(this,r,dt,time,p);});
 const ids=Object.fromEntries([...markup.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)].map(([tag,id])=>{
  const classes=new Set<string>();
  return [id,{hidden:/ hidden/.test(tag),disabled:/ disabled/.test(tag),textContent:"",classList:{add:(name:string)=>classes.add(name),remove:(name:string)=>classes.delete(name),contains:(name:string)=>classes.has(name)},
   clientWidth:w,clientHeight:height,blur:noop,addEventListener:noop,querySelector:()=>({style:{}}),
   onclick:undefined as (()=>void)|undefined}];
 }));
 vi.stubGlobal("document",{getElementById:(id:string)=>ids[id]??null,hidden:false,addEventListener:noop});
 const resizes:(()=>void)[]=[];
 vi.stubGlobal("window",{addEventListener:(type:string,fn:()=>void)=>{if(type==="resize")resizes.push(fn);}});
 vi.stubGlobal("location",{href:"http://localhost/bramble.html?breatherglass=1&seedpetals=1&seedfocus=1&chargebrace=1"+(anchor?"&breatheranchor="+anchor:"")+(companion?"&bracehud=1":""),reload:noop});
 vi.stubGlobal("sessionStorage",{setItem:noop,removeItem:noop,getItem:()=>null});
 vi.stubGlobal("matchMedia",()=>({matches:false}));
 vi.stubGlobal("requestAnimationFrame",(cb:FrameRequestCallback)=>{h.frame=cb;return 1;});
 await import("./bramble-page");
 await vi.waitFor(()=>expect(h.frame).toBeTypeOf("function"));
 expect(h.camera!.isPerspectiveCamera).toBe(true);
 expect(h.camera!.aspect).toBeCloseTo(w/height,7);
 const state=room!;
 expect(state).toBeDefined();
 expect(h.scene!.getObjectByName("Muzzle")).toBeDefined();
 for(let n=0;n<60&&state.position.z>.1;n++)state.step({...STILL_3D,z:-1});
 for(let n=0;n<18;n++)state.step(STILL_3D);
 let now=0;const paint=()=>h.frame!(now+=1000/60+.001);
 paint();expect(ids["start-both"].disabled).toBe(false);
 ids["start-both"].onclick!();
 const end=draft.leadTicks+wave.duration+wave.returnTicks;
 const glass=h.scene!.getObjectByName("bramble-breather-glass") as Mesh;
 const petals=h.scene!.getObjectByName("bramble-seed-warning-petals") as Mesh;
 const brace=h.scene!.getObjectByName("bramble-charge-warning-brace") as Mesh;
 expect(glass.visible).toBe(false);expect(petals.visible).toBe(false);expect(brace.visible).toBe(false);
 const compact=w>=600&&w<=700&&w>height;
 const expectedShift=(anchor&&compact ? .47 : 0)+(anchor===2&&compact ? .55*Math.max(0,(640-w)/40) : 0);
 expect(glass.position.x).toBeCloseTo(draft.perch.x+expectedShift,7);
 if(anchor&&compact){
  expect(resizes).toHaveLength(2);
  ids.scene.clientWidth=844;
  for(const resize of resizes)resize();
  expect(glass.position.x).toBeCloseTo(draft.perch.x,7);
  ids.scene.clientWidth=w;
  for(const resize of resizes)resize();
  expect(glass.position.x).toBeCloseTo(draft.perch.x+expectedShift,7);
  expect(h.camera!.aspect).toBeCloseTo(w/height,7);
 }
 for(let i=0;i<end+2&&!glass.visible;i++)paint();
 expect(glass.visible).toBe(true);expect(petals.visible).toBe(false);
 expect(ids.status.textContent).toContain("Hết sóng");
 const layout=markup.match(/@media \(min-width:(\d+)px\) and \(max-width:(\d+)px\) and \(orientation:landscape\)\{\s*#bramble-hud\.brace-hud-compact\{max-width:(\d+)px;\}/);
 const hudClass=ids["bramble-hud"]?.classList.contains("brace-hud-compact")??false;
 expect(hudClass).toBe(Boolean(companion));
 if(companion)expect(layout?.slice(1,3)).toEqual(["600","700"]);
 const cssActive=Boolean(hudClass&&layout&&w>=Number(layout[1])&&w<=Number(layout[2])&&w>height);
 expect(cssActive).toBe(Boolean(companion&&compact));
 const original={l:10,t:10,r:Math.min(350,w-10),b:233};
 const hud={...original,r:cssActive?Math.min(10+Number(layout![3]),w-10):original.r};
 const frames=[audit(glass,w,height,hud,"glass")];
 for(let i=0;i<breatherTicks+2&&glass.visible;i++)paint();
 expect(glass.visible).toBe(false);expect(petals.visible).toBe(true);
 for(let i=0;i<Math.floor(phase2.seedLead/2);i++)paint();
 expect(petals.visible).toBe(true);
 frames.push(audit(petals,w,height,hud,"petals"));
 // Start from the frozen view of the same actual 3D page/camera; no screenshot claim.
 for(let i=0;i<phase2.seedLead+phase2.burst&&!brace.visible;i++)paint();
 expect(brace.visible).toBe(true);
 // Count all ticks; west panel edge must not touch the brace, even if it reflows vertically.
 const xStarts:number[]=[];
 let westCompare:ReturnType<typeof audit>|undefined;
 for(let tick=0;tick<phase2.chargeLead;tick++){
  expect(brace.visible).toBe(true);
  if(cssActive||tick===Math.floor(phase2.chargeLead/2)){
   const candidate=audit(brace,w,height,hud,"brace");
   xStarts.push(candidate.bounds.l);
   if(tick===Math.floor(phase2.chargeLead/2)){
    westCompare=audit(brace,w,height,original,"brace");
    frames.push(candidate);
   }
   if(cssActive){
    expect(candidate.bounds.l).toBeGreaterThan(hud.r+12);
    expect(candidate.points.every(p=>p.code!=="hud-envelope")).toBe(true);
   }
  }
  paint();
 }
 expect(brace.visible).toBe(false);
 if(cssActive&&w===600){
  expect(westCompare?.points.filter(p=>p.code==="hud-envelope")).toHaveLength(8);
  expect(frames[2].clear).toBeGreaterThan(0);
 }
 expect(frames.every(f=>f.bounds.r>f.bounds.l&&f.bounds.b>f.bounds.t&&f.samples>0)).toBe(true);
 // Landscape guard is inset against an estimated HUD envelope, not a real viewport/AT acceptance.
 if(w>=599&&w>height){
  expect(frames.every(f=>f.bounds.r<=w&&f.bounds.l>=0&&f.bounds.t>=0&&f.bounds.b<=height)).toBe(true);
  expect(frames.every(f=>f.bounds.b-f.bounds.t>3)).toBe(true);
 }
 const out=process.env.CYBER_CAMERA_EVIDENCE;
 if(out)writeFileSync(out+"/"+w+"x"+height+(anchor?"-anchor"+anchor:"")+(companion?"-compact-hud":"")+".json",JSON.stringify({width:w,height,hud,frames,xStarts,westCompare,cssActive},null,2)+"\n");
});
