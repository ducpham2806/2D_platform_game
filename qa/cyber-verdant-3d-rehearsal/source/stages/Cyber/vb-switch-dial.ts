import {CylinderGeometry,DoubleSide,Group,Mesh,MeshBasicMaterial,OctahedronGeometry,Shape,ShapeGeometry} from "three";
import {gates,type Lane} from "./layout";

const turnTicks=10;
const centered=(x:number,z:number,lane:Lane)=>{
 const {min,max}=gates[lane];
 return Math.atan2((min.x+max.x)/2-x,(min.z+max.z)/2-z);
};
export function switchDial(x:number,y:number,z:number,reduced:()=>boolean){
 const root=new Group();
 root.name="vb-switch-dial";
 root.position.set(x,y,z);root.visible=false;
 const rim=new Mesh(new CylinderGeometry(.42,.37,.075,8),new MeshBasicMaterial({color:0x1d4948,toneMapped:false}));
 const signal=new MeshBasicMaterial({color:0xe0e8b3,side:DoubleSide,toneMapped:false});
 const neutral=new Mesh(new OctahedronGeometry(.105),signal);
 neutral.name="vb-switch-neutral";neutral.position.y=.12;
 const direction=new Shape();
 direction.moveTo(-.063,-.27);direction.lineTo(.063,-.27);direction.lineTo(.063,.10);
 direction.lineTo(.17,.10);direction.lineTo(0,.32);direction.lineTo(-.17,.10);
 direction.lineTo(-.063,.10);direction.closePath();
 const pointer=new Group();
 pointer.name="vb-switch-pointer";pointer.position.y=.048;
 const arrow=new Mesh(new ShapeGeometry(direction),signal);
 arrow.rotation.x=Math.PI/2; // local +Z forward, independent of dial yaw
 pointer.add(arrow);root.add(rim,neutral,pointer);
 let selected:Lane|undefined,lastNear=false,from=Math.PI,target=Math.PI,tick=turnTicks;
 return {root,pose(near:boolean,lane:Lane|undefined,steps:number){
  root.visible=near;
  neutral.visible=lane===undefined;pointer.visible=lane!==undefined;
  if(!near){lastNear=false;if(!lane)selected=undefined;return;}
  if(!lane){selected=undefined;lastNear=true;return;}
  const wanted=centered(x,z,lane);
  if(!lastNear){from=target=wanted;tick=turnTicks;}
  else if(lane!==selected){
   from=selected===undefined?Math.PI:pointer.rotation.y;
   target=from+Math.atan2(Math.sin(wanted-from),Math.cos(wanted-from));
   tick=0;
  }
  tick=reduced()?turnTicks:Math.min(turnTicks,tick+steps);
  pointer.rotation.y=from+(target-from)*tick/turnTicks;
  selected=lane;lastNear=true;
 }};
}
