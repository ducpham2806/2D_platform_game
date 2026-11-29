import {BufferAttribute,BufferGeometry,DynamicDrawUsage,Mesh,MeshBasicMaterial} from "three";
import {phase2,seedPositions} from "./seeds-charge";

const y=.104, exterior=.72, inset=.53, broad=.175, tips=3;
const point=(x:number,z:number,r:number,a:number)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)] as const;

// Three inward-pointing petals on each existing ring. Only painted area grows;
// the warning disc and collision footprint never change. One opaque draw.
export function brambleSeedPetals(reduced:()=>boolean){
 const vertices=new Float32Array(seedPositions.length*tips*9);
 const coords=new BufferAttribute(vertices,3).setUsage(DynamicDrawUsage);
 const geometry=new BufferGeometry().setAttribute("position",coords);
 const mesh=new Mesh(geometry,new MeshBasicMaterial({color:0x3e2a32,toneMapped:false}));
 mesh.name="bramble-seed-warning-petals";
 mesh.visible=false;
 let last=-1;
 const paint=(t:number)=>{
  const radius=exterior-(exterior-inset)*(.30+.70*t/(phase2.seedLead-1));
  let i=0;
  for(const {x,z} of seedPositions)for(let p=0;p<tips;p++){
   const a=-Math.PI/2+2*Math.PI*p/tips;
   vertices.set(point(x,z,exterior,a-broad),i);i+=3;
   vertices.set(point(x,z,radius,a),i);i+=3;
   vertices.set(point(x,z,exterior,a+broad),i);i+=3;
  }
  coords.needsUpdate=true;
  last=t;
 };
 paint(0);
 // The initial exterior is also the maximum footprint across all poses.
 geometry.computeBoundingSphere();
 return {mesh,pose(tick:number|null){
  mesh.visible=tick!==null;
  if(tick===null)return;
  const t=reduced()?phase2.seedLead-1:tick;
  if(t!==last)paint(t);
 }};
}
