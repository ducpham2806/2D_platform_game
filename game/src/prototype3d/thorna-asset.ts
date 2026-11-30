import { Mesh, MeshStandardMaterial, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export interface ThornaAsset {
  readonly root: Object3D;
  readonly crown: Object3D;
  readonly vines: readonly [Object3D, Object3D];
  readonly coreFocus: Object3D;
  readonly shell: readonly MeshStandardMaterial[];
  readonly core: readonly MeshStandardMaterial[];
}

/** Lấy các điểm xoay và vật liệu báo trạng thái từ model. */
export function thornaParts(root: Object3D): ThornaAsset | undefined {
  const crown = root.getObjectByName('ThornaCrown');
  const left = root.getObjectByName('ThornaVineLeft');
  const right = root.getObjectByName('ThornaVineRight');
  const coreFocus = root.getObjectByName('ThornaCoreFocus');
  if (!crown || !left || !right || !coreFocus) return undefined;

  const shell = new Set<MeshStandardMaterial>();
  const core = new Set<MeshStandardMaterial>();
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const mat of materials) {
      if (!(mat instanceof MeshStandardMaterial)) continue;
      if (mat.name === 'ThornaShell') shell.add(mat);
      if (mat.name === 'ThornaCore') core.add(mat);
    }
  });
  if (!shell.size || !core.size) return undefined;
  return { root, crown, vines: [left, right], coreFocus, shell: [...shell], core: [...core] };
}

export async function loadThornaAsset(pageUrl: string): Promise<ThornaAsset | undefined> {
  try {
    const url = new URL('assets/prototype3d/thorna.glb', pageUrl);
    const { scene } = await new GLTFLoader().loadAsync(url.href);
    const parts = thornaParts(scene);
    if (parts) return parts;
    console.warn('Đấu trường Thorna: GLB thiếu điểm xoay hoặc vật liệu, dùng hình khối dự phòng.');
  } catch (error) {
    console.warn('Đấu trường Thorna: dùng hình khối dự phòng do không tải được GLB.', error);
  }
  return undefined;
}
