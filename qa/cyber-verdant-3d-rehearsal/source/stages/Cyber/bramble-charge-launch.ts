import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Sphere,Vector3} from "three";
import {phase2} from "./seeds-charge";

const ticks=6,halfRib=.057;
const halfDepth=phase2.chargeDepth*.71;
const surface=.133; // relative to the block center, slightly above its .125m upper face
const base=phase2.chargeHalf*.22,spread=phase2.chargeHalf*.46;

// Cosmetic top ribs only; this batch is attached beneath the existing block.
export function chargeLaunchRibs(reduced:()=>boolean){
 const geometry=new BufferGeometry();
 const points=new Float32BufferAttribute(new Float32Array(36),3);
 geometry.setAttribute("position",points);
 geometry.boundingSphere=new Sphere(new Vector3(0,surface,0),Math.hypot(base+spread+halfRib,halfDepth));
 const mesh=new Mesh(geometry,new MeshBasicMaterial({color:0xffe4b4,toneMapped:false}));
 mesh.name="bramble-charge-launch-ribs";
 mesh.visible=false;
 let last=-1;
 function pose(tick:number|null){
  if(tick===null||tick>=ticks||reduced()){mesh.visible=false;return;}
  mesh.visible=true;
  if(last===tick)return;
  const u=tick/(ticks-1),e=1-(1-u)*(1-u),radius=base+e*spread;
  let i=0;
  for(const center of [-radius,radius]){
   const x0=center-halfRib,x1=center+halfRib;
   for(const [x,z] of [[x0,-halfDepth],[x0,halfDepth],[x1,halfDepth],[x0,-halfDepth],[x1,halfDepth],[x1,-halfDepth]])
    points.setXYZ(i++,x,surface,z);
  }
  points.needsUpdate=true;
  last=tick;
 }
 return {mesh,pose};
}
