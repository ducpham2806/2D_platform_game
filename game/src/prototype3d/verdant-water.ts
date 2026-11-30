import * as THREE from 'three';
import type { VerdantWaterAnimation } from '../core/thorna-arena-config';
import { VerdantDrainage } from './verdant-drainage';
import { VerdantSpray } from './verdant-spray';

const FORWARD = new THREE.Vector3(0, 0, 1);
const FULL_TURN = Math.PI * 2;

type Pivot = { node: THREE.Object3D; rest: THREE.Quaternion };

export class VerdantWaterEffects {
  readonly surface: THREE.ShaderMaterial;
  readonly tankSurface: THREE.ShaderMaterial | undefined;
  readonly spray: VerdantSpray | undefined;
  readonly drainage: VerdantDrainage | undefined;
  readonly returnFlow: VerdantDrainage | undefined;
  private readonly elapsed = { value: 0 };
  private readonly tankLevel = { value: 0 };
  private readonly pumps: Pivot[] = [];
  private readonly valves: Pivot[] = [];
  private readonly turn = new THREE.Quaternion();
  private readonly valveTravel: number;

  constructor(private readonly settings: VerdantWaterAnimation) {
    this.spray = settings.spray?.jets.length ? new VerdantSpray(settings.spray) : undefined;
    this.drainage = settings.drainage?.outlets.length
      ? new VerdantDrainage(settings.drainage)
      : undefined;
    this.returnFlow = settings.returnFlow?.outlets.length
      ? new VerdantDrainage(settings.returnFlow, settings.returnFlow.routes)
      : undefined;
    this.valveTravel = THREE.MathUtils.degToRad(settings.valveTravelDeg);
    this.surface = new THREE.ShaderMaterial({
      fog: true,
      defines: { DRAIN_OUTLETS: this.drainage?.impacts.length ?? 0 },
      uniforms: {
        ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
        uElapsed: this.elapsed,
        uFlowSpeed: { value: settings.flowMetersPerSec },
        uDeep: { value: new THREE.Color(0x305c55) },
        uRipple: { value: new THREE.Color(0x6eaea2) },
        uImpactPoints: { value: this.drainage?.impacts ?? [] },
        uPulseInterval: { value: settings.drainage?.pulseIntervalSec ?? 1 },
        uRippleRadius: { value: settings.drainage?.rippleRadius ?? 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vDrain;
        varying vec2 vSurfaceXZ;
        #ifdef VERDANT_TANK
          uniform float uLevelOffset;
        #endif
        #include <fog_pars_vertex>
        void main() {
          vec4 local = vec4(position, 1.0);
          vec3 axis = vec3(1.0, 0.0, 0.0);
          #ifdef USE_INSTANCING
            local = instanceMatrix * local;
            axis = instanceMatrix[0].xyz;
          #endif
          vec4 world = modelMatrix * local;
          #ifdef VERDANT_TANK
            world.y += uLevelOffset;
          #endif
          vec3 direction = normalize(mat3(modelMatrix) * axis);
          // Measure along the channel in world units so adjacent sections share phase.
          vDrain = vec2(dot(world.xz, direction.xz), position.z);
          vSurfaceXZ = world.xz;
          vec4 mvPosition = viewMatrix * world;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uElapsed;
        uniform float uFlowSpeed;
        uniform vec3 uDeep;
        uniform vec3 uRipple;
        varying vec2 vDrain;
        varying vec2 vSurfaceXZ;
        #ifdef VERDANT_TANK
          uniform float uFoamRadius;
          uniform vec3 uFoamColor;
        #endif
        #if DRAIN_OUTLETS > 0
          uniform vec3 uImpactPoints[DRAIN_OUTLETS];
          uniform float uPulseInterval;
          uniform float uRippleRadius;
        #endif
        #include <fog_pars_fragment>
        void main() {
          float along = vDrain.x + uElapsed * uFlowSpeed;
          float across = vDrain.y;
          float wave = sin(13.0 * along + 0.55 * sin(19.0 * across + 3.7 * along));
          float broken = 0.36 + 0.64 * smoothstep(-0.30, 0.5, sin(30.0 * across - 2.0 * along));
          float glint = smoothstep(0.71, 0.98, wave) * broken;
          float colorMix = 0.14 + 0.10 * sin(6.0 * along + 25.0 * across) + 0.53 * glint;
          #ifdef VERDANT_TANK
            float foam = 0.0;
          #endif
          #if DRAIN_OUTLETS > 0
            float impactRipple = 0.0;
            for (int outlet = 0; outlet < DRAIN_OUTLETS; ++outlet) {
              vec3 impact = uImpactPoints[outlet];
              float distanceToImpact = length(vSurfaceXZ - impact.xy);
              #ifdef VERDANT_TANK
                if (distanceToImpact < uFoamRadius + 0.048) {
                  for (int bubble = 0; bubble < 14; ++bubble) {
                    float i = float(bubble);
                    float clock = 1.08 * uElapsed + i * 0.173 + impact.z;
                    float life = fract(clock);
                    float angle = 2.39996 * i + 0.81 * floor(clock);
                    vec2 dir = vec2(cos(angle), sin(angle));
                    float drift = uFoamRadius * (0.08 + 0.91 * life) * (0.65 + 0.35 * fract(i * 0.73));
                    float radius = (0.017 + 0.022 * fract(i * 0.61)) * (0.72 + 0.50 * life);
                    float distanceToBubble = length(vSurfaceXZ - impact.xy - dir * drift);
                    float body = 1.0 - smoothstep(radius * 0.74, radius * 1.16, distanceToBubble);
                    float rim = smoothstep(radius * 0.35, radius * 0.65, distanceToBubble);
                    float fade = smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.50, 1.0, life));
                    foam = max(foam, body * (0.48 + 0.52 * rim) * fade);
                  }
                }
              #endif
              if (distanceToImpact <= uRippleRadius + 0.04) {
                float first = fract(uElapsed / uPulseInterval + impact.z);
                for (int ring = 0; ring < 3; ++ring) {
                  float age = (first + float(ring)) / 2.5;
                  float radius = mix(0.018, uRippleRadius, age);
                  float edge = 1.0 - smoothstep(0.009, 0.032, abs(distanceToImpact - radius));
                  impactRipple = max(impactRipple, edge * (1.0 - smoothstep(0.05, 1.0, age)));
                }
              }
            }
            colorMix += impactRipple * 0.85;
          #endif
          vec3 color = mix(uDeep, uRipple, min(colorMix, 1.0));
          #ifdef VERDANT_TANK
            color = mix(color, uFoamColor, foam * 0.89);
          #endif
          gl_FragColor = vec4(color, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
      `,
    });
    const returnSettings = settings.returnFlow;
    if (returnSettings && this.returnFlow) {
      const tank = this.surface.clone();
      tank.defines.DRAIN_OUTLETS = this.returnFlow.impacts.length;
      Object.assign(tank.uniforms, {
        uElapsed: this.elapsed,
        uFlowSpeed: { value: 0 },
        uRipple: { value: new THREE.Color(0x81bdb1) },
        uImpactPoints: { value: this.returnFlow.impacts },
        uPulseInterval: { value: returnSettings.pulseIntervalSec },
        uRippleRadius: { value: returnSettings.rippleRadius },
      });
      if (returnSettings.tank) {
        tank.defines.VERDANT_TANK = 1;
        Object.assign(tank.uniforms, {
          uLevelOffset: this.tankLevel,
          uFoamRadius: { value: returnSettings.tank.foamRadius },
          uFoamColor: { value: new THREE.Color(0xb2ddd3) },
        });
      }
      this.tankSurface = tank;
    }
  }

  bind(kind: 'WaterPump' | 'WaterValve', node: THREE.Object3D) {
    const pivots = kind === 'WaterPump' ? this.pumps : this.valves;
    pivots.push({ node, rest: node.quaternion.clone() });
  }

  update(elapsed: number) {
    this.elapsed.value = elapsed;
    this.spray?.update(elapsed);
    this.drainage?.update(elapsed);
    const tank = this.settings.returnFlow?.tank;
    this.tankLevel.value = tank
      ? tank.levelAmplitude * Math.sin((FULL_TURN * elapsed) / tank.levelCycleSec)
      : 0;
    this.returnFlow?.update(elapsed, this.tankLevel.value);
    const pumpAngle = ((elapsed * this.settings.pumpRevolutionsPerSec) % 1) * FULL_TURN;
    this.turn.setFromAxisAngle(FORWARD, pumpAngle);
    for (const { node, rest } of this.pumps) node.quaternion.copy(rest).multiply(this.turn);

    for (const [i, { node, rest }] of this.valves.entries()) {
      const phase = (elapsed / this.settings.valveCycleSec + i / this.valves.length) % 1;
      const open =
        THREE.MathUtils.smoothstep(phase, 0.08, 0.32) -
        THREE.MathUtils.smoothstep(phase, 0.58, 0.84);
      this.turn.setFromAxisAngle(FORWARD, this.valveTravel * open);
      node.quaternion.copy(rest).multiply(this.turn);
    }
  }
}
