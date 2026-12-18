import * as THREE from 'three';
import type { Marker3, Prototype3dConfig } from '../core/prototype3d-config';
import { segmentHit } from '../logic/prototype3d/geometry';
import type { PrototypeRoom } from '../logic/prototype3d/room';
import { ThornaRoom } from '../logic/prototype3d/thorna-room';
import { KaiActor, type Models3d } from './models';
import { makeTerrain, type ArenaBackdrop } from './terrain';
import { ThornaActor } from './thorna-actor';
import type { ThornaAsset } from './thorna-asset';
import { ThornaSignals } from './thorna-signals';

const MINT = 0x72f0db;
const AMBER = 0xffbd6e;
const RADIANS = Math.PI / 180;
const LANDING_RADIUS = 0.53;

function ring(radius: number, band: number, color: number) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(radius - band, radius, 40),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function pad(p: Marker3, color: number) {
  const fixture = new THREE.Group();
  fixture.position.set(p.x, p.y + 0.024, p.z);
  const outline = ring(0.86, 0.062, color);
  const inner = ring(0.65, 0.025, color);
  fixture.add(outline, inner);
  const tick = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.09, 0.11),
    new THREE.MeshBasicMaterial({ color }),
  );
  for (const angle of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
    const led = tick.clone();
    led.position.set(0.84 * Math.sin(angle), 0, 0.84 * Math.cos(angle));
    fixture.add(led);
  }
  return { fixture, outline, inner };
}

function makeGate(c: Prototype3dConfig['gate']) {
  const gate = new THREE.Group();
  gate.position.set(c.x, c.y, c.z);
  const metal = new THREE.MeshStandardMaterial({
    color: 0x273d48,
    metalness: 0.45,
    roughness: 0.4,
  });
  const light = new THREE.MeshBasicMaterial({ color: AMBER });
  const cores = new THREE.MeshBasicMaterial({ color: MINT, opacity: 0.58, transparent: true });
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.34, c.height, c.depth + 0.11), metal);
    post.position.set(side * (c.width / 2 - 0.18), c.height / 2, 0);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.08, c.height - 0.2, c.depth + 0.24), light);
    rim.position.copy(post.position);
    gate.add(post, rim);
  }
  const block = new THREE.Group();
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(c.width - 0.64, c.height - 0.24, c.depth * 0.65),
    metal,
  );
  panel.position.y = c.height / 2;
  block.add(panel);
  for (let i = 1; i <= 3; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(c.width - 0.94, 0.045, c.depth * 0.72),
      cores,
    );
    stripe.position.y = (i * c.height) / 4;
    block.add(stripe);
  }
  gate.add(block);
  return { gate, block };
}

function makeRelay(p: Marker3) {
  const root = new THREE.Group();
  root.position.set(p.x, p.y, p.z);
  const decoration = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.IcosahedronGeometry(p.radius * 0.72, 0),
    new THREE.MeshStandardMaterial({
      color: AMBER,
      emissive: 0x9b441a,
      emissiveIntensity: 1.4,
      roughness: 0.34,
    }),
  );
  const brace = new THREE.Mesh(
    new THREE.TorusGeometry(p.radius * 0.98, 0.038, 5, 18),
    new THREE.MeshBasicMaterial({ color: AMBER }),
  );
  decoration.add(body, brace);
  root.add(decoration);
  return { root, decoration, body, brace };
}

function playerShadow() {
  const pixels = new Uint8Array(32 * 32 * 4);
  for (let j = 0; j < 32; j++)
    for (let i = 0; i < 32; i++) {
      const distance = Math.min(1, Math.hypot(i - 15.5, j - 15.5) / 15.5);
      pixels[(j * 32 + i) * 4 + 3] = Math.round(204 * (1 - distance) ** 1.7);
    }
  const map = new THREE.DataTexture(pixels, 32, 32);
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.46, 1.46),
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  return shadow;
}

