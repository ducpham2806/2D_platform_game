/** Read-only export policy for embedded GLB animation data; never repairs keys. */
import { createHash } from 'node:crypto';
import { parseGlb } from './asset-check-lib.mjs';

export const ANIMATION_SCOPE =
  'Embedded uncompressed GLB2 animation shape/time/nonzero-quaternion and conservative CUBICSPLINE rotation sign policy. Negative dots request project review; they are not forbidden by glTF. Optional required names are not the complete Kai runtime contract. No normalization, repair, pose/fullcurve/C1/aim/contact/PBR/performance/art/G1 acceptance or Khronos validation.';
const check = (condition, message) => {
  if (!condition) throw new Error(message);
};
const array = (value, label) => {
  check(Array.isArray(value), `${label}: expected array`);
  return value;
};
const ref = (index, values, label) => {
  check(
    Number.isSafeInteger(index) && index >= 0 && index < values.length,
    `${label}: invalid reference ${index}`,
  );
  return values[index];
};
const names = (values, label) => {
  array(values, label);
  check(
    values.every((name) => typeof name === 'string' && name.trim().length > 0) &&
      new Set(values).size === values.length,
    `${label}: nonempty unique names required`,
  );
};

export function inspectAnimations(bytes, { requiredClips = [] } = {}) {
  const report = {
    schemaVersion: 1,
    scope: ANIMATION_SCOPE,
    status: 'NEEDS_WORK',
    ok: false,
    bytes: Buffer.isBuffer(bytes) ? bytes.length : null,
    sha256: Buffer.isBuffer(bytes) ? createHash('sha256').update(bytes).digest('hex') : null,
    scanComplete: false,
    clipNames: [],
    requiredClips,
    missingRequiredClips: [],
    summary: { rotationChannels: 0, cubicRotationChannels: 0, cubicRotationKeyPairs: 0 },
    rotations: [],
    findings: [],
    errors: [],
    quaternionNormPolicy:
      'Nonzero keys required; norm-squared deviation reported without tolerance or normalization.',
    fullKaiRuntimeContract: 'NOT_VERIFIED',
    humanArtApprovals: 0,
    G1: 'OPEN_NOT_ACCEPTED',
  };
  try {
    names(requiredClips, 'requiredClips');
    const { document: doc, decoded } = parseGlb(bytes);
    const animations = array(doc.animations ?? [], 'animations');
    check(animations.length > 0, 'animations: at least one named clip required');
    report.clipNames = animations.map((animation) => animation?.name);
    names(report.clipNames, 'animation clip names');
    report.missingRequiredClips = requiredClips.filter((name) => !report.clipNames.includes(name));
    for (const clipName of report.missingRequiredClips)
      report.findings.push({ code: 'MISSING_REQUIRED_CLIP', clipName });
    const nodes = array(doc.nodes, 'nodes');
    for (const [animationIndex, animation] of animations.entries()) {
      const label = `animation ${animationIndex} (${animation.name})`;
      const samplers = array(animation.samplers, `${label}.samplers`);
      check(samplers.length > 0, `${label}: empty samplers`);
      const streams = samplers.map((sampler, index) => {
        const input = ref(sampler?.input, decoded, `${label}.sampler ${index}.input`);
        const output = ref(sampler?.output, decoded, `${label}.sampler ${index}.output`);
        check(
          input.componentType === 5126 && input.type === 'SCALAR' && !input.normalized,
          `${label}.sampler ${index}: time input must be unnormalized FLOAT SCALAR`,
        );
        for (let key = 0; key < input.count; key++)
          check(
            input.value(key) >= 0 && (key === 0 || input.value(key) > input.value(key - 1)),
            `${label}.sampler ${index}: times must be nonnegative and strictly increasing`,
          );
        const interpolation = sampler.interpolation ?? 'LINEAR';
        check(
          ['LINEAR', 'STEP', 'CUBICSPLINE'].includes(interpolation),
          `${label}.sampler ${index}: unsupported interpolation`,
        );
        const factor = interpolation === 'CUBICSPLINE' ? 3 : 1;
        check(
          output.componentType === 5126 &&
            ['VEC3', 'VEC4'].includes(output.type) &&
            !output.normalized &&
            output.count === input.count * factor,
          `${label}.sampler ${index}: output must be unnormalized FLOAT VEC3/VEC4 with exact key count`,
        );
        return { input, output, interpolation, factor };
      });
      const channels = array(animation.channels, `${label}.channels`);
      check(channels.length > 0, `${label}: empty channels`);
      const targets = new Set();
      for (const [channelIndex, channel] of channels.entries()) {
        const stream = ref(channel?.sampler, streams, `${label}.channel ${channelIndex}.sampler`);
        const node = ref(channel.target?.node, nodes, `${label}.channel ${channelIndex}.node`);
        const path = channel.target?.path;
        check(
          ['rotation', 'translation', 'scale'].includes(path),
          `${label}.channel ${channelIndex}: unsupported target path (morph weights not covered)`,
        );
        const binding = `${channel.target.node}:${path}`;
        check(!targets.has(binding), `${label}: duplicate node/property target ${binding}`);
        targets.add(binding);
        const { input, output, interpolation, factor } = stream;
        check(
          output.type === (path === 'rotation' ? 'VEC4' : 'VEC3'),
          `${label}.channel ${channelIndex}: output type disagrees with target path`,
        );
        if (path !== 'rotation') continue;
        const location = {
          animationIndex,
          clipName: animation.name,
          channelIndex,
          samplerIndex: channel.sampler,
          nodeIndex: channel.target.node,
          nodeName: node.name ?? null,
        };
        let previous;
        let previousSquaredNorm;
        let minDot = null;
        let maxNormGap = 0;
        report.summary.rotationChannels++;
        if (interpolation === 'CUBICSPLINE') report.summary.cubicRotationChannels++;
        for (let key = 0; key < input.count; key++) {
          // CUBIC stores in tangent, value, out tangent. Only the value is a quaternion key.
          const row = key * factor + (factor === 3 ? 1 : 0);
          const value = [0, 1, 2, 3].map((component) => output.value(row, component));
          const squaredNorm = value.reduce((sum, component) => sum + component * component, 0);
          check(squaredNorm > 0, `${label}.channel ${channelIndex}: zero quaternion at key ${key}`);
          maxNormGap = Math.max(maxNormGap, Math.abs(squaredNorm - 1));
          if (previous) {
            const dot = value.reduce(
              (sum, component, index) => sum + component * previous[index],
              0,
            );
            const normalizedDot = dot / Math.sqrt(squaredNorm * previousSquaredNorm);
            minDot = minDot === null ? normalizedDot : Math.min(minDot, normalizedDot);
            if (interpolation === 'CUBICSPLINE') {
              report.summary.cubicRotationKeyPairs++;
              if (dot < 0)
                report.findings.push({
                  code: 'CUBIC_ROTATION_SIGN_DISCONTINUITY',
                  ...location,
                  keys: [key - 1, key],
                  seconds: [input.value(key - 1), input.value(key)],
                  dot,
                  normalizedDot,
                });
            }
          }
          previous = value;
          previousSquaredNorm = squaredNorm;
        }
        report.rotations.push({
          ...location,
          interpolation,
          keyCount: input.count,
          minimumAdjacentNormalizedDot: minDot,
          maximumAbsKeyNormSquaredMinusOne: maxNormGap,
        });
      }
    }
    report.scanComplete = true;
  } catch (error) {
    report.errors.push(error.message);
  }
  report.ok = report.scanComplete && report.errors.length === 0 && report.findings.length === 0;
  report.status = report.ok ? 'PASS' : 'NEEDS_WORK';
  return report;
}
