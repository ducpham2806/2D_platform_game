/** ST71 diagnostic observer. No scene update, clone, mixer, sampling or source mutation. */
function matrixArray(value) {
  const a = Array.from(value?.elements ?? value ?? []);
  if (
    a.length !== 16 ||
    !a.every(Number.isFinite) ||
    Math.max(
      Math.abs(a[3]),
      Math.abs(a[7]),
      Math.abs(a[11]),
      Math.abs(a[15] - 1),
    ) > 1e-12
  )
    throw Error("Expected finite affine world matrix");
  return a;
}
const difference = (a, b) =>
  Math.max(0, ...a.map((v, i) => Math.abs(v - b[i])));
const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

export function aimReferenceMetrics(actualWorld, nativeWorld, guideLengthM) {
  if (!Number.isFinite(guideLengthM) || guideLengthM <= 0)
    throw Error("Expected positive diagnostic guide length");
  const a = matrixArray(actualWorld),
    n = matrixArray(nativeWorld);
  const frame = (m) => {
    const length = Math.hypot(m[4], m[5], m[6]);
    if (!(length > 0) || !Number.isFinite(length))
      throw Error("Degenerate Muzzle +Y axis");
    const position = m.slice(12, 15),
      forward = [m[4] / length, m[5] / length, m[6] / length];
    const tip = position.map((v, i) => v + guideLengthM * forward[i]);
    if (!tip.every(Number.isFinite)) throw Error("Nonfinite diagnostic tip");
    return { position, forward, tip };
  };
  const x = frame(a),
    y = frame(n),
    u = x.forward,
    v = y.forward;
  const cross = [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
  return {
    actualMuzzleM: x.position,
    nativeMuzzleM: y.position,
    actualForward: u,
    nativeForward: v,
    actualTipM: x.tip,
    nativeTipM: y.tip,
    socketSeparationM: distance(x.position, y.position),
    angleRadians: Math.atan2(
      Math.hypot(...cross),
      u.reduce((s, t, i) => s + t * v[i], 0),
    ),
    tipSeparationM: distance(x.tip, y.tip),
    guideLengthM,
    reference: "same-time-native-masked-incoming",
  };
}

export function measureSingleRigAimReference(T, session, guideLengthM) {
  if (
    T?.REVISION !== "170" ||
    typeof session?.inspect !== "function" ||
    typeof session?.getOwnedResources !== "function"
  )
    throw Error("Expected r170 review session");
  const receipt = session.inspect();
  if (receipt.state === "disposed") return null;
  const root = session.getOwnedResources().characterRoot;
  const muzzle = root?.getObjectByName("Muzzle"),
    native = receipt.carry?.nativeLocalQuaternions;
  if (
    !muzzle ||
    native?.length !== 2 ||
    native.some((q) => q.length !== 4 || !q.every(Number.isFinite))
  )
    throw Error("Missing live character/native arm cache");
  const reverse = [],
    seen = new Set();
  for (let node = muzzle; node; node = node.parent) {
    if (seen.has(node)) throw Error("Cyclic ancestor chain");
    seen.add(node);
    reverse.push(node);
    if (node === root) break;
  }
  if (reverse.at(-1) !== root) throw Error("Muzzle outside owned character");
  const prefix = root.parent
    ? root.parent.matrixWorld.clone()
    : new T.Matrix4();
  matrixArray(prefix);
  // r170 updateWorldMatrix may leave matrixWorldNeedsUpdate true after a valid update.
  // Check numeric TRS/matrix coherence instead of treating that flag as freshness proof.
  const ancestors = [],
    parentSeen = new Set();
  for (let n = root.parent; n; n = n.parent) {
    if (parentSeen.has(n) || !n.matrixAutoUpdate)
      throw Error("Unsupported cyclic/static parent chain");
    parentSeen.add(n);
    const local = new T.Matrix4().compose(n.position, n.quaternion, n.scale);
    if (difference(local.elements, n.matrix.elements) > 1e-10)
      throw Error("Dirty ancestor local TRS/matrix");
    ancestors.unshift(local);
  }
  const expectedPrefix = new T.Matrix4();
  for (const local of ancestors) expectedPrefix.multiply(local);
  if (difference(expectedPrefix.elements, prefix.elements) > 1e-10)
    throw Error("Refresh helper world matrices before observing");
  const actual = prefix.clone(),
    target = prefix.clone(),
    lineage = [];
  for (const node of reverse.reverse()) {
    if (!node.matrixAutoUpdate)
      throw Error(
        "Observer requires fresh auto-updated TRS in character chain",
      );
    const local = new T.Matrix4().compose(
      node.position,
      node.quaternion,
      node.scale,
    );
    if (difference(local.elements, node.matrix.elements) > 1e-10)
      throw Error("Dirty local matrix/TRS; observer never updates source");
    const index = node.name === "ArmR" ? 0 : node.name === "ForearmR" ? 1 : -1;
    const rotation =
      index < 0 ? node.quaternion : new T.Quaternion().fromArray(native[index]);
    actual.multiply(local);
    target.multiply(
      new T.Matrix4().compose(node.position, rotation, node.scale),
    );
    lineage.push({
      name: node.name,
      position: node.position.toArray(),
      quaternion: node.quaternion.toArray(),
      nativeQuaternion: rotation.toArray(),
      scale: node.scale.toArray(),
      replaced: index >= 0,
    });
  }
  if (
    lineage.filter((n) => n.replaced).length !== 2 ||
    difference(actual.elements, muzzle.matrixWorld.elements) > 1e-10
  )
    throw Error("Unexpected mask ancestry or stale world matrices");
  const actualWorldMatrix = muzzle.matrixWorld.toArray(),
    nativeWorldMatrix = target.toArray();
  return {
    ...aimReferenceMetrics(actualWorldMatrix, nativeWorldMatrix, guideLengthM),
    actualWorldMatrix,
    nativeWorldMatrix,
    prefixWorldMatrix: prefix.toArray(),
    lineage,
    sourceClock: {
      characterMixerTime: receipt.characterMixerTime,
      shotAgeSeconds: receipt.shot.ageSeconds,
      shotWeight: receipt.shot.weight,
      carryAgeSeconds: receipt.carry.ageSeconds,
    },
    helperRigCount: receipt.resources.characterRigCount,
    helperTotalMixers: receipt.resources.totalMixerCount,
    referenceRigCount: 0,
    referenceMixerCount: 0,
  };
}
