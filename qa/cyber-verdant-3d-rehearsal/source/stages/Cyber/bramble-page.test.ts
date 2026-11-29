import {rehearsalTarget} from "./rehearsal-route";
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { Box3, type BoxGeometry, type Group, type Mesh, type MeshBasicMaterial, type PlaneGeometry, type RingGeometry } from "three";
import { type PrototypeRoom, STILL_3D } from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import stock from "../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json";
import { arena,draft } from "./arena";
import {wave} from "./waves";
import {breatherTicks} from "./bramble-practice";
import { phase2, seedPositions, SeedsChargeTrial } from "./seeds-charge";
import { stageBramble } from "./bramble-link";

const h = vi.hoisted(() => ({ models: vi.fn(), render: vi.fn(), bud:vi.fn(), scene: undefined as Group | undefined, lost: false }));
vi.mock("three/addons/loaders/GLTFLoader.js",()=>({GLTFLoader:class {loadAsync(url:string){return h.bud(url);}}}));
vi.mock("../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/models", () => ({
  loadModels: (...a: unknown[]) => h.models(...a),
}));
vi.mock("../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/prototype3d/view", async () => {
  const { Group } = await import("three");
  return {
    PrototypeView: class {
      readonly scene = new Group();
      constructor() { h.scene = this.scene; }
      readonly renderer = { getContext: () => ({ isContextLost: () => h.lost }) };
      size() {}
      reset() {}
      render(...args: unknown[]) { return h.render(...args); }
    },
  };
});

const markup = readFileSync(new URL("./bramble.html", import.meta.url), "utf8");
const bytes = new Map<string, string>();
const storage = {
  getItem: vi.fn((k: string) => bytes.get(k) ?? null),
  setItem: vi.fn((k: string, v: string) => { bytes.set(k, v); }),
  removeItem: vi.fn((k: string) => { bytes.delete(k); }),
};
const reload = vi.fn();
const frame = vi.fn((_cb: FrameRequestCallback) => 1);
function page(keys?: {
  keydown?: (target: unknown, code: string, repeat?: boolean) => boolean;
  keyup?: (code: string) => void;
},search="") {
  vi.resetModules();
  frame.mockClear();
  const ids = Object.fromEntries([...markup.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)].map(([tag, id]) => {
    const classes=new Set<string>();
    return [id,
    { classList: { add(...a:string[]) {a.forEach(c=>classes.add(c));}, remove(...a:string[]) {a.forEach(c=>classes.delete(c));}, contains(c:string){return classes.has(c)} }, textContent: "", hidden: / hidden/.test(tag), disabled: / disabled/.test(tag),
      blur() {}, addEventListener() {}, pointerCapture() {}, querySelector(selector: string) { return id === "steer" && selector === ".puck" ? {style: {transform: ""}} : null; },
      clientWidth: 844, clientHeight: 390, onclick: undefined as (() => void) | undefined }];
  }));
  const events = { addEventListener() {}, removeEventListener() {} };
  vi.stubGlobal("document", {
    ...events, hidden: false, getElementById: (id: string) => ids[id] ?? null,
  });
  type Key = { code: string, target?: unknown, repeat: boolean, preventDefault: () => void, stopImmediatePropagation: () => void };
  const listeners: {kind:string,fn:(e:Key)=>void,capture:boolean}[] = [];
  vi.stubGlobal("window", {
    ...events,
    addEventListener(kind:string,fn:(e:Key)=>void,capture=false){listeners.push({kind,fn,capture});},
  });
  function dispatch(kind:string,code:string,target?:unknown,repeat=false) {
    let stopped=false, canceled=false;
    const event:Key = {code, target, repeat, preventDefault(){canceled=true;}, stopImmediatePropagation(){stopped=true;}};
    for(const capture of [true,false]) for(const listener of listeners) {
      if(stopped) return canceled;
      if(listener.kind===kind && listener.capture===capture) listener.fn(event);
    }
    return canceled;
  }
  if(keys) {
    keys.keydown=(target,code,repeat)=>dispatch("keydown",code,target,repeat);
    keys.keyup=code=>{dispatch("keyup",code);};
  }
  vi.stubGlobal("location", { href: "http://localhost/bramble.html"+search, reload });
  vi.stubGlobal("sessionStorage", storage);
  vi.stubGlobal("requestAnimationFrame", frame);
  return ids;
}
afterEach(() => {
  reload.mockClear();
  bytes.clear();
  storage.getItem.mockClear();
  storage.removeItem.mockClear();
  h.models.mockReset();
  h.render.mockReset();
  h.bud.mockReset();
  h.scene = undefined;
  h.lost = false;
  vi.unstubAllGlobals();
});
function fromCp3(memoryLog1: boolean | null) {
  expect(stageBramble(storage, { room: "bramble-fixture", checkpoint: "vc-cp3", memoryLog1 })).toBe(true);
}
const key = "cv-vc-bramble-fixture-v1";

