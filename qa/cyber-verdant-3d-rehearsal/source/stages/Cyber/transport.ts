import {departWithTicket} from "./departure";
import {verdantCEntry,type VerdantCEntry} from "./handoff";
type Slot=Pick<Storage,"setItem"|"getItem"|"removeItem">;
const KEY="cv-vb-vc-fixture-v1";
export function stageEntry(storage:Slot,record:VerdantCEntry|undefined) {
 if(!record)return false;
 try{storage.setItem(KEY,JSON.stringify(record));return true;}catch{return false;}
}
export function departVerdantC(s:Slot,value:VerdantCEntry|undefined,assign:()=>void){
 return departWithTicket(s,KEY,value,assign);
}
export function takeEntry(storage:Slot):VerdantCEntry|undefined {
 try{
  const raw=storage.getItem(KEY);
  if(raw===null)return undefined;
  storage.removeItem(KEY);
  const d=JSON.parse(raw);
  if(!d||d.room!=="verdant-vc"||d.lastCheckpoint!=="vb-cp2"||typeof d.memoryLog1!=="boolean")return undefined;
  return verdantCEntry(d.memoryLog1);
 }catch{return undefined;}
}
