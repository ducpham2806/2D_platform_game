import {it,expect} from "vitest";
import {BrambleClock,suppressRepeat} from "./pause-clock";
import {BrambleWaveTrial} from "./waves";
const p={x:0,y:0,z:-1};
function rig(){
 let held=0, progressed=0, wall=0;
 const clock=new BrambleClock(1000/60,()=>held=0), trial=new BrambleWaveTrial();
 trial.start();
 const tick=()=>{progressed+=held;trial.step(p,.31);};
 const raf=(t:number)=>clock.advance(t,tick);
 const frame=()=>raf(wall+=17);
 frame();
 return {clock,trial,frame,raf,skip:(ms:number)=>raf(wall+=ms),input:(v:number)=>held=v,progress:()=>progressed};
}
it("pause at warning tick 30: freezes scene state and resumes with twelve remaining steps",()=>{
 const r=rig();
 while(r.clock.ticks<30)r.frame();
 expect(r.clock.ticks).toBe(30);expect(r.trial.state).toBe("warn");
 r.clock.setPaused(true);const visual=r.clock.visualSeconds;r.skip(1800);
 expect([r.clock.ticks,r.clock.visualSeconds,r.trial.state,r.trial.bands]).toEqual([30,visual,"warn",[]]);
 r.clock.setPaused(false);r.frame();expect(r.clock.ticks).toBe(30);
 while(r.clock.ticks<41)r.frame();
 expect(r.trial.state).toBe("warn");
 r.frame();expect(r.clock.ticks).toBe(42);expect(r.trial.state).toBe("sweep");
});
it("mid-wave pause keeps band positions and contact, clears movement, and ignores stale repeats",()=>{
 const r=rig();r.input(1);
 while(r.clock.ticks<52)r.frame();
 expect(r.trial.state).toBe("sweep");
 const before=[r.clock.visualSeconds,r.trial.bands,r.trial.contact,r.progress()];
 r.clock.setPaused(true);r.skip(3000);r.skip(1300);
 expect([r.clock.visualSeconds,r.trial.bands,r.trial.contact,r.progress()]).toEqual(before);
 r.clock.setPaused(false);r.frame();expect(r.trial.bands).toEqual(before[1]);
 r.frame();expect(r.progress()).toBe(before[3]);expect(r.trial.bands).not.toEqual(before[1]);
 expect(suppressRepeat("KeyW",true)).toBe(true);expect(suppressRepeat("KeyW",false)).toBe(false);
 r.input(1);r.frame();expect(r.progress()).toBeGreaterThan(Number(before[3]));
});
