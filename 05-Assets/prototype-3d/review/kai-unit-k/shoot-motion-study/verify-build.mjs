/** node verify-build.mjs REPO SCRATCH_OUTSIDE_REPO; emits read-only-source rejection/reproduction receipt. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,symlinkSync,existsSync,realpathSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const[repoArg,outArg]=process.argv.slice(2);assert(repoArg&&outArg,'Usage: node verify-build.mjs REPO SCRATCH_OUTSIDE_REPO');
const root=resolve(outArg),repo=realpathSync(resolve(repoArg)),scripts=dirname(fileURLToPath(import.meta.url)),builder=join(scripts,'build-shoot.mjs');
const h=p=>createHash('sha256').update(readFileSync(p)).digest('hex'),checks=[];
const run=(script,out)=>spawnSync(process.execPath,[script,repo,out],{encoding:'utf8'});
const initial=run(builder,join(root,'baseline'));assert.equal(initial.status,0,initial.stderr);
const first=h(join(root,'baseline/Unit-K-Shoot-draft.glb'));assert.equal(first,'ae8a355fd9495bb5b42390d626c393159f35e2d49d04d4f27d9ad993dff2933a');
const repro=run(builder,join(root,'reproduction'));assert.equal(repro.status,0,repro.stderr);assert.equal(h(join(root,'reproduction/Unit-K-Shoot-draft.glb')),first);checks.push({name:'Byte-exact portable default reproduction',passed:true,sha256:first});
for(const[label,path]of[['repo root',repo],['repo nested',join(repo,'rejected-shoot-output')]]){const r=run(builder,path);assert.notEqual(r.status,0);assert(r.stderr.includes('Output must be outside the repository'));checks.push({name:label+' output rejected before writes',passed:true});}
const link=join(root,'repo-symlink');if(!existsSync(link))symlinkSync(repo,link,'dir');const r=run(builder,join(link,'rejected-shoot-output'));assert.notEqual(r.status,0);assert(r.stderr.includes('Output must be outside the repository'));checks.push({name:'Symlink-nested repo output rejected before writes',passed:true});
const fixture=join(root,'tamper-fixture');mkdirSync(fixture,{recursive:true});copyFileSync(builder,join(fixture,'build-shoot.mjs'));writeFileSync(join(fixture,'authoring-shoot.json'),readFileSync(join(scripts,'authoring-shoot.json'),'utf8')+' ');const t=run(join(fixture,'build-shoot.mjs'),join(root,'rejected-controls-output'));assert.notEqual(t.status,0);assert(t.stderr.includes('Frozen authoring controls changed'));assert(!existsSync(join(root,'rejected-controls-output')));checks.push({name:'Changed frozen controls rejected before writes',passed:true});
writeFileSync(join(root,'build-verification.json'),JSON.stringify({checks,node:process.version,sourceAfter:h(join(repo,'05-Assets/prototype-3d/review/kai-unit-k/smooth-motion-study/Unit-K-Motion-Smooth-draft.glb'))},null,2)+'\n');console.log(JSON.stringify(checks,null,2));
