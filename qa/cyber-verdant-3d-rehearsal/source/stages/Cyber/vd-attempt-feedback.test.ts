import {expect,it} from "vitest";
import stock from "../../round-1100-preflight/exact-stock/game/public/data/prototype3d.json";
import {STILL_3D} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import {cp4,dashTakeoff,PumpFixture,pumpLayout} from "./pump";
import {VdAttemptFeedback} from "./vd-attempt-feedback";

function atStripe(){
 const r=new PumpFixture(pumpLayout(stock));
 Object.assign(r.position,cp4);r.step(STILL_3D);
 expect(r.recoveredAtCp4).toBe(true);
 Object.assign(r.position,dashTakeoff);
 return r;
}
it("does not recycle a sticky completed state as a new midair landing",()=>{
 const r=atStripe(),f=new VdAttemptFeedback();
 r.reachedDashEnd=true;
 const jump={...STILL_3D,z:-1,jump:true};
 f.step(r,jump,()=>r.step(jump));
 expect(r.grounded).toBe(false);
 expect(f.text(r)).toBe("");
});
it("a dash button press rejected by an existing cooldown does not count as a new dash activation",()=>{
 const r=atStripe(),f=new VdAttemptFeedback();
 r.step({...STILL_3D,x:1,dash:true}); // Active from before the attempt.
 const prev=r.dashLeft;
 const jump={...STILL_3D,x:1,jump:true,dash:true}; // The next press cannot re-activate yet.
 f.step(r,jump,()=>r.step(jump));
 expect(r.grounded).toBe(false);
 expect(r.dashLeft).toBeLessThan(prev);
 const right={...STILL_3D,x:1};
 for(let i=0;i<180&&!r.falls;i++)f.step(r,right,()=>r.step(right));
 expect(r.falls).toBe(1);
 for(let i=0;i<120&&r.respawnLeft>0;i++)f.step(r,STILL_3D,()=>r.step(STILL_3D));
 expect(f.text(r)).toBe("Đã nhảy, nhưng chưa kích hoạt Lướt trong lượt đó.");
});