function makeCourse(scene: THREE.Scene, config: Prototype3dConfig) {
  const gate = makeGate(config.gate);
  const relay = makeRelay(config.relay);
  const checkpoints = config.checkpoints.map((p) => pad(p, MINT));
  const exit = pad(config.finish, AMBER);
  exit.fixture.scale.setScalar(1.66);
  const finishArch = gate.gate.clone();
  const panel = finishArch.children.at(-1);
  if (panel) finishArch.remove(panel);
  finishArch.position.set(config.finish.x, config.finish.y, config.finish.z - 0.7);
  finishArch.scale.set(0.6, 0.88, 0.8);
  scene.add(gate.gate, relay.root, ...checkpoints.map((p) => p.fixture), exit.fixture, finishArch);
  return { gate, relay, checkpoints, exit };
}

function makeThorna(scene: THREE.Scene, model: ThornaAsset | undefined) {
  const actor = new ThornaActor(model);
  const signals = new ThornaSignals();
  const shadow = playerShadow();
  shadow.scale.set(1.8, 1.72, 1);
  scene.add(actor.root, signals.root, shadow);
  return { actor, signals, shadow };
}

export class PrototypeView {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  private readonly focus = new THREE.Vector3();
  private readonly candidate = new THREE.Vector3();
  private readonly followOffset: THREE.Vector3;
  private readonly actor: KaiActor;
  private readonly course?: ReturnType<typeof makeCourse>;
  private readonly thorna?: ReturnType<typeof makeThorna>;
  private readonly verdantEffects: ReturnType<typeof makeTerrain>;
  private readonly shadow = playerShadow();
  private readonly landing = ring(LANDING_RADIUS, 0.035, MINT);
  private readonly boltVisuals = new Map<number, { mesh: THREE.Mesh; barrel: THREE.Vector3 }>();
  private readonly boltGeometry = new THREE.CylinderGeometry(0.035, 0.07, 0.55, 6);
  private readonly boltMaterial = new THREE.MeshBasicMaterial({ color: 0x8bffed });
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly dir = new THREE.Vector3();
  private lastFalls = 0;
  private lastReset = true;
  private courseFixtureTime: number | undefined;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly config: Prototype3dConfig,
    model: Models3d | undefined,
    private readonly low: boolean,
    arena?: { thorna: ThornaAsset | undefined; backdrop: ArenaBackdrop },
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !low,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.23;
    this.scene.background = new THREE.Color(arena ? 0x112722 : model ? 0x152d3d : 0x1d2d3a);
    this.scene.fog = new THREE.FogExp2(this.scene.background, arena ? 0.027 : 0.035);
    this.scene.add(new THREE.HemisphereLight(0xc2f9ff, 0x447176, arena ? 1.64 : 2.15));
    const key = new THREE.DirectionalLight(0xffe5ce, 2.25);
    key.position.set(-12, 18, 5);
    const fill = new THREE.DirectionalLight(0x58e8d5, 1.1);
    fill.position.set(8, 5, -14);
    this.scene.add(key, fill);
    this.camera = new THREE.PerspectiveCamera(config.camera.fovDeg, 1, 0.14, 106);
    const yaw = config.camera.yawDeg * RADIANS;
    this.followOffset = new THREE.Vector3(
      Math.sin(yaw) * config.camera.distance,
      config.camera.height,
      Math.cos(yaw) * config.camera.distance,
    );

