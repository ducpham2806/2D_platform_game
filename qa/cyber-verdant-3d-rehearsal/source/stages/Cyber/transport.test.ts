import {it,expect} from "vitest";
import {takeEntry,stageEntry} from "./transport";
import {verdantCEntry} from "./handoff";
const storage=()=>{
 const m=new Map<string,string>();
 return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>m.set(k,v),removeItem:(k:string)=>m.delete(k)};
};
it.each([false,true])("consumes one immutable receipt and carries log %s",flag=>{
 const s=storage();
 expect(stageEntry(s,undefined)).toBe(false);expect(takeEntry(s)).toBeUndefined();
 expect(stageEntry(s,verdantCEntry(flag))).toBe(true);
 const r=takeEntry(s);
 expect(r).toEqual({room:"verdant-vc",lastCheckpoint:"vb-cp2",memoryLog1:flag});
 expect(Object.isFrozen(r)).toBe(true);
 expect(takeEntry(s)).toBeUndefined();
});
it("rejects malformed fixture fields and corrupted transient bytes, then removes them",()=>{
 const s=storage();
 s.setItem("cv-vb-vc-fixture-v1",JSON.stringify({room:"verdant-vc",lastCheckpoint:"vb-cp1",memoryLog1:"yes"}));
 expect(takeEntry(s)).toBeUndefined();
 expect(s.getItem("cv-vb-vc-fixture-v1")).toBeNull();
});
it("handles storage unavailable without pretending to transfer",()=>{
 const denied=()=>{throw Error("denied");};
 const s={getItem:denied,setItem:denied,removeItem:denied};
 expect(stageEntry(s,verdantCEntry(false))).toBe(false);expect(takeEntry(s)).toBeUndefined();
});
