/// <reference types="vite/client" />
import {Mesh,Vector3,type Object3D} from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import url from "./art/CV_Bramble_Folded_Bud.glb?url&no-inline";
import {brambleFoldIn} from "./bramble-foldin";
import {draft} from "./arena";
const radius=.75;

/** Replaces only the visual placeholder on the old perch; never enters physics. */
export function brambleBudArt(
 scene:Object3D,stockEffigy:Object3D,href:string,load=(src:string)=>new GLTFLoader().loadAsync(src),
){
 let bud:Object3D|undefined,tick:number|null=null,recovering=false;
 const reduce=typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):undefined;
 const draw=()=>{
  const animated=fold(tick,recovering);
  if(bud)bud.visible=!animated&&recovering;
  stockEffigy.visible=!animated&&(!bud||!recovering);
 };
 const fold=brambleFoldIn(scene,href,draw,()=>reduce?.matches===true);
 if(new URL(href).searchParams.get("brambleread")==="1"){
  void (async()=>{
   try{
    const {scene:model,animations}=await load(new URL(url,href).href);
    if(animations.length)return;
    let geometryCount=0,outOfBounds=false;
    const vertex=new Vector3();
    model.updateMatrixWorld(true);
    model.traverse(node=>{
     if(!(node instanceof Mesh))return;
     geometryCount++;
     const pos=node.geometry.getAttribute("position");
     for(let i=0;i<pos.count;i++)if(vertex.fromBufferAttribute(pos,i).applyMatrix4(node.matrixWorld).length()>radius)outOfBounds=true;
    });
    if(!geometryCount||outOfBounds)return;
    model.position.set(draft.perch.x,draft.perch.y,draft.perch.z);model.name="bramble-folded-bud";
    bud=model;scene.add(bud);draw();
   }catch{/* Keep the old visual, status text and playable room. */}
  })();
 }
 return {setFrame(recoveryTick:number|null,visible:boolean){tick=recoveryTick;recovering=visible;draw();}};
}
