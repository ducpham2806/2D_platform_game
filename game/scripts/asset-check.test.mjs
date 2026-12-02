import assert from 'node:assert/strict';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { inspectGlb, parseGlb } from './asset-check-lib.mjs';
import { checkAsset, checkRepository, REPOSITORY_ROOT } from './asset-check.mjs';

/** Tiny self-contained fixture with one indexed triangle, a pivot and a named clip. */
function fixture(edit = () => {}, editBinary = () => {}) {
  const doc = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ name: 'Module', mesh: 0, children: [1] }, { name: 'Pivot' }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }],
    materials: [{ name: 'StateMat' }, { name: 'UnusedState' }],
    buffers: [{ byteLength: 60 }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: 36 },
      { buffer: 0, byteOffset: 36, byteLength: 6 },
      { buffer: 0, byteOffset: 44, byteLength: 4 },
      { buffer: 0, byteOffset: 48, byteLength: 12 },
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: 'VEC3' },
      { bufferView: 1, componentType: 5123, count: 3, type: 'SCALAR' },
      { bufferView: 2, componentType: 5126, count: 1, type: 'SCALAR' },
      { bufferView: 3, componentType: 5126, count: 1, type: 'VEC3' },
    ],
    animations: [
      {
        name: 'Idle',
        samplers: [{ input: 2, output: 3 }],
        channels: [{ sampler: 0, target: { node: 1, path: 'translation' } }],
      },
    ],
  };
  const binary = Buffer.alloc(60);
  binary.writeFloatLE(1, 12);
  binary.writeFloatLE(1, 28);
  [0, 1, 2].forEach((index, offset) => binary.writeUInt16LE(index, 36 + offset * 2));
  edit(doc);
  editBinary(binary);
  const json = Buffer.from(JSON.stringify(doc));
  const padded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 0x20);
  json.copy(padded);
  const buffer = Buffer.alloc(12 + 8 + padded.length + 8 + binary.length);
  buffer.writeUInt32LE(0x46546c67, 0);
  buffer.writeUInt32LE(2, 4);
  buffer.writeUInt32LE(buffer.length, 8);
  buffer.writeUInt32LE(padded.length, 12);
  buffer.writeUInt32LE(0x4e4f534a, 16);
  padded.copy(buffer, 20);
  buffer.writeUInt32LE(binary.length, 20 + padded.length);
  buffer.writeUInt32LE(0x004e4942, 24 + padded.length);
  binary.copy(buffer, 28 + padded.length);
  return buffer;
}
const CONTRACT = {
  modules: ['Module'],
  runtime_pivots: ['Pivot'],
  state_materials: ['StateMat'],
  module_materials: { Module: ['StateMat'] },
  pivot_parents: { Pivot: 'Module' },
  clips: ['Idle'],
};

