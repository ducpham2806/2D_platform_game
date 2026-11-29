import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial} from "three";
import {phase2} from "./seeds-charge";

const edge=phase2.chargeHalf*.82;
const near=phase2.chargeFrom-phase2.chargeDepth,far=phase2.chargeTo+phase2.chargeDepth;
const y=.115;

// A conservative, flat non-arrow pattern. All patches share one material/batch.
export function chargeWarningPattern(){
 const coords:number[]=[];
 function bar(z0:number,z1:number,width:number){
  const a=[-edge,y,z0-width],b=[-edge,y,z0+width],c=[edge,y,z1+width],d=[edge,y,z1-width];
  coords.push(...a,...b,...c,...a,...c,...d);
 }
 for(let i=0;i<7;i++){
  const n=near+.42+i*(far-near-.84)/6;
  bar(n-.16,n+.16,.043);
 }
 bar(near+.10,near+.10,.034);
 bar(far-.10,far-.10,.034);
 const geometry=new BufferGeometry();
 geometry.setAttribute("position",new Float32BufferAttribute(coords,3));
 const mesh=new Mesh(geometry,new MeshBasicMaterial({color:0xfff4e1,toneMapped:false}));
 mesh.name="bramble-charge-warning-pattern";
 mesh.visible=false;
 return mesh;
}
