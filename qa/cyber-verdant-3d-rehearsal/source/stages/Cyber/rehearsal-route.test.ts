import {expect,it} from "vitest";
import {rehearsalTarget} from "./rehearsal-route";
const source="https://fixture.test/nearby/subdir/index.html?";
const hops=(query:string)=>{
 const vc=rehearsalTarget(source+query,"greenhouse");
 const bramble=rehearsalTarget(vc.href,"bramble");
 return [vc,bramble] as const;
};
it.each(["1","2"])("keeps requested appearance options on both doors with anchor %s",anchor=>{
 const [vc,bramble]=hops("seedpetals=1&breatherglass=1&breatheranchor="+anchor+"&vcway=1&vcvent=1&vcpause=1&debug=1&cp2art=1&junk=1#fragment");
 expect(vc.href).toBe("https://fixture.test/nearby/subdir/greenhouse.html?debug=1&vcway=1&vcvent=1&vcpause=1&seedpetals=1&breatherglass=1&breatheranchor="+anchor);
 expect(bramble.href).toBe("https://fixture.test/nearby/subdir/bramble.html?seedpetals=1&breatherglass=1&breatheranchor="+anchor);
});
it.each([
 ["breatheranchor=2",""],
 ["seedpetals=1&breatheranchor=1","?seedpetals=1"],
 ["breatherglass=1&breatheranchor=3","?breatherglass=1"],
 ["breatherglass=0&breatheranchor=2&seedpetals=2",""],
 ["breatherglass=1&breatheranchor=2&seedpetals=0","?breatherglass=1&breatheranchor=2"],
 ["",""],
])("does not add or broaden presentation flags: %s",(q,expected)=>{
 for(const target of hops(q))expect(target.search).toBe(expected);
});

it("preserves explicit seed burst opt-in from either door while declining other values",()=>{
 for(const step of hops("seedburst=1&junk=1#not-forwards"))expect(step.search).toBe("?seedburst=1");
 for(const step of hops("seedburst=2"))expect(step.search).toBe("");
 expect(rehearsalTarget("https://fixture.test/nearby/subdir/greenhouse.html?seedburst=1","bramble").search).toBe("?seedburst=1");
});

it("carries only explicitly enabled charge braces, with local rehearsal routes intact",()=>{
 for(const step of hops("chargebrace=1&junk=1#stage"))expect(step.search).toBe("?chargebrace=1");
 for(const value of ["0","2","true","1x"])for(const step of hops("chargebrace="+value))expect(step.search).toBe("");
});

it("preserves the compact HUD companion only with the opt-in brace on both doors",()=>{
 for(const step of hops("bracehud=1&chargebrace=1&unexpected=1#ignored"))expect(step.search).toBe("?chargebrace=1&bracehud=1");
 for(const step of hops("bracehud=1&chargebrace=2"))expect(step.search).toBe("");
 for(const step of hops("bracehud=2&chargebrace=1"))expect(step.search).toBe("?chargebrace=1");
});
