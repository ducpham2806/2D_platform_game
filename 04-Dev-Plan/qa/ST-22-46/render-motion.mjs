import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";

const [gamePath, input, output] = process.argv.slice(2);
assert.ok(
  gamePath && input && output,
  "Usage: node script gamePath asset.glb outputDirectory",
);
const game = resolve(gamePath),
  asset = resolve(input),
  out = resolve(output);
const sourceBytes = await readFile(asset);
const requireGame = createRequire(join(game, "package.json"));
const { createServer } = await import(
  pathToFileURL(requireGame.resolve("vite")).href
);
const { chromium } = requireGame("playwright");
await mkdir(out, { recursive: true });
const loader = join(
  game,
  "node_modules/three/examples/jsm/loaders/GLTFLoader.js",
);
const three = join(game, "node_modules/three/build/three.module.js");
const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>Unit-K recovered motions · draft</title>
<style>html,body{margin:0;background:#07111c;color:#cde9ee;font:14px system-ui}canvas{display:block}#label{position:absolute;top:20px;left:24px;pointer-events:none}small{display:block;color:#90b5bc;margin-top:5px}</style></head>
<body><div id="label">UNIT-K · RECOVERED MOTION LIBRARY<small>Original clips on recovered rig · independent review pending</small><small id="clip"></small></div>
<script type="module">
import * as THREE from ${JSON.stringify("/@fs" + three)};
import { GLTFLoader } from ${JSON.stringify("/@fs" + loader)};
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(1); renderer.setSize(960,720); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; document.body.append(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x07111c);
scene.add(new THREE.HemisphereLight(0xb7efff,0x66706d,3));
for(const [color,power,position] of [[0xfff1da,4,[3,5,4]],[0x70dcff,3,[-3,2,-3]]]){const light=new THREE.DirectionalLight(color,power);light.position.set(...position);scene.add(light);}
const gltf=await new GLTFLoader().loadAsync(${JSON.stringify("/@fs" + asset)});
const model=gltf.scene;scene.add(model);
const defaults=[];model.traverse(o=>defaults.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]));
const mixer=new THREE.AnimationMixer(model);
const bounds=new THREE.Box3();
function sample(name,time){
 mixer.stopAllAction(); for(const [o,p,q,s] of defaults){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);}
 if(name){const clip=THREE.AnimationClip.findByName(gltf.animations,name);if(!clip)throw Error('Missing clip '+name);const action=mixer.clipAction(clip);action.reset().setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.play();mixer.setTime(time);}
 model.updateMatrixWorld(true);
 model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
}
sample(null,0); bounds.union(new THREE.Box3().setFromObject(model));
for(const clip of gltf.animations){sample(clip.name,clip.duration*.25);bounds.union(new THREE.Box3().setFromObject(model));}
const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
const radius=Math.max(size.x,size.y,size.z)*.72;
const camera=new THREE.PerspectiveCamera(38,960/720,.01,100);camera.position.copy(center).add(new THREE.Vector3(1.3,.7,1.7).normalize().multiplyScalar(radius/Math.sin(THREE.MathUtils.degToRad(19))));camera.lookAt(center);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.MeshStandardMaterial({color:0x172b35,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=bounds.min.y-.008;scene.add(floor);
window.reviewSet=(name,time)=>{sample(name,time);document.querySelector('#clip').textContent=(name??'Bind pose')+' · '+time.toFixed(3)+' s';renderer.render(scene,camera);return {render:renderer.info.render,geometries:renderer.info.memory.geometries};};
window.reviewMetadata={clips:gltf.animations.map(c=>({name:c.name,duration:c.duration,tracks:c.tracks.length})),bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},renderer:renderer.getContext().getParameter(renderer.getContext().RENDERER)};
window.reviewSet(null,0);window.reviewReady=true;
</script></body></html>`;
await writeFile(join(out, "index.html"), html);
const server = await createServer({
  configFile: false,
  root: out,
  resolve: { alias: { three } },
  server: { host: "127.0.0.1", port: 0, fs: { allow: [game, asset, out] } },
  logLevel: "error",
});
await server.listen();
const address = server.httpServer.address();
let browser;
const report = {
  scope:
    "Recovered motion library: standalone Three.js r170 WebGL samples; no new animations or runtime acceptance. Independent review pending.",
  source: {
    sha256: createHash("sha256").update(sourceBytes).digest("hex"),
    bytes: sourceBytes.length,
  },
  errors: [],
  samples: [],
};
try {
  browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage({ viewport: { width: 960, height: 720 } });
  page.on("pageerror", (e) => report.errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") report.errors.push(m.text());
  });
  page.on("requestfailed", (r) =>
    report.errors.push(r.url() + ": " + r.failure()?.errorText),
  );
  await page.goto("http://127.0.0.1:" + address.port);
  await page.waitForFunction(() => window.reviewReady, {}, { timeout: 30000 });
  report.metadata = await page.evaluate(() => window.reviewMetadata);
  for (const clip of report.metadata.clips) {
    for (const factor of [0.25, 1]) {
      const time = clip.duration * factor;
      const rendered = await page.evaluate(
        ({ name, time }) => window.reviewSet(name, time),
        { name: clip.name, time },
      );
      const filename =
        clip.name.replace(/[^a-zA-Z0-9_-]/g, "-") +
        "-" +
        (factor === 1 ? "end" : "active") +
        ".png";
      await page.screenshot({ path: join(out, filename) });
      report.samples.push({ clip: clip.name, time, image: filename, rendered });
    }
  }
  assert.equal(report.errors.length, 0, report.errors.join("\n"));
  assert.ok(
    report.metadata.clips.length >= 1,
    "Expected named animation clips",
  );
  assert.equal(report.samples.length, report.metadata.clips.length * 2);
  report.status = "PASS";
} catch (e) {
  report.status = "FAIL";
  report.failure = String(e);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await server.close();
  await writeFile(
    join(out, "report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
}
console.log(JSON.stringify(report, null, 2));