function temporary(run) {
  const root = mkdtempSync(join(tmpdir(), 'cv-asset-check-'));
  try {
    return run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
function writeAsset(root, bytes = fixture()) {
  writeFileSync(join(root, 'fixture.glb'), bytes);
  writeFileSync(join(root, 'source.blend'), 'source fixture');
  writeFileSync(join(root, 'recipe.py'), '# source recipe fixture');
  return {
    id: 'fixture',
    path: 'fixture.glb',
    technical: { format: 'GLB 2.0', up: '+Y', ...inspectGlb(bytes).stats, ...CONTRACT },
    source: {
      kind: 'authored',
      editable: 'source.blend',
      recipe: 'recipe.py',
      license: 'internal',
      provenance: 'test fixture',
    },
  };
}

test('reads embedded indexed geometry and verifies a reachable module/pivot/material/clip contract', () => {
  const report = inspectGlb(fixture(), {
    ...CONTRACT,
    triangles: 1,
    mesh_primitives: 1,
    textures: 0,
  });
  assert.equal(report.stats.triangles, 1);
  assert.equal(report.module_triangles.Module, 1);
  assert.equal(report.reachable_nodes, 2);
  assert.match(report.sha256, /^[a-f0-9]{64}$/);
});

test('rejects bad header magic, version, file length, truncated/changing chunk lengths and JSON', () => {
  for (const [offset, value, pattern] of [
    [0, 0, /magic/],
    [4, 1, /version/],
    [8, 20, /declared length/],
    [12, 0xfffffffc, /chunk length/],
    [12, 1, /chunk length/],
  ]) {
    const bytes = fixture();
    bytes.writeUInt32LE(value, offset);
    assert.throws(() => parseGlb(bytes), pattern);
  }
  assert.throws(() => parseGlb(Buffer.alloc(8)), /header truncated/);
  const invalidJson = fixture();
  invalidJson[20] = 0;
  assert.throws(() => parseGlb(invalidJson), /JSON cannot be parsed/);
});

test('rejects external buffer/image resources even if otherwise structurally valid', () => {
  assert.throws(
    () =>
      parseGlb(
        fixture((doc) => {
          doc.buffers[0].uri = 'https://example.invalid/data.bin';
        }),
      ),
    /External buffer URI/,
  );
  assert.throws(
    () =>
      parseGlb(
        fixture((doc) => {
          doc.images = [{ uri: 'texture.png' }];
        }),
      ),
    /URI is not allowed/,
  );
});

test('rejects bufferView/accessor overruns, invalid stride and sparse payloads', () => {
  const edits = [
    [
      (doc) => {
        doc.bufferViews[0].byteLength = 1000;
      },
      /outside embedded buffer/,
    ],
    [
      (doc) => {
        doc.accessors[0].count = 4;
      },
      /outside bufferView/,
    ],
    [
      (doc) => {
        doc.accessors[0].byteOffset = 1;
      },
      /alignment/,
    ],
    [
      (doc) => {
        doc.bufferViews[0].byteStride = 3;
      },
      /byteStride/,
    ],
    [
      (doc) => {
        doc.bufferViews[0].byteStride = 4;
      },
      /alignment\/stride/,
    ],
    [
      (doc) => {
        doc.accessors[0].sparse = {};
      },
      /sparse/,
    ],
  ];
  for (const [edit, expected] of edits) assert.throws(() => inspectGlb(fixture(edit)), expected);
});

test('rejects unsupported geometry modes, compression and morph extensions rather than reporting a misleading pass', () => {
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.meshes[0].primitives[0].mode = 1;
        }),
      ),
    /TRIANGLES/,
  );
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          delete doc.meshes[0].primitives[0].indices;
        }),
      ),
    /indices.*reference/,
  );
  for (const extension of [
    'KHR_draco_mesh_compression',
    'EXT_meshopt_compression',
    'KHR_mesh_quantization',
  ])
    assert.throws(
      () =>
        inspectGlb(
          fixture((doc) => {
            doc.extensionsUsed = [extension];
          }),
        ),
      /Unsupported geometry extension/,
    );
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.meshes[0].primitives[0].targets = [{}];
        }),
      ),
    /morph geometry/,
  );
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.extensionsRequired = ['unknown_extension'];
        }),
      ),
    /Unsupported required extension/,
  );
});

test('rejects non-finite geometry, an out-of-range vertex index and incomplete triangle index data', () => {
  assert.throws(
    () => inspectGlb(fixture(undefined, (binary) => binary.writeFloatLE(NaN, 0))),
    /non-finite/,
  );
  assert.throws(
    () => inspectGlb(fixture(undefined, (binary) => binary.writeUInt16LE(3, 36))),
    /index exceeds/,
  );
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.accessors[1].count = 2;
        }),
      ),
    /invalid triangle indices/,
  );
});

test('rejects absent and detached required nodes instead of accepting a JSON node name alone', () => {
  assert.throws(
    () => inspectGlb(fixture(), { required_nodes: ['Absent'] }),
    /Required reachable node Absent/,
  );
  const bytes = fixture((doc) => {
    doc.nodes.push({ name: 'Detached' });
  });
  assert.throws(() => inspectGlb(bytes, { required_nodes: ['Detached'] }), /found 0/);
});

