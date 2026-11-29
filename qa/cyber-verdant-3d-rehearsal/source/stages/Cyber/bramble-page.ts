import {chargeWarningBrace} from "./bramble-charge-brace";
import {brambleSeedBurst} from "./bramble-seed-burst";
import {brambleBreatherGlass} from "./bramble-breather-glass";
import {brambleSeedPetals} from "./bramble-seed-petals";
import {chargeLaunchRibs} from "./bramble-charge-launch";
import {chargeWarningPattern} from "./bramble-charge-pattern";
import {showBootRetry} from "./boot-retry";
import {takeBramble} from "./bramble-link";
import * as T from "three";
import stock from "../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json";
import {PrototypeRoom} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import {PrototypeInput} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/input";
import {PrototypeView} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view";
import {loadModels} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/models";
import {BrambleClock,suppressRepeat} from "./pause-clock";
import {arena,draft} from "./arena";
import {wave} from "./waves";
import {BramblePractice} from "./bramble-practice";
import {brambleBudArt} from "./bramble-bud-art";
import {phase2,seedPositions} from "./seeds-charge";
const e=<E extends HTMLElement>(id:string)=>document.getElementById(id) as E;
async function boot(){
 const canvas=e<HTMLCanvasElement>("scene"),status=e("status"),start=e<HTMLButtonElement>("start-wave"),reset=e<HTMLButtonElement>("reset");
 const conf=arena(stock);
 const pause=e<HTMLButtonElement>("pause-wave");
 let room=new PrototypeRoom(conf),practice=new BramblePractice();
 let offFloor=false;
 const start2=e<HTMLButtonElement>("start-phase-two"),both=e<HTMLButtonElement>("start-both");
 const models=await loadModels(new URL("./models/",location.href));
 const view=new PrototypeView(canvas,conf,models,true);
 const size=()=>view.size(canvas.clientWidth,canvas.clientHeight);size();window.addEventListener("resize",size);
 const controls=new PrototypeInput(e("steer"),e("jump"),e("dash"),e("shoot"));
 const clock=new BrambleClock(conf.stepSec*1000,()=>controls.clear());
 function pauseTo(paused:boolean){
  clock.setPaused(paused);controls.enabled=!paused;
  pause.textContent=paused?"Tiếp tục":"Tạm dừng";
 }
 const actionButtons=new Set<EventTarget>([pause,start,start2,both,reset]);
 window.addEventListener("keydown",ev=>{
  // Do not let the room's global Space capture cancel native button activation.
  // Stop game listeners, not the button's default action.
  if(ev.code==="Space"&&ev.target&&actionButtons.has(ev.target)){
   ev.stopImmediatePropagation();return;
  }
  if(suppressRepeat(ev.code,ev.repeat))ev.stopImmediatePropagation();
 },true);
 window.addEventListener("blur",()=>pauseTo(true));
 document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseTo(true);});
 const options=new URL(location.href).searchParams;
 const seedFocus=options.get("seedfocus")==="1";
 const seedFeedback=options.get("seedfeedback")==="1";
 const seedOutcome=e("seed-outcome");
 const marker=new T.Mesh(new T.RingGeometry(.50,.65,30),new T.MeshBasicMaterial({color:0xffde87,side:T.DoubleSide}));
 marker.name="bramble-start-ring";
 marker.rotation.x=-Math.PI/2;
 marker.position.set(draft.read.x,.055,draft.read.z);view.scene.add(marker);
 const effigy=new T.Mesh(new T.IcosahedronGeometry(.75,0),new T.MeshStandardMaterial({color:0xbb7952,roughness:.85}));
 effigy.name="bramble-effigy-stock";
 effigy.position.set(draft.perch.x,draft.perch.y,draft.perch.z);view.scene.add(effigy);
 const budArt=brambleBudArt(view.scene,effigy,location.href);
 const readOptIn=new URL(location.href).searchParams.get("brambleread")==="1";
 let recoveryHighlighted=false;
 const depth=draft.maxZ-draft.minZ, mid=(draft.maxZ+draft.minZ)/2;
 const warning=new T.Group();
 for(let i=0;i<8;i++){
  const rule=new T.Mesh(new T.BoxGeometry(draft.maxX-draft.minX,.025,.085),new T.MeshBasicMaterial({color:0xffda83}));
  rule.position.set(0,.09,draft.minZ+(i+.5)*depth/8);warning.add(rule);
 }
 view.scene.add(warning);
 const strips=[0,1].map(()=>{
  const m=new T.Mesh(new T.BoxGeometry(wave.half*2,.07,depth),new T.MeshBasicMaterial({color:0xf78ba0}));
  m.position.set(0,.08,mid);view.scene.add(m);return m;
 });
 const warningRing=new T.RingGeometry(.50,phase2.seedRadius,32),activeDisk=new T.RingGeometry(0,phase2.seedRadius,32);
 const warningMaterial=new T.MeshBasicMaterial({color:0xf5bc77,side:T.DoubleSide});
 const activeMaterial=new T.MeshBasicMaterial({color:0xff687f,side:T.DoubleSide,transparent:true,opacity:.78,depthWrite:false});
 const seeds=seedPositions.map(p=>{
  const ring=new T.Mesh(warningRing,warningMaterial),disk=new T.Mesh(activeDisk,activeMaterial);
  for(const cue of [ring,disk]){
   cue.rotation.x=-Math.PI/2;cue.position.set(p.x,.095,p.z);cue.visible=false;view.scene.add(cue);
  }
  return {ring,disk};
 });
 // Warn for the entire swept block, not only its center path.
 const lane=new T.Mesh(new T.PlaneGeometry(2*phase2.chargeHalf,phase2.chargeTo-phase2.chargeFrom+2*phase2.chargeDepth),new T.MeshBasicMaterial({color:0xff7a9b,side:T.DoubleSide,transparent:true,opacity:.64}));
 lane.rotation.x=-Math.PI/2;lane.position.set(0,.107,(phase2.chargeFrom+phase2.chargeTo)/2);view.scene.add(lane);
 const charge=new T.Mesh(new T.BoxGeometry(2*phase2.chargeHalf,.25,2*phase2.chargeDepth),new T.MeshBasicMaterial({color:0xf78ba0}));
 view.scene.add(charge);
 const launchOptIn=options.get("chargelaunch")==="1";
 const petalsOptIn=options.get("seedpetals")==="1";
 const burstOptIn=options.get("seedburst")==="1";
 const braceOptIn=options.get("chargebrace")==="1";
 // Leave the layout stable through the whole rehearsal; CSS alone handles size/orientation.
 if(braceOptIn&&options.get("bracehud")==="1")e("bramble-hud").classList.add("brace-hud-compact");
 const glassOptIn=options.get("breatherglass")==="1";
 const anchor=options.get("breatheranchor");
 const anchorOptIn=glassOptIn&&(anchor==="1"||anchor==="2");
 const motionQuery=(launchOptIn||petalsOptIn||burstOptIn||braceOptIn||glassOptIn)&&typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):undefined;
 const launchArt=launchOptIn?chargeLaunchRibs(()=>motionQuery?.matches===true):undefined;
 if(launchArt)charge.add(launchArt.mesh);
 const seedPetals=petalsOptIn?brambleSeedPetals(()=>motionQuery?.matches===true):undefined;
 if(seedPetals)view.scene.add(seedPetals.mesh);
 const seedBurst=burstOptIn?brambleSeedBurst(()=>motionQuery?.matches===true):undefined;
 if(seedBurst)view.scene.add(seedBurst.mesh);
 const warningBrace=braceOptIn?chargeWarningBrace(()=>motionQuery?.matches===true):undefined;
 if(warningBrace)view.scene.add(warningBrace.mesh);
 const breatherGlass=glassOptIn?brambleBreatherGlass(()=>motionQuery?.matches===true):undefined;
 // Presentation only: at compact landscape sizes, shift the glass along the
 // effigy side instead of nudging the camera or the HUD.
 const placeGlass=()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const compact=anchorOptIn&&w>=600&&w<=700&&w>h;
  // Bound the extra side shift to 0.55 world units; reserve it for 600–639px.
  const narrowBoost=anchor==="2"&&compact ? .55*Math.max(0,(640-w)/40) : 0;
  if(breatherGlass)breatherGlass.mount.position.x=draft.perch.x+(compact ? .47 : 0)+narrowBoost;
 };
 if(breatherGlass){
  view.scene.add(breatherGlass.mount);
  placeGlass();
  if(anchorOptIn)window.addEventListener("resize",placeGlass);
 }
 const chargePattern=options.get("chargepattern")==="1"?chargeWarningPattern():undefined;
 if(chargePattern)view.scene.add(chargePattern);
 const isReady=()=>room.grounded&&Math.hypot(room.position.x-draft.read.x,room.position.z-draft.read.z)<.65;
 const launch=(mode:"waves"|"seeds"|"both",button:HTMLButtonElement)=>{
  if(isReady()&&!clock.paused&&practice.start(mode))offFloor=false;
  button.blur();
 };
 start.onclick=()=>launch("waves",start);
 start2.onclick=()=>launch("seeds",start2);
 both.onclick=()=>launch("both",both);
 function draw(dt:number,first=false){
  const trial=practice.wave,trial2=practice.phase2;
  const ready=isReady(),complete=practice.stage==="complete";
  warning.visible=trial.state==="warn";
  const recoveryTick=offFloor||practice.stage!=="waves"?null:trial.recoveryTick;
  const recoveryBeat=!clock.paused&&recoveryTick!==null;
  budArt.setFrame(recoveryTick,recoveryBeat);
  const recoveryLabel=readOptIn&&recoveryBeat;
  // Reuse the existing live status. The words work even if the GLB is
  // missing, too small on screen, or not distinguishable by color.
  if(recoveryLabel!==recoveryHighlighted){
   if(recoveryLabel)status.classList.add("read-recovery");else status.classList.remove("read-recovery");
   recoveryHighlighted=recoveryLabel;
  }
  const xs=trial.bands;
  strips.forEach((strip,i)=>{strip.visible=xs[i]!==undefined;if(xs[i]!==undefined)strip.position.x=xs[i];});
  const p2=trial2.state;
  // During phase 2 the central hazard shares the start marker's center.
  // Keep the start point for idle/retry without dual-encoding an active cue.
  marker.visible=!seedFocus||p2==="ready"||p2==="done";
  // Only post an outcome after the last seed tick could have recorded a hit.
  // This passive result never interrupts the existing live charge warning.
  const result=seedFeedback&&(p2==="charge-warn"||p2==="charge")?
   (trial2.seedHit?"Kết quả hạt: chạm.":"Kết quả hạt: né."):"";
  if(seedOutcome.textContent!==result)seedOutcome.textContent=result;
  seedOutcome.hidden=!result;
  seeds.forEach(({ring,disk})=>{ring.visible=p2==="seed-warn";disk.visible=p2==="seed-burst";});
  seedPetals?.pose(trial2.seedWarnTick);
  seedBurst?.pose(trial2.seedBurstTick);
  breatherGlass?.pose(practice.stage==="breather"?practice.gapLeft:null);
  lane.visible=p2==="charge-warn";
  if(chargePattern)chargePattern.visible=lane.visible;
  warningBrace?.pose(trial2.chargeWarnTick);
  launchArt?.pose(trial2.chargeTick);
  const moving=trial2.chargeZ;charge.visible=moving!==null;if(moving!==null)charge.position.set(0,.18,moving);
  const p2Text=p2==="seed-warn"?"Ba hạt sắp nổ: rời vòng.":p2==="seed-burst"?"Hạt đang nổ.":p2==="charge-warn"?"Sắp lao thẳng: tránh làn hồng.":p2==="charge"?"Khối tập đang lao.":`Tập xong · hạt ${trial2.seedHit?"chạm":"né"} · lao ${trial2.chargeHit?"chạm":"né"}.`;
  const approach=ready?"Đã tới vòng vàng. Chọn bài tập.":"Đi tới vòng vàng để bắt đầu.";
  const line=p2!=="ready"?p2Text:trial.state==="ready"?approach:trial.state==="warn"?"Báo đòn: lùi về phía cửa.":trial.state==="sweep"?"Sóng thử đang tỏa hai bên.":trial.state==="recover"?(recoveryLabel?"Sóng đã tắt · đang hồi nhịp.":"Sóng đã tắt."):trial.contact?"Hoàn tất · đã chạm sóng, không mất máu.":"Hoàn tất · không chạm sóng.";
  const cue=practice.stage==="breather"?"Hết sóng. Chuẩn bị nhìn ba vòng hạt.":practice.mode==="both"&&practice.stage==="complete"?`Sóng ${trial.contact?"chạm":"né"} · ${line}`:line;
  const guidance=ready?"Chọn bài để tập lại.":"Quay lại vòng vàng để thử lại.";
  const invalid="Rời sàn · lượt tập không tính.";
  const text=offFloor
   ? (clock.paused?"Đã tạm dừng · "+invalid+" Bấm Tiếp tục.":invalid+" "+guidance)
   : clock.paused
    ? "Đã tạm dừng · "+(practice.stage==="ready"?"Bấm Tiếp tục.":cue+(complete?" Bấm Tiếp tục.":""))
    : cue+(complete?" "+guidance:"");
  if(status.textContent!==text)status.textContent=text;
  const gl=first?view.renderer.getContext():undefined;
  if(gl?.isContextLost())throw new Error("Mất kết nối đồ họa. Hãy tải lại trong cùng tab.");
  view.render(room,Math.min(.08,dt),clock.visualSeconds,false);
  // Three r170 can return normally without drawing if the context was lost.
  if(gl?.isContextLost())throw new Error("Mất kết nối đồ họa. Hãy tải lại trong cùng tab.");
  start.disabled=start2.disabled=both.disabled=clock.paused||!ready||practice.busy;
 }
 function frame(ms:number){
  const dt=clock.advance(ms,()=>{
   const input=controls.read(conf.camera.yawDeg*Math.PI/180);
   room.step({...input,jump:false,dash:false,shoot:false});
   // Bramble is a ground-only rehearsal: leaving the floor cannot count as a dodge.
   if(practice.busy&&!room.grounded){practice=new BramblePractice();offFloor=true;}
   else practice.step(room.position,conf.radius);
  });
  draw(dt);requestAnimationFrame(frame);
 }
 // A failed asset load or first draw is not an arrival. Keep the CP3 ticket for a same-tab retry.
 if(document.hidden)pauseTo(true);
 draw(0,true);
 let came:ReturnType<typeof takeBramble>;try{came=takeBramble(sessionStorage);}catch{}
 e("arrival-note").textContent=came?`Từ CP3${came.memoryLog1===null?" (bản tập)":came.memoryLog1?" · nhật ký 1/1":" · nhật ký 0/1"}`:"Phòng tập riêng, không mang tiến độ.";
 controls.enabled=!clock.paused;
 pause.disabled=false;
 pause.onclick=()=>{if(!document.hidden)pauseTo(!clock.paused);pause.blur();};
 reset.disabled=false;reset.onclick=()=>{offFloor=false;practice=new BramblePractice();room=new PrototypeRoom(conf);clock.reset();view.reset();reset.blur();};
 requestAnimationFrame(frame);
}
void boot().catch(err=>showBootRetry("Không mở được phòng tập.",err));
