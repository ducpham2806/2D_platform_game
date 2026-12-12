/** Review-only native full-body playback: one character rig/mixer plus one fitted effect mixer. */
export function createSingleRigReviewSession(
  T,
  gltf,
  fitGltf,
  config,
  dependencies,
) {
  const requiredClips = [
    "Idle",
    "Run",
    "Jump",
    "Fall",
    "Land",
    "Dash",
    "Shoot",
  ];
  const markerNames = ["Muzzle", "Pelvis", "FootL", "FootR"];
  const cloneSkeleton = dependencies?.cloneSkeleton;
  if (T?.REVISION !== "170" || typeof cloneSkeleton !== "function")
    throw new Error("Expected Three r170 and an explicit SkeletonUtils clone");
  if (!gltf?.scene?.isObject3D || !Array.isArray(gltf.animations))
    throw new Error("Expected a loaded character GLTF");
  if (!Number.isFinite(config?.fadeSeconds) || config.fadeSeconds <= 0)
    throw new Error("Expected a finite positive review fade duration");
  const fadeSeconds = config.fadeSeconds;
  const clips = new Map();
  for (const clip of gltf.animations) {
    if (!clip?.isAnimationClip && !(clip instanceof T.AnimationClip))
      throw new Error("Expected native animation clips");
    if (
      !clip.name ||
      clips.has(clip.name) ||
      !Number.isFinite(clip.duration) ||
      clip.duration <= 0
    )
      throw new Error(
        "Expected unique named clips with finite positive durations",
      );
    clips.set(clip.name, clip);
  }
  for (const name of requiredClips)
    if (!clips.has(name))
      throw new Error(`Missing required character clip: ${name}`);
  for (const name of markerNames)
    if (!gltf.scene.getObjectByName(name))
      throw new Error(`Missing character marker: ${name}`);
  const sourceMount = fitGltf?.scene?.getObjectByName("Fit_MuzzleMount");
  const burstClip = fitGltf?.animations?.find(
    (clip) => clip.name === "MuzzleBurst",
  );
  if (
    !sourceMount?.getObjectByName("UnitK_MuzzleVFX") ||
    !burstClip ||
    !Number.isFinite(burstClip.duration) ||
    burstClip.duration <= 0
  )
    throw new Error("Missing fitted MuzzleBurst source");

  const rootGroup = new T.Group();
  rootGroup.name = "UnitKSingleRigReviewSession";
  let characterRoot = null,
    characterMixer = null,
    effectMount = null,
    effectMixer = null;
  let effectAction = null,
    state = "active",
    selectedClip = "Idle",
    paused = false;
  let burstVisible = false,
    burstTime = 0,
    triggerCount = 0;
  const actions = new Map();
  const minDuration = Math.min(
    ...requiredClips.map((name) => clips.get(name).duration),
  );
  let markers = null;

  function live() {
    if (state === "disposed")
      throw new Error("Single-rig review session disposed");
  }
  function draw() {
    rootGroup.updateWorldMatrix(true, true);
    characterRoot.traverse((node) => {
      if (node.isSkinnedMesh) node.skeleton.update();
    });
  }
  function cleanup() {
    for (const mixer of [characterMixer, effectMixer]) {
      if (!mixer) continue;
      mixer.stopAllAction();
      mixer.uncacheRoot(mixer.getRoot());
    }
    if (effectMount) {
      effectMount.visible = false;
      effectMount.removeFromParent();
    }
    characterRoot?.removeFromParent();
    rootGroup.clear();
    actions.clear();
    characterRoot =
      characterMixer =
      effectMount =
      effectMixer =
      effectAction =
      markers =
        null;
  }
  function inspect() {
    const resources = {
      characterRigCount: characterRoot ? 1 : 0,
      characterMixerCount: characterMixer ? 1 : 0,
      effectMixerCount: effectMixer ? 1 : 0,
      totalMixerCount:
        Number(Boolean(characterMixer)) + Number(Boolean(effectMixer)),
      mountCount: effectMount ? 1 : 0,
      rootChildCount: rootGroup.children.length,
    };
    let effect = null;
    if (effectMount) {
      const muzzle = new T.Vector3().setFromMatrixPosition(
        markers.Muzzle.matrixWorld,
      );
      const anchor = new T.Vector3().setFromMatrixPosition(
        effectMount.matrixWorld,
      );
      const aim = new T.Vector3(0, 1, 0).transformDirection(
        markers.Muzzle.matrixWorld,
      );
      const forward = new T.Vector3(0, 0, 1).transformDirection(
        effectMount.matrixWorld,
      );
      const delta = anchor.clone().sub(muzzle),
        offset = delta.dot(aim);
      effect = {
        mountWorldMatrix: effectMount.matrixWorld.toArray(),
        forwardOffsetM: offset,
        lateralOffsetM: delta.addScaledVector(aim, -offset).length(),
        axisDot: forward.dot(aim),
      };
    }
    return {
      state,
      selectedClip,
      paused,
      characterMixerTime: characterMixer?.time ?? null,
      effectMixerTime: effectMixer?.time ?? null,
      burst: {
        visible: burstVisible,
        timeSeconds: burstTime,
        durationSeconds: burstClip.duration,
        triggerCount,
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
      resources,
    };
  }
  function selectClip(name) {
    live();
    if (!actions.has(name))
      throw new Error(`Unknown review clip: ${String(name)}`);
    if (name === selectedClip) return inspect();
    actions.get(selectedClip).fadeOut(fadeSeconds);
    actions.get(name).reset().fadeIn(fadeSeconds).play();
    selectedClip = name;
    characterMixer.update(0);
    draw();
    return inspect();
  }
  function triggerBurst() {
    live();
    if (triggerCount === Number.MAX_SAFE_INTEGER)
      throw new Error("Review trigger count exhausted");
    effectAction.reset().play();
    burstTime = 0;
    burstVisible = true;
    triggerCount += 1;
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
      throw new Error(
        "Expected review advance options with a boolean paused flag",
      );
    const nextPaused = options.paused ?? false;
    if (
      !Number.isFinite(dt) ||
      dt < 0 ||
      !Number.isFinite(effectMixer.time + dt) ||
      (!nextPaused &&
        (!Number.isFinite(characterMixer.time + dt) ||
          !Number.isFinite((characterMixer.time + dt) / minDuration)))
    )
      throw new Error(
        "Expected a finite nonnegative delta and finite native clocks",
      );
    paused = nextPaused;
    if (!paused) characterMixer.update(dt);
    effectMixer.update(dt);
    if (burstVisible) {
      burstTime = Math.min(burstClip.duration, burstTime + dt);
      burstVisible = burstTime < burstClip.duration;
      effectMount.visible = burstVisible;
    }
    draw();
    return inspect();
  }
  function reset() {
    live();
    characterMixer.stopAllAction();
    actions.get("Idle").reset().setEffectiveWeight(1).play();
    effectMixer.stopAllAction();
    selectedClip = "Idle";
    paused = false;
    burstVisible = false;
    burstTime = 0;
    triggerCount = 0;
    effectMount.visible = false;
    characterMixer.update(0);
    draw();
    return inspect();
  }
  function dispose() {
    if (state !== "disposed") {
      cleanup();
      state = "disposed";
      selectedClip = null;
      paused = false;
      burstVisible = false;
      burstTime = 0;
      triggerCount = 0;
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
      throw new Error("Expected an independent detached character clone");
    characterRoot = clonedCharacter;
    markers = Object.fromEntries(
      markerNames.map((name) => [name, characterRoot.getObjectByName(name)]),
    );
    if (Object.values(markers).some((node) => !node))
      throw new Error("Cloned rig lost required markers");
    rootGroup.add(characterRoot);
    characterMixer = new T.AnimationMixer(characterRoot);
    for (const name of requiredClips) {
      const action = characterMixer.clipAction(clips.get(name));
      if (name !== "Idle" && name !== "Run") {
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
      throw new Error("Expected an independent detached fitted mount clone");
    if (!clonedMount.getObjectByName("UnitK_MuzzleVFX"))
      throw new Error("Cloned fitted mount lost its effect");
    effectMount = clonedMount;
    effectMount.visible = false;
    markers.Muzzle.add(effectMount);
    effectMixer = new T.AnimationMixer(effectMount);
    effectAction = effectMixer.clipAction(burstClip).setLoop(T.LoopOnce, 1);
    effectAction.clampWhenFinished = true;
    actions.get("Idle").reset().setEffectiveWeight(1).play();
    characterMixer.update(0);
    draw();
  } catch (error) {
    cleanup();
    throw error;
  }
  return {
    rootGroup,
    selectClip,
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
    }),
  };
}
