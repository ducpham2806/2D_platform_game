import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Sphere,Vector3} from "three";
import {WINDUP} from "./cue";

const faces=6,offset=.012,center=.13,halfHeight=.163;
const reach=.117,minimum=.029;
const faceCos=Math.cos(Math.PI/faces);

export function cocoonVent(reduced:()=>boolean){
 const g=new BufferGeometry();
 const points=new Float32BufferAttribute(new Float32Array(faces*18),3);
 g.setAttribute("position",points);
 g.boundingSphere=new Sphere(new Vector3(0,center,0),.52);
 const mesh=new Mesh(g,new MeshBasicMaterial({color:0xfff0bd,toneMapped:false}));
 mesh.name="vc-cocoon-vent";
 mesh.visible=false;
 let previous=-1;
 function pose(tick:number|null){
  mesh.visible=tick!==null;
  if(tick===null)return;
  const n=reduced()?WINDUP-1:tick;
  if(n===previous)return;
  const t=n/(WINDUP-1),width=minimum+(reach-minimum)*(t*t*(3-2*t));
  let i=0;
  // Match the six tapered faces of the existing .22/.50 radius, 1.6 height body.
  for(let k=0;k<faces;k++){
   const a=(k+.5)*2*Math.PI/faces,sin=Math.sin(a),cos=Math.cos(a);
   for(const [u,y] of [[0,center+halfHeight],[-width,center],[0,center-halfHeight],
    [0,center+halfHeight],[0,center-halfHeight],[width,center]]){
    const distance=(.50-(y+.8)/1.6*.28)*faceCos+offset;
    points.setXYZ(i++,sin*distance+cos*u,y,cos*distance-sin*u);
   }
  }
  points.needsUpdate=true;
  previous=n;
 }
 return {mesh,pose};
}
