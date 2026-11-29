import {it,expect} from "vitest";
import {GreenhouseCue,WINDUP,SWEEP,RECOVERY,overStrip} from "./cue";
import {arrival,outlook,retreat} from "./greenhouse";
const inside={x:0,y:0,z:-3};
it("starts only on a grounded observation marker",()=>{
 const c=new GreenhouseCue(); c.step(arrival,true); c.step(outlook,false);
 c.step({...outlook,y:.8},true); expect(c.stage).toBe("idle");
 c.step(outlook,true); expect(c.stage).toBe("warn");expect(c.crossed).toBe(false);
});
it("has a warning before recording the harmless sweep",()=>{
 const c=new GreenhouseCue();c.step(outlook,true);
 for(let i=1;i<WINDUP;i++)c.step(inside,true);
 expect(c.stage).toBe("warn");expect(c.crossed).toBe(false);
 c.step(inside,true);expect(c.stage).toBe("sweep");expect(c.crossed).toBe(true);
 for(let i=0;i<SWEEP;i++)c.step(inside,true);
 expect(c.stage).toBe("recover");
});
it("keeps left retreat outside the strip and does not retry by passing the marker again",()=>{
 const c=new GreenhouseCue();c.step(outlook,true);
 for(let i=0;i<WINDUP+SWEEP+RECOVERY;i++)c.step(retreat,true);
 expect(c.stage).toBe("done");expect(c.crossed).toBe(false);expect(overStrip(retreat)).toBe(false);
 c.step(outlook,true);expect(c.stage).toBe("done");
 expect(new GreenhouseCue().stage).toBe("idle");
});
it("rejects overhead and outside contact",()=>{
 expect(overStrip({...inside,y:.3})).toBe(false);
 expect(overStrip({x:2,y:0,z:-3})).toBe(false);
});
