import {BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial} from "three";
import {bridge,entryBank} from "./pump";

function makeMark(name:string,coords:number[],color:number){
 const geom=new BufferGeometry().setAttribute("position",new Float32BufferAttribute(coords,3));
 const mesh=new Mesh(geom,new MeshBasicMaterial({color,side:DoubleSide,toneMapped:false}));
 mesh.name=name;return mesh;
}
function quad(out:number[],y:number,points:readonly (readonly [number,number])[]){
 for(const i of [0,1,2,0,2,3]){const [x,z]=points[i];out.push(x,y,z);}
}
export function entryForkMarks(){
 // Two narrow center chevrons say "launch"; five rectangular right
 // treads say "keep walking". All vertices live inside their real shelves.
 const entryEdge=entryBank.z-entryBank.depth/2;
 const arrows:number[]=[],treads:number[]=[];
 const y=entryBank.y+.047;
 for(const front of [entryEdge+.19,entryEdge+.50]){
  quad(arrows,y,[[-.62,front+.22],[0,front], [0,front+.105],[-.62,front+.325]]);
  quad(arrows,y,[[0,front],[.62,front+.22],[.62,front+.325],[0,front+.105]]);
 }
 const padHalf=.08;
 for(let i=0;i<5;i++){
  const z=bridge.z+(i-2)*.39,x=bridge.x;
  quad(treads,bridge.y+.054,[[x-.29,z-padHalf],[x+.29,z-padHalf],[x+.29,z+padHalf],[x-.29,z+padHalf]]);
 }
 const root=new Group();root.name="vd-entry-fork";
 root.add(makeMark("vd-entry-jump-chevrons",arrows,0xeac48f),makeMark("vd-entry-dry-treads",treads,0xa4dad3));
 return root;
}
