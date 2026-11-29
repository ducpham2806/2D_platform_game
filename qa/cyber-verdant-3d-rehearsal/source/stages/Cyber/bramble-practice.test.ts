import {expect,it} from "vitest";
import stock from "../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json";
import {PrototypeRoom,STILL_3D} from "../../round-1100-preflight/exact-stock/game/src/logic/prototype3d/room";
import {arena,draft} from "./arena";
import {wave} from "./waves";
import {BramblePractice,breatherTicks} from "./bramble-practice";
import {BrambleClock} from "./pause-clock";
const a=arena(stock),p=draft.read,first=draft.leadTicks+wave.duration+wave.returnTicks;
function tick(t:BramblePractice,num:number){for(let i=0;i<num;i++)t.step(p,a.radius);}
it("keeps the wave result and delays the three rings exactly 48 quiet ticks",()=>{
 const t=new BramblePractice();expect(t.start("both")).toBe(true);expect(t.start("seeds")).toBe(false);
 tick(t,first);expect([t.stage,t.gapLeft,t.phase2.state,t.wave.contact]).toEqual(["breather",48,"ready",true]);
 tick(t,breatherTicks-1);expect(t.phase2.state).toBe("ready");
 tick(t,1);expect(t.stage).toBe("seeds");expect(t.phase2.state).toBe("seed-warn");
 tick(t,100);expect(t.stage).toBe("complete");
 expect([t.wave.contact,t.phase2.seedHit,t.phase2.chargeHit]).toEqual([true,true,true]);
});
it("restarts either isolated phase without stale contacts",()=>{
 const t=new BramblePractice();t.start("both");tick(t,400);
 expect(t.wave.contact).toBe(true);
 t.start("seeds");expect(t.wave.state).toBe("ready");expect(t.wave.contact).toBe(false);
 tick(t,200);expect(t.stage).toBe("complete");
 t.start("waves");tick(t,200);expect(t.stage).toBe("complete");expect(t.phase2.state).toBe("ready");
});
it("runs both waves and seeds with one stock room and no teleport or damage",()=>{
 const t=new BramblePractice(),room=new PrototypeRoom({...a,spawn:p});
 t.start("both");
 for(let i=0;i<300;i++){
  room.step({...STILL_3D,z:i>=12&&i<34?1:0});
  t.step(room.position,a.radius);
 }
 expect(t.stage).toBe("complete");
 expect(room.position.z).toBeGreaterThan(draft.maxZ+a.radius);expect(room.falls).toBe(0);
 expect([t.wave.contact,t.phase2.seedHit,t.phase2.chargeHit]).toEqual([false,false,false]);
 expect(room.finished).toBe(false);
});
it("does not advance the breather from wall time while paused",()=>{
 const t=new BramblePractice(),clock=new BrambleClock(1000/60,()=>{});
 let now=0;const frame=(ms=17)=>clock.advance(now+=ms,()=>t.step(p,a.radius));
 t.start("both");while(clock.ticks<first+8)frame();
 expect(t.gapLeft).toBe(40);
 clock.setPaused(true);frame(3000);expect(t.gapLeft).toBe(40);
 clock.setPaused(false);frame();expect(t.gapLeft).toBe(40);
 frame();expect(t.gapLeft).toBe(39);
});
