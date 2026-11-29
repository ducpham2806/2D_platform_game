import {BufferAttribute,BufferGeometry,DynamicDrawUsage,Mesh,MeshBasicMaterial,Sphere,Vector3} from "three";
import {phase2,seedPositions} from "./seeds-charge";

const shardCount=4, trianglesPerShard=4;

// One opaque 3D draw: short rose-copper husks lift inside the authored hit disks.
// No fullscreen flash or fading. The original disks remain the boundary cue.
export function brambleSeedBurst(reduced:()=>boolean){
 const vertices=new Float32Array(seedPositions.length*shardCount*trianglesPerShard*9);
 const coords=new BufferAttribute(vertices,3).setUsage(DynamicDrawUsage);
 const geometry=new BufferGeometry().setAttribute("position",coords);
 // Generated poses are bounded by radius .65 per seed and height .50.
 geometry.boundingSphere=new Sphere(new Vector3(0,.25,0),3.25);
 const mesh=new Mesh(geometry,new MeshBasicMaterial({color:0xffd7ad,toneMapped:false}));
 mesh.name="bramble-seed-burst-husks";
 mesh.visible=false;
 let last=-1;
 return {mesh,pose(tick:number|null){
  mesh.visible=tick!==null;
  if(tick===null)return;
  const t=reduced()?2:tick;
  if(t===last)return;
  last=t;
  const u=t/(phase2.burst-1);
  const r=.21+.31*u, peak=.48-.20*u;
  let i=0;
  for(const {x,z} of seedPositions)for(let k=0;k<shardCount;k++){
   const a=Math.PI/4+k*Math.PI/2,dx=Math.cos(a),dz=Math.sin(a);
   // Triangle base with a narrow peak lifted in the radial direction.
   const ax=x+r*dx-.065*dz, az=z+r*dz+.065*dx;
   const bx=x+r*dx+.065*dz, bz=z+r*dz-.065*dx;
   const cx=x+(r-.10)*dx, cz=z+(r-.10)*dz;
   const tx=x+(r+.095)*dx, tz=z+(r+.095)*dz;
   vertices.set([
    ax,.113,az,bx,.113,bz,tx,peak,tz,
    bx,.113,bz,cx,.113,cz,tx,peak,tz,
    cx,.113,cz,ax,.113,az,tx,peak,tz,
    ax,.113,az,cx,.113,cz,bx,.113,bz,
   ],i);
   i+=trianglesPerShard*9;
  }
  coords.needsUpdate=true;
 }};
}
