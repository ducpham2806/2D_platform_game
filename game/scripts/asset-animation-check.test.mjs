import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { inspectAnimations } from './asset-animation-check-lib.mjs';
import { checkAnimationFile } from './asset-animation-check.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CLI = join(ROOT, 'game/scripts/asset-animation-check.mjs');
const ASSETS = join(ROOT, '05-Assets/prototype-3d/review/kai-unit-k');
function fixture({
  keys = [
    [0, 0, 0, 1],
    [0, 0, 0, 1],
  ],
  times = keys.map((_, i) => i),
  interpolation = 'CUBICSPLINE',
  tangent = [-3, 2, -1, 4],
  interleaved = false,
  edit = () => {},
} = {}) {
  const rows = interpolation === 'CUBICSPLINE' ? keys.flatMap((q) => [tangent, q, tangent]) : keys;
  const offset = interleaved ? 4 : 0,
    inputStride = interleaved ? 8 : 4,
    outputStride = interleaved ? 32 : 16;
  const split = offset + times.length * inputStride;
  const binary = Buffer.alloc(split + offset + rows.length * outputStride);
  times.forEach((t, i) => binary.writeFloatLE(t, offset + i * inputStride));
  rows.forEach((r, i) =>
    r.forEach((v, c) => binary.writeFloatLE(v, split + offset + i * outputStride + c * 4)),
  );
  const doc = {
    asset: { version: '2.0' },
    buffers: [{ byteLength: binary.length }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: split },
      { buffer: 0, byteOffset: split, byteLength: binary.length - split },
    ],
    accessors: [
      {
        bufferView: 0,
        byteOffset: offset,
        componentType: 5126,
        count: times.length,
        type: 'SCALAR',
      },
      { bufferView: 1, byteOffset: offset, componentType: 5126, count: rows.length, type: 'VEC4' },
    ],
    nodes: [{ name: 'Arm.R' }],
    animations: [
      {
        name: 'Shoot',
        samplers: [{ input: 0, output: 1, interpolation }],
        channels: [{ sampler: 0, target: { node: 0, path: 'rotation' } }],
      },
    ],
  };
  if (interleaved) {
    doc.bufferViews[0].byteStride = inputStride;
    doc.bufferViews[1].byteStride = outputStride;
  }
  edit(doc);
  const json = Buffer.from(JSON.stringify(doc)),
    padded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 0x20);
  json.copy(padded);
  const result = Buffer.alloc(28 + padded.length + binary.length);
  result.writeUInt32LE(0x46546c67, 0);
  result.writeUInt32LE(2, 4);
  result.writeUInt32LE(result.length, 8);
  result.writeUInt32LE(padded.length, 12);
  result.writeUInt32LE(0x4e4f534a, 16);
  padded.copy(result, 20);
  result.writeUInt32LE(binary.length, 20 + padded.length);
  result.writeUInt32LE(0x004e4942, 24 + padded.length);
  binary.copy(result, 28 + padded.length);
  return result;
}
const signFindings = (r) =>
  r.findings.filter((f) => f.code === 'CUBIC_ROTATION_SIGN_DISCONTINUITY');
function expectDataError(bytes, pattern) {
  const r = inspectAnimations(bytes);
  assert.equal(r.status, 'NEEDS_WORK');
  assert.equal(r.scanComplete, false);
  assert.match(r.errors.join('\n'), pattern);
}

