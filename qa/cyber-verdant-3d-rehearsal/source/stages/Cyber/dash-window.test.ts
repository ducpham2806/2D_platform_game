import {expect,it} from "vitest";
import stock from "../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json";
import {STILL_3D} from "../../round-1100-preflight/exact-stock/game/src/logic/prototype3d/room";
import {cp4,dashTakeoff,PumpFixture,pumpLayout} from "./pump";
import {dashTrainingHint} from "./dash-window";
function attempt(dashAt:number,delay=0){
 const r=new PumpFixture(pumpLayout(stock));
 Object.assign(r.position,cp4);
 r.step(STILL_3D);
 let steps=0;
 while(r.position.z>dashTakeoff.z+.01&&steps++<60)r.step({...STILL_3D,z:-1});
 for(let i=0;i<delay;i++)r.step({...STILL_3D,z:-1});
 const trigger=dashTrainingHint(r.position,r.velocity,r.grounded,false,r.recoveredAtCp4);
 r.step({...STILL_3D,z:-1,jump:true});
 let read=-1;
 for(let i=0;i<130&&!r.reachedDashEnd&&!r.falls;i++){
  if(read<0&&dashTrainingHint(r.position,r.velocity,r.grounded,false,r.recoveredAtCp4)==="dash")read=i;
  r.step({...STILL_3D,z:-1,dash:dashAt===i||(dashAt===-2&&read===i)});
 }
 return {pass:r.reachedDashEnd,fall:r.falls,read,trigger};
}
it("scans the usable button timing for a centered lead-in and reports bounds",()=>{
 const accepted=Array.from({length:70},(_,i)=>i).filter(i=>attempt(i).pass);
 expect(accepted).toContain(26);
 expect(accepted.length).toBeGreaterThan(12);
 expect(accepted).toEqual(Array.from({length:51},(_,i)=>i));
 expect(attempt(-1).fall).toBe(1);
 expect(attempt(68).fall).toBe(1);
 console.log("PASS_WINDOW_TICKS_AFTER_JUMP",accepted.join(","));
});
it("a cue-triggered dash clears the tested ledge; missing or late dash does not",()=>{
 const read=attempt(-2);
 expect(read.trigger).toBe("jump");
 expect(read.read).toBeGreaterThan(15);
 expect(read.pass).toBe(true);expect(read.fall).toBe(0);
});
it("does not give a dash cue at entry, below the floor, or next to the stripe",()=>{
 const p={...dashTakeoff}, v={x:0,y:.5,z:-4.65};
 expect(dashTrainingHint(p,v,true,false,false)).toBeUndefined();
 expect(dashTrainingHint({...p,x:2},v,true,false,true)).toBe("align");
 expect(dashTrainingHint({...p,y:-1},v,false,false,true)).toBeUndefined();
 expect(dashTrainingHint({...p,x:2,y:1.3,z:-8},v,false,false,true)).toBeUndefined();
});
