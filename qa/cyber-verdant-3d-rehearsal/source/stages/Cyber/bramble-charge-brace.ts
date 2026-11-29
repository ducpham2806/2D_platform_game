import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,MeshBasicMaterial,Sphere,Vector3} from "three";
import {phase2} from "./seeds-charge";

// Low opaque "braces" mark the existing start of the swept block, not a new hazard.
// One draw batch. Mirrored geometry, shaped rather than dependent on the pink color.
export function chargeWarningBrace(reduced:()=>boolean){
 const geometry=new BufferGeometry();
 const points=new Float32BufferAttribute(new Float32Array(72),3);
 geometry.setAttribute("position",points);
 geometry.boundingSphere=new Sphere(new Vector3(0,.24,phase2.chargeFrom),Math.hypot(phase2.chargeHalf,.24,phase2.chargeDepth));
 const mesh=new Mesh(geometry,new MeshBasicMaterial({color:0xffead0,side:DoubleSide,toneMapped:false}));
 mesh.name="bramble-charge-warning-brace";
 mesh.visible=false;
 let last=-1;
 function pose(tick:number|null){
  if(tick===null||tick<0||tick>=phase2.chargeLead){mesh.visible=false;last=-1;return;}
  const next=reduced()?(last<0?12:last):tick;
  mesh.visible=true;
  if(last===next)return;
  last=next;
  const u=next/(phase2.chargeLead-1);
  let i=0;
  for(const side of [-1,1])for(const depth of [-1,1]){
   const x=side*phase2.chargeHalf*(.84-.11*u),z=phase2.chargeFrom+depth*phase2.chargeDepth*.64;
   const inside=x-side*.12, height=.245+.14*u;
   const a=[x,.128,z-.056],b=[x,.128,z+.056],c=[inside,height,z+.047],d=[inside,height,z-.047];
   for(const q of [a,b,c,a,c,d])points.setXYZ(i++,q[0],q[1],q[2]);
  }
  points.needsUpdate=true;
 }
 return {mesh,pose};
}