it.each([false, true, null])("keeps CP3 until a delayed first frame, then consumes once: %s", async (flag) => {
  const ids = page();
  fromCp3(flag);
  let loaded!: () => void;
  h.models.mockImplementationOnce(() => new Promise<void>((resolve) => { loaded = resolve; }));
  h.render.mockImplementationOnce(() => {
    expect(bytes.has(key)).toBe(true);
    expect(ids["reset"].disabled).toBe(true);
    expect(ids["pause-wave"].disabled).toBe(true);
  });
  await import("./bramble-page");
  expect(bytes.has(key)).toBe(true);
  expect(storage.removeItem).not.toHaveBeenCalled();
  expect(ids["arrival-note"].textContent).toBe("");
  expect(frame).not.toHaveBeenCalled();
  loaded();
  await vi.waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
  expect(h.render).toHaveBeenCalledTimes(1);
  expect(h.bud).not.toHaveBeenCalled();
  expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
  expect(bytes.has(key)).toBe(false);
  expect(ids["arrival-note"].textContent).toBe(flag === null ? "Từ CP3 (bản tập)" : `Từ CP3 · nhật ký ${flag ? 1 : 0}/1`);
  expect(ids["reset"].disabled).toBe(false);
  expect(ids["pause-wave"].disabled).toBe(false);
  const refreshed = page();
  await import("./bramble-page");
  await vi.waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
  expect(refreshed["arrival-note"].textContent).toBe("Phòng tập riêng, không mang tiến độ.");
  expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it.each(["models", "render"] as const)("can retry a failed %s boot without losing the CP3 note", async (part) => {
  const keys:NonNullable<Parameters<typeof page>[0]>={};
  const search="?brambleread=1#practice";
  const ids = page(keys,search);
  const hasJournal=part==="render";
  expect(ids["retry-boot"].hidden).toBe(true);
  fromCp3(hasJournal);
  const ticket=bytes.get(key);
  if (part === "models") h.models.mockRejectedValueOnce(new Error("asset unavailable"));
  else h.render.mockImplementationOnce(() => { throw new Error("first frame unavailable"); });
  await import("./bramble-page");
  await vi.waitFor(() => expect(ids["status"].textContent).toContain("Không mở được phòng tập"));
  expect(bytes.has(key)).toBe(true);
  expect(storage.removeItem).not.toHaveBeenCalled();
  expect(ids["reset"].disabled).toBe(true);
  expect(ids["pause-wave"].disabled).toBe(true);
  expect(frame).not.toHaveBeenCalled();
  const button=ids["retry-boot"];
  expect(button.hidden).toBe(false);
  expect(reload).not.toHaveBeenCalled();
  const canceled=keys.keydown!(button,"Space");
  keys.keyup!("Space");
  if(!canceled&&!button.hidden&&!button.disabled)button.onclick?.();
  expect(canceled).toBe(false);
  expect(reload).toHaveBeenCalledTimes(1);
  expect(location.href).toContain(search);
  expect(bytes.get(key)).toBe(ticket);
  const retry = page(undefined,search);
  await import("./bramble-page");
  await vi.waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
  expect(retry["retry-boot"].hidden).toBe(true);
  expect(retry["arrival-note"].textContent).toBe(`Từ CP3 · nhật ký ${hasJournal?1:0}/1`);
  expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it.each(["before", "during"] as const)("does not spend CP3 on silent context loss %s first draw", async (when) => {
  const ids = page();
  fromCp3(true);
  h.lost = when === "before";
  // r170 may return without drawing; a non-throwing mock matches that contract.
  h.render.mockImplementationOnce(() => { h.lost = true; });
  await import("./bramble-page");
  await vi.waitFor(() => expect(h.render.mock.calls.length + Number(ids["status"].textContent.includes("Không mở được phòng tập"))).toBeGreaterThan(0));
  expect(bytes.has(key)).toBe(true);
  expect(storage.removeItem).not.toHaveBeenCalled();
  expect(ids["arrival-note"].textContent).toBe("");
  expect(ids["reset"].disabled).toBe(true);
  expect(ids["pause-wave"].disabled).toBe(true);
  expect(frame).not.toHaveBeenCalled();
  if (when === "before") {
    expect(h.render).not.toHaveBeenCalled();
    h.render.mockReset();
  }
  h.lost = false;
  const retry = page();
  await import("./bramble-page");
  await vi.waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
  expect(retry["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
  expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
  const subsequent = page();
  await import("./bramble-page");
  await vi.waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
  expect(subsequent["arrival-note"].textContent).toBe("Phòng tập riêng, không mang tiến độ.");
  expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it("marks both hittable tips of the charge without changing its physics or warning timing", async () => {
  const ids = page();
  await import("./bramble-page");
  await vi.waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
  const room = h.render.mock.calls[0][0] as PrototypeRoom;
  expect(ids["start-phase-two"].disabled).toBe(true);
  // Walk the actual room from the spawn to the yellow start marker.
  for (let n=0;n<60&&room.position.z>.1;n++) room.step({...STILL_3D,z:-1});
  for (let n=0;n<18;n++) room.step(STILL_3D);
  expect(room.grounded).toBe(true);
  expect(room.falls).toBe(0);
  let now = 0;
  const paint = () => frame.mock.lastCall![0](now += 17);
  paint();
  expect(ids["start-phase-two"].disabled).toBe(false);
  ids["start-phase-two"].onclick!();
  const lane = h.scene!.children.find((x) => {
    const m = x as Mesh<PlaneGeometry, MeshBasicMaterial>;
    return m.geometry?.type === "PlaneGeometry" && m.material?.color?.getHex() === 0xff7a9b;
  })!;
  expect(lane.visible).toBe(false);
  for (let n=0;n<57&&!lane.visible;n++) paint();
  expect(lane.visible).toBe(true);
  expect(ids["status"].textContent).toContain("Sắp lao thẳng");
  expect(Number(h.render.mock.lastCall?.[2])*60).toBeCloseTo(phase2.seedLead+phase2.burst);
  const box = new Box3().setFromObject(lane);
  expect(box.min.x).toBeCloseTo(-phase2.chargeHalf);
  expect(box.max.x).toBeCloseTo(phase2.chargeHalf);
  const r = arena(stock).radius;
  const hits = (z: number) => {
    const t = new SeedsChargeTrial();
    const at = {x:0,y:0,z};
    t.start();
    for(let i=0;i<phase2.seedLead+phase2.burst+phase2.chargeLead+phase2.travel;i++) t.step(at,r);
    return t.chargeHit;
  };
  expect(hits(phase2.chargeFrom-phase2.chargeDepth/2)).toBe(true);
  expect(hits(phase2.chargeTo+phase2.chargeDepth/2)).toBe(true);
  expect(hits(phase2.chargeFrom-phase2.chargeDepth-r-.01)).toBe(false);
  expect(hits(phase2.chargeTo+phase2.chargeDepth+r+.01)).toBe(false);
  for (let n=0;n<34&&lane.visible;n++) paint();
  expect(lane.visible).toBe(false);
  expect(ids["status"].textContent).toContain("Khối tập đang lao");
  expect(Number(h.render.mock.lastCall?.[2])*60).toBeCloseTo(phase2.seedLead+phase2.burst+phase2.chargeLead);
  expect.soft(box.min.z).toBeCloseTo(phase2.chargeFrom-phase2.chargeDepth);
  expect.soft(box.max.z).toBeCloseTo(phase2.chargeTo+phase2.chargeDepth);
});

it.each([
  ["start-wave", "Hoàn tất · không chạm sóng."],
  ["start-phase-two", "Tập xong · hạt né · lao né."],
  ["start-both", "Sóng né · Tập xong · hạt né · lao né."],
] as const)("guides approach, completion and replay for %s", async (button, result) => {
  const ids = page();
  await import("./bramble-page");
  await vi.waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
  const room = h.render.mock.calls[0][0] as PrototypeRoom;
  const status = ids["status"], pause = ids["pause-wave"];
  let now = 0;
  const paint = () => frame.mock.lastCall![0](now += 17);
  const walk = (z: -1 | 1) => {
    for (let n=0; n<60 && (z<0 ? room.position.z>.1 : room.position.z<1.5); n++) room.step({...STILL_3D,z});
    for (let n=0; n<18; n++) room.step(STILL_3D);
    expect(room.grounded).toBe(true);
    expect(room.falls).toBe(0);
  };
  expect.soft(status.textContent).toBe("Đi tới vòng vàng để bắt đầu.");
  expect(ids[button].disabled).toBe(true);
  walk(-1);
  paint();
  expect(ids[button].disabled).toBe(false);
  expect.soft(status.textContent).toBe("Đã tới vòng vàng. Chọn bài tập.");
  ids[button].onclick!();
  walk(1);
  for (let n=0; n<320&&!status.textContent.includes(result); n++) paint();
  expect(status.textContent).toContain(result);
  expect(ids[button].disabled).toBe(true);
  expect.soft(status.textContent).toBe(result+" Quay lại vòng vàng để thử lại.");
  pause.onclick!();
  paint();
  expect.soft(status.textContent).toBe("Đã tạm dừng · "+result+" Bấm Tiếp tục.");
  expect(ids[button].disabled).toBe(true);
  pause.onclick!();
  paint();
  walk(-1);
  paint();
  expect(ids[button].disabled).toBe(false);
  expect.soft(status.textContent).toBe(result+" Chọn bài để tập lại.");
  ids[button].onclick!();
  paint();
  expect(status.textContent).not.toContain(result);
  expect(ids[button].disabled).toBe(true);
});

it.each([false,true])("shows exact warned/active footprints; center ring focus opt-in: %s", async focus => {
  const ids = page(undefined,focus?"?seedfocus=1":"");
  fromCp3(false);
  await import("./bramble-page");
  await vi.waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
  const room = h.render.mock.calls[0][0] as PrototypeRoom;
  const marker=h.scene!.getObjectByName("bramble-start-ring")!;
  expect(marker.visible).toBe(true);
  expect(marker.position.toArray()).toEqual([draft.read.x,.055,draft.read.z]);
  const rings = h.scene!.children.filter(o =>
    (o as Mesh<RingGeometry, MeshBasicMaterial>).geometry?.type === "RingGeometry"
    && (o as Mesh<RingGeometry, MeshBasicMaterial>).material.color.getHex() === 0xf5bc77);
  const disks = h.scene!.children.filter(o => {
    const mesh = o as Mesh<RingGeometry, MeshBasicMaterial>;
    return mesh.geometry?.type === "RingGeometry" && mesh.geometry.parameters.innerRadius === 0;
  });
  expect(rings).toHaveLength(3);
  expect(disks).toHaveLength(3);
  for (const [i, obj] of disks.entries()) {
    const disk = obj as Mesh<RingGeometry>;
    const seed = seedPositions[i];
    expect({x:disk.position.x,z:disk.position.z}).toEqual(seed);
    expect(disk.geometry.parameters.outerRadius).toBe(phase2.seedRadius);
    expect(disk.rotation.x).toBeCloseTo(-Math.PI / 2);
  }
  const visible = (set: typeof disks) => set.filter(o=>o.visible).length;
  expect(visible(rings)).toBe(0);
  expect(visible(disks)).toBe(0);
  for(let n=0;n<60&&room.position.z>.1;n++) room.step({...STILL_3D,z:-1});
  for(let n=0;n<18;n++) room.step(STILL_3D);
  let now=0;
  const paint=(delta=17)=>frame.mock.lastCall![0](now+=delta);
  const tick=()=>Math.round(Number(h.render.mock.lastCall?.[2])*60);
  paint();
  expect(ids["start-phase-two"].disabled).toBe(false);
  const begun=tick();
  ids["start-phase-two"].onclick!();
  for(let n=0;n<55&&tick()-begun<phase2.seedLead-1;n++)paint();
  expect(tick()-begun).toBe(41);
  expect(visible(rings)).toBe(3);
  expect(marker.visible).toBe(!focus);
  expect(visible(disks)).toBe(0);
  paint();
  expect(tick()-begun).toBe(42);
  expect(visible(rings)).toBe(0);
  expect(visible(disks)).toBe(3);
  expect(marker.visible).toBe(!focus);
  expect(ids["status"].textContent).toBe("Hạt đang nổ.");
  const pause=ids["pause-wave"];
  pause.onclick!();
  paint(5_000);
  expect(tick()-begun).toBe(42);
  expect(visible(disks)).toBe(3);
  expect(marker.visible).toBe(!focus);
  pause.onclick!();
  paint();
  expect(tick()-begun).toBe(42);
  for(let n=0;n<8&&tick()-begun<phase2.seedLead+phase2.burst-1;n++)paint();
  expect(tick()-begun).toBe(47);
  expect(visible(disks)).toBe(3);
  expect(marker.visible).toBe(!focus);
  paint();
  expect(tick()-begun).toBe(48);
  expect(visible(disks)).toBe(0);
  expect(visible(rings)).toBe(0);
  expect(ids["status"].textContent).toContain("Sắp lao thẳng");
  expect(marker.visible).toBe(!focus);
  // Continue the actual trial: no timer, contact or transferred Journal change.
  const chargeAt=phase2.seedLead+phase2.burst+phase2.chargeLead;
  const end=chargeAt+phase2.travel;
  for(let n=0;n<100&&tick()-begun<chargeAt;n++)paint();
  expect(tick()-begun).toBe(chargeAt);
  expect(marker.visible).toBe(!focus);
  for(let n=0;n<100&&tick()-begun<end;n++)paint();
  expect(tick()-begun).toBe(end);
  expect(marker.visible).toBe(true);
  expect(ids.status.textContent).toContain("hạt chạm · lao chạm.");
  expect(ids["start-phase-two"].disabled).toBe(false);
  ids["start-phase-two"].onclick!();
  paint();expect(marker.visible).toBe(!focus);
  ids["reset"].onclick!();
  paint();
  expect(visible(disks)).toBe(0);
  expect(visible(rings)).toBe(0);
  expect(marker.visible).toBe(true);
  expect(ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 0/1");
  expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it("keeps Space activation available on Bramble action buttons without releasing scene movement routing", async () => {
  const keys: NonNullable<Parameters<typeof page>[0]> = {};
  const ids=page(keys);
  fromCp3(true);
  await import("./bramble-page");
  await vi.waitFor(()=>expect(frame).toHaveBeenCalledTimes(1));
  const room=h.render.mock.calls[0][0] as PrototypeRoom;
  let now=0;
  const paint=()=>frame.mock.lastCall![0](now+=17);
  paint();
  const initial={...room.position};
  expect(keys.keydown!(ids.scene,"KeyW")).toBe(true);
  for(let n=0;n<5;n++)paint();
  expect(Math.hypot(room.position.x-initial.x,room.position.z-initial.z)).toBeGreaterThan(.01);
  keys.keyup!("KeyW");
  expect(keys.keydown!(ids.scene,"Space")).toBe(true);
  keys.keyup!("Space");
  // Real room positions gate the practice actions, independently of keyboard focus.
  for(let n=0;n<55&&(room.position.z>.1||Math.abs(room.position.x)>.08);n++)
    room.step({...STILL_3D,z:room.position.z>.1?-1:0,x:Math.abs(room.position.x)>.08?-Math.sign(room.position.x):0});
  for(let n=0;n<18;n++)room.step(STILL_3D);
  paint();
  const actions=["start-wave","start-phase-two","start-both","pause-wave","reset"] as const;
  for(const id of actions) {
    expect(ids[id].disabled).toBe(false);
    expect.soft(keys.keydown!(ids[id],"Space"),id).toBe(false);
    keys.keyup!("Space");
  }
  // Model the UA click separately: this fixture checks cancelation, not a live browser.
  const activate=(id:typeof actions[number])=>{
    const canceled=keys.keydown!(ids[id],"Space"); keys.keyup!("Space");
    if(!canceled&&!ids[id].disabled)ids[id].onclick!();
  };
  activate("start-both");
  paint();
  expect.soft(ids["status"].textContent).toContain("Báo đòn");
  expect.soft(ids["start-both"].disabled).toBe(true);
  activate("pause-wave");
  paint();
  expect.soft(ids["status"].textContent).toContain("Đã tạm dừng");
  activate("pause-wave");
  paint();
  expect.soft(ids["status"].textContent).toContain("Báo đòn");
  activate("reset");
  paint();
  expect.soft(ids["status"].textContent).toBe("Đi tới vòng vàng để bắt đầu.");
  expect.soft(ids["start-both"].disabled).toBe(true);
  expect(ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
  expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it("invalidates an active trial off the arena floor and allows a clean retry after the real fall", async () => {
  const keys: NonNullable<Parameters<typeof page>[0]> = {};
  const ids = page(keys);
  fromCp3(true);
  await import("./bramble-page");
  await vi.waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
  const room = h.render.mock.calls[0][0] as PrototypeRoom;
  const status = ids.status, start = ids["start-both"], pause = ids["pause-wave"];
  let now = 0;
  const paint = () => frame.mock.lastCall![0](now += 17);
  const until = (done:()=>boolean, limit:number) => {
    for (let n=0; n<limit&&!done(); n++) paint();
    expect(done()).toBe(true);
  };
  const reachRing = () => {
    for (let n=0; n<55 && (room.position.z>.1 || Math.abs(room.position.x)>.08); n++)
      room.step({...STILL_3D,z:room.position.z>.1?-1:0,x:Math.abs(room.position.x)>.08?-Math.sign(room.position.x):0});
    for(let n=0;n<18;n++)room.step(STILL_3D);
    paint();
    expect(start.disabled).toBe(false);
  };
  const fail="Rời sàn · lượt tập không tính.";
  paint();
  reachRing();
  start.onclick!();
  paint();
  expect(status.textContent).toContain("Báo đòn");
  const falls=room.falls;
  expect(keys.keydown!(ids.scene,"KeyS")).toBe(true);
  until(()=>!room.grounded,130);
  keys.keyup!("KeyS");
  expect.soft(status.textContent).toBe(fail+" Quay lại vòng vàng để thử lại.");
  expect(start.disabled).toBe(true);
  pause.onclick!();
  for(let n=0;n<12;n++)paint();
  expect.soft(status.textContent).toBe("Đã tạm dừng · "+fail+" Bấm Tiếp tục.");
  expect(room.falls).toBe(falls);
  pause.onclick!();
  until(()=>room.falls===falls+1&&room.grounded,125);
  expect.soft(status.textContent).toBe(fail+" Quay lại vòng vàng để thử lại.");
  reachRing();
  expect.soft(status.textContent).toBe(fail+" Chọn bài để tập lại.");
  start.onclick!();
  paint();
  expect.soft(status.textContent).not.toContain(fail);
  expect.soft(status.textContent).toContain("Báo đòn");
  until(()=>status.textContent.includes("Chọn bài để tập lại."),320);
  expect.soft(status.textContent).toContain("Tập xong");
  expect(keys.keydown!(ids.scene,"KeyS")).toBe(true);
  until(()=>!room.grounded,130);
  keys.keyup!("KeyS");
  expect.soft(status.textContent).toContain("Tập xong");
  expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it("counts contact on the first visible charge pose, even if the next tick is clear", async () => {
  const ids=page();
  fromCp3(false);
  await import("./bramble-page");
  await vi.waitFor(()=>expect(frame).toHaveBeenCalledTimes(1));
  const room=h.render.mock.calls[0][0] as PrototypeRoom;
  const hitRadius=phase2.chargeHalf+room.config.radius;
  const charge=h.scene!.children.find(obj=>{
    const mesh=obj as Mesh<BoxGeometry>;
    return mesh.geometry?.type==="BoxGeometry"&&mesh.geometry.parameters.depth===2*phase2.chargeDepth;
  })!;
  expect(charge).toBeDefined();
  const walkZ=(target:number)=>{
    for(let n=0;n<70&&room.position.z>target;n++)room.step({...STILL_3D,z:-1});
    for(let n=0;n<18;n++)room.step(STILL_3D);
  };
  const stepMs=room.config.stepSec*1000+.00001;
  let now=0;
  const paint=()=>frame.mock.lastCall![0](now+=stepMs);
  const tick=()=>Math.round(Number(h.render.mock.lastCall![2])/room.config.stepSec);
  const status=ids.status;
  walkZ(.22);
  paint();
  expect(ids["start-phase-two"].disabled).toBe(false);
  const begun=tick();
  ids["start-phase-two"].onclick!();
  // Send the real physics room along the central path, clear of the seed disk
  // before it bursts. Set up an edge exit during the final warning tick.
  walkZ(-3.80);
  const startTick=phase2.seedLead+phase2.burst+phase2.chargeLead;
  while(tick()-begun<startTick-1)paint();
  expect(status.textContent).toContain("Sắp lao thẳng");
  expect(charge.visible).toBe(false);
  for(let i=0;i<14;i++)room.step({...STILL_3D,x:1});
  expect(room.grounded).toBe(true);
  paint();
  expect(tick()-begun).toBe(startTick);
  expect(charge.visible).toBe(true);
  expect(charge.position.z).toBe(phase2.chargeFrom);
  expect(Math.abs(room.position.x)).toBeLessThan(hitRadius);
  expect(Math.abs(room.position.z-charge.position.z)).toBeLessThan(phase2.chargeDepth+room.config.radius);
  paint();
  expect(Math.abs(room.position.x)).toBeGreaterThan(hitRadius);
  while(tick()-begun<startTick+phase2.travel)paint();
  expect(charge.visible).toBe(false);
  expect(status.textContent).toContain("hạt né · lao chạm.");
  expect(room.falls).toBe(0);
  expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

async function realBud(){
 const {GLTFLoader}=await vi.importActual<typeof import("three/addons/loaders/GLTFLoader.js")>("three/addons/loaders/GLTFLoader.js");
 const bytes=new Uint8Array(readFileSync(new URL("./art/CV_Bramble_Folded_Bud.glb",import.meta.url)));
 return new GLTFLoader().parseAsync(bytes.buffer,"");
}
it("shows the authored shell only in original wave-recovery ticks with no pause or seed overlap",async()=>{
 h.bud.mockImplementation(realBud);
 const ids=page(undefined,"?brambleread=1");
 fromCp3(true);
 await import("./bramble-page");
 await vi.waitFor(()=>expect(h.scene?.getObjectByName("bramble-folded-bud")).toBeDefined());
 const bud=h.scene!.getObjectByName("bramble-folded-bud")!,base=h.scene!.getObjectByName("bramble-effigy-stock")!;
 expect(new URL(h.bud.mock.calls[0][0]).pathname).toMatch(/CV_Bramble_Folded_Bud\.glb$/);
 expect(bud.position.toArray()).toEqual([draft.perch.x,draft.perch.y,draft.perch.z]);
 for(const y of [bud,base])expect(Number.isFinite(new Box3().setFromObject(y).max.y)).toBe(true);
 expect(bud.visible).toBe(false);expect(base.visible).toBe(true);
 expect(ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
 const room=h.render.mock.calls[0][0] as PrototypeRoom;
 for(let n=0;n<60&&room.position.z>.1;n++)room.step({...STILL_3D,z:-1});
 for(let n=0;n<18;n++)room.step(STILL_3D);
 let now=0;
 const paint=(ms=1000/60+.001)=>frame.mock.lastCall![0](now+=ms);
 const tick=()=>Math.round(Number(h.render.mock.lastCall?.[2])*60);
 paint();
 expect(ids["start-both"].disabled).toBe(false);
 const begun=tick();
 const to=(t:number)=>{for(let i=0;i<400&&tick()-begun<t;i++)paint();expect(tick()-begun).toBe(t);};
 ids["start-both"].onclick!();
 const rec=draft.leadTicks+wave.duration,end=rec+wave.returnTicks;
 to(rec-1);expect(bud.visible).toBe(false);
 to(rec);expect(bud.visible).toBe(true);expect(base.visible).toBe(false);
 expect(ids["status"].textContent).toBe("Sóng đã tắt · đang hồi nhịp.");
 expect(ids["status"].classList.contains("read-recovery")).toBe(true);
 ids["pause-wave"].onclick!();paint(5000);
 expect(bud.visible).toBe(false);expect(base.visible).toBe(true);expect(tick()-begun).toBe(rec);
 expect(ids["status"].classList.contains("read-recovery")).toBe(false);
 ids["pause-wave"].onclick!();paint();
 expect(bud.visible).toBe(true);
 to(end-1);expect(bud.visible).toBe(true);
 to(end);expect(bud.visible).toBe(false);expect(base.visible).toBe(true);
 expect(ids["status"].textContent).toBe("Hết sóng. Chuẩn bị nhìn ba vòng hạt.");
 expect(ids["status"].classList.contains("read-recovery")).toBe(false);
 to(end+breatherTicks);
 expect(ids["status"].textContent).toBe("Ba hạt sắp nổ: rời vòng.");
 expect(bud.visible).toBe(false);expect(base.visible).toBe(true);
 ids.reset.onclick!();paint();
 expect(bud.visible).toBe(false);expect(base.visible).toBe(true);
});
it("the optional failing or pending shell never delays entry or spends additional receipts",async()=>{
 let reject:(e:Error)=>void=()=>{};
 h.bud.mockImplementation(()=>new Promise((_resolve,fail)=>{reject=fail;}));
 const ids=page(undefined,"?brambleread=1");
 fromCp3(false);
 await import("./bramble-page");
 await vi.waitFor(()=>expect(frame).toHaveBeenCalledTimes(1));
 expect(h.bud).toHaveBeenCalledOnce();
 expect(h.scene!.getObjectByName("bramble-folded-bud")).toBeUndefined();
 expect(h.scene!.getObjectByName("bramble-effigy-stock")?.visible).toBe(true);
 expect(ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 0/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
 reject(new Error("fixture: missing optional GLB"));await Promise.resolve();
 frame.mock.lastCall![0](17);
 expect(h.scene!.getObjectByName("bramble-folded-bud")).toBeUndefined();
 expect(ids.reset.disabled).toBe(false);
 expect(ids["status"].textContent).not.toContain("Không mở được");
});

it.each([false,true])("a missing art model does not remove textual recovery in opt-in mode: %s",async(optedIn)=>{
 h.bud.mockRejectedValue(new Error("fixture unavailable GLB"));
 const ids=page(undefined,optedIn?"?brambleread=1":"");
 await import("./bramble-page");
 await vi.waitFor(()=>expect(frame).toHaveBeenCalledTimes(1));
 const room=h.render.mock.calls[0][0] as PrototypeRoom;
 for(let n=0;n<60&&room.position.z>.1;n++)room.step({...STILL_3D,z:-1});
 for(let n=0;n<18;n++)room.step(STILL_3D);
 let now=0;const paint=()=>frame.mock.lastCall![0](now+=1000/60+.001);
 paint();expect(ids["start-wave"].disabled).toBe(false);
 ids["start-wave"].onclick!();
 const ticks=()=>Math.round(Number(h.render.mock.lastCall?.[2])*60);
 const base=ticks();
 for(let n=0;n<160&&ticks()-base<draft.leadTicks+wave.duration;n++)paint();
 expect(ticks()-base).toBe(draft.leadTicks+wave.duration);
 expect(h.scene!.getObjectByName("bramble-folded-bud")).toBeUndefined();
 expect(ids.status.textContent).toBe(optedIn?"Sóng đã tắt · đang hồi nhịp.":"Sóng đã tắt.");
 expect(ids.status.classList.contains("read-recovery")).toBe(optedIn);
 expect(markup.match(/<[^>]*aria-live="polite"[^>]*>/g)).toEqual(['<p id="status" aria-live="polite">']);
});
it("keeps the cue text high contrast without requiring color perception",()=>{
 const rule=markup.match(/#status\.read-recovery\{([^}]*)\}/)?.[1]??"";
 function lum(hex:string){
  const c=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return [.2126,.7152,.0722].reduce((v,k,i)=>v+k*c[i],0);
 }
 const fg=rule.match(/(?:^|;)color:#([0-9a-f]{6})(?:;|$)/)?.[1]??"";
 const bg=rule.match(/(?:^|;)background:#([0-9a-f]{6})(?:;|$)/)?.[1]??"";
 const ratio=(Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05);
 expect(ratio).toBeGreaterThan(7);
});

async function realFoldIn(){
 const {GLTFLoader}=await vi.importActual<typeof import("three/addons/loaders/GLTFLoader.js")>("three/addons/loaders/GLTFLoader.js");
 const bytes=new Uint8Array(readFileSync(new URL("./art/CV_Bramble_FoldIn.glb",import.meta.url)));
 return new GLTFLoader().parseAsync(bytes.buffer,"");
}
async function foldRoom(query="?brambleread=1&foldin=1"){
 const ids=page(undefined,query);
 fromCp3(true);
 await import("./bramble-page");
 await vi.waitFor(()=>expect(frame).toHaveBeenCalledTimes(1));
 const room=h.render.mock.calls[0][0] as PrototypeRoom;
 for(let n=0;n<60&&room.position.z>.1;n++)room.step({...STILL_3D,z:-1});
 for(let n=0;n<18;n++)room.step(STILL_3D);
 let now=0;const paint=(delta=1000/60+.001)=>frame.mock.lastCall![0](now+=delta);
 const clock=()=>Math.round(Number(h.render.mock.lastCall?.[2])*60);
 const start=()=>{expect(ids["start-wave"].disabled).toBe(false);ids["start-wave"].onclick!();return clock();};
 const to=(begun:number,n:number)=>{for(let i=0;i<400&&clock()-begun<n;i++)paint();expect(clock()-begun).toBe(n);};
 paint();
 return {ids,room,clock,start,to,paint,rec:draft.leadTicks+wave.duration};
}
it("samples two real recoveries independently, freezes through pause, settles in eight ticks, and preserves the CP3 receipt",async()=>{
 const media={matches:false};
 vi.stubGlobal("matchMedia",vi.fn(()=>media));
 h.bud.mockImplementation((url:string)=>url.includes("FoldIn")?realFoldIn():realBud());
 const r=await foldRoom();
 await vi.waitFor(()=>expect(h.scene?.getObjectByName("bramble-foldin")).toBeDefined());
 const anim=h.scene!.getObjectByName("bramble-foldin")!,bud=h.scene!.getObjectByName("bramble-folded-bud")!,stock=h.scene!.getObjectByName("bramble-effigy-stock")!;
 const hinge=anim.getObjectByName("Thorn_Plate_01")!;
 expect(anim.position.toArray()).toEqual([draft.perch.x,draft.perch.y,draft.perch.z]);
 const begin=r.start();
 r.to(begin,r.rec-1);expect(anim.visible).toBe(false);expect(stock.visible).toBe(true);
 r.to(begin,r.rec);const first=hinge.quaternion.clone();
 expect(anim.visible).toBe(true);expect(bud.visible).toBe(false);expect(stock.visible).toBe(false);
 r.to(begin,r.rec+3);const part=hinge.quaternion.clone();
 expect(part.angleTo(first)).toBeGreaterThan(.015);
 r.ids["pause-wave"].onclick!();r.paint(6000);
 expect(r.clock()-begin).toBe(r.rec+3);expect(anim.visible).toBe(false);expect(hinge.quaternion.angleTo(part)).toBeLessThan(1e-6);
 r.ids["pause-wave"].onclick!();r.paint();
 expect(anim.visible).toBe(true);expect(hinge.quaternion.angleTo(part)).toBeLessThan(1e-6);
 r.to(begin,r.rec+8);const closed=hinge.quaternion.clone();
 expect(closed.angleTo(first)).toBeGreaterThan(.10);
 expect(part.angleTo(closed)).toBeGreaterThan(.015);
 media.matches=true;r.paint();expect(anim.visible).toBe(false);expect(bud.visible).toBe(true);
 media.matches=false;r.paint();expect(anim.visible).toBe(true);expect(bud.visible).toBe(false);
 r.to(begin,r.rec+wave.returnTicks-1);expect(hinge.quaternion.angleTo(closed)).toBeLessThan(1e-6);
 r.to(begin,r.rec+wave.returnTicks);expect(anim.visible).toBe(false);expect(stock.visible).toBe(true);
 const again=r.start();
 r.to(again,r.rec);expect(hinge.quaternion.toArray()).toEqual(first.toArray().map(v=>expect.closeTo(v,6)));
 r.to(again,r.rec+8);expect(hinge.quaternion.angleTo(closed)).toBeLessThan(1e-6);
 expect(r.ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
 expect(r.room.falls).toBe(0);
});
it.each(["reduced","failure","late","flag-only"] as const)("keeps baseline cues if FoldIn is %s",async(mode)=>{
 vi.stubGlobal("matchMedia",()=>({matches:mode==="reduced"}));
 let resolve!:()=>void;
 h.bud.mockImplementation((url:string)=>!url.includes("FoldIn")?realBud():mode==="late"?
  new Promise(done=>{resolve=()=>void realFoldIn().then(done);}):Promise.reject(Error("animation unavailable")));
 const query=mode==="flag-only"?"?foldin=1":"?brambleread=1&foldin=1";
 const r=await foldRoom(query);
 if(mode!=="flag-only")await vi.waitFor(()=>expect(h.scene?.getObjectByName("bramble-folded-bud")).toBeDefined());
 const b=r.start();r.to(b,r.rec+9);
 const s=h.scene!,staticBud=s.getObjectByName("bramble-folded-bud");
 expect(h.bud.mock.calls.filter(([url])=>String(url).includes("FoldIn"))).toHaveLength(mode==="failure"||mode==="late"?1:0);
 expect(r.ids.status.textContent).toBe(mode==="flag-only"?"Sóng đã tắt.":"Sóng đã tắt · đang hồi nhịp.");
 expect(s.getObjectByName("bramble-foldin")).toBeUndefined();
 if(mode!=="flag-only")expect(staticBud!.visible).toBe(true);
 if(mode==="late"){
  resolve();await vi.waitFor(()=>expect(s.getObjectByName("bramble-foldin")?.visible).toBe(true));
  const hinge=s.getObjectByName("Thorn_Plate_01")!;
  // Compare to closed pose of the source clip, not its wide open bind pose.
  const {animations:[clip]}=await realFoldIn();
  const keys=clip.tracks.find(t=>t.name==="Thorn_Plate_01.quaternion")!.values;
  const last=Array.from(keys.slice(-4));
  expect(hinge.quaternion.toArray()).toEqual(last.map(v=>expect.closeTo(v,6)));
  expect(staticBud!.visible).toBe(false);
 }
});

it("retains the start ring through wave-only play and restores it on a real floor abort in phase two",async()=>{
 const keys:NonNullable<Parameters<typeof page>[0]>={};
 const ids=page(keys,"?seedfocus=1&seedfeedback=1");
 await import("./bramble-page");
 await vi.waitFor(()=>expect(frame).toHaveBeenCalledTimes(1));
 const room=h.render.mock.calls[0][0] as PrototypeRoom;
 const marker=h.scene!.getObjectByName("bramble-start-ring")!;
 for(let n=0;n<60&&room.position.z>.1;n++)room.step({...STILL_3D,z:-1});
 for(let n=0;n<18;n++)room.step(STILL_3D);
 let now=0;const paint=()=>frame.mock.lastCall![0](now+=17);
 paint();expect(ids["start-wave"].disabled).toBe(false);
 ids["start-wave"].onclick!();
 paint();
 for(let n=0;n<130&&ids["start-wave"].disabled;n++){paint();expect(marker.visible).toBe(true);expect(ids["seed-outcome"].hidden).toBe(true);}
 expect(ids.status.textContent).toContain("Hoàn tất");
 expect(ids["start-phase-two"].disabled).toBe(false);
 ids["start-phase-two"].onclick!();paint();
 expect(marker.visible).toBe(false);
 for(let n=0;n<62&&ids["seed-outcome"].hidden;n++)paint();
 expect(ids["seed-outcome"].textContent).toBe("Kết quả hạt: chạm.");
 expect(ids["seed-outcome"].hidden).toBe(false);
 // Move on the actual room using its native game input path until it leaves the floor.
 for(let n=0;n<80&&room.position.z<3.3;n++)room.step({...STILL_3D,z:1});
 expect(room.grounded).toBe(true);expect(room.position.z).toBeGreaterThan(3.28);
 expect(keys.keydown!(ids.scene,"KeyS")).toBe(true);
 for(let n=0;n<85&&room.grounded;n++)paint();
 keys.keyup!("KeyS");
 expect(room.grounded).toBe(false);
 expect(ids.status.textContent).toContain("Rời sàn");
 expect(marker.visible).toBe(true);
 expect(ids["seed-outcome"].hidden).toBe(true);
 expect(ids["seed-outcome"].textContent).toBe("");
 expect(ids["start-phase-two"].disabled).toBe(true);
});

it.each([[false,true],[true,true],[true,false]] as const)(
 "shows seed result only after the last active tick: enabled %s, contact %s",async(enabled,hit)=>{
 const ids=page(undefined,enabled?"?seedfeedback=1&seedfocus=1":"?seedfocus=1");
 fromCp3(true);
 await import("./bramble-page");
 await vi.waitFor(()=>expect(frame).toHaveBeenCalledTimes(1));
 const room=h.render.mock.calls[0][0] as PrototypeRoom;
 const out=ids["seed-outcome"];
 expect(out.hidden).toBe(true);
 expect(out.textContent).toBe("");
 const row=markup.match(/<p id="seed-outcome"[^>]*>/)?.[0];
 expect(row).toBe('<p id="seed-outcome" hidden>');
 function walk(goal:number){
  for(let n=0;n<65&&Math.abs(room.position.z-goal)>.04;n++)room.step({...STILL_3D,z:Math.sign(goal-room.position.z)});
  for(let n=0;n<18;n++)room.step(STILL_3D);
  expect(room.grounded).toBe(true);
 }
 walk(0);
 let now=0;
 const paint=(delta=1000/60+.001)=>frame.mock.lastCall![0](now+=delta);
 const tick=()=>Math.round(Number(h.render.mock.lastCall?.[2])*60);
 paint();
 expect(ids["start-phase-two"].disabled).toBe(false);
 const begun=tick(),finishSeeds=phase2.seedLead+phase2.burst;
 const to=(n:number)=>{for(let i=0;i<170&&tick()-begun<n;i++)paint();expect(tick()-begun).toBe(n);};
 ids["start-phase-two"].onclick!();
 if(!hit){walk(1.85);expect(room.position.z).toBeGreaterThan(1.3);}
 to(phase2.seedLead-1);expect(out.hidden).toBe(true);
 to(phase2.seedLead);expect(ids.status.textContent).toBe("Hạt đang nổ.");expect(out.hidden).toBe(true);
 to(finishSeeds-1);expect(out.hidden).toBe(true);expect(out.textContent).toBe("");
 to(finishSeeds);
 const expected=enabled?(hit?"Kết quả hạt: chạm.":"Kết quả hạt: né."):"";
 expect(out.hidden).toBe(!enabled);
 expect(out.textContent).toBe(expected);
 expect(ids.status.textContent).toBe("Sắp lao thẳng: tránh làn hồng.");
 ids["pause-wave"].onclick!();paint(6_000);
 expect(tick()-begun).toBe(finishSeeds);
 expect(out.textContent).toBe(expected);
 ids["pause-wave"].onclick!();paint();
 to(finishSeeds+phase2.chargeLead);
 expect(out.hidden).toBe(!enabled);
 expect(out.textContent).toBe(expected);
 expect(ids.status.textContent).toBe("Khối tập đang lao.");
 to(finishSeeds+phase2.chargeLead+phase2.travel);
 expect(out.hidden).toBe(true);expect(out.textContent).toBe("");
 expect(ids.status.textContent).toContain(hit?"hạt chạm":"hạt né");
 expect(ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});
it("clears the opt-in seed outcome on reset during on-screen charge warning",async()=>{
 const r=await foldRoom("?seedfeedback=1");
 const out=r.ids["seed-outcome"];
 expect(r.ids["start-phase-two"].disabled).toBe(false);
 r.ids["start-phase-two"].onclick!();
 const begun=r.clock();
 r.to(begun,phase2.seedLead+phase2.burst);
 expect(out.textContent).toBe("Kết quả hạt: chạm.");
 expect(out.hidden).toBe(false);
 r.ids.reset.onclick!();r.paint();
 expect(out.hidden).toBe(true);expect(out.textContent).toBe("");
 expect(r.ids.status.textContent).toBe("Đi tới vòng vàng để bắt đầu.");
});

it.each([false,true])("charge stencil is independently opt-in and only on during warning: %s",async enabled=>{
 const r=await foldRoom(enabled?"?chargepattern=1":"");
 const mesh=h.scene!.getObjectByName("bramble-charge-warning-pattern") as Mesh|undefined;
 expect(!!mesh).toBe(enabled);
 expect(mesh?.visible).toBe(enabled?false:undefined);
 if(mesh){
  // Same world space as the real warning lane, with an inset on all sides.
  const box=new Box3().setFromObject(mesh);
  expect(box.min.x).toBeGreaterThan(-phase2.chargeHalf);
  expect(box.max.x).toBeLessThan(phase2.chargeHalf);
  expect(box.min.z).toBeGreaterThan(phase2.chargeFrom-phase2.chargeDepth);
  expect(box.max.z).toBeLessThan(phase2.chargeTo+phase2.chargeDepth);
  expect(box.min.y).toBeCloseTo(.115,6);
  expect(box.max.y).toBeCloseTo(box.min.y,6);
  expect(mesh.geometry.attributes.position.count).toBe(54);
  expect(Array.isArray(mesh.material)).toBe(false);
 }
 expect(r.ids["start-phase-two"].disabled).toBe(false);
 const start=r.clock();r.ids["start-phase-two"].onclick!();
 const warn=phase2.seedLead+phase2.burst;
 function visible(){return mesh?.visible??false;}
 r.to(start,warn-1);expect(visible()).toBe(false);
 r.to(start,warn);expect(visible()).toBe(enabled);
 expect(r.ids.status.textContent).toBe("Sắp lao thẳng: tránh làn hồng.");
 expect(r.ids["seed-outcome"].hidden).toBe(true);
 r.ids["pause-wave"].onclick!();r.paint(5000);
 expect(r.clock()-start).toBe(warn);expect(visible()).toBe(enabled);
 r.ids["pause-wave"].onclick!();r.paint();
 r.to(start,warn+phase2.chargeLead-1);expect(visible()).toBe(enabled);
 r.to(start,warn+phase2.chargeLead);expect(visible()).toBe(false);
 expect(r.ids.status.textContent).toBe("Khối tập đang lao.");
 r.to(start,warn+phase2.chargeLead+phase2.travel);expect(visible()).toBe(false);
 expect(r.ids.status.textContent).toContain("hạt chạm · lao chạm.");
 r.ids["start-phase-two"].onclick!();
 const next=r.clock();r.to(next,warn);expect(visible()).toBe(enabled);
 r.ids.reset.onclick!();r.paint();
 expect(visible()).toBe(false);
 expect(r.ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it.each(["default","motion","reduced"] as const)("launch ribs only animate the first six charge poses: %s",async mode=>{
 const media={matches:mode==="reduced"};
 const mq=vi.fn(()=>media);vi.stubGlobal("matchMedia",mq);
 const r=await foldRoom(mode==="default"?"":"?chargelaunch=1");
 const active=mode==="motion";
 const art=h.scene!.getObjectByName("bramble-charge-launch-ribs") as Mesh|undefined;
 expect(!!art).toBe(mode!=="default");
 if(mode!=="default")expect(mq).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
 const block=h.scene!.children.find(o=>{
  const g=(o as Mesh<BoxGeometry>).geometry;
  return g?.type==="BoxGeometry"&&g.parameters.width===2*phase2.chargeHalf&&g.parameters.depth===2*phase2.chargeDepth;
 }) as Mesh<BoxGeometry>;
 expect(block).toBeDefined();
 if(art)expect(art.parent).toBe(block);
 const live=()=>art?.visible??false;
 const positions=()=>Array.from(art?.geometry.attributes.position.array??[]);
 const radius=()=>Math.max(...positions().filter((_,i)=>i%3===0).map(Math.abs));
 function assertInside(){
  const a=positions();
  for(let i=0;i<a.length;i+=3){
   expect(Math.abs(a[i])).toBeLessThan(phase2.chargeHalf);
   expect(Math.abs(a[i+2])).toBeLessThan(phase2.chargeDepth);
   expect(a[i+1]).toBeCloseTo(.133,6);
  }
 }
 const launch=phase2.seedLead+phase2.burst+phase2.chargeLead;
 const start=r.clock();r.ids["start-phase-two"].onclick!();
 r.to(start,launch-1);expect(live()).toBe(false);
 r.to(start,launch);expect(live()).toBe(active);
 expect(block.position.z).toBeCloseTo(phase2.chargeFrom,6);
 expect(block.scale.toArray()).toEqual([1,1,1]);
 expect(r.ids.status.textContent).toBe("Khối tập đang lao.");
 const open=positions(),initial=radius();
 r.to(start,launch+2);const intermediate=positions(),mid=radius();
 if(active){assertInside();expect(mid).toBeGreaterThan(initial+.04);}
 r.ids["pause-wave"].onclick!();r.paint(6000);
 expect(r.clock()-start).toBe(launch+2);
 expect(positions()).toEqual(intermediate);expect(live()).toBe(active);
 r.ids["pause-wave"].onclick!();r.paint();expect(positions()).toEqual(intermediate);
 if(active){
  media.matches=true;
  r.to(start,launch+3);
  expect(live()).toBe(false);expect(positions()).toEqual(intermediate);
  media.matches=false;
 }
 r.to(start,launch+5);expect(live()).toBe(active);
 if(active){assertInside();expect(radius()).toBeGreaterThan(mid+.025);}
 r.to(start,launch+6);expect(live()).toBe(false);
 expect(block.visible).toBe(true);
 expect(block.position.z).toBeCloseTo(phase2.chargeFrom+(phase2.chargeTo-phase2.chargeFrom)*6/phase2.travel,6);
 r.to(start,launch+phase2.travel);expect(live()).toBe(false);expect(block.visible).toBe(false);
 expect(r.ids.status.textContent).toContain("hạt chạm · lao chạm.");
 const again=r.clock();r.ids["start-phase-two"].onclick!();
 r.to(again,launch);
 expect(live()).toBe(active);expect(positions()).toEqual(open);
 r.ids.reset.onclick!();r.paint();
 expect(live()).toBe(false);
 expect(r.ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it.each(["default","motion","reduced"] as const)("seed warning petals run on only the 42 seed lead ticks: %s",async mode=>{
 const media={matches:mode==="reduced"};
 const mq=vi.fn(()=>media);vi.stubGlobal("matchMedia",mq);
 const r=await foldRoom(mode==="default"?"":"?seedpetals=1&seedfocus=1");
 const enabled=mode!=="default";
 const art=h.scene!.getObjectByName("bramble-seed-warning-petals") as Mesh|undefined;
 expect(Boolean(art)).toBe(enabled);
 if(enabled)expect(mq).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
 const live=()=>art?.visible??false;
 const coords=()=>Array.from(art?.geometry.attributes.position.array??[]);
 const radius=()=>Math.hypot(coords()[3]-seedPositions[0].x,coords()[5]-seedPositions[0].z);
 expect(live()).toBe(false);
 expect(r.ids["start-phase-two"].disabled).toBe(false);
 const begun=r.clock();r.ids["start-phase-two"].onclick!();
 r.to(begun,1);expect(live()).toBe(enabled);
 const early=coords(),earlyRadius=radius();
 expect(r.ids.status.textContent).toBe("Ba hạt sắp nổ: rời vòng.");
 r.to(begun,21);const middle=coords(),midRadius=radius();
 if(art){
  expect(art.geometry.attributes.position.count).toBe(27);
  expect(Array.isArray(art.material)).toBe(false);
  for(let i=0;i<middle.length;i+=9){
   const seed=seedPositions[Math.floor(i/27)];
   for(let j=0;j<9;j+=3){
    const [x,y,z]=middle.slice(i+j,i+j+3);
    const radius=Math.hypot(x-seed.x,z-seed.z);
    expect(radius).toBeGreaterThan(.50);
    expect(radius).toBeLessThan(phase2.seedRadius);
    expect(y).toBeCloseTo(.104,6);
   }
   const [ax,,az,bx,,bz,cx,,cz]=middle.slice(i,i+9);
   expect((bz-az)*(cx-ax)-(bx-ax)*(cz-az)).toBeGreaterThan(0);
  }
 }
 if(mode==="motion")expect(midRadius).toBeLessThan(earlyRadius-.04);
 if(mode==="reduced")expect(middle).toEqual(early);
 r.ids["pause-wave"].onclick!();r.paint(5000);
 expect(r.clock()-begun).toBe(21);
 expect(live()).toBe(enabled);expect(coords()).toEqual(middle);
 r.ids["pause-wave"].onclick!();r.paint();
 if(mode==="motion"){
  media.matches=true;r.to(begun,22);expect(radius()).toBeCloseTo(.53,5);
  r.to(begun,25);expect(radius()).toBeCloseTo(.53,5);
  media.matches=false;
  r.to(begun,26);expect(radius()).toBeGreaterThan(.56);
 }
 r.to(begun,phase2.seedLead-1);expect(live()).toBe(enabled);
 if(art)expect(radius()).toBeCloseTo(.53,5);
 r.to(begun,phase2.seedLead);expect(live()).toBe(false);
 expect(r.ids.status.textContent).toBe("Hạt đang nổ.");
 r.to(begun,phase2.seedLead+phase2.burst);expect(live()).toBe(false);
 r.to(begun,phase2.seedLead+phase2.burst+phase2.chargeLead+phase2.travel);
 expect(live()).toBe(false);expect(r.ids.status.textContent).toContain("hạt chạm · lao chạm.");
 const again=r.clock();r.ids["start-phase-two"].onclick!();
 r.to(again,1);expect(live()).toBe(enabled);expect(coords()).toEqual(early);
 r.ids.reset.onclick!();r.paint();expect(live()).toBe(false);
 expect(r.ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it.each(["default","motion","reduced"] as const)(
 "breather glass only appears during the real 48-tick interval of the combined exercise: %s",async mode=>{
 const media={matches:mode==="reduced"};
 const mq=vi.fn(()=>media);vi.stubGlobal("matchMedia",mq);
 const r=await foldRoom(mode==="default"?"":"?breatherglass=1");
 const enabled=mode!=="default";
 const glass=h.scene!.getObjectByName("bramble-breather-glass");
 const upper=h.scene!.getObjectByName("bramble-breather-sand-upper") as Mesh|undefined;
 const lower=h.scene!.getObjectByName("bramble-breather-sand-lower") as Mesh|undefined;
 expect(!!glass).toBe(enabled);
 expect(glass?.visible??false).toBe(false);
 if(glass){
  expect(mq).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
  expect(glass.children).toHaveLength(3);
  const cage=glass.getObjectByName("bramble-breather-glass-cage") as Mesh;
  expect(cage.geometry.attributes.position.count).toBe(72);
  expect(upper!.geometry).toBe(lower!.geometry);
  expect(upper!.material).toBe(lower!.material);
  expect(glass.position.toArray()).toEqual([draft.perch.x,draft.perch.y+.95,draft.perch.z]);
  glass.updateWorldMatrix(true,true);
  const cageBox=new Box3().setFromObject(cage);
  expect(cageBox.min.y).toBeCloseTo(1.85,6);
  expect(cageBox.max.y).toBeCloseTo(2.39,6);
  expect(cageBox.max.x-cageBox.min.x).toBeLessThan(.45);
 }
 const snap=()=>[upper?.position.y,upper?.scale.y,lower?.position.y,lower?.scale.y];
 const visible=()=>glass?.visible??false;
 const y=(m:Mesh|undefined)=>m?.scale.y??0;
 const endWave=draft.leadTicks+wave.duration+wave.returnTicks;
 // Same true arena: wave-only never draws the combined exercise marker.
 const waveOnly=r.start();
 r.to(waveOnly,endWave-1);expect(visible()).toBe(false);
 r.to(waveOnly,endWave);expect(visible()).toBe(false);
 r.to(waveOnly,endWave+5);expect(visible()).toBe(false);
 expect(r.ids["start-both"].disabled).toBe(false);
 const begun=r.clock();r.ids["start-both"].onclick!();
 r.to(begun,endWave-1);expect(visible()).toBe(false);
 r.to(begun,endWave);expect(visible()).toBe(enabled);
 expect(r.ids.status.textContent).toBe("Hết sóng. Chuẩn bị nhìn ba vòng hạt.");
 const first=snap();
 if(mode==="motion"){expect(y(upper)).toBeCloseTo(.105,7);expect(lower!.visible).toBe(false);}
 if(mode==="reduced"){expect(y(upper)).toBeCloseTo(.0525,7);expect(y(lower)).toBeCloseTo(.0525,7);}
 r.to(begun,endWave+12);
 const intermediate=snap();
 if(mode==="motion"){expect(y(upper)).toBeCloseTo(.105*.75,7);expect(y(lower)).toBeCloseTo(.105*.25,7);}
 if(mode==="reduced")expect(intermediate).toEqual(first);
 r.ids["pause-wave"].onclick!();r.paint(6_000);
 expect(r.clock()-begun).toBe(endWave+12);
 expect(snap()).toEqual(intermediate);
 expect(visible()).toBe(enabled);
 r.ids["pause-wave"].onclick!();r.paint();
 if(mode==="motion"){
  media.matches=true;r.to(begun,endWave+17);expect(y(upper)).toBeCloseTo(.0525,7);
  r.to(begun,endWave+21);expect(y(upper)).toBeCloseTo(.0525,7);
  media.matches=false;r.to(begun,endWave+23);expect(y(upper)).toBeCloseTo(.105*25/48,7);
 }
 r.to(begun,endWave+breatherTicks-1);expect(visible()).toBe(enabled);
 if(mode==="motion")expect(y(lower)).toBeCloseTo(.105*47/48,7);
 r.to(begun,endWave+breatherTicks);expect(visible()).toBe(false);
 expect(r.ids.status.textContent).toBe("Ba hạt sắp nổ: rời vòng.");
 r.to(begun,endWave+breatherTicks+phase2.seedLead+phase2.burst+phase2.chargeLead+phase2.travel);
 expect(visible()).toBe(false);
 expect(r.ids.status.textContent).toContain("hạt chạm · lao chạm.");
 const again=r.clock();r.ids["start-both"].onclick!();
 r.to(again,endWave);expect(visible()).toBe(enabled);expect(snap()).toEqual(first);
 r.ids.reset.onclick!();r.paint();expect(visible()).toBe(false);
 expect(r.ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it.each([1,2])("an anchor-only request cannot spawn the optional hourglass: %s",async option=>{
 const r=await foldRoom("?breatheranchor="+option);
 expect(h.scene!.getObjectByName("bramble-breather-glass")).toBeUndefined();
 const begun=r.clock();r.ids["start-both"].onclick!();
 r.to(begun,draft.leadTicks+wave.duration+wave.returnTicks);
 expect(r.ids.status.textContent).toBe("Hết sóng. Chuẩn bị nhìn ba vòng hạt.");
 expect(h.scene!.getObjectByName("bramble-breather-glass")).toBeUndefined();
});

it("loads the requested Bramble visuals through routed options while consuming only the CP3 receipt",async()=>{
 const greenhouse=rehearsalTarget("http://localhost/index.html?seedpetals=1&breatherglass=1&breatheranchor=2","greenhouse");
 const bramble=rehearsalTarget(greenhouse.href,"bramble");
 const r=await foldRoom(bramble.search);
 const glass=h.scene!.getObjectByName("bramble-breather-glass")!;
 const petals=h.scene!.getObjectByName("bramble-seed-warning-petals")!;
 expect(glass.visible).toBe(false);expect(petals.visible).toBe(false);
 expect(r.ids["start-both"].disabled).toBe(false);
 const begin=r.clock();r.ids["start-both"].onclick!();
 const end=draft.leadTicks+wave.duration+wave.returnTicks;
 r.to(begin,end);expect(glass.visible).toBe(true);expect(petals.visible).toBe(false);
 r.to(begin,end+breatherTicks);expect(glass.visible).toBe(false);expect(petals.visible).toBe(true);
 expect(r.ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it.each(["default","motion","reduced"] as const)(
 "3D husks are presentation-only during the six seed burst ticks: %s",async mode=>{
 const media={matches:mode==="reduced"};
 const mq=vi.fn(()=>media);vi.stubGlobal("matchMedia",mq);
 const r=await foldRoom(mode==="default"?"":"?seedburst=1&seedpetals=1");
 const mesh=h.scene!.getObjectByName("bramble-seed-burst-husks") as Mesh|undefined;
 const visible=()=>mesh?.visible??false;
 const coords=()=>Array.from(mesh?.geometry.attributes.position.array??[]);
 const expected=mode!=="default";
 expect(Boolean(mesh)).toBe(expected);expect(visible()).toBe(false);
 if(expected)expect(mq).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
 const begun=r.clock();r.ids["start-phase-two"].onclick!();
 r.to(begun,phase2.seedLead-1);expect(visible()).toBe(false);
 r.to(begun,phase2.seedLead);expect(visible()).toBe(expected);
 const first=coords();
 let reducedPose:number[]=[];
 expect(r.ids.status.textContent).toBe("Hạt đang nổ.");
 expect(r.ids["start-phase-two"].disabled).toBe(true);
 if(mesh){
  expect(mesh.geometry.attributes.position.count).toBe(144);
  expect(Array.isArray(mesh.material)).toBe(false);
  expect(h.scene!.getObjectByName("bramble-seed-warning-petals")?.visible).toBe(false);
 }
 for(let elapsed=1;elapsed<phase2.burst;elapsed++){
  r.to(begun,phase2.seedLead+elapsed);expect(visible()).toBe(expected);
  expect(r.ids.status.textContent).toBe("Hạt đang nổ.");
  const pose=coords();
  if(expected){
   const heights=[];
   const enclosing=mesh!.geometry.boundingSphere!;
   for(let i=0;i<pose.length;i+=3){
    const [x,y,z]=pose.slice(i,i+3);
    const origin=seedPositions[Math.floor(i/144)];
    expect(Math.hypot(x-origin.x,z-origin.z)).toBeLessThan(phase2.seedRadius);
    expect(y).toBeGreaterThan(.105);expect(y).toBeLessThan(.5);
    expect(Math.hypot(x-enclosing.center.x,y-enclosing.center.y,z-enclosing.center.z)).toBeLessThan(enclosing.radius);
    heights.push(y);
   }
   expect(Math.max(...heights)).toBeGreaterThan(.25);
  }
  if(elapsed===2){
   if(mode==="motion")expect(pose).not.toEqual(first);
   if(mode==="reduced")expect(pose).toEqual(first);
   r.ids["pause-wave"].onclick!();r.paint(6000);
   expect(r.clock()-begun).toBe(phase2.seedLead+elapsed);
   expect(visible()).toBe(expected);expect(coords()).toEqual(pose);
   r.ids["pause-wave"].onclick!();r.paint();
   if(mode==="motion"){media.matches=true;reducedPose=pose;}
  }
  if(mode==="motion"&&(elapsed===3||elapsed===4))expect(pose).toEqual(reducedPose);
  if(mode==="motion"&&elapsed===4)media.matches=false;
  if(mode==="motion"&&elapsed===5)expect(pose).not.toEqual(reducedPose);
  if(mode==="reduced")expect(coords()).toEqual(first);
 }
 r.to(begun,phase2.seedLead+phase2.burst);expect(visible()).toBe(false);
 expect(r.ids.status.textContent).toBe("Sắp lao thẳng: tránh làn hồng.");
 r.to(begun,phase2.seedLead+phase2.burst+phase2.chargeLead+phase2.travel);
 expect(visible()).toBe(false);expect(r.ids.status.textContent).toContain("hạt chạm · lao chạm.");
 const next=r.clock();r.ids["start-phase-two"].onclick!();r.to(next,phase2.seedLead);
 expect(visible()).toBe(expected);expect(coords()).toEqual(first);
 r.ids.reset.onclick!();r.paint();expect(visible()).toBe(false);
 expect(r.ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it.each(["off","motion","reduced"] as const)("3D brace exists only during the real Pha 2 warning, %s",async mode=>{
 const media={matches:mode==="reduced"};
 const watch=vi.fn(()=>media);
 vi.stubGlobal("matchMedia",watch);
 const greenhouse=rehearsalTarget("http://localhost/index.html?chargebrace=1","greenhouse");
 const bramble=rehearsalTarget(greenhouse.href,"bramble");
 const r=await foldRoom(mode==="off"?"?chargebrace=2":bramble.search);
 const brace=h.scene!.getObjectByName("bramble-charge-warning-brace") as Mesh|undefined;
 const enabled=mode!=="off";
 expect(Boolean(brace)).toBe(enabled);
 if(enabled)expect(watch).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
 const shown=()=>brace?.visible??false;
 const pose=()=>Array.from(brace?.geometry.attributes.position.array??[]);
 expect(shown()).toBe(false);
 const begin=r.clock(),warn=phase2.seedLead+phase2.burst;
 r.ids["start-phase-two"].onclick!();
 r.to(begin,warn-1);expect(shown()).toBe(false);
 let first:number[]=[],frozen:number[]=[];
 for(let i=0;i<phase2.chargeLead;i++){
  r.to(begin,warn+i);
  expect(r.ids.status.textContent).toBe("Sắp lao thẳng: tránh làn hồng.");
  expect(shown()).toBe(enabled);
  const data=pose();
  if(i===0)first=data;
  if(i===6){
   if(mode==="motion")expect(data).not.toEqual(first);
   r.ids["pause-wave"].onclick!();r.paint(6000);
   expect(r.clock()-begin).toBe(warn+i);
   expect(shown()).toBe(enabled);expect(pose()).toEqual(data);
   r.ids["pause-wave"].onclick!();r.paint();
   if(mode==="motion"){frozen=data;media.matches=true;}
  }
  if(i>=7&&i<=10&&mode==="motion")expect(data).toEqual(frozen);
  if(i===10&&mode==="motion")media.matches=false;
  if(i===11&&mode==="motion")expect(data).not.toEqual(frozen);
  if(mode==="reduced")expect(data).toEqual(first);
  if(brace){
   expect(brace.geometry.attributes.position.count).toBe(24);
   expect(Array.isArray(brace.material)).toBe(false);
   const sphere=brace.geometry.boundingSphere!;
   for(let k=0;k<data.length;k+=3){
    const [x,y,z]=data.slice(k,k+3);
    expect(Math.abs(x)).toBeLessThan(phase2.chargeHalf);
    expect(Math.abs(z-phase2.chargeFrom)).toBeLessThan(phase2.chargeDepth);
    expect(y).toBeGreaterThan(.119);expect(y).toBeLessThan(.4);
    expect(Math.hypot(x-sphere.center.x,y-sphere.center.y,z-sphere.center.z)).toBeLessThan(sphere.radius);
   }
  }
 }
 r.to(begin,warn+phase2.chargeLead);
 expect(shown()).toBe(false);expect(r.ids.status.textContent).toBe("Khối tập đang lao.");
 r.to(begin,warn+phase2.chargeLead+phase2.travel);
 expect(shown()).toBe(false);expect(r.ids.status.textContent).toContain("hạt chạm · lao chạm.");
 const replay=r.clock();r.ids["start-phase-two"].onclick!();r.to(replay,warn);
 expect(shown()).toBe(enabled);expect(pose()).toEqual(first);
 r.ids.reset.onclick!();r.paint();expect(shown()).toBe(false);
 expect(r.ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});

it.each([
 ["",false],["?chargebrace=1",false],["?bracehud=1",false],
 ["?chargebrace=0&bracehud=1",false],["?chargebrace=1&bracehud=2",false],
 ["?chargebrace=1&bracehud=1",true],
] as const)("does not alter Bramble's room HUD without both opt-ins: %s",async(query,active)=>{
 const r=await foldRoom(query);
 const classes=r.ids["bramble-hud"]?.classList;
 const compact=()=>classes?.contains("brace-hud-compact")??false;
 expect(compact()).toBe(active);
 const begin=r.clock(),warn=phase2.seedLead+phase2.burst;
 r.ids["start-phase-two"].onclick!();
 r.to(begin,warn);expect(compact()).toBe(active);
 expect(r.ids.status.textContent).toBe("Sắp lao thẳng: tránh làn hồng.");
 r.ids["pause-wave"].onclick!();r.paint(2000);expect(compact()).toBe(active);
 r.ids.reset.onclick!();r.paint();expect(compact()).toBe(active);
 expect(r.ids["arrival-note"].textContent).toBe("Từ CP3 · nhật ký 1/1");
 expect(storage.removeItem).toHaveBeenCalledExactlyOnceWith(key);
});
