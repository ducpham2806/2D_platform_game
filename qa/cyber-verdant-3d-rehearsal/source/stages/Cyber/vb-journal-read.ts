import {BoxGeometry,Group,Mesh,MeshBasicMaterial} from "three";
import {log} from "./layout";

export const journalReadTicks=24;
export function journalReadFx(reduced:()=>boolean){
 const root=new Group();
 root.name="vb-journal-read-fx";root.position.set(log.x,log.y,log.z);
 const base=new Mesh(new BoxGeometry(.58,.05,.42),new MeshBasicMaterial({color:0x416666,toneMapped:false}));
 base.name="vb-journal-plinth";base.position.y=.027;root.add(base);
 const trim=new MeshBasicMaterial({color:0xc9a96f,toneMapped:false});
 for(const n of [-1,1]){
  const rail=new Mesh(new BoxGeometry(.055,.026,.38),trim);rail.position.set(n*.248,.056,0);root.add(rail);
 }
 const page=new Group();
 page.name="vb-journal-read-page";page.visible=false;
 const body=new Mesh(new BoxGeometry(.37,.029,.28),new MeshBasicMaterial({color:0x344f57,transparent:true,toneMapped:false}));
 const mark=new MeshBasicMaterial({color:0xe8efbd,transparent:true,toneMapped:false});
 page.add(body);
 for(const [i,w] of [.23,.23,.15].entries()){
  const line=new Mesh(new BoxGeometry(w,.014,.024),mark);line.position.set((w-.23)/2,.022,-.075+i*.075);page.add(line);
 }
 root.add(page);
 let first:number|undefined;
 return {root,pose(collected:boolean,tick:number){
  if(!collected){first=undefined;page.visible=false;return;}
  first??=tick;
  const elapsed=tick-first;
  page.visible=elapsed<journalReadTicks;
  if(!page.visible)return;
  const low=reduced();
  const rise=low ? .30 : .10+.37*Math.min(elapsed/12,1);
  page.position.y=rise;
  page.rotation.y=low?0:.40*Math.min(elapsed/12,1);
  body.material.opacity=mark.opacity=low?1:Math.min(1,(journalReadTicks-elapsed)/8);
 }};
}
