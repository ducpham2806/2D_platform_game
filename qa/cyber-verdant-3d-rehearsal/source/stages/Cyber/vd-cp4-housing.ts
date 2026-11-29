/// <reference types="vite/client" />
import {Box3,Mesh,MeshStandardMaterial,type Object3D} from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import housingUrl from "./art/VD-CP4-Housing.glb?url&no-inline";
import {cp4,cp4Floor} from "./pump";

export const cp4HousingAnchor={x:-1.96,y:0,z:-6.12};
export async function addOptionalCp4Housing(
 scene:Object3D,href:string,load=(url:string)=>new GLTFLoader().loadAsync(url),
){
 if(new URL(href).searchParams.get("cp4housing")!=="1")return false;
 try{
  const {scene:model,animations}=await load(new URL(housingUrl,href).href);
  let meshes=0,triangles=0,valid=true;
  model.traverse(node=>{
   if(!(node instanceof Mesh))return;
   meshes++;
   triangles+=(node.geometry.index?.count??node.geometry.getAttribute("position")?.count??0)/3;
   const mat=node.material;
   if(!(mat instanceof MeshStandardMaterial)||mat.emissiveIntensity*mat.emissive.getHex()!==0)valid=false;
  });
  if(meshes!==1||triangles!==542||!valid||animations.length)return false;
  model.position.set(cp4HousingAnchor.x,cp4HousingAnchor.y,cp4HousingAnchor.z);
  const {min,max}=new Box3().setFromObject(model,true);
  if(![...min.toArray(),...max.toArray()].every(Number.isFinite))return false;
  if(Math.abs(min.y-cp4Floor.y)>.001||max.y-cp4Floor.y>.5||max.x>=cp4.x-1.45||
    min.x<=cp4Floor.x-cp4Floor.width/2||min.z<=cp4Floor.z-cp4Floor.depth/2||
    max.z>=cp4Floor.z+cp4Floor.depth/2)return false;
  model.name="vd-cp4-housing";
  scene.add(model);
  return true;
 }catch{return false;} // Ring always stays and remains authoritative.
}
