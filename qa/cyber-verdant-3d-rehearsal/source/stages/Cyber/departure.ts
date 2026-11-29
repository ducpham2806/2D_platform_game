type Slot=Pick<Storage,"setItem"|"getItem"|"removeItem">;
export type DepartureResult="queued"|"blocked"|"storage"|"rollback";

// Both fixture hops are synchronous at the storage/navigation boundary. Queue
// before calling assign so the next page can read. A synchronous assign failure
// must not overwrite a previous ticket or grant a ticket for a failed departure.
export function departWithTicket(storage:Slot,key:string,entry:object|undefined,assign:()=>void):DepartureResult{
 if(!entry)return "blocked";
 let previous:string|null;
 let provisional:string;
 try{
  previous=storage.getItem(key);
  provisional=JSON.stringify(entry);
  storage.setItem(key,provisional);
 }catch{return "storage";}
 try{
  assign();
  return "queued";
 }catch{
  try{
   if(storage.getItem(key)!==provisional)return "rollback";
   if(previous===null)storage.removeItem(key);
   else storage.setItem(key,previous);
   return "blocked";
  }catch{return "rollback";}
 }
}
