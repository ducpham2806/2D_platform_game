/** Structural/contract checks for this project's uncompressed, indexed GLB 2 assets.
 * This is deliberately not a Khronos validator, topology check or visual approval.
 */
import { createHash } from 'node:crypto';

const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;
const COMPONENTS = new Map([
  [5120, 1],
  [5121, 1],
  [5122, 2],
  [5123, 2],
  [5125, 4],
  [5126, 4],
]);
const DIMENSIONS = new Map([
  ['SCALAR', 1],
  ['VEC2', 2],
  ['VEC3', 3],
  ['VEC4', 4],
  ['MAT4', 16],
]);
const UNSUPPORTED = new Set([
  'KHR_draco_mesh_compression',
  'EXT_meshopt_compression',
  'KHR_meshopt_compression',
  'KHR_mesh_quantization',
  'EXT_mesh_gpu_instancing',
]);
const check = (condition, message) => {
  if (!condition) throw new Error(message);
};
const integer = (value) => Number.isSafeInteger(value) && value >= 0;
const list = (value, label) => {
  check(Array.isArray(value), `${label}: expected array`);
  return value;
};
const ref = (value, values, label) => {
  check(integer(value) && value < values.length, `${label}: invalid reference ${value}`);
  return values[value];
};
const strings = (value, label) => {
  const values = list(value, label);
  check(
    values.every((name) => typeof name === 'string' && name.length > 0),
    `${label}: expected names`,
  );
  check(new Set(values).size === values.length, `${label}: duplicate names`);
  return values;
};

