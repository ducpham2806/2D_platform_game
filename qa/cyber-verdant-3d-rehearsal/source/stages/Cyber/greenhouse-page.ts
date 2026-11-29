import {BrambleClock,suppressRepeat} from "./pause-clock";
import {rehearsalTarget} from "./rehearsal-route";
import {cocoonVent} from "./vc-cocoon-vent";
import {showBootRetry} from "./boot-retry";
import {readBrambleDoor,departBramble} from "./bramble-link";
import {VcCheckpointFixture} from "./cp3";
import {takeEntry} from "./transport";
import {GreenhouseCue,cueStrip} from "./cue";
import {addOptionalRetreatPaint} from "./vc-retreat-paint";
import * as T from "three";
import stock from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/public/data/prototype3d.json";
import {PrototypeInput} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/input";
import {PrototypeView} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view";
import {loadModels} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/models";
import {FixedStep} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/fixed-step";
import {arrival,candidate,figures,outlook,retreat,plinth,walls} from "./greenhouse";
const e=<E extends HTMLElement>(id:string)=>document.getElementById(id) as E;
async function start(){
 const setup=candidate(stock);
 let receipt:ReturnType<typeof takeEntry>;
 let room=new VcCheckpointFixture(stock,undefined);let cue=new GreenhouseCue();
 const advance=e<HTMLButtonElement>("bramble"),linkError=e("link-error");
 let advancing=false,departed=false;
 const pauseOptIn=new URL(location.href).searchParams.get("vcpause")==="1";
 let clock:BrambleClock|undefined;
 const paused=()=>clock?.paused===true;
 advance.onclick=()=>{
  if(advance.disabled||advancing||paused())return;
  const ticket=readBrambleDoor(room);
  if(!ticket)return;
  linkError.textContent="";
  const target=rehearsalTarget(location.href,"bramble");
  let result:ReturnType<typeof departBramble>="storage";
  advancing=true;
  try{result=departBramble(sessionStorage,ticket,()=>location.assign(target));}catch{}
  finally{advancing=false;}
  if(result==="queued"){departed=true;advance.disabled=true;return;}
  linkError.textContent=result==="rollback"?"Chưa sang Bramble. Không thể khôi phục vé cũ; hãy thử lại ngay từ cửa CP3.":"Chưa chuyển được. Anh vẫn đang ở V-C. Có thể thử lại.";
 };
 const clear=e<HTMLButtonElement>("clear-room");
 let cleared=false;clear.onclick=()=>{if(!paused()&&cue.stage==="done"){cleared=room.finishSyntheticEncounter()||cleared;clear.blur();}};
 const canvas=e<HTMLCanvasElement>("scene"),status=e("status"),reset=e<HTMLButtonElement>("reset");
 const models=await loadModels(new URL("./models/",location.href));
 const view=new PrototypeView(canvas,setup,models,true);
 void addOptionalRetreatPaint(view.scene,location.href);
 const size=()=>view.size(canvas.clientWidth,canvas.clientHeight);
 size();window.addEventListener("resize",size);
 const input=new PrototypeInput(e("steer"),e("jump"),e("dash"),e("shoot"));
 const pause=e<HTMLButtonElement>("vc-pause");
 if(pauseOptIn)clock=new BrambleClock(setup.stepSec*1000,()=>input.clear());
 function pauseTo(value:boolean){
  clock?.setPaused(value);
  input.enabled=!value;
  pause.textContent=value?"Tiếp tục":"Tạm dừng";
  clear.disabled=reset.disabled=value;
  advance.disabled=value||departed;
 }
 window.addEventListener("blur",()=>{if(clock)pauseTo(true);else input.clear();});
 if(clock)document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseTo(true);});
 // The shared gameplay listener captures Space globally. On V-C's native
 // action buttons let the browser perform its normal activation instead.
 const actions=new Set<EventTarget>([clear,advance,reset]);
 if(clock)actions.add(pause);
 window.addEventListener("keydown",event=>{
  if(event.code==="Space"&&event.target&&actions.has(event.target)){event.stopImmediatePropagation();return;}
  if(clock&&suppressRepeat(event.code,event.repeat))event.stopImmediatePropagation();
 },true);
 const fixed=new FixedStep(setup.stepSec*1000,5);
 for(const w of walls){
  // Overlay a lightweight pillar on the real collision volume. The terrain kit may already add visual trim.
  const pillar=new T.Mesh(new T.BoxGeometry(w.width*.96,w.height*.97,w.depth*.96),new T.MeshStandardMaterial({color:0xa77954,roughness:.93}));
  pillar.position.set(w.x,w.y+w.height*.49,w.z);view.scene.add(pillar);
 }
 function outline(at:typeof arrival,color:number){
  const ring=new T.Mesh(new T.RingGeometry(.52,.65,36),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.set(at.x,at.y+.035,at.z);view.scene.add(ring);return ring;
 }
 outline(outlook,0xf5d874);outline(retreat,0x83e2ae);const cpRing=outline(plinth,0xeba377);
 const cocoon=new T.Mesh(new T.CylinderGeometry(.22,.50,1.6,6),new T.MeshStandardMaterial({color:0xffad77}));
 const ventOptIn=new URL(location.href).searchParams.get("vcvent")==="1";
 const ventMotion=ventOptIn&&typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):undefined;
 const vent=ventOptIn?cocoonVent(()=>ventMotion?.matches===true):undefined;
 if(vent)cocoon.add(vent.mesh);
 const drone=new T.Mesh(new T.OctahedronGeometry(.47),new T.MeshStandardMaterial({color:0x7ed6ff}));
 for(const [mesh,at] of [[cocoon,figures.cocoon],[drone,figures.drone]] as const){mesh.position.set(at.x,at.y,at.z);view.scene.add(mesh);}
 const width=cueStrip.maxX-cueStrip.minX,len=cueStrip.maxZ-cueStrip.minZ;
 const mask=new T.Mesh(new T.PlaneGeometry(width,len),new T.MeshBasicMaterial({color:0xffcc61,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide}));
 mask.rotation.x=-Math.PI/2;mask.position.set(0,.065,(cueStrip.minZ+cueStrip.maxZ)/2);
 const bars=new T.Group();
 for(let k=0;k<7;k++){
  const m=new T.Mesh(new T.BoxGeometry(width,.022,.085),new T.MeshBasicMaterial({color:0xffdd8a}));
  m.position.set(0,.074,cueStrip.minZ+(k+.5)*len/7);bars.add(m);
 }
 view.scene.add(mask,bars);
 let last=0,retreated=false,seen=false,checkedExit=false;
 reset.onclick=()=>{if(paused())return;room=new VcCheckpointFixture(stock,receipt);cleared=false;departed=false;advance.disabled=false;linkError.textContent="";cue=new GreenhouseCue();input.clear();view.reset();fixed.reset();clock?.reset();seen=retreated=checkedExit=false;reset.blur();};
 const at=(m:typeof arrival)=>room.grounded&&Math.hypot(m.x-room.position.x,m.z-room.position.z)<=.65;
 const state=()=>({position:{...room.position},seen,retreated,checkedExit,falls:room.falls,localRecovery:room.localRecovery,checkpoint:room.checkpoint,finished:room.finished,receipt:receipt??null,cue:cue.stage,crossed:cue.crossed});
 if(new URLSearchParams(location.search).get("debug")==="1")Object.assign(window,{greenhouse:state});
 function stepRoom(){
  const action=input.read(setup.camera.yawDeg*Math.PI/180);
  room.step({...action,dash:false,shoot:false,jump:false});
  cue.step(room.position,room.grounded);
  seen ||= at(outlook);retreated ||= at(retreat);checkedExit ||= at(plinth);
 }
 function frame(ms:number){
  if(clock){
   const dt=clock.advance(ms,stepRoom);
   draw(clock.visualSeconds*1000,dt*1000);
  }else{
   const dt=last?ms-last:0;last=ms;
   for(let i=fixed.advance(dt);i>0;i--)stepRoom();
   draw(ms,dt);
  }
  requestAnimationFrame(frame);
 }
 function draw(ms:number,dt:number){
  drone.rotation.y=ms*.001;
  vent?.pose(cue.windupTick);
  clear.hidden=cleared||cue.stage!=="done";
  advance.hidden=!readBrambleDoor(room);
  cpRing.material.color.setHex(room.localRecovery==="vc-cp3"?0x81eff0:0xeba377);
  const line=room.localRecovery==="vc-cp3"?"CP3 đã ghi trong bản thử.":at(plinth)?(cleared?"Ra khỏi vòng rồi quay lại để ghi CP3.":"CP3 khóa. Xem nhịp báo đòn rồi bấm Mô phỏng dọn phòng.") :at(retreat)?"Chỗ lùi sau cột. Thử quay lại vạch vàng.":at(outlook)?"Vạch quan sát: Lính Kén cam, Drone xanh.":"Đi tới vạch vàng hoặc vòng trái tới mốc xanh.";
  mask.visible=cue.stage==="warn"||cue.stage==="sweep";
  bars.visible=cue.stage==="warn";
  mask.material.opacity=cue.stage==="sweep"?.72:.21;
  mask.material.color.setHex(cue.stage==="sweep"?0xf88c66:0xffcc61);
  const msg=cue.stage==="warn"?"Lính Kén: báo đòn · lùi sang trái.":cue.stage==="sweep"?"Đòn mô phỏng · không mất máu.":line;
  const shown=paused()?"Đã tạm dừng · "+msg:msg;
  if(status.textContent!==shown)status.textContent=shown;
  view.render(room,Math.min(.08,dt/1000),ms/1000,false);
 }
 // Until the model load and first draw succeed, a same-tab retry may still use CP2.
 const gl=view.renderer.getContext();
 if(gl.isContextLost())throw new Error("Mất kết nối đồ họa. Hãy tải lại trong cùng tab.");
 if(clock&&document.hidden)pauseTo(true);
 draw(0,0);
 // Three can return normally without drawing when it loses the context.
 if(gl.isContextLost())throw new Error("Mất kết nối đồ họa. Hãy tải lại trong cùng tab.");
 try{receipt=takeEntry(sessionStorage);}catch{}
 if(receipt)room=new VcCheckpointFixture(stock,receipt);
 e("handoff").textContent=receipt?`Từ V-B · CP2 · nhật ký ${receipt.memoryLog1?1:0}/1`:"Phòng đi thử riêng, không có tiến độ từ V-B.";
 if(clock){
  pause.hidden=false;pause.disabled=false;
  pauseTo(paused());
  pause.onclick=()=>{if(!document.hidden&&!departed)pauseTo(!paused());pause.blur();};
 }else{reset.disabled=false;input.enabled=true;}
 requestAnimationFrame(frame);
}
void start().catch(err=>showBootRetry("Không mở được bản đi thử.",err));
