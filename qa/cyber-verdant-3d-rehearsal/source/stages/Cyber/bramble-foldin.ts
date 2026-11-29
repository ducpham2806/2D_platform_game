/// <reference types="vite/client" />
import {AnimationMixer,LoopOnce,type Object3D} from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import asset from "./art/CV_Bramble_FoldIn.glb?url&no-inline";
import {draft} from "./arena";
const step=1/60,foldTicks=8;

export function brambleFoldIn(scene:Object3D,href:string,onReady:()=>void,reduced:()=>boolean){
 const search=new URL(href).searchParams;
 let display:((tick:number|null,visible:boolean)=>boolean)|undefined;
 if(search.get("brambleread")==="1"&&search.get("foldin")==="1"&&!reduced()){
  void(async()=>{
   try{
    const {scene:model,animations}=await new GLTFLoader().loadAsync(new URL(asset,href).href);
    const clip=animations[0];
    if(animations.length!==1||!clip||clip.name!=="FoldIn"||Math.abs(clip.duration-foldTicks*step)>1e-6||
     clip.tracks.length!==6||clip.tracks.some(track=>!track.name.endsWith(".quaternion")||track.times[0]!==0))return;
    const mixer=new AnimationMixer(model),action=mixer.clipAction(clip).setLoop(LoopOnce,1);
    action.clampWhenFinished=true;
    model.name="bramble-foldin";model.position.set(draft.perch.x,draft.perch.y,draft.perch.z);
    model.visible=false;
    scene.add(model);
    let last:number|null=null;
    display=(tick,visible)=>{
     if(reduced())return model.visible=false;
     if(tick===null){if(last!==null){last=null;action.stop();}}
     else if(tick!==last){
      if(last===null||tick<last)action.reset().play();
      action.time=tick>=foldTicks?clip.duration:tick*step;
      // Sample only this model's action at the simulation pose; no shared seek
      // or incremental frame delta. A delayed import joins the current beat.
      mixer.update(0);
      last=tick;
     }
     return model.visible=visible&&tick!==null;
    };
    onReady();
   }catch{/* Optional only; reveal the static/stock fallback. */}
  })();
 }
 return (tick:number|null,visible:boolean)=>display?.(tick,visible)??false;
}