export function parseGlb(bytes) {
  check(Buffer.isBuffer(bytes) && bytes.length >= 20, 'GLB header truncated');
  check(bytes.readUInt32LE(0) === 0x46546c67, 'GLB magic must be glTF');
  check(bytes.readUInt32LE(4) === 2, 'GLB version must be 2');
  check(bytes.readUInt32LE(8) === bytes.length, 'GLB declared length differs from file');
  const chunks = [];
  for (let offset = 12; offset < bytes.length;) {
    check(offset + 8 <= bytes.length, 'GLB chunk header truncated');
    const length = bytes.readUInt32LE(offset);
    const type = bytes.readUInt32LE(offset + 4);
    check(
      length % 4 === 0 && offset + 8 + length <= bytes.length,
      'GLB chunk length/alignment invalid',
    );
    chunks.push({ type, data: bytes.subarray(offset + 8, offset + 8 + length) });
    offset += 8 + length;
  }
  check(
    chunks.length === 2 && chunks[0].type === JSON_CHUNK && chunks[1].type === BIN_CHUNK,
    'Supported GLB requires exactly JSON then BIN chunks',
  );
  let document;
  try {
    document = JSON.parse(chunks[0].data.toString('utf8'));
  } catch {
    throw new Error('GLB JSON cannot be parsed');
  }
  check(
    document && typeof document === 'object' && !Array.isArray(document),
    'GLB JSON must be an object',
  );
  check(document.asset?.version === '2.0', 'glTF asset.version must be 2.0');
  for (const name of document.extensionsUsed ?? [])
    check(!UNSUPPORTED.has(name), `Unsupported geometry extension ${name}`);
  for (const name of document.extensionsRequired ?? []) {
    check(name === 'KHR_materials_emissive_strength', `Unsupported required extension ${name}`);
  }
  const buffers = list(document.buffers, 'buffers');
  check(buffers.length === 1, 'Supported GLB requires one embedded buffer');
  check(!('uri' in buffers[0]), 'External buffer URI is not allowed');
  const binary = chunks[1].data;
  check(
    integer(buffers[0].byteLength) &&
      buffers[0].byteLength <= binary.length &&
      binary.length - buffers[0].byteLength <= 3,
    'Embedded buffer byteLength/padding invalid',
  );
  const views = list(document.bufferViews, 'bufferViews');
  for (const [index, view] of views.entries()) {
    check(
      view.buffer === 0 && !view.extensions,
      `bufferView ${index}: unsupported buffer/extension`,
    );
    const start = view.byteOffset ?? 0;
    check(
      integer(start) &&
        integer(view.byteLength) &&
        start + view.byteLength <= buffers[0].byteLength,
      `bufferView ${index}: outside embedded buffer`,
    );
    if (view.byteStride !== undefined)
      check(
        integer(view.byteStride) &&
          view.byteStride >= 4 &&
          view.byteStride <= 252 &&
          view.byteStride % 4 === 0,
        `bufferView ${index}: invalid byteStride`,
      );
  }
  const accessors = list(document.accessors, 'accessors');
  const decoded = accessors.map((accessor, index) => {
    check(
      !accessor.sparse && !accessor.extensions,
      `accessor ${index}: sparse/extended data unsupported`,
    );
    const view = ref(accessor.bufferView, views, `accessor ${index}.bufferView`);
    const size = COMPONENTS.get(accessor.componentType);
    const dimensions = DIMENSIONS.get(accessor.type);
    check(size && dimensions, `accessor ${index}: unsupported component/type`);
    check(integer(accessor.count) && accessor.count > 0, `accessor ${index}: invalid count`);
    const offset = accessor.byteOffset ?? 0;
    const width = size * dimensions;
    const stride = view.byteStride ?? width;
    check(
      integer(offset) &&
        offset % size === 0 &&
        (view.byteOffset ?? 0) % size === 0 &&
        stride >= width &&
        stride % size === 0,
      `accessor ${index}: invalid alignment/stride`,
    );
    check(
      offset + (accessor.count - 1) * stride + width <= view.byteLength,
      `accessor ${index}: outside bufferView`,
    );
    const start = (view.byteOffset ?? 0) + offset;
    const value = (row, column = 0) => {
      const at = start + row * stride + column * size;
      switch (accessor.componentType) {
        case 5120:
          return binary.readInt8(at);
        case 5121:
          return binary.readUInt8(at);
        case 5122:
          return binary.readInt16LE(at);
        case 5123:
          return binary.readUInt16LE(at);
        case 5125:
          return binary.readUInt32LE(at);
        case 5126:
          return binary.readFloatLE(at);
        default:
          throw new Error('Unsupported accessor component');
      }
    };
    if (accessor.componentType === 5126) {
      for (let row = 0; row < accessor.count; row++)
        for (let column = 0; column < dimensions; column++)
          check(Number.isFinite(value(row, column)), `accessor ${index}: non-finite float`);
    }
    return { ...accessor, value };
  });
  for (const [index, image] of (document.images ?? []).entries()) {
    check(!('uri' in image), `image ${index}: external/data URI is not allowed`);
    ref(image.bufferView, views, `image ${index}.bufferView`);
  }
  for (const [index, texture] of (document.textures ?? []).entries()) {
    ref(texture.source, document.images ?? [], `texture ${index}.source`);
  }
  return { document, decoded };
}

