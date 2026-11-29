import * as THREE from 'three';
import type { Prototype3dConfig } from '../core/prototype3d-config';

/** Paint four open corners on each jump deck, leaving the authored route arrows clear. */
export function makeLandingGuides(platforms: Prototype3dConfig['platforms']) {
  const group = new THREE.Group();
  group.name = 'landing-guides';
  const steps = platforms.filter((p) => p.kind === 'platform');
  if (!steps.length) return group;

  const geometry = new THREE.PlaneGeometry(1, 1);
  geometry.rotateX(-Math.PI / 2);
  const layer = (color: number) =>
    new THREE.InstancedMesh(
      geometry,
      new THREE.MeshBasicMaterial({ color, toneMapped: false }),
      steps.length * 8,
    );
  const outline = layer(0x142b36);
  const ink = layer(0x9affdf);
  outline.name = 'landing-guide-outline';
  ink.name = 'landing-guide-ink';

  const stamp = new THREE.Object3D();
  let i = 0;
  for (const p of steps) {
    const halfWidth = Math.min(0.94, p.width * 0.26);
    const halfDepth = Math.min(0.78, p.depth * 0.26);
    const length = Math.min(0.42, halfWidth * 0.65, halfDepth * 0.65);
    const width = Math.min(0.092, length * 0.26);
    const border = width * 0.43;
    const add = (x: number, z: number, w: number, d: number) => {
      stamp.position.set(x, p.y + 0.027, z);
      stamp.scale.set(w + border * 2, 1, d + border * 2);
      stamp.updateMatrix();
      outline.setMatrixAt(i, stamp.matrix);
      stamp.position.y += 0.002;
      stamp.scale.set(w, 1, d);
      stamp.updateMatrix();
      ink.setMatrixAt(i++, stamp.matrix);
    };
    for (const xSign of [-1, 1]) {
      for (const zSign of [-1, 1]) {
        const x = p.x + xSign * halfWidth;
        const z = p.z + zSign * halfDepth;
        add(x - (xSign * (length - width)) / 2, z, length, width);
        add(x, z - (zSign * (length - width)) / 2, width, length);
      }
    }
  }
  outline.computeBoundingSphere();
  ink.computeBoundingSphere();
  group.add(outline, ink);
  return group;
}
