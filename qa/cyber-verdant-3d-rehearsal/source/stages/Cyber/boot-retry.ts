// Only invoke on initial boot failure. This module intentionally never accesses
// the one-use tickets: a new page load may consume one only after its first draw.
export function showBootRetry(message:string,error:unknown):void{
 const retry=document.getElementById("retry-boot") as HTMLButtonElement;
 retry.onclick=()=>location.reload();
 retry.hidden=false;
 document.getElementById("status")!.textContent=message+" Hãy thử mở lại trong tab này.";
 console.warn("[Verdant fixture] initial room boot failed",error);
}
