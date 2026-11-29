/// <reference types="vite/client" />
import {journalReadFx} from "./vb-journal-read";
import {switchDial} from "./vb-switch-dial";
import {suppressRepeat} from "./pause-clock";
import {rehearsalTarget} from "./rehearsal-route";
import {departVerdantC} from "./transport";
import {cp2ArtPreview} from "./cp2-art";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import stock from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/public/data/prototype3d.json";
import { PrototypeView } from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view";
import { PrototypeInput } from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/input";
import { loadModels } from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/models";
import { FixedStep } from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/fixed-step";
import { cp1, cp2, config, exit, gates, log, seams, VerdantVb, type Lane } from "./layout";

import { spike, warningZ } from "./spikes";

const e = <E extends HTMLElement>(id: string) =>
  document.getElementById(id) as E;
async function start() {
  const setup = config(stock);
  const v = new VerdantVb(setup);
  const canvas = e<HTMLCanvasElement>("scene");
  const advance=e<HTMLButtonElement>("continue");
  const error=e("transfer-error");
  let departing=false;
  advance.onclick=()=>{
    if(advance.disabled||departing||!v.pendingEntry)return;
    error.textContent="";
    const target=rehearsalTarget(location.href,"greenhouse");
    let result:ReturnType<typeof departVerdantC>="storage";
    departing=true;
    try{result=departVerdantC(sessionStorage,v.pendingEntry,()=>window.location.assign(target));}catch{}
    if(result==="queued"){advance.disabled=true;return;}
    departing=false;
    error.textContent=result==="rollback"?"Chưa sang V-C. Không thể khôi phục vé cũ; hãy thử lại ngay từ cửa V-B.":"Không chuyển được trong tab này. Bản thử vẫn ở cửa V-C. Có thể thử lại.";
  };
  const status = e("status");
  const low = e<HTMLButtonElement>("low"),
    high = e<HTMLButtonElement>("high"),
    reset = e<HTMLButtonElement>("reset");
  const input = new PrototypeInput(
    e("steer"),
    e("jump"),
    e("dash"),
    e("shoot"),
  );
  // The global gameplay listener consumes Space for jump. Give focused
  // native buttons their default activation without queuing that jump.
  const nativeActions = new Set<EventTarget>([low, high, reset, advance]);
  window.addEventListener("keydown",(event)=>{
    if(event.code==="Space"&&event.target&&nativeActions.has(event.target)){
      event.stopImmediatePropagation();
      return;
    }
    // After clearing hidden inputs, OS repeats are not fresh movement.
    if(suppressRepeat(event.code,event.repeat))event.stopImmediatePropagation();
  },true);
  const path = new URL("./models/", location.href);
  const models = await loadModels(path);
  const view = new PrototypeView(canvas, setup, models, true);
  const valve = await new GLTFLoader().loadAsync(
    new URL("VerdantValve.glb", path).href,
  );
  valve.scene.position.set(0.85, 0, -1);
  view.scene.add(valve.scene);
  const options=new URL(location.href).searchParams;
  const dialOptIn=options.get("vbswitchread")==="1";
  const journalOptIn=options.get("vblogread")==="1";
  const motion=(dialOptIn||journalOptIn)&&typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):undefined;
  const dial=dialOptIn?(()=>{
    const b=new T.Box3().setFromObject(valve.scene,true);
    return switchDial(valve.scene.position.x,(Number.isFinite(b.max.y)?b.max.y:1.21)+.22,valve.scene.position.z,()=>motion?.matches===true);
  })():undefined;
  if(dial)view.scene.add(dial.root);
  const valveClip = T.AnimationClip.findByName(valve.animations, "Valve_Open");
  if (!valveClip) throw new Error("Thiếu animation Valve_Open");
  const valveMixer = new T.AnimationMixer(valve.scene);
  const action = valveMixer.clipAction(valveClip).setLoop(T.LoopOnce, 1);
  action.clampWhenFinished = true;
  const select = (lane: Lane) => {
    if (v.room.lane !== lane && v.select(lane)) action.reset().play();
  };
  const marker = new T.Mesh(
    new T.OctahedronGeometry(0.31),
    new T.MeshBasicMaterial({ color: 0xffbf62 }),
  );
  marker.name="vb-journal-stock-marker";
  marker.position.set(log.x, log.y + 0.62, log.z);
  view.scene.add(marker);
  const journal=journalOptIn?journalReadFx(()=>motion?.matches===true):undefined;
  if(journal)view.scene.add(journal.root);
  const checkpointMarker = new T.Mesh(
    new T.RingGeometry(cp2.radius - 0.085, cp2.radius, 40),
    new T.MeshBasicMaterial({ color: 0xffde87, side: T.DoubleSide }),
  );
  checkpointMarker.name = "v-b-cp2-ring";
  checkpointMarker.rotation.x = -Math.PI / 2;
  checkpointMarker.position.set(cp2.x, cp2.y + 0.055, cp2.z);
  view.scene.add(checkpointMarker);
  const checkpointArt = cp2ArtPreview(view.scene, checkpointMarker, location.href, () =>
    view.setCheckpointVisualVisible(cp2.id, false),
  );
  const stripe = (b: typeof gates.low) => {
    const width = b.max.x - b.min.x;
    const mesh = new T.Mesh(
      new T.BoxGeometry(width, 3.3, 0.13),
      new T.MeshBasicMaterial({
        color: 0xe5a377,
        opacity: 0.25,
        transparent: true,
        depthWrite: false,
      }),
    );
    mesh.position.set(b.min.x + width / 2, 1.65, (b.min.z + b.max.z) / 2);
    view.scene.add(mesh);
    return mesh;
  };
  const spikes = new T.Group();
  const tooth = new T.ConeGeometry(0.145, spike.height, 4);
  const hot = new T.MeshBasicMaterial({ color: 0xf58363 });
  for (const z of [-12.12, -11.88]) {
    for (let x = 2.02; x < 4.19; x += 0.29) {
      const m = new T.Mesh(tooth, hot);
      m.position.set(x, spike.baseY + spike.height / 2, z);
      m.rotation.y = Math.PI / 4;
      spikes.add(m);
    }
  }
  for (const z of [warningZ, warningZ - 0.24, warningZ - 0.48]) {
    for (const x of [2.43, 3.57]) {
      const m = new T.Mesh(
        new T.BoxGeometry(1.02, 0.02, 0.115),
        new T.MeshBasicMaterial({ color: 0xffce73 }),
      );
      m.position.set(x, spike.baseY + 0.038, z);
      m.rotation.y = x < 3 ? -0.23 : 0.23;
      spikes.add(m);
    }
  }
  view.scene.add(spikes);
  const stripes = { low: stripe(gates.low), high: stripe(gates.high) };
  seams.forEach(stripe);
  const size = () => view.size(canvas.clientWidth, canvas.clientHeight);
  window.addEventListener("resize", size);
  size();
  window.addEventListener("blur", () => input.clear());
  low.onclick = () => {
    select("low");
    low.blur();
  };
  high.onclick = () => {
    select("high");
    high.blur();
  };
  const fixed = new FixedStep(setup.stepSec * 1000, 5);
  let simulationTick=0;
  reset.onclick = () => {
    v.replay();
    departing=false;advance.disabled=false;
    error.textContent="";
    action.stop();
    input.clear();
    fixed.reset();simulationTick=0;journal?.pose(false,0);
    view.reset();
    reset.blur();
  };
  reset.disabled = false;
  input.enabled = !document.hidden;
  let last: number | undefined;
  document.addEventListener("visibilitychange",()=>{
    input.clear();
    input.enabled=!document.hidden;
    fixed.reset();
    last=undefined;
  });
  const state = () => ({
    position: { ...v.room.position },
    lane: v.room.lane ?? null,
    checkpoint: v.room.checkpoint + 1,
    hasLog: v.hasLog,
    grounded: v.room.grounded,
    falls: v.room.falls,
    finished: v.finished,
    entry: v.pendingEntry ?? null,
    spikeContacts: v.spikeContacts,
    onSpikes: v.onSpikes,
    valveTime: action.time,
    valveDuration: valveClip.duration,
  });
  if (new URLSearchParams(location.search).get("debug") === "1")
    Object.assign(window, { cvb: state });
  const deterministic = import.meta.env.MODE === "fixture" && new URLSearchParams(location.search).get("driver") === "1";
  if(deterministic)Object.assign(window,{fixtureMove:(x:number,z:number,jump=false)=>{
    for(let tick=0;tick<370;tick++){
      const p=v.room.position, dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
      if((d<.065&&v.room.grounded&&(!jump||tick>0))||v.finished){
        for(let i=0;i<16;i++)v.step({x:0,z:0,jump:false,dash:false,shoot:false});return state();
      }
      const w=Math.max(.9,d);
      v.step({x:dx/w,z:dz/w,jump:jump&&tick===0,dash:false,shoot:false});
    }
    throw Error("Fixture could not reach "+JSON.stringify({x,z,state:state()}));
  }});
  const frame = (ms: number) => {
    if(document.hidden){requestAnimationFrame(frame);return;}
    const delta = last === undefined ? 0 : ms - last;
    last = ms;
    const count = deterministic ? 0 : fixed.advance(delta);
    for (let i = 0; i < count; i++) {
      const controls = input.read((setup.camera.yawDeg * Math.PI) / 180);
      v.step({ ...controls, dash: false, shoot: false });
      if(journal)journal.pose(v.hasLog,++simulationTick);
    }
    const w = v.room;
    marker.visible = !v.hasLog;
    marker.rotation.y = ms * 0.0012;
    for (const lane of ["low", "high"] as const)
      stripes[lane]!.visible = w.lane !== lane;
    const near =
      w.grounded &&
      w.respawnLeft <= 0 &&
      Math.abs(w.position.y - cp1.y) < 1e-6 &&
      Math.hypot(w.position.x - cp1.x, w.position.z - cp1.z) <= cp1.radius;
    low.disabled = high.disabled = !near || v.finished;
    dial?.pose(near&&!v.finished,w.lane,count);
    low.setAttribute("aria-pressed", String(w.lane === "low"));
    high.setAttribute("aria-pressed", String(w.lane === "high"));
    advance.hidden = !v.pendingEntry;
    const line = v.finished
      ? `Đã tới cửa V-C · giữ CP2 và nhật ký ${v.pendingEntry?.memoryLog1 ? "1/1" : "0/1"}. Bấm Vào nhà kính để tiếp tục bản thử.`
      : `CP${Math.max(1, w.checkpoint + 1)} · ${w.lane === "low" ? "Đường thấp" : w.lane === "high" ? "Đường cao" : "Chọn đường tại CP1"} · Nhật ký ${v.hasLog ? "1" : "0"}/1`;
    const hasCp2 = w.checkpoint === 1;
    checkpointMarker.material.color.setHex(hasCp2 ? 0x81eff0 : 0xffde87);
    checkpointArt.setRecorded(hasCp2);
    const needsCp2 = w.checkpoint < 1 && w.grounded && w.respawnLeft <= 0 &&
      Math.abs(w.position.y - exit.y) < 1e-6 &&
      Math.hypot(w.position.x - exit.x, w.position.z - exit.z) <= 0.78;
    const cue = needsCp2 ? line + " · Chưa ghi CP2. Quay lại vòng vàng trên sàn nhập."
      : v.onSpikes ? line + " · Chạm gai (chỉ báo thử)" : line;
    if (status.textContent !== cue) status.textContent = cue;
    const dt = Math.min(delta / 1000, 0.08);
    valveMixer.update(dt);
    view.render(w, dt, ms / 1000, false);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
void start().catch((err) => {
  e("status").textContent = "Không mở được bản thử 3D: " + String(err);
});
