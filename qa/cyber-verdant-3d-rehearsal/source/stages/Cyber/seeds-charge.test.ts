import {expect,it} from "vitest";
import stock from "../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json";
import {PrototypeRoom,STILL_3D} from "../../round-1100-preflight/exact-stock/game/src/logic/prototype3d/room";
import {arena,draft} from "./arena";
import {BrambleClock} from "./pause-clock";
import {SeedsChargeTrial,phase2,seedPositions} from "./seeds-charge";
const conf=arena(stock),at={x:0,y:0,z:0};
const ticks=(t:SeedsChargeTrial,n:number,p=at)=>{for(let i=0;i<n;i++)t.step(p,conf.radius);};
it("signals three seeds then a separate exact warning for a four unit charge",()=>{
 const t=new SeedsChargeTrial();expect(t.start()).toBe(true);expect(t.start()).toBe(false);
 expect(seedPositions).toHaveLength(3);
 ticks(t,41);expect(t.state).toBe("seed-warn");expect(t.seedHit).toBe(false);
 ticks(t,1);expect(t.state).toBe("seed-burst");expect(t.seedHit).toBe(true);
 ticks(t,6);expect(t.state).toBe("charge-warn");
 ticks(t,29);expect(t.state).toBe("charge-warn");expect(t.chargeHit).toBe(false);
 ticks(t,1);expect(t.state).toBe("charge");expect(t.chargeZ).toBe(-4);
 ticks(t,15);expect(t.chargeZ).toBe(-.25);
 ticks(t,1);expect(t.state).toBe("done");expect(t.chargeHit).toBe(true);
});
it.each([-1,1])("stock movement can dodge both hazards from the read marker, side %d",(side)=>{
 const t=new SeedsChargeTrial(),room=new PrototypeRoom({...conf,spawn:draft.read});
 t.start();
 for(let i=0;i<120;i++){
  room.step({...STILL_3D,x:i>=12&&i<32?side:0});
  t.step(room.position,conf.radius);
 }
 expect(Math.abs(room.position.x)).toBeGreaterThan(1);
 expect(t.state).toBe("done");expect(t.seedHit||t.chargeHit).toBe(false);
 expect(room.grounded).toBe(true);expect(room.falls).toBe(0);
});
it("records low height charge contact separately from the seed circles",()=>{
 const t=new SeedsChargeTrial();t.start();ticks(t,42+6+30,{x:3,y:0,z:2});
 ticks(t,phase2.travel,{x:0,y:0,z:-2.7});
 expect(t.seedHit).toBe(false);expect(t.chargeHit).toBe(true);
});
it("both hazard checks omit positions clearly above the floor",()=>{
 const t=new SeedsChargeTrial();t.start();ticks(t,120,{...at,y:1});
 expect(t.seedHit||t.chargeHit).toBe(false);
});

it("freezes a partially moved charge, without catching up on resume",()=>{
 const t=new SeedsChargeTrial(),clock=new BrambleClock(1000/60,()=>{});
 let wall=0;const frame=(delta=17)=>clock.advance(wall+=delta,()=>t.step({...at,x:3},conf.radius));
 t.start();frame();while(clock.ticks<83)frame();
 expect(t.state).toBe("charge");
 const z=t.chargeZ;
 clock.setPaused(true);frame(3000);
 expect(t.chargeZ).toBe(z);expect(t.chargeHit).toBe(false);
 clock.setPaused(false);frame();
 expect(clock.ticks).toBe(83);expect(t.chargeZ).toBe(z);
 frame();
 expect(clock.ticks).toBe(84);expect(t.chargeZ).toBe(z!+.25);
});

it("samples only the stationary body on the first charge frame",()=>{
 const startTick=phase2.seedLead+phase2.burst+phase2.chargeLead;
 const edge=phase2.chargeFrom+phase2.chargeDepth+conf.radius;
 const distant={x:4,y:0,z:2};
 for(const [z,y,hit] of [[edge-.01,0,true],[edge+.01,0,false],[edge-.01,1,false]] as const){
  const t=new SeedsChargeTrial();t.start();ticks(t,startTick-1,distant);
  expect(t.state).toBe("charge-warn");expect(t.chargeHit).toBe(false);
  t.step({x:0,y,z},conf.radius);
  expect(t.chargeZ).toBe(phase2.chargeFrom);expect(t.chargeHit).toBe(hit);
 }
});