test('rejects empty named modules despite a different reachable mesh existing', () => {
  const bytes = fixture((doc) => {
    delete doc.nodes[0].mesh;
    doc.nodes.push({ name: 'Other', mesh: 0 });
    doc.scenes[0].nodes.push(2);
  });
  assert.throws(() => inspectGlb(bytes, { modules: ['Module'] }), /no reachable mesh/);
});

test('checks actual material usage, including per-module bindings, rather than unused global definitions', () => {
  assert.throws(
    () => inspectGlb(fixture(), { state_materials: ['UnusedState'] }),
    /used material UnusedState missing/,
  );
  const bytes = fixture((doc) => {
    doc.meshes.push({ primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 1 }] });
    doc.nodes.push({ name: 'Other', mesh: 1 });
    doc.scenes[0].nodes.push(2);
  });
  assert.doesNotThrow(() => inspectGlb(bytes, { state_materials: ['UnusedState'] }));
  assert.throws(
    () => inspectGlb(bytes, { module_materials: { Module: ['UnusedState'] } }),
    /missing from module Module/,
  );
});

test('rejects a named pivot detached from the runtime-owned parent and cyclic/ambiguous hierarchies', () => {
  const wrongParent = fixture((doc) => {
    doc.nodes[0].children = [];
    doc.nodes.push({ name: 'Other', children: [1] });
    doc.scenes[0].nodes.push(2);
  });
  assert.throws(() => inspectGlb(wrongParent, CONTRACT), /expected direct parent Module/);
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.nodes[1].children = [0];
        }),
      ),
    /cycle/,
  );
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.nodes.push({ name: 'Other', children: [1] });
        }),
      ),
    /multiple parents/,
  );
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.nodes.push({ name: 'Module' });
          doc.scenes[0].nodes.push(2);
        }),
        { modules: ['Module'] },
      ),
    /found 2/,
  );
});

test('detects numeric manifest mismatches, incorrect clip lists and altered declared hashes', () => {
  for (const [field, value] of [
    ['bytes', 1],
    ['triangles', 2],
    ['mesh_primitives', 2],
    ['textures', 1],
    ['rig_joints', 9],
  ])
    assert.throws(() => inspectGlb(fixture(), { [field]: value }), new RegExp(`Manifest ${field}`));
  assert.throws(() => inspectGlb(fixture(), { clips: ['Run'] }), /clips differ/);
  assert.throws(() => inspectGlb(fixture(), { sha256: '0'.repeat(64) }), /sha256 differs/);
  assert.throws(
    () =>
      inspectGlb(fixture(), {
        modules: ['Module'],
        maintenance_modules: { Module: { triangles: 99 } },
      }),
    /Module triangles differ/,
  );
});

test('checks clip sampler/target and skin references without claiming deformation correctness', () => {
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.animations[0].samplers[0].input = 99;
        }),
      ),
    /input.*reference/,
  );
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.animations[0].channels[0].target.node = 99;
        }),
      ),
    /target node.*reference/,
  );
  assert.throws(
    () =>
      inspectGlb(
        fixture((doc) => {
          doc.nodes[0].skin = 2;
        }),
      ),
    /skin.*reference/,
  );
  const skinned = fixture((doc) => {
    doc.skins = [{ joints: [1] }];
    doc.nodes[0].skin = 0;
  });
  assert.equal(inspectGlb(skinned, { rig_joints: 1 }).stats.rig_joints, 1);
  const unusedSkin = fixture((doc) => {
    doc.skins = [{ joints: [1] }];
  });
  assert.throws(() => inspectGlb(unusedSkin, { rig_joints: 1 }), /Manifest rig_joints/);
});

test('requires existing editable source/recipe and constrains repository paths', () =>
  temporary((root) => {
    const entry = writeAsset(root);
    assert.equal(checkAsset(entry, root).status, 'PASS');
    entry.source.recipe = 'missing.py';
    assert.equal(checkAsset(entry, root).status, 'FAIL');
    entry.source.recipe = '../escaped.py';
    assert.match(checkAsset(entry, root).errors.join(' '), /path escapes repository/);
    entry.source.recipe = 'recipe.py';
    entry.source.license = '';
    assert.match(checkAsset(entry, root).errors.join(' '), /source.license/);
  }));

