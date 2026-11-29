import {BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,OctahedronGeometry} from "three";
import {draft} from "./arena";
import {breatherTicks} from "./bramble-practice";

// A freestanding hourglass silhouette above the effigy: four dark waist ribs,
// two cap diamonds, and two muted opaque sand crystals. This is not an indicator
// of an attack boundary; it is never placed on the floor or attached to Kai.
export function brambleBreatherGlass(reduced:()=>boolean){
 const mount=new Group();
 mount.name="bramble-breather-glass";
 mount.position.set(draft.perch.x,draft.perch.y+.95,draft.perch.z);
 mount.visible=false;
 const sides=[[.22,0],[0,.22],[-.22,0],[0,-.22]] as const;
 const coords:number[]=[];
 for(const y of [0,.54]){
  for(let i=0;i<4;i++){
   const [x,z]=sides[i],[nx,nz]=sides[(i+1)%4];
   coords.push(0,y,0,x,y,z,nx,y,nz);
  }
 }
 for(const [x,z] of sides){
  const tangent=[-z*.15,x*.15];
  const l=[x-tangent[0],0,z-tangent[1]],r=[x+tangent[0],0,z+tangent[1]];
  const lo=[x*.33-tangent[0],.27,z*.33-tangent[1]],hi=[x*.33+tangent[0],.27,z*.33+tangent[1]];
  const ul=[l[0],.54,l[2]],ur=[r[0],.54,r[2]];
  coords.push(...l,...r,...hi,...l,...hi,...lo,...lo,...hi,...ur,...lo,...ur,...ul);
 }
 const cage=new Mesh(new BufferGeometry().setAttribute("position",new Float32BufferAttribute(coords,3)),
  new MeshBasicMaterial({color:0x546e69,toneMapped:false,side:DoubleSide}));
 cage.name="bramble-breather-glass-cage";
 const gem=new OctahedronGeometry(1);
 const sand=new MeshBasicMaterial({color:0xb9e2d1,toneMapped:false});
 const upper=new Mesh(gem,sand),lower=new Mesh(gem,sand);
 upper.name="bramble-breather-sand-upper";lower.name="bramble-breather-sand-lower";
 mount.add(cage,upper,lower);
 function fill(part:Mesh,half:number,y:number){
  part.visible=half>.0001;
  part.position.y=y;
  part.scale.set(.092,Math.max(.0001,half),.092);
 }
 return {mount,pose(left:number|null){
  mount.visible=left!==null;
  if(left===null)return;
  const ratio=reduced() ? .5 : left/breatherTicks;
  const top=.105*ratio,bottom=.105*(1-ratio);
  fill(upper,top,.29+top);
  fill(lower,bottom,.04+bottom);
 }};
}
