import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { Box3, Mesh } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

it.each([
 ["unrecorded",1452,"56b8d1d38b6bae7553cc4440c1c31c7a624c75ae84e41737821789512926eda0"],
 ["recorded",1475,"4f20c85ed61ad3a679b0bc2274ca1db258fd6b70cc877e8b69862498c7eb4986"],
] as const)("decodes the sealed %s art with the real Three loader at floor-fit scale",async(state,triangles,sha)=>{
 const bytes=new Uint8Array(readFileSync(new URL(`./art/CV_VB_CP2_${state}.glb`,import.meta.url)));
 expect(createHash("sha256").update(bytes).digest("hex")).toBe(sha);
 const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer,"");
 expect(animations).toHaveLength(0);
 let n=0,meshCount=0;
 scene.traverse(node=>{
  if(node instanceof Mesh){
   ++meshCount;
   n+=(node.geometry.index?.count??node.geometry.attributes.position.count)/3;
  }
 });
 const box=new Box3().setFromObject(scene);
 expect(meshCount).toBe(6);
 expect(n).toBe(triangles);
 expect(box.min.y).toBeCloseTo(-.03,4);
 expect(box.max.y).toBeCloseTo(0,4);
 expect(box.max.x-box.min.x).toBeCloseTo(1.90,2);
 expect(box.max.z-box.min.z).toBeCloseTo(1.90,2);
});