export function inspectGlb(bytes, technical = {}) {
  const { document: doc, decoded } = parseGlb(bytes);
  const meshes = list(doc.meshes, 'meshes');
  const materials = doc.materials ?? [];
  const meshStats = meshes.map((mesh, index) => {
    const primitives = list(mesh.primitives, `mesh ${index}.primitives`);
    check(primitives.length > 0, `mesh ${index}: empty primitives`);
    let triangles = 0;
    for (const primitive of primitives) {
      check((primitive.mode ?? 4) === 4, `mesh ${index}: only indexed TRIANGLES mode is supported`);
      check(
        !primitive.extensions && !primitive.targets,
        `mesh ${index}: extended/morph geometry unsupported`,
      );
      const position = ref(primitive.attributes?.POSITION, decoded, `mesh ${index}.POSITION`);
      check(
        position.type === 'VEC3' && position.componentType === 5126 && !position.normalized,
        `mesh ${index}: POSITION must be unquantized float VEC3`,
      );
      for (const accessorIndex of Object.values(primitive.attributes)) {
        const attribute = ref(accessorIndex, decoded, `mesh ${index}.attribute`);
        check(attribute.count === position.count, `mesh ${index}: attribute counts disagree`);
      }
      const indices = ref(primitive.indices, decoded, `mesh ${index}.indices`);
      check(
        indices.type === 'SCALAR' &&
          [5121, 5123, 5125].includes(indices.componentType) &&
          !indices.normalized &&
          indices.count % 3 === 0,
        `mesh ${index}: invalid triangle indices`,
      );
      for (let row = 0; row < indices.count; row++)
        check(indices.value(row) < position.count, `mesh ${index}: index exceeds POSITION count`);
      if (primitive.material !== undefined)
        ref(primitive.material, materials, `mesh ${index}.material`);
      triangles += indices.count / 3;
    }
    return {
      triangles,
      primitives: primitives.length,
      materialIndices: primitives.flatMap((primitive) =>
        primitive.material === undefined ? [] : [primitive.material],
      ),
    };
  });
  const nodes = list(doc.nodes, 'nodes');
  const parent = new Map();
  for (const [index, node] of nodes.entries()) {
    check(
      !node.extensions?.EXT_mesh_gpu_instancing,
      `node ${index}: GPU instancing extension unsupported`,
    );
    if (node.mesh !== undefined) ref(node.mesh, meshes, `node ${index}.mesh`);
    for (const child of node.children ?? []) {
      ref(child, nodes, `node ${index}.children`);
      check(!parent.has(child), `node ${child}: multiple parents`);
      parent.set(child, index);
    }
  }
  const visited = new Set();
  const active = new Set();
  const traverse = (index) => {
    check(!active.has(index), 'Node hierarchy contains a cycle');
    if (visited.has(index)) return;
    active.add(index);
    for (const child of nodes[index].children ?? []) traverse(child);
    active.delete(index);
    visited.add(index);
  };
  for (let index = 0; index < nodes.length; index++) traverse(index);
  const scene = ref(doc.scene ?? 0, list(doc.scenes, 'scenes'), 'default scene');
  const reachable = new Set();
  const collect = (index, target) => {
    if (target.has(index)) return;
    ref(index, nodes, 'scene/node child');
    target.add(index);
    for (const child of nodes[index].children ?? []) collect(child, target);
  };
  for (const index of list(scene.nodes, 'default scene.nodes')) {
    check(!parent.has(index), `default scene root ${index} has a parent`);
    collect(index, reachable);
  }
  check(
    [...reachable].some((index) => nodes[index].mesh !== undefined),
    'Default scene has no reachable mesh',
  );
  const named = (name) => {
    const matches = [...reachable].filter((index) => nodes[index].name === name);
    check(
      matches.length === 1,
      `Required reachable node ${name}: expected one, found ${matches.length}`,
    );
    return matches[0];
  };
  const descendants = (index) => {
    const result = new Set();
    collect(index, result);
    return [...result];
  };
  const usedMaterials = (indices) =>
    new Set(
      indices.flatMap((index) =>
        nodes[index].mesh === undefined
          ? []
          : meshStats[nodes[index].mesh].materialIndices.map(
              (material) => materials[material]?.name,
            ),
      ),
    );
  const clips = (doc.animations ?? []).map((animation, index) => {
    check(
      typeof animation.name === 'string' && animation.name,
      `animation ${index}: named clip required`,
    );
    const samplers = list(animation.samplers, `animation ${index}.samplers`);
    check(samplers.length > 0, `animation ${index}: empty samplers`);
    for (const sampler of samplers) {
      const input = ref(sampler.input, decoded, `animation ${index}.input`);
      ref(sampler.output, decoded, `animation ${index}.output`);
      check(
        input.type === 'SCALAR' && input.componentType === 5126,
        `animation ${index}: invalid time input`,
      );
      check(
        ['LINEAR', 'STEP', 'CUBICSPLINE'].includes(sampler.interpolation ?? 'LINEAR'),
        `animation ${index}: unsupported interpolation`,
      );
      for (let row = 0; row < input.count; row++)
        check(
          input.value(row) >= 0 && (row === 0 || input.value(row) > input.value(row - 1)),
          `animation ${index}: times must increase`,
        );
    }
    const channels = list(animation.channels, `animation ${index}.channels`);
    check(channels.length > 0, `animation ${index}: empty channels`);
    for (const channel of channels) {
      ref(channel.sampler, samplers, `animation ${index}.channel sampler`);
      ref(channel.target?.node, nodes, `animation ${index}.target node`);
      check(
        reachable.has(channel.target.node),
        `animation ${index}: target is outside default scene`,
      );
      check(
        ['translation', 'rotation', 'scale'].includes(channel.target.path),
        `animation ${index}: unsupported target path`,
      );
    }
    return animation.name;
  });
  strings(clips, 'animation clip names');
  const skins = doc.skins ?? [];
  for (const [index, skin] of skins.entries()) {
    const joints = list(skin.joints, `skin ${index}.joints`);
    check(
      joints.length > 0 && new Set(joints).size === joints.length,
      `skin ${index}: invalid joints`,
    );
    for (const joint of joints) ref(joint, nodes, `skin ${index}.joint`);
    if (skin.inverseBindMatrices !== undefined) {
      const matrices = ref(skin.inverseBindMatrices, decoded, `skin ${index}.inverseBindMatrices`);
      check(
        matrices.type === 'MAT4' &&
          matrices.componentType === 5126 &&
          matrices.count === joints.length,
        `skin ${index}: invalid inverse bind matrices`,
      );
    }
  }
  for (const [index, node] of nodes.entries())
    if (node.skin !== undefined) ref(node.skin, skins, `node ${index}.skin`);
  const usedSkins = new Set(
    [...reachable].map((index) => nodes[index].skin).filter((index) => index !== undefined),
  );
  for (const index of usedSkins)
    check(
      skins[index].joints.every((joint) => reachable.has(joint)),
      `skin ${index}: a used joint is outside default scene`,
    );
  const stats = {
    bytes: bytes.length,
    triangles: meshStats.reduce((sum, mesh) => sum + mesh.triangles, 0),
    mesh_primitives: meshStats.reduce((sum, mesh) => sum + mesh.primitives, 0),
    textures: (doc.textures ?? []).length,
    clips,
    rig_joints: [...usedSkins].reduce((sum, index) => sum + skins[index].joints.length, 0),
  };
  for (const field of ['bytes', 'triangles', 'mesh_primitives', 'textures', 'rig_joints']) {
    if (technical[field] !== undefined)
      check(
        integer(technical[field]) && technical[field] === stats[field],
        `Manifest ${field}: expected ${technical[field]}, actual ${stats[field]}`,
      );
  }
  if (technical.clips !== undefined)
    check(
      JSON.stringify([...strings(technical.clips, 'technical.clips')].sort()) ===
        JSON.stringify([...clips].sort()),
      `Manifest clips differ: actual ${clips.join(', ')}`,
    );
  for (const field of ['required_nodes', 'pivots', 'runtime_pivots'])
    for (const name of technical[field] ?? []) named(name);
  const moduleTriangles = {};
  for (const name of technical.modules ?? []) {
    const indices = descendants(named(name));
    const moduleMeshes = indices.filter((index) => nodes[index].mesh !== undefined);
    check(moduleMeshes.length > 0, `Required module ${name} has no reachable mesh`);
    moduleTriangles[name] = moduleMeshes.reduce(
      (sum, index) => sum + meshStats[nodes[index].mesh].triangles,
      0,
    );
  }
  const globalMaterials = usedMaterials([...reachable]);
  for (const name of technical.state_materials ?? [])
    check(globalMaterials.has(name), `Required used material ${name} missing`);
  for (const [child, expectedParent] of Object.entries(technical.pivot_parents ?? {})) {
    const childIndex = named(child),
      parentIndex = named(expectedParent);
    check(
      parent.get(childIndex) === parentIndex,
      `Required pivot ${child}: expected direct parent ${expectedParent}`,
    );
  }
  for (const [module, names] of Object.entries(technical.module_materials ?? {})) {
    const used = usedMaterials(descendants(named(module)));
    for (const name of names)
      check(used.has(name), `Required material ${name} missing from module ${module}`);
  }
  for (const [name, metadata] of Object.entries(technical.maintenance_modules ?? {})) {
    check(moduleTriangles[name] === metadata.triangles, `Manifest module ${name} triangles differ`);
  }
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  if (technical.sha256 !== undefined)
    check(
      /^[a-f0-9]{64}$/.test(technical.sha256) && technical.sha256 === sha256,
      'Manifest sha256 differs from file',
    );
  return { stats, sha256, reachable_nodes: reachable.size, module_triangles: moduleTriangles };
}
