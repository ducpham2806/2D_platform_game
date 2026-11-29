/// <reference types="vite/client" />
import {Box3,Mesh,MeshStandardMaterial,type Object3D} from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import paintUrl from "./art/CV_VC_Retreat_Paint.glb?url&no-inline";
import {floor,retreat} from "./greenhouse";

export const retreatPaintAnchor = {x:-3.65,y:floor.y+.007,z:.60};
export const retreatPaintYaw = Math.atan2(retreatPaintAnchor.x-retreat.x,retreatPaintAnchor.z-retreat.z);

/** Optional 3D dressing only; it must not block boot or enter room/collision data. */
export async function addOptionalRetreatPaint(
 scene:Object3D,href:string,load=(url:string)=>new GLTFLoader().loadAsync(url),
){
 if(new URL(href).searchParams.get("vcway")!=="1")return;
 try{
  const {scene:model,animations}=await load(new URL(paintUrl,href).href);
  const local=new Box3().setFromObject(model);
  if(local.isEmpty()||Math.abs(local.min.y)>.0001||Math.abs(local.max.y)>.0001||animations.length)return;
  let paint:MeshStandardMaterial|undefined, parts=0, invalid=false;
  model.traverse(o=>{
   if(!(o instanceof Mesh))return;
   parts++;
   const m=o.material;
   if(!(m instanceof MeshStandardMaterial)||m.map||m.emissiveIntensity*m.emissive.getHex()>0)invalid=true;
   else paint=m;
  });
  if(parts!==1||invalid||!paint)return;
  // The packaged paint geometry is built as a floor plane. Avoid coincident depth
  // and keep characters/deck in charge of occlusion; the scene gets no collider.
  paint.depthWrite=false;paint.polygonOffset=true;
  paint.polygonOffsetFactor=-1;paint.polygonOffsetUnits=-1;
  model.position.set(retreatPaintAnchor.x,retreatPaintAnchor.y,retreatPaintAnchor.z);
  model.rotation.y=retreatPaintYaw;
  model.name="v-c-retreat-paint";
  scene.add(model);
 }catch{/* An unavailable optional sign leaves the original V-C cues untouched. */}
}