test('CUBIC antipodal keys report exact node/key/time witness without changing input', () => {
  const b = fixture({
      keys: [
        [0, 0, 0, 1],
        [0, 0, 0, -1],
      ],
    }),
    before = Buffer.from(b),
    r = inspectAnimations(b);
  assert.equal(r.scanComplete, true);
  assert.equal(r.status, 'NEEDS_WORK');
  assert.deepEqual(signFindings(r), [
    {
      code: 'CUBIC_ROTATION_SIGN_DISCONTINUITY',
      animationIndex: 0,
      clipName: 'Shoot',
      channelIndex: 0,
      samplerIndex: 0,
      nodeIndex: 0,
      nodeName: 'Arm.R',
      keys: [0, 1],
      seconds: [0, 1],
      dot: -1,
      normalizedDot: -1,
    },
  ]);
  assert.deepEqual(b, before);
});
test('LINEAR/STEP antipodal values are not CUBIC policy findings', () => {
  for (const interpolation of ['LINEAR', 'STEP']) {
    const r = inspectAnimations(
      fixture({
        interpolation,
        keys: [
          [0, 0, 0, 1],
          [0, 0, 0, -1],
        ],
      }),
    );
    assert.equal(r.status, 'PASS');
    assert.equal(r.rotations[0].minimumAdjacentNormalizedDot, -1);
    assert.equal(r.summary.cubicRotationChannels, 0);
  }
});
test('middle value tuples are checked, not nonzero tangent signs or signed zero', () => {
  for (const tangent of [
    [-3, 2, -1, 4],
    [-0, 0, -0, 0],
  ]) {
    const r = inspectAnimations(fixture({ tangent }));
    assert.equal(r.status, 'PASS');
    assert.equal(r.rotations[0].maximumAbsKeyNormSquaredMinusOne, 0);
  }
});
test('accessor offsets/strides and single-key clips are handled', () => {
  assert.equal(inspectAnimations(fixture({ interleaved: true })).status, 'PASS');
  const r = inspectAnimations(fixture({ keys: [[0, 0, 0, 1]] }));
  assert.equal(r.status, 'PASS');
  assert.equal(r.summary.cubicRotationKeyPairs, 0);
  assert.equal(r.rotations[0].minimumAdjacentNormalizedDot, null);
});
test('nonunit norm deviation is reported without a tolerance or normalization', () => {
  const b = fixture({
      keys: [
        [0, 0, 0, 2],
        [0, 0, 0, 2],
      ],
    }),
    before = Buffer.from(b),
    r = inspectAnimations(b);
  assert.equal(r.status, 'PASS');
  assert.equal(r.rotations[0].maximumAbsKeyNormSquaredMinusOne, 3);
  assert.equal(r.fullKaiRuntimeContract, 'NOT_VERIFIED');
  assert.deepEqual(b, before);
});
test('zero quaternion and nonfinite key/tangent values fail', () => {
  expectDataError(
    fixture({
      keys: [
        [0, 0, 0, 0],
        [0, 0, 0, 1],
      ],
    }),
    /zero quaternion/,
  );
  expectDataError(fixture({ tangent: [NaN, 0, 0, 0] }), /non-finite float/);
  expectDataError(
    fixture({
      keys: [
        [Infinity, 0, 0, 1],
        [0, 0, 0, 1],
      ],
    }),
    /non-finite float/,
  );
});
test('duplicate/decreasing/negative/nonfinite time input fails', () => {
  for (const times of [
    [0, 0],
    [1, 0],
    [-1, 1],
  ])
    expectDataError(fixture({ times }), /nonnegative and strictly increasing/);
  expectDataError(fixture({ times: [0, NaN] }), /non-finite float/);
});
test('wrong key count/type and normalized input/output fail', () => {
  expectDataError(fixture({ edit: (d) => d.accessors[1].count-- }), /exact key count/);
  expectDataError(
    fixture({
      edit: (d) => {
        d.accessors[1].type = 'VEC3';
      },
    }),
    /output type/,
  );
  for (const i of [0, 1])
    expectDataError(
      fixture({
        edit: (d) => {
          d.accessors[i].normalized = true;
        },
      }),
      /unnormalized/,
    );
});
test('invalid references, duplicate target, unsupported path/interpolation fail', () => {
  expectDataError(
    fixture({
      edit: (d) => {
        d.animations[0].channels[0].sampler = 9;
      },
    }),
    /invalid reference/,
  );
  expectDataError(
    fixture({
      edit: (d) => {
        d.animations[0].channels[0].target.node = 9;
      },
    }),
    /invalid reference/,
  );
  expectDataError(
    fixture({
      edit: (d) => d.animations[0].channels.push(structuredClone(d.animations[0].channels[0])),
    }),
    /duplicate node\/property/,
  );
  expectDataError(
    fixture({
      edit: (d) => {
        d.animations[0].channels[0].target.path = 'weights';
      },
    }),
    /unsupported target path/,
  );
  expectDataError(
    fixture({
      edit: (d) => {
        d.animations[0].samplers[0].interpolation = 'UNKNOWN';
      },
    }),
    /unsupported interpolation/,
  );
});
test('unnamed/duplicate/empty clips, sparse data and malformed GLB fail', () => {
  expectDataError(
    fixture({
      edit: (d) => {
        d.animations[0].name = '';
      },
    }),
    /unique names/,
  );
  expectDataError(
    fixture({ edit: (d) => d.animations.push(structuredClone(d.animations[0])) }),
    /unique names/,
  );
  expectDataError(
    fixture({
      edit: (d) => {
        d.animations = [];
      },
    }),
    /at least one/,
  );
  expectDataError(
    fixture({
      edit: (d) => {
        d.accessors[1].sparse = {};
      },
    }),
    /sparse/,
  );
  expectDataError(Buffer.alloc(8), /header truncated/);
});
test('required names are a subset check, distinct from the runtime contract', () => {
  const r = inspectAnimations(fixture(), { requiredClips: ['Idle', 'Shoot'] });
  assert.equal(r.scanComplete, true);
  assert.deepEqual(r.missingRequiredClips, ['Idle']);
  assert.equal(r.findings[0].code, 'MISSING_REQUIRED_CLIP');
  assert.equal(inspectAnimations(fixture(), { requiredClips: ['Shoot'] }).status, 'PASS');
});
test('real88 flags Arm.R pairs0/1 and6/7, real89 clears them but misses six Kai names', () => {
  const bad = readFileSync(
      join(ASSETS, 'shoot-glb-roundtrip-study/Unit-K-Shoot-Roundtrip-draft.glb'),
    ),
    fixed = readFileSync(
      join(ASSETS, 'shoot-sign-continuity-study/Unit-K-Shoot-SignContinuity-draft.glb'),
    );
  assert.deepEqual(
    signFindings(inspectAnimations(bad)).map((f) => [f.nodeName, ...f.keys]),
    [
      ['Arm.R', 0, 1],
      ['Arm.R', 6, 7],
    ],
  );
  assert.equal(inspectAnimations(fixed).status, 'PASS');
  const c = checkAnimationFile([
    join(ASSETS, 'shoot-sign-continuity-study/Unit-K-Shoot-SignContinuity-draft.glb'),
    '--require-kai-clips',
  ]);
  assert.equal(c.exitCode, 1);
  assert.deepEqual(c.report.missingRequiredClips, ['Idle', 'Run', 'Jump', 'Fall', 'Land', 'Dash']);
});
test('original11clip and shipped Kai cover actual manifest names without rig/quality acceptance', () => {
  for (const file of [
    join(ASSETS, 'land-plant-study/Unit-K-Land-Plant-draft.glb'),
    join(ROOT, 'game/public/assets/prototype3d/kai.glb'),
  ]) {
    const { report } = checkAnimationFile(['--require-kai-clips', file]);
    assert.deepEqual(report.missingRequiredClips, []);
    assert.equal(report.scanComplete, true);
    assert.equal(report.requiredClips.length, 7);
    assert.equal(report.fullKaiRuntimeContract, 'NOT_VERIFIED');
  }
});
test('CLI is cwd-independent, JSON stdout only, no input changes or new files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cv-animation-check-'));
  try {
    const file = join(dir, 'fixture.glb'),
      b = fixture();
    writeFileSync(file, b);
    const c = spawnSync(process.execPath, [CLI, file, '--require-kai-clips'], {
      cwd: dir,
      encoding: 'utf8',
    });
    assert.equal(c.status, 1);
    assert.equal(c.stderr, '');
    assert.equal(JSON.parse(c.stdout).clipNameContract.requested, true);
    assert.deepEqual(readdirSync(dir), ['fixture.glb']);
    assert.deepEqual(readFileSync(file), b);
    const good = spawnSync(process.execPath, [CLI, file], { cwd: dir, encoding: 'utf8' });
    assert.equal(good.status, 0);
    assert.equal(JSON.parse(good.stdout).status, 'PASS');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test('usage/read failures are NOT_VERIFIED exit2, and no output path is accepted', () => {
  for (const args of [
    [],
    ['missing.glb'],
    ['--out', 'report.json'],
    ['x.glb', 'y.glb'],
    ['--require-kai-clips', '--require-kai-clips'],
  ]) {
    const r = checkAnimationFile(args);
    assert.equal(r.exitCode, 2);
    assert.equal(r.report.status, 'NOT_VERIFIED');
  }
});