    this.verdantEffects = makeTerrain(this.scene, config, model?.kit, arena?.backdrop);
    this.actor = new KaiActor(model?.kai);
    if (arena) this.thorna = makeThorna(this.scene, arena.thorna);
    else this.course = makeCourse(this.scene, config);
    this.scene.add(this.actor.root, this.shadow, this.landing);
    this.landing.material.depthWrite = false;
  }

  size(width: number, height: number) {
    // Keep the last drawable surface and projection through transient collapsed layout.
    if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return;
    this.renderer.setPixelRatio(this.low ? 1 : Math.min(devicePixelRatio || 1, 1.6));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  reset() {
    this.lastReset = true;
    this.actor.restartPose();
    this.actor.resetShotFlash();
    for (const { mesh } of this.boltVisuals.values()) mesh.removeFromParent();
    this.boltVisuals.clear();
  }

  get kaiSnapshot() {
    return this.actor.snapshot;
  }

  get thornaSnapshot() {
    const encounter = this.thorna;
    if (!encounter) return undefined;
    return {
      ...encounter.actor.snapshot,
      visibleZones: encounter.signals.visibleZones,
      visibleThorns: encounter.signals.visibleThorns,
    };
  }

  get serviceSnapshot() {
    return this.verdantEffects?.service?.snapshot;
  }

  get fanAngles() {
    return this.verdantEffects?.climate?.snapshot;
  }

  get roofVentAngles() {
    return this.verdantEffects?.climate?.roofVentAngles;
  }

  render(world: PrototypeRoom, dt: number, time: number, preview: boolean, paused = false) {
    const arena = world instanceof ThornaRoom ? world : undefined;
    const roomReset = this.lastReset;
    const snap = roomReset || (this.lastFalls !== world.falls && world.respawnLeft <= 0);
    if (world.respawnLeft <= 0) this.lastFalls = world.falls;
    this.lastReset = false;
    this.actor.update(
      world,
      dt,
      snap,
      preview && !arena ? this.config.camera.yawDeg * RADIANS + 0.22 : undefined,
      paused,
    );
    // Keep the last shot on Pause, but initialize the camera for a new run.
    if (!paused || roomReset) this.follow(world, dt, snap, preview, arena?.boss.position);
    if (this.course) {
      // Jet markers and gate share the visual frame clock; paused RAFs do not move them.
      const fixtureDt = paused ? 0 : Math.max(0, dt);
      this.courseFixtureTime =
        this.courseFixtureTime === undefined ? time : this.courseFixtureTime + fixtureDt;
      this.updateFixtures(world, fixtureDt, this.courseFixtureTime, roomReset);
    } else this.updateFixtures(world, dt, time, roomReset);
    this.updateBolts(world);
    if (arena && this.thorna) {
      this.verdantEffects?.water?.update(arena.elapsed);
      this.verdantEffects?.service?.update(arena, preview);
      this.verdantEffects?.climate?.update(arena.elapsed);
      const { actor, signals, shadow } = this.thorna;
      const { x, y, z } = arena.boss.position;
      actor.update(arena.boss, arena.elapsed, dt, snap, preview);
      signals.update(arena);
      shadow.position.set(x, y + 0.019, z);
      shadow.material.opacity = arena.boss.state === 'dead' ? 0.55 : 1;
    }
    this.renderer.render(this.scene, this.camera);
  }

  private follow(
    world: PrototypeRoom,
    dt: number,
    snap: boolean,
    preview: boolean,
    opponent?: ThornaRoom['boss']['position'],
  ) {
    const { x, y, z } = world.position;
    const settings = this.config.camera;
    const depth = settings.lookAhead;
    const lookY = world.respawnLeft > 0 ? this.focus.y : y + settings.lookHeight;
    this.candidate.set(x + world.facing.x * depth, lookY, z + world.facing.z * depth);
    let zoom = 1;
    if (opponent) {
      this.candidate.set(
        (x + opponent.x) / 2,
        opponent.y + settings.lookHeight,
        (z + opponent.z) / 2,
      );
      zoom +=
        (Math.max(0, Math.hypot(x - opponent.x, z - opponent.z) - 5) * 0.56) / settings.distance;
    } else if (preview) {
      const yaw = settings.yawDeg * RADIANS;
      this.candidate.x -= 2.85 * Math.cos(yaw);
      this.candidate.z += 2.85 * Math.sin(yaw);
    }
    if (snap && !opponent) this.candidate.y = y + settings.lookHeight;
    this.focus.lerp(this.candidate, snap ? 1 : 1 - Math.exp(-settings.follow * dt));
    this.candidate.copy(this.focus).addScaledVector(this.followOffset, zoom);
    let nearest = 1;
    for (const box of world.obstacles) {
      const hit = segmentHit(this.focus, this.candidate, box);
      if (hit !== undefined && hit > 0.04) nearest = Math.min(nearest, Math.max(0.3, hit - 0.045));
    }
    this.camera.position.copy(this.candidate).lerp(this.focus, 1 - nearest);
    this.camera.lookAt(this.focus);
  }

  private updateFixtures(world: PrototypeRoom, dt: number, time: number, roomReset: boolean) {
    const pulse = 0.78 + Math.sin(time * 3.4) * 0.19;
    if (this.course) {
      const { gate, relay, checkpoints, exit } = this.course;
      const active = world.relayPowered;
      const open = active ? this.config.gate.height + 0.15 : 0;
      // A new room restores collision immediately; only live relay activation should ease.
      if (roomReset) gate.block.position.y = open;
      else gate.block.position.y += (open - gate.block.position.y) * (1 - Math.exp(-12 * dt));
      relay.decoration.rotation.y = time * 1.6;
      relay.decoration.rotation.x = 0.16 * Math.sin(time * 2.2);
      relay.body.material.color.setHex(active ? MINT : AMBER);
      relay.body.material.emissive.setHex(active ? 0x239a87 : 0x9b441a);
      relay.brace.material.color.setHex(active ? MINT : world.aimingAtRelay ? 0xfff5d6 : AMBER);
      relay.brace.scale.setScalar(world.aimingAtRelay ? 1.12 : 1);
      for (const [i, p] of checkpoints.entries()) {
        p.outline.material.opacity = i <= world.checkpoint ? 0.96 : pulse * 0.64;
        p.inner.material.opacity = i <= world.checkpoint ? 0.85 : 0.35;
      }
      exit.outline.material.opacity = pulse;
    }

    const landing = world.landingPlatform;
    const p = world.position;
    this.landing.visible = landing !== undefined && !world.grounded && world.respawnLeft <= 0;
    this.shadow.visible = landing !== undefined && world.respawnLeft <= 0;
    if (landing !== undefined) {
      // A partial contact still supports Kai; keep the cue centered on the deck surface.
      const x = THREE.MathUtils.clamp(
        p.x,
        landing.x - landing.width / 2,
        landing.x + landing.width / 2,
      );
      const z = THREE.MathUtils.clamp(
        p.z,
        landing.z - landing.depth / 2,
        landing.z + landing.depth / 2,
      );
      this.shadow.position.set(x, landing.y + 0.018, z);
      this.shadow.material.opacity = 1 - Math.min(0.68, (p.y - landing.y) * 0.22);
      // In the Jet course, keep the full landing cue on supported ground. The
      // shadow still marks Kai's actual contact projection near an edge.
      let cueX = x;
      let cueZ = z;
      let radius = LANDING_RADIUS;
      if (this.course && this.landing.visible) {
        const halfWidth = landing.width / 2;
        const halfDepth = landing.depth / 2;
        radius = Math.min(radius, halfWidth, halfDepth);
        const travelX = halfWidth - radius;
        const travelZ = halfDepth - radius;
        cueX = landing.x + THREE.MathUtils.clamp(p.x - landing.x, -travelX, travelX);
        cueZ = landing.z + THREE.MathUtils.clamp(p.z - landing.z, -travelZ, travelZ);
      }
      this.landing.scale.setScalar(radius / LANDING_RADIUS);
      this.landing.position.set(cueX, landing.y + 0.021, cueZ);
      this.landing.material.opacity = pulse;
    }
  }

  private updateBolts(world: PrototypeRoom) {
    const ids = new Set<number>();
    for (const bolt of world.bolts) {
      ids.add(bolt.id);
      let visual = this.boltVisuals.get(bolt.id);
      if (!visual) {
        const mesh = new THREE.Mesh(this.boltGeometry, this.boltMaterial);
        // Capture the barrel once: turning or moving Kai must not pull an existing bolt.
        visual = { mesh, barrel: this.actor.barrel };
        this.scene.add(mesh);
        this.boltVisuals.set(bolt.id, visual);
      }
      const { mesh, barrel } = visual;
      const { x, y, z } = bolt.position;
      const start = Math.max(0, 1 - (this.config.shotLifetimeSec - bolt.remaining) * 14);
      mesh.position.set(x, y, z);
      if (start > 0) mesh.position.lerp(barrel, start);
      this.dir.set(bolt.velocity.x, bolt.velocity.y, bolt.velocity.z).normalize();
      mesh.quaternion.setFromUnitVectors(this.up, this.dir);
    }
    for (const [id, { mesh }] of this.boltVisuals) {
      if (ids.has(id)) continue;
      mesh.removeFromParent();
      this.boltVisuals.delete(id);
    }
  }
}
