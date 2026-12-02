import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import roomData from '../../03-Data/prototype3d.json';
import arenaData from '../../03-Data/thorna-arena.json';
import { parsePrototype3d } from '../src/core/prototype3d-config';
import { parseThornaArena, type VerdantModule } from '../src/core/thorna-arena-config';
import { loadVerdantScenery } from '../src/prototype3d/models';
import { makeTerrain } from '../src/prototype3d/terrain';

const bytes = await readFile(
  new URL('../public/assets/prototype3d/verdant-scenery.glb', import.meta.url),
);
const base = parsePrototype3d(roomData);
const arena = parseThornaArena(arenaData, base);
const assetBase = new URL('https://fixture.invalid/assets/prototype3d/');
const glbURL = new URL('verdant-scenery.glb', assetBase).href;
const nurseryAndRoof = [
  'PottingBench',
  'NurseryRack',
  'NurseryCart',
  'ServiceSlab',
  'ServiceGuardrail',
  'SupplyCase',
  'FernCluster',
  'BroadleafCluster',
  'GroundcoverPatch',
  'RoofSpan',
  'RoofGlazing',
  'RoofVent',
] as const satisfies readonly VerdantModule[];

function renderScenery(modules: Awaited<ReturnType<typeof loadVerdantScenery>>) {
  const scene = new THREE.Scene();
  makeTerrain(scene, arena.room, undefined, {
    modules,
    placements: arena.scenery,
    serviceAnimation: undefined,
    climateAnimation: undefined,
    waterAnimation: undefined,
  });
  return scene;
}

function servePinnedGlb(markMissing?: VerdantModule) {
  const buffer = Uint8Array.from(bytes).buffer;
  vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockImplementation(async function (
    this: GLTFLoader,
    url,
  ) {
    expect(url).toBe(glbURL);
    const loaded = await this.parseAsync(buffer, '');
    if (markMissing) loaded.scene.getObjectByName(markMissing)?.removeFromParent();
    return loaded;
  });
}

afterEach(() => vi.restoreAllMocks());

describe('Verdant ST-22-27–30: real GLB, parsed arena placements and scene assembly', () => {
  it('places all 12 new module families as real batches with arena transforms', async () => {
    servePinnedGlb();
    const modules = await loadVerdantScenery(assetBase);
    expect(modules).toBeDefined();
    const scene = renderScenery(modules);
    const batches: THREE.InstancedMesh[] = [];
    scene.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) batches.push(o);
    });

    for (const name of nurseryAndRoof) {
      const template = modules?.get(name);
      expect(template, name).toBeDefined();
      const placements = arena.scenery.filter((p) => p.module === name);
      expect(placements.length, name).toBeGreaterThan(0);
      template!.updateWorldMatrix(true, true);
      const templateInverse = template!.matrixWorld.clone().invert();
      const mesh = template!.getObjectByProperty('isMesh', true);
      expect(mesh, name).toBeInstanceOf(THREE.Mesh);
      if (!(mesh instanceof THREE.Mesh)) throw new Error(name);
      const subtree = templateInverse.multiply(mesh.matrixWorld);
      const batch = batches.find((item) => item.geometry === mesh.geometry);
      expect(batch?.count, name).toBe(placements.length);
      for (const [i, p] of placements.entries()) {
        const target = new THREE.Object3D();
        target.position.set(p.x, p.y, p.z);
        target.rotation.y = THREE.MathUtils.degToRad(p.yawDeg);
        target.scale.setScalar(p.scale);
        target.updateMatrix();
        const expected = target.matrix.multiply(subtree);
        const placed = new THREE.Matrix4();
        batch!.getMatrixAt(i, placed);
        for (const [j, a] of placed.elements.entries()) {
          expect(a, `${name} placement ${i}, matrix ${j}`).toBeCloseTo(expected.elements[j]!, 4);
        }
      }
    }
  });

  it('keeps roof glazing on the outer frames and preserves transparent materials', async () => {
    servePinnedGlb();
    const modules = await loadVerdantScenery(assetBase);
    const rearFrames = arena.scenery.filter((p) => p.module === 'GreenhouseBay' && p.yawDeg === 0);
    const roof = arena.scenery.filter((p) => p.module === 'RoofSpan');
    const glazing = arena.scenery.filter((p) => p.module === 'RoofGlazing');
    const vent = arena.scenery.filter((p) => p.module === 'RoofVent');
    const mount = ({ x, y, z, yawDeg, scale }: (typeof roof)[number]) => [x, y, z, yawDeg, scale];
    expect(roof.map(mount)).toEqual(rearFrames.map(mount));
    expect(glazing.map(mount)).toEqual([mount(rearFrames[0]!), mount(rearFrames[2]!)]);
    expect(vent).toHaveLength(1);
    expect(Math.abs(vent[0]!.x - rearFrames[1]!.x)).toBeLessThan(2);
    let seenTransparent = false;
    modules?.get('RoofGlazing')?.traverse((mesh) => {
      if (mesh instanceof THREE.Mesh) {
        for (const part of [mesh.material].flat()) {
          seenTransparent ||= part.transparent && part.opacity < 1;
        }
      }
    });
    expect(seenTransparent).toBe(true);
  });

  it('uses the backdrop fallback instead of crashing if a required roof module is missing', async () => {
    servePinnedGlb('RoofVent');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const modules = await loadVerdantScenery(assetBase);
    expect(modules).toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();
    const scene = renderScenery(modules);
    expect(scene.children.filter((o) => o instanceof THREE.InstancedMesh)).toHaveLength(2);
  });
});
