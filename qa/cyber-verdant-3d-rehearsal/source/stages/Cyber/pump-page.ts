import {showBootRetry} from "./boot-retry";
import {entryForkMarks} from "./vd-entry-fork";
import {addOptionalCp4Housing} from "./vd-cp4-housing";
import {VdAttemptFeedback} from "./vd-attempt-feedback";
import {farBankMarkers} from "./vd-far-bank-markers";
import * as T from "three";
import stock from "../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json";
import {PrototypeInput} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/input";
import {PrototypeView} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view";
import {loadModels} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/models";
import {dashTrainingHint} from "./dash-window";
import {BrambleClock} from "./pause-clock";
import {bridge,cp4,dashEnd,dashTakeoff,PumpFixture,pumpLayout} from "./pump";
const e=<E extends HTMLElement>(id:string)=>document.getElementById(id) as E;
async function init(){
 const canvas=e<HTMLCanvasElement>("scene"),status=e("status"),reset=e<HTMLButtonElement>("reset");
 const view=new PrototypeView(canvas,pumpLayout(stock),await loadModels(new URL("./models/",location.href)),true);
 void addOptionalCp4Housing(view.scene,location.href);
 const resize=()=>view.size(canvas.clientWidth,canvas.clientHeight);
 resize();window.addEventListener("resize",resize);
 let room=new PumpFixture(pumpLayout(stock));
 const options=new URL(location.href).searchParams;
 const feedback=options.get("vdfeedback")==="1"?new VdAttemptFeedback():undefined;
 const feedbackNode=e("vd-attempt-feedback");
 const fork=options.get("vdfork")==="1"?entryForkMarks():undefined;
 if(fork)view.scene.add(fork);
 const bankOptIn=options.get("vdlanding")==="1";
 const motion=bankOptIn&&typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):undefined;
 const bank=bankOptIn?farBankMarkers(()=>motion?.matches===true):undefined;
 if(bank)view.scene.add(bank.root);
 const controls=new PrototypeInput(e("steer"),e("jump"),e("dash"),e("shoot"));
 // Keep focused Space for the native restart action, not the global jump.
 window.addEventListener("keydown",event=>{
  if(event.target===reset&&event.code==="Space")event.stopImmediatePropagation();
 },true);
 const clock=new BrambleClock(room.config.stepSec*1000,()=>controls.clear());
 clock.setPaused(document.hidden);
 window.addEventListener("blur",()=>clock.reset());
 document.addEventListener("visibilitychange",()=>clock.setPaused(document.hidden));
 const strip=new T.Mesh(new T.PlaneGeometry(bridge.width*.82,bridge.depth*.94),new T.MeshBasicMaterial({color:0x9bd9af,side:T.DoubleSide}));
 strip.rotation.x=-Math.PI/2;strip.position.set(bridge.x,.045,bridge.z);view.scene.add(strip);
 const ring=new T.Mesh(new T.RingGeometry(.38,.52,32),new T.MeshBasicMaterial({color:0xffdb76,side:T.DoubleSide}));
 ring.name="vd-cp4-ring";
 ring.rotation.x=-Math.PI/2;ring.position.set(cp4.x,.058,cp4.z);view.scene.add(ring);
 for(const [at,color,wide] of [[dashTakeoff,0x92dbea,1.8],[dashEnd,0xaef2b4,1.7]] as const){
  const mark=new T.Mesh(new T.PlaneGeometry(wide,.13),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  mark.rotation.x=-Math.PI/2;mark.position.set(at.x,.048,at.z);view.scene.add(mark);
 }
 const guideShape=new T.Shape();
 guideShape.moveTo(-.14,0);guideShape.lineTo(.14,0);guideShape.lineTo(.14,.43);
 guideShape.lineTo(.36,.43);guideShape.lineTo(0,.85);guideShape.lineTo(-.36,.43);guideShape.lineTo(-.14,.43);guideShape.closePath();
 const arrow=new T.Mesh(new T.ShapeGeometry(guideShape),new T.MeshBasicMaterial({color:0xb1dcfe,side:T.DoubleSide}));
 arrow.rotation.x=-Math.PI/2;arrow.position.set(0,.054,-6.12);view.scene.add(arrow);
 const basin=new T.Mesh(new T.PlaneGeometry(9,1.7),new T.MeshBasicMaterial({color:0x214a6b,side:T.DoubleSide}));
 basin.rotation.x=-Math.PI/2;basin.position.set(0,-.64,-2.05);view.scene.add(basin);
 function draw(dt:number){
  if(feedback){
   const note=feedback.text(room);
   feedbackNode.hidden=!note;
   if(feedbackNode.textContent!==note)feedbackNode.textContent=note;
  }
  if(fork)fork.visible=!room.recoveredAtCp4;
  bank?.pose(room.recoveredAtCp4,room.reachedDashEnd,room.elapsed,room.config.stepSec);
  ring.material.color.setHex(room.recoveredAtCp4?0x8eebbe:0xffdb76);
  const hint=dashTrainingHint(room.position,room.velocity,room.grounded,room.dashLeft>0,room.recoveredAtCp4);
  arrow.material.color.setHex(hint==="jump"?0xffedab:0xb1dcfe);
  const hints={align:"Đi tới vạch xanh. Mũi tên chỉ hướng nhảy.",jump:"Đến vạch rồi · nhảy theo mũi tên.",air:"Tiếp tục hướng tới bờ bên kia.",dash:"Gần đỉnh nhảy · bấm Lướt!",carry:"Giữ hướng tới bờ xa."};
  const msg=room.respawnLeft>0?(room.recoveredAtCp4?"Rơi khe · hồi về CP4.":"Rơi khe · trở lại lối vào."):room.reachedDashEnd?"Đã tới bờ xa · hoàn tất bài tập.":room.recoveredAtCp4?(hint?hints[hint]:"Nhắm tới bờ xa; rơi thì thử lại từ CP4."):"Qua khe rồi chạm vòng CP4 khi đứng trên sàn.";
  if(status.textContent!==msg)status.textContent=msg;
  view.render(room,Math.min(.08,dt),clock.visualSeconds,false);
 }
 function frame(ms:number){
  const dt=clock.advance(ms,()=>{
   const input=controls.read(room.config.camera.yawDeg*Math.PI/180);
   if(feedback)feedback.step(room,input,()=>room.step(input));else room.step(input);
  });
  draw(dt);requestAnimationFrame(frame);
 }
 // A failed first frame is still a boot error, never a started rehearsal.
 const gl=view.renderer.getContext();
 if(gl.isContextLost())throw Error("Không có kết nối đồ họa lúc mở V-D.");
 draw(0);
 if(gl.isContextLost())throw Error("Đã mất kết nối đồ họa khi vẽ khung đầu.");
 reset.disabled=false;reset.onclick=()=>{room=new PumpFixture(pumpLayout(stock));clock.reset();view.reset();feedback?.reset();reset.blur();};
 controls.enabled=true;
 requestAnimationFrame(frame);
}
void init().catch(err=>showBootRetry("Không mở được bản tập 3D V-D.",err));