test('rejects source symlinks escaping the repository', () =>
  temporary((root) =>
    temporary((outside) => {
      const entry = writeAsset(root);
      writeFileSync(join(outside, 'recipe.py'), '# external');
      unlinkSync(join(root, 'recipe.py'));
      symlinkSync(join(outside, 'recipe.py'), join(root, 'recipe.py'));
      assert.match(checkAsset(entry, root).errors.join(' '), /resolved path escapes repository/);
    }),
  ));

test('requires exact shipped asset ids and returns failure as JSON-compatible data', () =>
  temporary((root) => {
    mkdirSync(join(root, '05-Assets/prototype-3d'), { recursive: true });
    writeFileSync(join(root, 'brief.md'), 'test');
    writeFileSync(
      join(root, '05-Assets/prototype-3d/manifest.json'),
      JSON.stringify({ schema_version: 1, art_direction_brief: 'brief.md', assets: [] }),
    );
    const report = checkRepository(root);
    assert.equal(report.ok, false);
    assert.match(report.errors.join(' '), /five shipped GLB ids/);
    assert.doesNotThrow(() => JSON.stringify(report));
  }));

function quotedNames(text) {
  return [...text.matchAll(/'([^']+)'/g)].map((match) => match[1]);
}
function literalArray(text, name) {
  const found = text.match(new RegExp(`const ${name}[^=]*= \\[([\\s\\S]*?)\\]`));
  assert.ok(
    found,
    `Could not locate runtime constant ${name}; update contract check intentionally`,
  );
  return quotedNames(found[1]);
}

test('declared model contracts stay aligned with runtime consumers', () => {
  const manifest = JSON.parse(
    readFileSync(join(REPOSITORY_ROOT, '05-Assets/prototype-3d/manifest.json'), 'utf8'),
  );
  const byId = new Map(manifest.assets.map((entry) => [entry.id, entry.technical]));
  const models = readFileSync(join(REPOSITORY_ROOT, 'game/src/prototype3d/models.ts'), 'utf8');
  const arena = readFileSync(join(REPOSITORY_ROOT, 'game/src/core/thorna-arena-config.ts'), 'utf8');
  assert.deepEqual(byId.get('kai').clips, literalArray(models, 'CLIPS'));
  assert.deepEqual(byId.get('terrain-kit').modules, literalArray(models, 'KIT_PARTS'));
  assert.deepEqual(byId.get('verdant-kit').modules, literalArray(models, 'KIT_PARTS'));
  assert.deepEqual(byId.get('verdant-scenery').modules, literalArray(arena, 'VERDANT_MODULES'));
  const thorna = readFileSync(
    join(REPOSITORY_ROOT, 'game/src/prototype3d/thorna-asset.ts'),
    'utf8',
  );
  const pivots = [...thorna.matchAll(/getObjectByName\('([^']+)'\)/g)].map((match) => match[1]);
  assert.deepEqual([...byId.get('thorna').pivots].sort(), pivots.sort());
  const materials = [...thorna.matchAll(/mat.name === '([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual([...byId.get('thorna').state_materials].sort(), materials.sort());
  assert.ok(byId.get('kai').required_nodes.includes('Muzzle'));
});

test('checks all five shipped GLBs and CLI works from arbitrary cwd with an optional JSON file', () =>
  temporary((cwd) => {
    const cli = fileURLToPath(new URL('./asset-check.mjs', import.meta.url));
    const output = join(cwd, 'reports/assets.json');
    const result = spawnSync(process.execPath, [cli, '--out', output], { cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr + result.stdout);
    const report = JSON.parse(result.stdout);
    assert.equal(report.assets.length, 5);
    assert.equal(report.ok, true);
    assert.deepEqual(JSON.parse(readFileSync(output, 'utf8')), report);
    assert.match(report.scope, /Not a full Khronos validator/);
    const bad = spawnSync(process.execPath, [cli, '--unknown'], { cwd, encoding: 'utf8' });
    assert.equal(bad.status, 1);
    assert.equal(JSON.parse(bad.stdout).ok, false);
  }));
