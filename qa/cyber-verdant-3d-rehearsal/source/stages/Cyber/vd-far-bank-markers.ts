import {BoxGeometry,DoubleSide,Group,Mesh,MeshBasicMaterial,Shape,ShapeGeometry} from "three";
import {dashEnd,dashFarBank} from "./pump";

export const bankStampTicks=18;
export function farBankMarkers(reduced:()=>boolean){
 const root=new Group();
 root.name="vd-far-bank-markers";
 root.visible=false;
 const body=new BoxGeometry(.22,.58,.22),bevel=new BoxGeometry(.35,.10,.31);
 const frameMat=new MeshBasicMaterial({color:0x3d706c,toneMapped:false});
 const topMat=new MeshBasicMaterial({color:0xb6efc9,toneMapped:false});
 const near=dashFarBank.z+dashFarBank.depth/2-.28;
 for(const side of [-1,1]){
  const post=new Group();
  post.name=side<0?"vd-far-bank-left":"vd-far-bank-right";
  post.position.set(dashFarBank.x+side*(dashFarBank.width/2-.48),dashFarBank.y,near);
  const stem=new Mesh(body,frameMat),cap=new Mesh(bevel,topMat);
  stem.position.y=.29;cap.position.y=.59;
  cap.rotation.y=Math.PI/4;
  post.add(stem,cap);root.add(post);
 }
 const check=new Shape();
 check.moveTo(-.35,-.03);check.lineTo(-.26,.05);check.lineTo(-.09,-.09);
 check.lineTo(.24,.25);check.lineTo(.34,.15);check.lineTo(-.08,-.26);check.closePath();
 const stampMaterial=new MeshBasicMaterial({color:0xd8ffbe,side:DoubleSide,transparent:true,depthWrite:false,toneMapped:false});
 const stamp=new Mesh(new ShapeGeometry(check),stampMaterial);
 stamp.name="vd-landing-stamp";
 stamp.rotation.x=-Math.PI/2;stamp.position.set(dashEnd.x,dashEnd.y+.057,dashEnd.z-.19);
 stamp.visible=false;root.add(stamp);
 let startAt:number|undefined;
 return {root,pose(hasCp4:boolean,success:boolean,elapsed:number,stepSec:number){
  root.visible=hasCp4;
  if(!hasCp4||!success){startAt=undefined;stamp.visible=false;return;}
  startAt??=elapsed;
  const ticks=Math.round((elapsed-startAt)/stepSec);
  stamp.visible=ticks<bankStampTicks;
  if(!stamp.visible)return;
  const staticPose=reduced();
  const scale=staticPose?1:.76+.24*Math.min(1,ticks/6);
  stamp.scale.setScalar(scale);
  stampMaterial.opacity=staticPose?1:Math.min(1,(bankStampTicks-ticks)/9);
 }};
}
