import {expect,it,vi} from "vitest";
import {departWithTicket} from "./departure";
const key="ticket",entry={room:"fixture"};
const store=(raw:string|null=null)=>{
 const m=new Map<string,string>([["unrelated","unchanged"]]);
 if(raw!==null)m.set(key,raw);
 return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);},removeItem:(k:string)=>{m.delete(k);}};
};
it.each([null,'  {"older" : 1} ','malformed old bytes\u0000'])("restores exact previous bytes after assign throws: %s",old=>{
 const s=store(old);
 const go=vi.fn(()=>{expect(s.getItem(key)).toBe(JSON.stringify(entry));throw Error("blocked");});
 expect(departWithTicket(s,key,entry,go)).toBe("blocked");
 expect(go).toHaveBeenCalledOnce();
 expect(s.getItem(key)).toBe(old);
 expect(s.getItem("unrelated")).toBe("unchanged");
 expect(departWithTicket(s,key,entry,()=>{})).toBe("queued");
 expect(s.getItem(key)).toBe(JSON.stringify(entry));
});
it.each(["getItem","setItem"] as const)("does not navigate if storage %s throws",method=>{
 const s=store("old");
 const read=s.getItem;
 s[method]=()=>{throw Error("denied");};
 const go=vi.fn();
 expect(departWithTicket(s,key,entry,go)).toBe("storage");
 expect(go).not.toHaveBeenCalled();
 expect(read(key)).toBe("old");
});
it("preserves bytes changed while navigation was being attempted",()=>{
 const s=store("older");
 expect(departWithTicket(s,key,entry,()=>{s.setItem(key,"replacement");throw Error("blocked");})).toBe("rollback");
 expect(s.getItem(key)).toBe("replacement");
});
it("says rollback failed instead of claiming restoration if removing is denied",()=>{
 const s=store();
 s.removeItem=()=>{throw Error("denied");};
 expect(departWithTicket(s,key,entry,()=>{throw Error("blocked");})).toBe("rollback");
 expect(s.getItem(key)).toBe(JSON.stringify(entry));
});
it("does not mint a ticket for a missing checkpoint",()=>{
 const s=store();
 const go=vi.fn();
 expect(departWithTicket(s,key,undefined,go)).toBe("blocked");
 expect(s.getItem(key)).toBeNull();
 expect(go).not.toHaveBeenCalled();
});
