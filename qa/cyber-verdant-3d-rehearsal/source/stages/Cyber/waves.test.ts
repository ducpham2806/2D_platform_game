import {readFileSync} from "node:fs";
import {it,expect} from "vitest";
import {PrototypeRoom,STILL_3D} from "../../round-1100-preflight/exact-stock/game/src/logic/prototype3d/room";
import {arena,draft} from "./arena";
import {BrambleWaveTrial,wave} from "./waves";
const c=arena(JSON.parse(readFileSync(new URL("../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json",import.meta.url),"utf8")));
it("starts warning, then sends two symmetric ground waves from the middle, and then ends",()=>{
 const w=new BrambleWaveTrial(); const p={x:0,y:0,z:2};
 expect(w.start()).toBe(true);expect(w.start()).toBe(false);
 for(let i=0;i<draft.leadTicks-1;i++)w.step(p,c.radius);
 expect(w.state).toBe("warn");expect(w.bands).toEqual([]);
 w.step(p,c.radius);expect(w.state).toBe("sweep");
 for(let i=0;i<9;i++)w.step(p,c.radius);
 expect(w.bands[0]).toBeLessThan(0);expect(w.bands[0]).toBe(-w.bands[1]);
 for(let i=0;i<wave.duration+wave.returnTicks;i++)w.step(p,c.radius);
 expect(w.state).toBe("done");expect(w.contact).toBe(false);
 expect(w.start()).toBe(false);
});
it("counts touching when standing in the path but does not affect stock falls or progress",()=>{
 const room=new PrototypeRoom({...c,spawn:draft.read});
 const w=new BrambleWaveTrial();w.start();
 for(let i=0;i<130;i++){room.step(STILL_3D);w.step(room.position,c.radius);}
 expect(w.contact).toBe(true);expect(room.position).toEqual(draft.read);expect(room.falls).toBe(0);expect(room.finished).toBe(false);
});
it("a delayed walk back escapes any wave with stock physics, without jumping or dashing",()=>{
 const room=new PrototypeRoom({...c,spawn:draft.read});
 const w=new BrambleWaveTrial();w.start();
 for(let i=0;i<130;i++){
  room.step({...STILL_3D,z:i>=12&&i<42?1:0});w.step(room.position,c.radius);
 }
 expect(room.position.z).toBeGreaterThan(draft.maxZ+c.radius);
 expect(room.falls).toBe(0);expect(w.contact).toBe(false);expect(room.grounded).toBe(true);
});
it("does not count an overhead position or a point outside the depth of the floor cue",()=>{
 const w=new BrambleWaveTrial();w.start();
 for(let i=0;i<draft.leadTicks+wave.duration;i++)w.step({x:0,y:1,z:-1},c.radius);
 expect(w.contact).toBe(false);
});
