/** ST70 DRAFT: one-rig integrated-taper3 angular velocity carry; fork of frozenST67. */
// Frozen ST56 envelope formula copied here to retain the injected-only portable helper interface.
function overlayWeight(age, duration, cfg) {
  if (!Number.isFinite(age) || !Number.isFinite(duration) || duration <= 0)
    throw Error("Invalid shot age/duration");
  const fi = cfg.overlayFadeInSeconds,
    fo = cfg.overlayFadeOutSeconds;
  if (
    !Number.isFinite(fi) ||
    !Number.isFinite(fo) ||
    fi <= 0 ||
    fo <= 0 ||
    fi + fo >= duration
  )
    throw Error("Invalid overlay windows");
  const smooth = (x) => {
    const u = Math.max(0, Math.min(1, x));
    return u * u * u * (10 + u * (-15 + 6 * u));
  };
  if (age <= 0 || age >= duration) return 0;
  if (age < fi) return smooth(age / fi);
  if (age > duration - fo) return 1 - smooth((age - (duration - fo)) / fo);
  return 1;
}
function spatialVector(T, q, q0) {
  const delta = q
    .clone()
    .normalize()
    .multiply(q0.clone().normalize().invert())
    .normalize();
  if (delta.w < 0) delta.set(-delta.x, -delta.y, -delta.z, -delta.w);
  const n = Math.hypot(delta.x, delta.y, delta.z),
    scale = n < 1e-15 ? 2 : (2 * Math.atan2(n, delta.w)) / n;
  return new T.Vector3(delta.x * scale, delta.y * scale, delta.z * scale);
}

