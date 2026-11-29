const brambleBoolean=[
 "brambleread","foldin","seedfocus","seedfeedback","chargepattern","chargelaunch","seedburst","chargebrace",
] as const;
const vcBoolean=["debug","vcway",...brambleBoolean,"vcvent","vcpause"] as const;

// Presentation options live on the URL only. Never attach options to CP2/CP3
// tickets, pass unrelated parameters or let a parameter pick the destination.
export function rehearsalTarget(currentHref:string,next:"greenhouse"|"bramble"){
 const current=new URL(currentHref);
 const target=new URL(`./${next}.html`,current);
 const flags=current.searchParams;
 for(const name of next==="greenhouse"?vcBoolean:brambleBoolean){
  if(flags.get(name)==="1")target.searchParams.set(name,"1");
 }
 if(flags.get("chargebrace")==="1"&&flags.get("bracehud")==="1")target.searchParams.set("bracehud","1");
 if(flags.get("seedpetals")==="1")target.searchParams.set("seedpetals","1");
 if(flags.get("breatherglass")==="1"){
  target.searchParams.set("breatherglass","1");
  const anchor=flags.get("breatheranchor");
  if(anchor==="1"||anchor==="2")target.searchParams.set("breatheranchor",anchor);
 }
 return target;
}