export function createSingleRigVelocityCarrySession(
  T,
  gltf,
  fitGltf,
  config,
  dependencies,
) {
  const maskNames = ["ArmR.quaternion", "ForearmR.quaternion"];
  const markerNames = ["Muzzle", "Pelvis", "FootL", "FootR"];
  const cloneSkeleton = dependencies?.cloneSkeleton;
  if (T?.REVISION !== "170" || typeof cloneSkeleton !== "function")
    throw Error("Expected Three r170 and an explicit SkeletonUtils clone");
  if (!gltf?.scene?.isObject3D || !Array.isArray(gltf.animations))
    throw Error("Expected a loaded character GLTF");
  if (
    !Array.isArray(config?.rotationMask) ||
    config.rotationMask.length !== 2 ||
    new Set(config.rotationMask).size !== 2 ||
    maskNames.some((name) => !config.rotationMask.includes(name))
  )
    throw Error("Expected exactly ArmR/ForearmR quaternion mask");
  const clips = new Map();
  for (const clip of gltf.animations) {
    if (
      !(clip instanceof T.AnimationClip) ||
      !clip.name ||
      clips.has(clip.name) ||
      !Number.isFinite(clip.duration) ||
      clip.duration <= 0
    )
      throw Error(
        "Expected unique native clips with finite positive durations",
      );
    clips.set(clip.name, clip);
  }
  const runClip = clips.get("Run"),
    shootClip = clips.get("Shoot");
  for (const clip of [runClip, shootClip]) {
    if (
      !clip ||
      clip.tracks.length !== 39 ||
      new Set(clip.tracks.map((t) => t.name)).size !== 39
    )
      throw Error("Expected full unique 39-track Run/Shoot");
    for (const name of maskNames) {
      const track = clip.tracks.find((t) => t.name === name);
      if (!track || track.ValueTypeName !== "quaternion")
        throw Error("Missing quaternion mask track");
    }
  }
  const cfg = {
    basePhaseSeconds: config.basePhaseSeconds,
    overlayFadeInSeconds: config.overlayFadeInSeconds,
    overlayFadeOutSeconds: config.overlayFadeOutSeconds,
  };
  if (
    !Number.isFinite(cfg.basePhaseSeconds) ||
    cfg.basePhaseSeconds < 0 ||
    cfg.basePhaseSeconds >= runClip.duration
  )
    throw Error("Expected finite Run phase inside the source duration");
  overlayWeight(0, shootClip.duration, cfg);
  const bridgeDuration = config.bridgeDurationSeconds;
  if (
    !Number.isFinite(bridgeDuration) ||
    bridgeDuration <= 0 ||
    bridgeDuration >= shootClip.duration
  )
    throw Error("Expected finite positive bridge shorter than Shoot");
  const velocitySampleSeconds = config.velocitySampleSeconds,
    velocityBoundaryEpsilonSeconds = config.velocityBoundaryEpsilonSeconds;
  if (
    config.velocityMethod !== "integrated-taper3" ||
    config.velocityTimeSemantics !== "AUTHORED_UNPAUSED_TIME" ||
    !Number.isFinite(velocitySampleSeconds) ||
    velocitySampleSeconds <=
      32 * Number.EPSILON * Math.max(1, runClip.duration) ||
    velocitySampleSeconds >= bridgeDuration / 2 ||
    !Number.isFinite(velocityBoundaryEpsilonSeconds) ||
    velocityBoundaryEpsilonSeconds <= 0 ||
    velocityBoundaryEpsilonSeconds >= velocitySampleSeconds / 4
  )
    throw Error(
      "Expected finite representable velocity sampling and explicit authored-time taper3 contract",
    );
  for (const name of [...markerNames, "ArmR", "ForearmR"])
    if (!gltf.scene.getObjectByName(name))
      throw Error("Missing character marker: " + name);
  const sourceMount = fitGltf?.scene?.getObjectByName("Fit_MuzzleMount");
  const burstClip = fitGltf?.animations?.find((c) => c.name === "MuzzleBurst");
  if (
    !sourceMount?.getObjectByName("UnitK_MuzzleVFX") ||
    !(burstClip instanceof T.AnimationClip) ||
    !Number.isFinite(burstClip.duration) ||
    burstClip.duration <= 0
  )
    throw Error("Missing fitted MuzzleBurst source");

  const rootGroup = new T.Group();
  rootGroup.name = "UnitKSingleRigVelocityCarryReview";
  let characterRoot = null,
    characterMixer = null,
    effectMount = null,
    effectMixer = null,
    effectAction = null,
    markers = null;
  let state = "active",
    paused = false,
    shotActive = false,
    shotAge = 0,
    shotWeight = 0,
    shotCount = 0;
  let burstVisible = false,
    burstTime = 0,
    burstCount = 0;
  let armNodes = null,
    nativeQ = null,
    capturedQ = null;
  let carryActive = false,
    carryAge = 0,
    carryWeight = 0,
    carryCount = 0;
  let capturedOmega = null,
    nativeInterpolants = null,
    lastVelocityEstimate = null,
    maxSamplerResidual = 0;
  const modulo = (t, d) => ((t % d) + d) % d;
  function nativeAt(offset, baseOnly = false) {
    const rt = modulo(actions.get("Run.arm").time + offset, runClip.duration),
      age = Math.max(0, Math.min(shootClip.duration, shotAge + offset)),
      beta = baseOnly
        ? 0
        : Math.max(0, Math.min(1, overlayWeight(age, shootClip.duration, cfg)));
    return nativeInterpolants.map((pair) => {
      const a = Array.from(pair.run.evaluate(rt)),
        b = Array.from(pair.shoot.evaluate(age)),
        out = new Float64Array(4);
      T.Quaternion.slerpFlat(out, 0, a, 0, b, 0, beta);
      return new T.Quaternion().fromArray(out);
    });
  }
  function predicted(q, omega, age) {
    if (age <= 0) return q.clone();
    const u = Math.max(0, Math.min(1, age / bridgeDuration)),
      theta = age * (1 - 1.5 * u + u * u - 0.25 * u * u * u),
      length = omega.length();
    if (length === 0) return q.clone();
    const half = (length * theta) / 2,
      scale = Math.sin(half) / length;
    return new T.Quaternion(
      omega.x * scale,
      omega.y * scale,
      omega.z * scale,
      Math.cos(half),
    ).multiply(q);
  }
  function displayAt(offset, baseOnly = false) {
    const q = nativeAt(offset, baseOnly);
    const authoredAge = shotAge + offset;
    // A negative sample can lie in the retained last bridge after its current active flag ended.
    const retainedCompletedBridge =
      offset < 0 &&
      capturedQ &&
      capturedOmega &&
      authoredAge >= 0 &&
      authoredAge < bridgeDuration;
    if ((carryActive || retainedCompletedBridge) && !baseOnly) {
      const age = Math.max(0, Math.min(bridgeDuration, authoredAge)),
        u = age / bridgeDuration,
        gamma = u * u * u * (10 + u * (-15 + 6 * u));
      return q.map((target, i) =>
        predicted(capturedQ[i], capturedOmega[i], age).slerp(target, gamma),
      );
    }
    return q;
  }
  function estimateVelocity(actual) {
    const modeled = displayAt(0);
    let residual = 0;
    modeled.forEach((q, i) => {
      const a = q.toArray(),
        b = actual[i].toArray();
      residual = Math.max(residual, ...a.map((v, j) => Math.abs(v - b[j])));
    });
    maxSamplerResidual = Math.max(maxSamplerResidual, residual);
    const reuse = (mode) => ({
      omega: capturedOmega.map((v) => v.clone()),
      metadata: {
        mode,
        effectiveSampleSeconds: null,
        stencilUsesCompletedBridge: false,
        currentSamplerComponentResidual: residual,
      },
    });
    if (carryActive && carryAge <= velocityBoundaryEpsilonSeconds)
      return reuse("near-start-reuse-captured-rate");
    let baseOnly = shotAge <= velocityBoundaryEpsilonSeconds,
      h = baseOnly
        ? velocitySampleSeconds
        : Math.min(
            velocitySampleSeconds,
            shotAge / 2,
            carryActive ? carryAge / 2 : Infinity,
          ),
      mode = baseOnly
        ? "near-start-native-Run-continuation"
        : h < velocitySampleSeconds
          ? "adaptive-left-in-current-regime"
          : "fixed-left-in-current-regime";
    const rt = actions.get("Run.arm").time;
    if (
      !Number.isFinite(h) ||
      h <= 0 ||
      rt - h === rt ||
      (!baseOnly && shotAge - h === shotAge)
    ) {
      if (carryActive) return reuse("unrepresentable-step-reuse-captured-rate");
      baseOnly = true;
      h = velocitySampleSeconds;
      mode = "unrepresentable-step-native-Run-continuation";
    }
    const stencilUsesCompletedBridge = Boolean(
      !carryActive &&
      !baseOnly &&
      capturedQ &&
      capturedOmega &&
      shotAge - 2 * h >= 0 &&
      shotAge - 2 * h < bridgeDuration,
    );
    if (stencilUsesCompletedBridge)
      mode =
        h < velocitySampleSeconds
          ? "adaptive-left-through-completed-bridge"
          : "fixed-left-through-completed-bridge";
    const near = displayAt(-h, baseOnly),
      far = displayAt(-2 * h, baseOnly),
      anchor = baseOnly ? nativeAt(0, true) : actual;
    const omega = near.map((q, i) =>
      spatialVector(T, q, anchor[i])
        .multiplyScalar(-4)
        .add(spatialVector(T, far[i], anchor[i]))
        .multiplyScalar(1 / (2 * h)),
    );
    if (omega.some((v) => !v.toArray().every(Number.isFinite)))
      throw Error("Nonfinite outgoing velocity estimate");
    return {
      omega,
      metadata: {
        mode,
        effectiveSampleSeconds: h,
        stencilUsesCompletedBridge,
        currentSamplerComponentResidual: residual,
      },
    };
  }
  function restoreNative() {
    if (nativeQ)
      armNodes.forEach((node, i) => node.quaternion.copy(nativeQ[i]));
  }
  function applyCharacterPose() {
    nativeQ = armNodes.map((node) => node.quaternion.clone());
    carryWeight = carryActive
      ? Math.max(
          0,
          Math.min(
            1,
            (() => {
              const u = Math.max(0, Math.min(1, carryAge / bridgeDuration));
              return u * u * u * (10 + u * (-15 + 6 * u));
            })(),
          ),
        )
      : carryAge >= bridgeDuration
        ? 1
        : 0;
    if (carryActive)
      armNodes.forEach((node, i) =>
        node.quaternion
          .copy(predicted(capturedQ[i], capturedOmega[i], carryAge))
          .slerp(nativeQ[i], carryWeight),
      );
  }
  const actions = new Map(),
    derivedClips = [];
  function live() {
    if (state === "disposed")
      throw Error("Single-rig pose-carry session disposed");
  }
  function draw() {
    rootGroup.updateWorldMatrix(true, true);
    characterRoot.traverse((node) => {
      if (node.isSkinnedMesh) node.skeleton.update();
    });
  }
  function weights() {
    actions.get("Run.body").setEffectiveWeight(1);
    actions.get("Run.arm").setEffectiveWeight(1 - shotWeight);
    actions.get("Shoot.arm").setEffectiveWeight(shotWeight);
  }
  function cleanup() {
    for (const mixer of [characterMixer, effectMixer]) {
      if (mixer) {
        mixer.stopAllAction();
        mixer.uncacheRoot(mixer.getRoot());
      }
    }
    if (effectMount) {
      effectMount.visible = false;
      effectMount.removeFromParent();
    }
    characterRoot?.removeFromParent();
    rootGroup.clear();
    actions.clear();
    derivedClips.length = 0;
    armNodes = nativeQ = capturedQ = null;
    capturedOmega = nativeInterpolants = lastVelocityEstimate = null;
    maxSamplerResidual = 0;
    carryActive = false;
    carryAge = carryWeight = carryCount = 0;
    characterRoot =
      characterMixer =
      effectMount =
      effectMixer =
      effectAction =
      markers =
        null;
  }
  function inspect() {
    let effect = null;
    if (effectMount) {
      const muzzle = new T.Vector3().setFromMatrixPosition(
        markers.Muzzle.matrixWorld,
      );
      const anchor = new T.Vector3().setFromMatrixPosition(
        effectMount.matrixWorld,
      );
      const axis = new T.Vector3(0, 1, 0).transformDirection(
        markers.Muzzle.matrixWorld,
      );
      const forward = new T.Vector3(0, 0, 1).transformDirection(
        effectMount.matrixWorld,
      );
      const delta = anchor.clone().sub(muzzle),
        offset = delta.dot(axis);
      effect = {
        mountWorldMatrix: effectMount.matrixWorld.toArray(),
        forwardOffsetM: offset,
        lateralOffsetM: delta.addScaledVector(axis, -offset).length(),
        axisDot: forward.dot(axis),
      };
    }
    return {
      state,
      baseClip: "Run",
      paused,
      characterMixerTime: characterMixer?.time ?? null,
      effectMixerTime: effectMixer?.time ?? null,
      shot: {
        active: shotActive,
        ageSeconds: shotAge,
        weight: shotWeight,
        durationSeconds: shootClip.duration,
        triggerCount: shotCount,
      },
      carry: {
        active: carryActive,
        ageSeconds: carryAge,
        durationSeconds: bridgeDuration,
        weight: carryWeight,
        triggerCount: carryCount,
        nativeLocalQuaternions: nativeQ?.map((q) => q.toArray()) ?? null,
        capturedLocalQuaternions: capturedQ?.map((q) => q.toArray()) ?? null,
      },
      velocity: {
        method: "integrated-taper3",
        timeSemantics: "AUTHORED_UNPAUSED_TIME",
        requestedSampleSeconds: velocitySampleSeconds,
        boundaryEpsilonSeconds: velocityBoundaryEpsilonSeconds,
        capturedAngularVelocities:
          capturedOmega?.map((v) => v.toArray()) ?? null,
        lastEstimate: lastVelocityEstimate ? { ...lastVelocityEstimate } : null,
        maxCurrentSamplerComponentResidual: maxSamplerResidual,
        sourceSamplerCount: nativeInterpolants ? 4 : 0,
      },
      burst: {
        visible: burstVisible,
        timeSeconds: burstTime,
        durationSeconds: burstClip.duration,
        triggerCount: burstCount,
      },
      actions: Array.from(actions, ([clip, action]) => ({
        clip,
        time: action.time,
        effectiveWeight: action.getEffectiveWeight(),
        enabled: action.enabled,
        paused: action.paused,
        running: action.isRunning(),
      })),
      markers: markers
        ? Object.fromEntries(
            markerNames.map((name) => [
              name,
              new T.Vector3()
                .setFromMatrixPosition(markers[name].matrixWorld)
                .toArray(),
            ]),
          )
        : null,
      characterRootMatrix: characterRoot?.matrixWorld.toArray() ?? null,
      muzzleWorldMatrix: markers?.Muzzle.matrixWorld.toArray() ?? null,
      effect,
      resources: {
        characterRigCount: characterRoot ? 1 : 0,
        characterMixerCount: characterMixer ? 1 : 0,
        effectMixerCount: effectMixer ? 1 : 0,
        totalMixerCount:
          Number(Boolean(characterMixer)) + Number(Boolean(effectMixer)),
        mountCount: effectMount ? 1 : 0,
        rootChildCount: rootGroup.children.length,
        characterActionCount: actions.size,
      },
    };
  }
  function triggerShoot() {
    live();
    if (shotCount === Number.MAX_SAFE_INTEGER)
      throw Error("Review shot trigger count exhausted");
    const outgoing = armNodes.map((node) => node.quaternion.clone());
    const interrupted = shotActive || carryActive;
    // Read-only sampling completes before any actual/native state mutation.
    const velocityEstimate = interrupted ? estimateVelocity(outgoing) : null;
    restoreNative();
    actions.get("Shoot.arm").reset().setEffectiveWeight(0).play();
    shotActive = true;
    shotAge = 0;
    shotWeight = 0;
    shotCount++;
    carryActive = interrupted;
    carryAge = carryWeight = 0;
    capturedQ = interrupted ? outgoing : null;
    capturedOmega = velocityEstimate?.omega ?? null;
    lastVelocityEstimate = velocityEstimate?.metadata ?? null;
    if (interrupted) carryCount++;
    weights();
    characterMixer.update(0);
    applyCharacterPose();
    draw();
    return inspect();
  }
  function triggerBurst() {
    live();
    if (burstCount === Number.MAX_SAFE_INTEGER)
      throw Error("Review burst trigger count exhausted");
    effectAction.reset().play();
    burstTime = 0;
    burstVisible = true;
    burstCount++;
    effectMount.visible = true;
    effectMixer.update(0);
    draw();
    return inspect();
  }
  function advance(dt, options = {}) {
    live();
    if (
      !options ||
      typeof options !== "object" ||
      Array.isArray(options) ||
      (options.paused !== undefined && typeof options.paused !== "boolean")
    )
      throw Error("Expected boolean paused review option");
    const nextPaused = options.paused ?? false;
    if (
      !Number.isFinite(dt) ||
      dt < 0 ||
      !Number.isFinite(effectMixer.time + dt) ||
      (!nextPaused &&
        (!Number.isFinite(characterMixer.time + dt) ||
          !Number.isFinite((characterMixer.time + dt) / runClip.duration) ||
          !Number.isFinite(shotAge + dt)))
    )
      throw Error("Expected finite nonnegative delta and finite native clocks");
    paused = nextPaused;
    if (!paused) {
      restoreNative();
      if (carryActive) {
        carryAge = Math.min(bridgeDuration, carryAge + dt);
        carryActive = carryAge < bridgeDuration;
      }
      if (shotActive) {
        shotAge = Math.min(shootClip.duration, shotAge + dt);
        // Preserve the frozen envelope while bounding its floating-point residual.
        shotWeight = Math.max(
          0,
          Math.min(1, overlayWeight(shotAge, shootClip.duration, cfg)),
        );
        shotActive = shotAge < shootClip.duration;
      }
      weights();
      characterMixer.update(dt);
      applyCharacterPose();
    }
    effectMixer.update(dt);
    if (burstVisible) {
      burstTime = Math.min(burstClip.duration, burstTime + dt);
      burstVisible = burstTime < burstClip.duration;
      effectMount.visible = burstVisible;
    }
    draw();
    return inspect();
  }
  function startBase() {
    for (const name of ["Run.body", "Run.arm"]) {
      const action = actions.get(name).reset().setEffectiveWeight(1).play();
      action.time = cfg.basePhaseSeconds;
    }
    actions.get("Shoot.arm").reset().setEffectiveWeight(0);
  }
  function reset() {
    live();
    characterMixer.stopAllAction();
    effectMixer.stopAllAction();
    startBase();
    carryActive = false;
    carryAge = carryWeight = carryCount = 0;
    capturedQ = null;
    capturedOmega = lastVelocityEstimate = null;
    maxSamplerResidual = 0;
    shotActive = false;
    shotAge = shotWeight = shotCount = 0;
    paused = false;
    burstVisible = false;
    burstTime = burstCount = 0;
    effectMount.visible = false;
    characterMixer.update(0);
    applyCharacterPose();
    draw();
    return inspect();
  }
  function dispose() {
    if (state !== "disposed") {
      cleanup();
      state = "disposed";
      paused = shotActive = burstVisible = false;
      shotAge = shotWeight = shotCount = burstTime = burstCount = 0;
    }
    return inspect();
  }
  try {
    const clonedCharacter = cloneSkeleton(gltf.scene);
    if (
      !clonedCharacter?.isObject3D ||
      clonedCharacter === gltf.scene ||
      clonedCharacter.parent
    )
      throw Error("Expected an independent detached character clone");
    if (
      [...markerNames, "ArmR", "ForearmR"].some(
        (name) => !clonedCharacter.getObjectByName(name),
      )
    )
      throw Error("Cloned rig lost required markers");
    characterRoot = clonedCharacter;
    rootGroup.add(characterRoot);
    markers = Object.fromEntries(
      markerNames.map((name) => [name, characterRoot.getObjectByName(name)]),
    );
    armNodes = ["ArmR", "ForearmR"].map((name) =>
      characterRoot.getObjectByName(name),
    );
    characterMixer = new T.AnimationMixer(characterRoot);
    const mask = new Set(maskNames);
    for (const [name, clip, filter] of [
      ["Run.body", runClip, (track) => !mask.has(track.name)],
      ["Run.arm", runClip, (track) => mask.has(track.name)],
      ["Shoot.arm", shootClip, (track) => mask.has(track.name)],
    ]) {
      const derived = new T.AnimationClip(
        "ReviewMasked_" + name,
        clip.duration,
        clip.tracks.filter(filter).map((track) => track.clone()),
      );
      derivedClips.push(derived);
      const action = characterMixer.clipAction(derived);
      if (name === "Shoot.arm") {
        action.setLoop(T.LoopOnce, 1);
        action.clampWhenFinished = true;
      }
      actions.set(name, action);
    }
    const clonedMount = sourceMount.clone(true);
    if (
      !clonedMount?.isObject3D ||
      clonedMount === sourceMount ||
      clonedMount.parent
    )
      throw Error("Expected an independent detached fitted mount clone");
    if (!clonedMount.getObjectByName("UnitK_MuzzleVFX"))
      throw Error("Cloned fitted mount lost effect");
    effectMount = clonedMount;
    effectMount.visible = false;
    markers.Muzzle.add(effectMount);
    effectMixer = new T.AnimationMixer(effectMount);
    effectAction = effectMixer.clipAction(burstClip).setLoop(T.LoopOnce, 1);
    effectAction.clampWhenFinished = true;
    nativeInterpolants = maskNames.map((name) => ({
      run: runClip.tracks
        .find((t) => t.name === name)
        .createInterpolant(new Float64Array(4)),
      shoot: shootClip.tracks
        .find((t) => t.name === name)
        .createInterpolant(new Float64Array(4)),
    }));
    startBase();
    characterMixer.update(0);
    applyCharacterPose();
    draw();
  } catch (error) {
    cleanup();
    throw error;
  }
  return {
    rootGroup,
    triggerShoot,
    triggerBurst,
    advance,
    reset,
    dispose,
    inspect,
    getOwnedResources: () => ({
      characterRoot,
      characterMixer,
      effectMount,
      effectMixer,
      derivedClips: [...derivedClips],
    }),
  };
}
