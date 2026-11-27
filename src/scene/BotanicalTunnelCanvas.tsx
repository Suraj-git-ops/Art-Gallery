import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createSeededRandom,
  dampSmoothScroll,
  sampleBotanicalAngle,
  sampleFlowerDriftPalette,
  sampleValleyCrossSection,
  sampleValleyPoint,
  sampleValleyTangent,
  SMOOTH_SCROLL_FACTOR,
  stepSmoothScatterSpring,
  wrap01,
  type FlowerDriftPalette,
} from '../utils/depthPath';
import {
  createBokehGlowTexture,
  createButterflyWingTexture,
  createFoliageSprigTexture,
  createWildflowerTexture,
} from './botanicalTextures';

interface BotanicalTunnelCanvasProps {
  targetScrollRef: React.MutableRefObject<number>;
  galleryCtaHoveredRef?: React.MutableRefObject<boolean>;
  isGulpingRef?: React.MutableRefObject<boolean>;
  galleryMode?: boolean;
  onScrollUpdate?: (unboundedDepth: number, velocity: number) => void;
}

// Soft, dreamy nocturnal wildflower palettes matching FlowerDriftPalette drifts
const FLOWER_HEX_PALETTES: Record<FlowerDriftPalette, number[]> = {
  orchidMagenta: [0xe95bc8, 0xf279d8, 0xd846b8, 0xf79be4, 0xc93ca8],
  cobaltIris: [0x6e8bff, 0x89a4ff, 0x5775f5, 0xa5baff, 0x7a68ff],
  coralSunset: [0xff7f6b, 0xff9878, 0xff6b5a, 0xffb396, 0xf77463],
  ivory: [0xfaf6ec, 0xfff3d6, 0xefede3, 0xe5d3a3, 0xf7e6bd],
  meadowWhite: [0xff9e66, 0xff8042, 0xffb885, 0xffe8d1, 0xff7338],
  lavender: [0xb983ff, 0xa35cf7, 0xd4adff, 0x9349eb, 0xc794ff],
  blush: [0xff73b3, 0xf468a8, 0xff94c4, 0xf95b96, 0xe362d8],
  buttercup: [0xffe45e, 0xffd23f, 0xfff08a, 0xf7c531, 0xffdf6b],
};

const FOLIAGE_GREENS = [
  0x4f9c58,
  0x5fb066,
  0x72c275,
  0x84cf83,
  0x57a662,
  0x6bba72,
  0x91db8d,
];

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Builds a compact, volumetric crossed 3D botanical sprig tuft (2 angled cards).
 */
function buildCrossedTuftGeometry(width: number, height: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const cardIndices: number[] = [];
  const indices: number[] = [];

  const angles = [0, Math.PI * 0.5];
  let vertexOffset = 0;

  for (let p = 0; p < angles.length; p++) {
    const a = angles[p];
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const w = width * 0.5;
    const h = height;
    const arch = p === 1 ? 0.08 : -0.08;

    const pts = [
      [-w, 0, 0],
      [w, 0, 0],
      [w * 1.06, h, arch],
      [-w * 1.06, h, arch],
    ];
    const cardUvs = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];

    for (let i = 0; i < 4; i++) {
      const [lx, ly, lz] = pts[i];
      positions.push(lx * cos - lz * sin, ly, lx * sin + lz * cos);
      uvs.push(cardUvs[i][0], cardUvs[i][1]);
      cardIndices.push(p);
    }

    indices.push(
      vertexOffset,
      vertexOffset + 1,
      vertexOffset + 2,
      vertexOffset,
      vertexOffset + 2,
      vertexOffset + 3,
    );
    vertexOffset += 4;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('aCardIndex', new THREE.Float32BufferAttribute(cardIndices, 1));
  geo.setIndex(indices);
  return geo;
}

/**
 * Builds a lightweight 3D volumetric crossed wildflower bouquet geometry.
 * Tags card 0 vs card 1 so CTA hover cleanly collapses card 1 and billboards card 0
 * into a single radiant spherical bokeh orb without edge-on artifacts.
 */
function buildFlowerBouquetGeometry(size: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const cardIndices: number[] = [];
  const indices: number[] = [];

  const cards = [
    { xOff: 0, yOff: 0, zOff: 0.02, rotY: 0, rotX: -0.12, s: 1.0 },
    { xOff: size * 0.16, yOff: size * 0.14, zOff: -size * 0.06, rotY: 0.14, rotX: 0.12, s: 0.72 },
  ];

  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const v = new THREE.Vector3();
  let vOffset = 0;

  for (let p = 0; p < cards.length; p++) {
    const c = cards[p];
    euler.set(c.rotX, c.rotY, 0);
    quat.setFromEuler(euler);
    const half = size * 0.5 * c.s;
    const pts = [
      [-half, -half, 0.04],
      [half, -half, 0.04],
      [half, half, 0.04],
      [-half, half, 0.04],
    ];
    const cardUvs = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];

    for (let i = 0; i < 4; i++) {
      v.set(pts[i][0], pts[i][1], pts[i][2]).applyQuaternion(quat);
      positions.push(v.x + c.xOff, v.y + c.yOff, v.z + c.zOff);
      uvs.push(cardUvs[i][0], cardUvs[i][1]);
      cardIndices.push(p);
    }

    indices.push(vOffset, vOffset + 1, vOffset + 2, vOffset, vOffset + 2, vOffset + 3);
    vOffset += 4;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('aCardIndex', new THREE.Float32BufferAttribute(cardIndices, 1));
  geo.setIndex(indices);
  return geo;
}

/**
 * Custom instanced botanical ShaderMaterial with vivid per-instance colors,
 * smooth traveling illumination, exponential #020202 void fog, and organic wind sway.
 */
function createBotanicalShaderMaterial(
  map: THREE.Texture,
  uniformsRef: {
    uTime: { value: number };
    uLightPosA: { value: THREE.Vector3 };
    uLightPosB: { value: THREE.Vector3 };
    uCtaHover: { value: number };
    uPointerNdc: { value: THREE.Vector2 };
    uPointerVel: { value: THREE.Vector2 };
    uPointerActive: { value: number };
    uAspect: { value: number };
    uGulpProgress: { value: number };
    uGulpTargetNdc: { value: THREE.Vector2 };
  },
  options: {
    isFlower: boolean;
    swayStrength: number;
    fogDensity: number;
  },
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: map },
      uTime: uniformsRef.uTime,
      uLightPosA: uniformsRef.uLightPosA,
      uLightPosB: uniformsRef.uLightPosB,
      uCtaHover: uniformsRef.uCtaHover,
      uPointerNdc: uniformsRef.uPointerNdc,
      uPointerVel: uniformsRef.uPointerVel,
      uPointerActive: uniformsRef.uPointerActive,
      uAspect: uniformsRef.uAspect,
      uGulpProgress: uniformsRef.uGulpProgress,
      uGulpTargetNdc: uniformsRef.uGulpTargetNdc,
      uIsFlower: { value: options.isFlower ? 1.0 : 0.0 },
      uSwayStrength: { value: options.swayStrength },
      uFogDensity: { value: options.fogDensity },
    },
    vertexShader: `
      attribute float aCardIndex;
      attribute float aHoverSeed;
      attribute vec3 aScatterVec;

      varying vec2 vUv;
      varying vec3 vInstColor;
      varying float vFogFactor;
      varying float vLightBoost;
      varying float vHoverSeed;
      varying float vCardIndex;
      varying float vHoverMorph;
      varying float vCursorHover;

      uniform float uTime;
      uniform vec3 uLightPosA;
      uniform vec3 uLightPosB;
      uniform float uCtaHover;
      uniform vec2 uPointerNdc;
      uniform vec2 uPointerVel;
      uniform float uPointerActive;
      uniform float uAspect;
      uniform float uIsFlower;
      uniform float uSwayStrength;
      uniform float uFogDensity;
      uniform float uGulpProgress;
      uniform vec2 uGulpTargetNdc;

      void main() {
        vUv = uv;
        vHoverSeed = aHoverSeed;
        vCardIndex = aCardIndex;
        // Smooth zero-deadband responsive morph: begins immediately on frame 1
        float stagger = (aHoverSeed - 0.5) * 0.12;
        float hClamped = clamp(uCtaHover + stagger * (1.0 - uCtaHover) * uCtaHover * 1.8, 0.0, 1.0);
        float h = smoothstep(0.0, 1.0, hClamped);
        vHoverMorph = h;

        #ifdef USE_INSTANCING_COLOR
          vInstColor = instanceColor;
        #else
          vInstColor = vec3(1.0);
        #endif

        vec3 localPos = position;
        vec4 worldOrigin = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec4 originMv = viewMatrix * worldOrigin;
        vec4 originClip = projectionMatrix * originMv;

        // Subtle localized screen-space cursor hover breeze & petal reaction
        float cursorHover = 0.0;
        vec2 hoverDir = vec2(0.0, 1.0);
        if (originClip.w > 0.25 && uPointerActive > 0.001) {
          vec2 originNdc = originClip.xy / originClip.w;
          vec2 deltaNdc = originNdc - uPointerNdc;
          vec2 aspectDelta = vec2(deltaNdc.x * uAspect, deltaNdc.y);
          float cursorDist = length(aspectDelta);
          float hoverRadius = uIsFlower > 0.5 ? 0.28 : 0.24;
          float radial = smoothstep(hoverRadius, 0.0, cursorDist);
          float depthWeight = smoothstep(18.0, 2.2, -originMv.z) * smoothstep(0.35, 1.4, -originMv.z);
          cursorHover = radial * depthWeight * uPointerActive * (1.0 - smoothstep(0.05, 0.45, h));
          hoverDir = cursorDist > 0.0005 ? (aspectDelta / cursorDist) : vec2(0.0, 1.0);
        }
        vCursorHover = cursorHover;

        float phase = worldOrigin.z * 0.55 + worldOrigin.x * 0.72 + aHoverSeed * 6.2831;
        float bend = uIsFlower > 0.5 ? 1.0 : max(0.0, localPos.y);
        localPos.x += sin(uTime * 1.25 + phase) * uSwayStrength * bend;
        localPos.z += cos(uTime * 0.95 + phase * 1.15) * uSwayStrength * 0.65 * bend;

        vec4 mvPosition;
        vec3 effWorldPos;

        if (uIsFlower > 0.5) {
          // Gentle petal unfurl and playful breeze tilt when cursor hovers nearby
          localPos *= (1.0 + cursorHover * 0.13);
          float tiltAngle = (hoverDir.x * 0.15 + clamp(uPointerVel.x, -1.5, 1.5) * 0.12) * cursorHover
            + sin(uTime * 4.8 + phase * 1.4) * 0.055 * cursorHover;
          float ct = cos(tiltAngle);
          float st = sin(tiltAngle);
          localPos.xy = vec2(localPos.x * ct - localPos.y * st, localPos.x * st + localPos.y * ct);

          vec4 worldPos3D = modelMatrix * instanceMatrix * vec4(localPos, 1.0);
          vec4 mvPos3D = viewMatrix * worldPos3D;

          // Subtle screen-aligned parting, cursor-breeze wake, lively micro-flutter, and soft forward lift
          float flutterX = sin(uTime * 5.2 + phase * 1.8) * 0.042 * cursorHover;
          float flutterY = cos(uTime * 4.5 + phase * 1.3) * 0.032 * cursorHover;
          vec2 cursorPush = hoverDir * (0.16 * cursorHover)
            + clamp(uPointerVel, vec2(-1.6), vec2(1.6)) * (0.20 * cursorHover)
            + vec2(flutterX, flutterY);
          mvPos3D.xy += cursorPush;
          mvPos3D.z += cursorHover * 0.08;

          // Break flower petals apart into individual scattering trajectories
          float orbMix = smoothstep(0.04, 0.82, h);
          vec3 cardScatter = aCardIndex > 0.5
            ? vec3(-aScatterVec.y, aScatterVec.z * 1.15, aScatterVec.x)
            : aScatterVec;
          vec3 scatterDelta = cardScatter * (h * (2.1 + aHoverSeed * 2.3));
          scatterDelta.y += h * (0.38 + 0.55 * sin(uTime * 1.3 + phase + aCardIndex * 2.1));
          scatterDelta.x += h * 0.42 * cos(uTime * 1.0 + phase * 1.25 + aCardIndex * 1.5);

          // Apply continuous scatter drift to BOTH 3D flower and morphing particle so there is zero jump
          vec3 worldPosScattered = worldPos3D.xyz + scatterDelta;
          vec4 mvPosScattered = viewMatrix * vec4(worldPosScattered, 1.0);
          mvPosScattered.xy += cursorPush;
          mvPosScattered.z += cursorHover * 0.08;

          vec3 scatterOrigin = worldOrigin.xyz + scatterDelta;
          vec4 mvOrigin = viewMatrix * vec4(scatterOrigin, 1.0);

          // Fan particles smoothly outward across the full widescreen viewport
          float centerDist = length(mvOrigin.xy);
          vec2 outDir = centerDist > 0.05
            ? normalize(mvOrigin.xy)
            : vec2(cos(aHoverSeed * 62.8318), sin(aHoverSeed * 62.8318));
          float centerPush = smoothstep(5.5, 0.0, centerDist) * 2.6 * h;
          vec2 fanShift = vec2(outDir.x * 1.45, outDir.y * 1.05) * centerPush;
          mvPosScattered.xy += fanShift;
          mvOrigin.xy += fanShift;

          // Fine particle sizing: delicate stardust glints matching the GlimmerWrap field
          float particleSize = 0.085 + aHoverSeed * 0.075;
          if (uGulpProgress > 0.0001) {
            particleSize *= (1.0 - smoothstep(0.65, 1.0, uGulpProgress));
          }
          vec4 mvOrb = mvOrigin + vec4((uv - vec2(0.5)) * particleSize, 0.0, 0.0);

          mvPosition = mix(mvPosScattered, mvOrb, orbMix);
          effWorldPos = mix(worldPosScattered, scatterOrigin, orbMix);
        } else {
          // Small green leaves gently exhale, shrink, and drift away smoothly on hover
          float leafShrink = mix(1.0, 0.18, smoothstep(0.0, 0.85, h));
          localPos *= leafShrink;
          vec4 worldPos = modelMatrix * instanceMatrix * vec4(localPos, 1.0);
          worldPos.xyz += aScatterVec * (h * 1.85) + vec3(0.0, h * 0.7, 0.0);
          effWorldPos = worldPos.xyz;
          mvPosition = viewMatrix * worldPos;
          // Sympathetic subtle breeze lean on leaves near cursor
          mvPosition.xy += (hoverDir * 0.065 + clamp(uPointerVel, vec2(-1.2), vec2(1.2)) * 0.09) * cursorHover * bend;
        }

        float viewDist = max(0.1, -mvPosition.z);
        float effFog = uIsFlower > 0.5 ? mix(uFogDensity, uFogDensity * 0.62, h) : uFogDensity;
        vFogFactor = exp(-pow(viewDist * effFog, 2.0));

        float dA = distance(effWorldPos, uLightPosA);
        float dB = distance(effWorldPos, uLightPosB);
        float attenA = 1.0 / (1.0 + dA * dA * 0.065);
        float attenB = 1.0 / (1.0 + dB * dB * 0.055);
        vLightBoost = 0.42 + attenA * 1.48 + attenB * 0.78;

        gl_Position = projectionMatrix * mvPosition;

        // Gravitational Gulp Suction: ALL existing screen flower & foliage particles pulled into music button
        if (uGulpProgress > 0.0001 && gl_Position.w > 0.001) {
          float pStart = fract(aHoverSeed * 0.73) * 0.22;
          float pT = clamp((uGulpProgress - pStart) / max(0.01, 1.0 - pStart), 0.0, 1.0);
          float pull = pow(pT, 2.2);

          vec2 currNdc = gl_Position.xy / gl_Position.w;
          vec2 delta = uGulpTargetNdc - currNdc;

          float curl = sin(aHoverSeed * 14.15) > 0.0 ? 1.0 : -1.0;
          vec2 tangent = vec2(-delta.y, delta.x) * curl;
          float swirl = sin(pT * 3.14159) * (1.0 - pT) * 0.25;

          vec2 targetNdc = mix(currNdc, uGulpTargetNdc, pull) + tangent * swirl;
          gl_Position.xy = targetNdc * gl_Position.w;
          gl_Position.z = mix(gl_Position.z, 0.0, pull * 0.5);
        }
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uIsFlower;
      uniform float uCtaHover;
      uniform float uGulpProgress;

      varying vec2 vUv;
      varying vec3 vInstColor;
      varying float vFogFactor;
      varying float vLightBoost;
      varying float vHoverSeed;
      varying float vCardIndex;
      varying float vHoverMorph;
      varying float vCursorHover;

      void main() {
        vec3 fogColor = vec3(0.008, 0.008, 0.008);
        float fogged = clamp(vFogFactor, 0.0, 1.0);

        if (uIsFlower > 0.5) {
          float orbMix = smoothstep(0.08, 0.78, vHoverMorph);

          // 1. Rest-state soft dreamy daisy wildflower texture
          vec4 tex = texture2D(uMap, vUv);
          float softAlpha = smoothstep(0.04, 0.62, tex.a);
          float centerDist = length(vUv - vec2(0.5));
          float isDisc = 1.0 - smoothstep(0.125, 0.165, centerDist);

          vec3 dreamyTint = mix(vInstColor, vec3(1.0, 0.96, 0.98), 0.18);
          vec3 petalColor = tex.rgb * dreamyTint;
          vec3 discColor = tex.rgb * mix(vec3(1.0), dreamyTint, 0.15);
          vec3 baseColor = mix(petalColor, discColor, isDisc);

          vec3 stamenGlow = vec3(1.0, 0.94, 0.72) * isDisc * 0.28;
          vec3 hoverDewGlow = vec3(1.0, 0.96, 0.88) * vCursorHover * 0.085;
          vec3 litFlower = baseColor * (0.78 + vLightBoost * 0.56 + vCursorHover * 0.24) + stamenGlow + hoverDewGlow;
          vec3 flowerRgb = mix(fogColor, litFlower, fogged);
          float flowerAlpha = softAlpha * (0.15 + 0.85 * fogged);

          // 2. Hover-state fine glittering glint particle (matching GlimmerWrap #ffce00 & #ff5600)
          vec2 pUv = abs(vUv - vec2(0.5)) * 2.0;
          float pDist = length(vUv - vec2(0.5)) * 2.0;
          float core = exp(-pDist * pDist * 18.0);
          float spike = exp(-pUv.x * 14.0) * exp(-pUv.y * 2.5) + exp(-pUv.y * 14.0) * exp(-pUv.x * 2.5);
          float particleShape = clamp(core * 0.88 + spike * 0.45, 0.0, 1.0);

          vec3 goldColor = vec3(1.0, 0.808, 0.0);   // #ffce00
          vec3 orangeColor = vec3(1.0, 0.337, 0.0); // #ff5600
          float colorT = fract(vHoverSeed * 7.13 + vCardIndex * 0.5);
          vec3 glintColor = mix(goldColor, orangeColor, colorT);

          float twinkle = 0.85 + 0.35 * sin(uTime * 3.8 + vHoverSeed * 53.0 + vCardIndex * 3.1415);
          vec3 glintLit = (glintColor * (1.25 + core * 1.6) + vec3(1.0, 0.98, 0.92) * core * 2.2) * twinkle;
          vec3 particleRgb = mix(fogColor, glintLit, fogged);
          float particleAlpha = particleShape * (0.2 + 0.8 * fogged);

          vec3 finalRgb = mix(flowerRgb, particleRgb, orbMix);
          float finalAlpha = mix(flowerAlpha, particleAlpha, orbMix);
          if (uGulpProgress > 0.0) {
            finalAlpha *= (1.0 - smoothstep(0.85, 1.0, uGulpProgress));
          }
          if (finalAlpha < 0.005) discard;
          gl_FragColor = vec4(finalRgb, finalAlpha);
        } else {
          float leafPresence = 1.0 - smoothstep(0.04, 0.72, vHoverMorph);
          if (leafPresence < 0.01) discard;
          vec4 tex = texture2D(uMap, vUv);
          if (tex.a < 0.05) discard;
          // Soft feathered petite nocturnal sage-emerald leaves
          float softAlpha = smoothstep(0.05, 0.58, tex.a);
          vec3 baseColor = tex.rgb * vInstColor;
          vec3 litColor = baseColor * (0.95 + vLightBoost * 0.82);
          vec3 finalRgb = mix(fogColor, litColor, fogged);
          float finalA = softAlpha * leafPresence * (0.14 + 0.86 * fogged);
          if (uGulpProgress > 0.0) {
            finalA *= (1.0 - smoothstep(0.85, 1.0, uGulpProgress));
          }
          if (finalA < 0.005) discard;
          gl_FragColor = vec4(finalRgb, finalA);
        }
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

interface ButterflyActor {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  baseT: number;
  phase: number;
  orbitRadius: number;
  speed: number;
}

/**
 * Builds a delicate 4-part composite 3D sapphire butterfly.
 */
function buildCompositeButterfly(
  wingTex: THREE.CanvasTexture,
  bodyMat: THREE.MeshStandardMaterial,
  accentMat: THREE.MeshStandardMaterial,
  wingGeo: THREE.PlaneGeometry,
): ButterflyActor {
  const group = new THREE.Group();

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.11, 4, 6), bodyMat);
  body.rotation.x = Math.PI / 2;
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), accentMat);
  head.position.set(0, 0.008, -0.07);
  group.add(head);

  const wingMat = new THREE.MeshStandardMaterial({
    map: wingTex,
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
    roughness: 0.25,
    metalness: 0.2,
    emissive: new THREE.Color(0x2563eb),
    emissiveIntensity: 0.85,
  });

  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.position.set(0.01, 0.005, 0);
  group.add(rightWing);

  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.scale.x = -1;
  leftWing.position.set(-0.01, 0.005, 0);
  group.add(leftWing);

  return {
    group,
    leftWing,
    rightWing,
    baseT: 0,
    phase: 0,
    orbitRadius: 0.72,
    speed: 1,
  };
}

export function BotanicalTunnelCanvas({
  targetScrollRef,
  galleryCtaHoveredRef,
  isGulpingRef,
  galleryMode = false,
  onScrollUpdate,
}: BotanicalTunnelCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const galleryModeRef = useRef(galleryMode);
  galleryModeRef.current = galleryMode;

  const onScrollUpdateRef = useRef(onScrollUpdate);
  onScrollUpdateRef.current = onScrollUpdate;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.setClearColor(0x020202, 1);

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.setAttribute('data-testid', 'botanical-3d-canvas');
    container.appendChild(canvasEl);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const handleContextRestored = () => {
      renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    };
    canvasEl.addEventListener('webglcontextlost', handleContextLost);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020202);
    scene.fog = new THREE.FogExp2(0x020202, 0.058);

    const camera = new THREE.PerspectiveCamera(
      58,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      54,
    );

    // Studio environment reflection for composite butterflies & nocturnal moss soil
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.25;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x45588a, 0x0b1f10, 0.9);
    scene.add(hemiLight);

    const moonDirLight = new THREE.DirectionalLight(0xffe8c2, 0.8);
    moonDirLight.position.set(5, 12, 8);
    scene.add(moonDirLight);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const foliageTex = createFoliageSprigTexture(maxAnisotropy);
    const cosmosTex = createWildflowerTexture('cosmos', maxAnisotropy);
    const sprayTex = createWildflowerTexture('spray', maxAnisotropy);
    const bokehTex = createBokehGlowTexture();
    const butterflyWingTex = createButterflyWingTexture(maxAnisotropy);

    const initWidth = container.clientWidth || window.innerWidth;
    const initHeight = container.clientHeight || window.innerHeight;
    const sharedUniforms = {
      uTime: { value: 0 },
      uLightPosA: { value: new THREE.Vector3() },
      uLightPosB: { value: new THREE.Vector3() },
      uCtaHover: { value: 0 },
      uPointerNdc: { value: new THREE.Vector2(99, 99) },
      uPointerVel: { value: new THREE.Vector2(0, 0) },
      uPointerActive: { value: 0 },
      uAspect: { value: initWidth / Math.max(1, initHeight) },
      uGulpProgress: { value: galleryModeRef.current ? 1.0 : 0.0 },
      uGulpTargetNdc: { value: new THREE.Vector2(0, -1.0 + 88.0 / Math.max(1, initHeight)) },
    };

    const rand = createSeededRandom(20261120);

    // Pre-allocated scratch helpers (zero GC inside animation loop)
    const _dummy = new THREE.Object3D();
    const _color = new THREE.Color();
    const _forward = new THREE.Vector3();
    const _forwardAhead = new THREE.Vector3();
    const _right = new THREE.Vector3();
    const _up = new THREE.Vector3();
    const _worldUp = new THREE.Vector3(0, 1, 0);
    const _pos = new THREE.Vector3();
    const _lookTarget = new THREE.Vector3();
    const _inward = new THREE.Vector3();
    const _quat = new THREE.Quaternion();
    const _upAxis = new THREE.Vector3(0, 1, 0);
    const _cross = new THREE.Vector3();

    // 2. Delicate Small Botanical Leaves scattered around the 360° loop (replacing heavy fern clumps)
    const FOLIAGE_COUNT = 3100;
    const foliageGeo = buildCrossedTuftGeometry(0.5, 0.52);
    const foliageSeeds = new Float32Array(FOLIAGE_COUNT);
    const foliageScatter = new Float32Array(FOLIAGE_COUNT * 3);
    const foliageMat = createBotanicalShaderMaterial(foliageTex, sharedUniforms, {
      isFlower: false,
      swayStrength: 0.048,
      fogDensity: 0.056,
    });

    const foliageInstanced = new THREE.InstancedMesh(foliageGeo, foliageMat, FOLIAGE_COUNT);
    foliageInstanced.frustumCulled = false;
    foliageInstanced.renderOrder = 1;

    for (let i = 0; i < FOLIAGE_COUNT; i++) {
      // Stratified uniform distribution around the entire 360° loop so no segment is ever sparse
      const t = (i + rand()) / FOLIAGE_COUNT;
      const center = sampleValleyPoint(t);
      const tan = sampleValleyTangent(t);
      _forward.set(tan.x, tan.y, tan.z).normalize();
      _right.crossVectors(_forward, _worldUp).normalize();
      _up.crossVectors(_right, _forward).normalize();

      const angle = sampleBotanicalAngle(rand, false);
      const radialBias = Math.pow(rand(), 0.96) * 0.78;
      const { right: rx, up: ry } = sampleValleyCrossSection(t, angle, radialBias);

      _pos.set(
        center.x + _right.x * rx + _up.x * ry,
        center.y + _right.y * rx + _up.y * ry,
        center.z + _right.z * rx + _up.z * ry,
      );

      _inward.set(center.x - _pos.x, center.y - _pos.y + 0.55, center.z - _pos.z).normalize();
      _quat.setFromUnitVectors(_upAxis, _inward);

      _dummy.position.copy(_pos);
      _dummy.quaternion.copy(_quat);
      _dummy.rotateY(rand() * Math.PI * 2);
      _dummy.rotateX((rand() - 0.5) * 0.55);

      const s = 0.5 + rand() * 0.45;
      _dummy.scale.set(s * (0.9 + rand() * 0.2), s * (0.85 + rand() * 0.25), s);
      _dummy.updateMatrix();
      foliageInstanced.setMatrixAt(i, _dummy.matrix);

      foliageSeeds[i] = rand();
      const outX = _pos.x - center.x;
      const outY = _pos.y - center.y;
      const outZ = _pos.z - center.z;
      const outLen = Math.hypot(outX, outY, outZ) || 1;
      foliageScatter[i * 3] = outX / outLen + (rand() - 0.5) * 0.5;
      foliageScatter[i * 3 + 1] = outY / outLen + 0.35 + rand() * 0.55;
      foliageScatter[i * 3 + 2] = outZ / outLen + (rand() - 0.5) * 0.5;

      const hex = FOLIAGE_GREENS[Math.floor(rand() * FOLIAGE_GREENS.length)];
      _color.setHex(hex).offsetHSL((rand() - 0.5) * 0.025, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.05);
      foliageInstanced.setColorAt(i, _color);
    }
    foliageGeo.setAttribute('aHoverSeed', new THREE.InstancedBufferAttribute(foliageSeeds, 1));
    foliageGeo.setAttribute('aScatterVec', new THREE.InstancedBufferAttribute(foliageScatter, 3));
    foliageInstanced.instanceMatrix.needsUpdate = true;
    if (foliageInstanced.instanceColor) foliageInstanced.instanceColor.needsUpdate = true;
    scene.add(foliageInstanced);

    // 3. Vivid Luminous Wildflower Bouquets distributed seamlessly around the 360° loop
    const createFlowerLayer = (
      texture: THREE.CanvasTexture,
      count: number,
      baseSize: number,
      seedOffset: number,
    ): THREE.InstancedMesh => {
      const geo = buildFlowerBouquetGeometry(baseSize);
      const hoverSeeds = new Float32Array(count);
      const scatterVecs = new Float32Array(count * 3);
      const mat = createBotanicalShaderMaterial(texture, sharedUniforms, {
        isFlower: true,
        swayStrength: 0.042,
        fogDensity: 0.056,
      });

      const instanced = new THREE.InstancedMesh(geo, mat, count);
      instanced.frustumCulled = false;

      const localRand = createSeededRandom(seedOffset);

      for (let i = 0; i < count; i++) {
        const t = (i + localRand()) / count;
        const center = sampleValleyPoint(t);
        const tan = sampleValleyTangent(t);
        _forward.set(tan.x, tan.y, tan.z).normalize();
        _right.crossVectors(_forward, _worldUp).normalize();
        _up.crossVectors(_right, _forward).normalize();

        const angle = sampleBotanicalAngle(localRand, false);
        const radialBias = Math.pow(localRand(), 1.38) * 0.64;
        const { right: rx, up: ry } = sampleValleyCrossSection(t, angle, radialBias);

        _pos.set(
          center.x + _right.x * rx + _up.x * ry,
          center.y + _right.y * rx + _up.y * ry,
          center.z + _right.z * rx + _up.z * ry,
        );

        _dummy.position.copy(_pos);
        // Orient blossoms subtly back toward the approaching camera tangent along the ring
        _dummy.lookAt(
          center.x - _forward.x * 2.6,
          center.y - _forward.y * 2.6 + 0.14,
          center.z - _forward.z * 2.6,
        );
        _dummy.rotateZ(localRand() * Math.PI * 2);
        _dummy.rotateX((localRand() - 0.5) * 0.58);

        const s = 0.52 + localRand() * 0.72;
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        instanced.setMatrixAt(i, _dummy.matrix);

        // Per-instance metamorphosis seed & wide full-screen 3D scatter vector (spreads across edges & corners)
        const seedVal = localRand();
        hoverSeeds[i] = seedVal;
        const outX = _pos.x - center.x;
        const outY = _pos.y - center.y;
        const outZ = _pos.z - center.z;
        const outLen = Math.hypot(outX, outY, outZ) || 1;
        const radialRight = (outX * _right.x + outY * _right.y + outZ * _right.z) / outLen;
        const radialUp = (outX * _up.x + outY * _up.y + outZ * _up.z) / outLen;

        const spreadAngle = localRand() * Math.PI * 2;
        const wideX = Math.cos(spreadAngle) * (1.8 + localRand() * 3.4) + radialRight * (1.1 + localRand() * 1.4);
        const wideY = Math.sin(spreadAngle) * (1.2 + localRand() * 2.4) + radialUp * (0.75 + localRand() * 1.0) + 0.35;
        const depthSpread = (localRand() - 0.5) * 2.6;
        const sx = _right.x * wideX + _up.x * wideY + _forward.x * depthSpread;
        const sy = _right.y * wideX + _up.y * wideY + _forward.y * depthSpread;
        const sz = _right.z * wideX + _up.z * wideY + _forward.z * depthSpread;
        scatterVecs[i * 3] = sx;
        scatterVecs[i * 3 + 1] = sy;
        scatterVecs[i * 3 + 2] = sz;

        const drift = sampleFlowerDriftPalette(t, angle, localRand());
        const palette = FLOWER_HEX_PALETTES[drift] ?? FLOWER_HEX_PALETTES.lavender;
        const hex = palette[Math.floor(localRand() * palette.length)];
        _color.setHex(hex).offsetHSL((localRand() - 0.5) * 0.02, 0.08, (localRand() - 0.5) * 0.05);
        instanced.setColorAt(i, _color);
      }

      geo.setAttribute('aHoverSeed', new THREE.InstancedBufferAttribute(hoverSeeds, 1));
      geo.setAttribute('aScatterVec', new THREE.InstancedBufferAttribute(scatterVecs, 3));
      instanced.instanceMatrix.needsUpdate = true;
      if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
      return instanced;
    };

    // +30% more dreamy luminous wildflower bouquets (1,820 cosmos + 1,820 sprays = 3,640 clusters)
    const cosmosInstanced = createFlowerLayer(cosmosTex, 1820, 0.68, 7001);
    const sprayInstanced = createFlowerLayer(sprayTex, 1820, 0.64, 9003);
    cosmosInstanced.renderOrder = 2;
    sprayInstanced.renderOrder = 3;
    scene.add(cosmosInstanced);
    scene.add(sprayInstanced);

    // 4. Bioluminescent Flower-Patch Halos & Hover Firefly Bokeh Starfield (1,500 glowing orbs)
    const BOKEH_COUNT = 1500;
    const bokehPositions = new Float32Array(BOKEH_COUNT * 3);
    const bokehColors = new Float32Array(BOKEH_COUNT * 3);
    const bokehHoverColors = new Float32Array(BOKEH_COUNT * 3);
    const bokehScatter = new Float32Array(BOKEH_COUNT * 3);
    const bokehSizes = new Float32Array(BOKEH_COUNT);
    const bokehPhases = new Float32Array(BOKEH_COUNT);
    const bokehHoverOnly = new Float32Array(BOKEH_COUNT);

    const HOVER_FIREFLY_PALETTE = [
      0xffe45e,
      0xffd23f,
      0xffbe3b,
      0xff75c8,
      0xff9854,
      0xfff6dc,
      0xf7b733,
      0xf468b4,
    ];

    let bigParticleIdx = 0;
    for (let i = 0; i < BOKEH_COUNT; i++) {
      const t = (i + rand()) / BOKEH_COUNT;
      const center = sampleValleyPoint(t);
      const tan = sampleValleyTangent(t);
      _forward.set(tan.x, tan.y, tan.z).normalize();
      _right.crossVectors(_forward, _worldUp).normalize();
      _up.crossVectors(_right, _forward).normalize();

      const isHoverCanopyStar = i >= 806;
      const isAmbientMote = i % 4 === 0;
      let isCulledBigParticle = false;

      if (!isHoverCanopyStar && !isAmbientMote) {
        // Big bokeh particles: reduced by exactly 30% (3 out of every 10: 0, 1, 2 mod 10)
        if (bigParticleIdx % 10 < 3) {
          isCulledBigParticle = true;
        }
        bigParticleIdx++;
      }
      let rx: number;
      let ry: number;
      let angle = -Math.PI / 2;

      if (isHoverCanopyStar) {
        // Distributed broadly across the entire widescreen sky (left, right, top & bottom corners) on CTA hover
        angle = rand() * Math.PI * 2;
        const r = 2.2 + rand() * 7.2;
        rx = Math.cos(angle) * r * 1.45;
        ry = Math.sin(angle) * r * 0.98 + 0.15;
      } else if (isAmbientMote) {
        angle = rand() * Math.PI * 2;
        const r = 1.4 + rand() * 3.4;
        rx = Math.cos(angle) * r * 1.25;
        ry = Math.sin(angle) * r * 0.8 - 0.2;
      } else {
        angle = sampleBotanicalAngle(rand, false);
        const cross = sampleValleyCrossSection(t, angle, rand() * 0.32);
        rx = cross.right * 0.9;
        ry = cross.up * 0.9;
      }

      bokehPositions[i * 3] = center.x + _right.x * rx + _up.x * ry;
      bokehPositions[i * 3 + 1] = center.y + _right.y * rx + _up.y * ry;
      bokehPositions[i * 3 + 2] = center.z + _right.z * rx + _up.z * ry;

      const sAng = rand() * Math.PI * 2;
      const sMag = 1.6 + rand() * 3.8;
      const sLift = (rand() - 0.42) * 3.8;
      const sFwd = (rand() - 0.5) * 2.4;
      bokehScatter[i * 3] = _right.x * Math.cos(sAng) * sMag * 1.45 + _up.x * sLift + _forward.x * sFwd;
      bokehScatter[i * 3 + 1] = _right.y * Math.cos(sAng) * sMag * 1.45 + _up.y * sLift + _forward.y * sFwd;
      bokehScatter[i * 3 + 2] = _right.z * Math.cos(sAng) * sMag * 1.45 + _up.z * sLift + _forward.z * sFwd;

      const drift = sampleFlowerDriftPalette(t, angle, rand());
      const palette = FLOWER_HEX_PALETTES[drift] ?? FLOWER_HEX_PALETTES.lavender;
      _color.setHex(palette[Math.floor(rand() * palette.length)]);
      bokehColors[i * 3] = _color.r;
      bokehColors[i * 3 + 1] = _color.g;
      bokehColors[i * 3 + 2] = _color.b;

      const fireflyHex = HOVER_FIREFLY_PALETTE[Math.floor(rand() * HOVER_FIREFLY_PALETTE.length)];
      _color.setHex(fireflyHex);
      bokehHoverColors[i * 3] = _color.r;
      bokehHoverColors[i * 3 + 1] = _color.g;
      bokehHoverColors[i * 3 + 2] = _color.b;

      if (isHoverCanopyStar) {
        const isLargeForegroundBokeh = rand() > 0.74;
        bokehSizes[i] = isLargeForegroundBokeh ? 1.7 + rand() * 2.1 : 0.35 + rand() * 0.75;
      } else {
        if (isCulledBigParticle) {
          bokehSizes[i] = -1.0;
        } else {
          bokehSizes[i] = isAmbientMote ? 0.34 + rand() * 0.42 : 1.35 + rand() * 1.75;
        }
      }
      bokehPhases[i] = rand() * Math.PI * 2;
      bokehHoverOnly[i] = isHoverCanopyStar || isCulledBigParticle ? 1.0 : 0.0;
    }

    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute('position', new THREE.BufferAttribute(bokehPositions, 3));
    bokehGeo.setAttribute('color', new THREE.BufferAttribute(bokehColors, 3));
    bokehGeo.setAttribute('aHoverColor', new THREE.BufferAttribute(bokehHoverColors, 3));
    bokehGeo.setAttribute('aScatter', new THREE.BufferAttribute(bokehScatter, 3));
    bokehGeo.setAttribute('aSize', new THREE.BufferAttribute(bokehSizes, 1));
    bokehGeo.setAttribute('aPhase', new THREE.BufferAttribute(bokehPhases, 1));
    bokehGeo.setAttribute('aHoverOnly', new THREE.BufferAttribute(bokehHoverOnly, 1));

    const bokehMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: sharedUniforms.uTime,
        uCtaHover: sharedUniforms.uCtaHover,
        uMap: { value: bokehTex },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uGulpProgress: sharedUniforms.uGulpProgress,
        uGulpTargetNdc: sharedUniforms.uGulpTargetNdc,
      },
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        attribute float aHoverOnly;
        attribute vec3 aHoverColor;
        attribute vec3 aScatter;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uTime;
        uniform float uCtaHover;
        uniform float uPixelRatio;
        uniform float uGulpProgress;
        uniform vec2 uGulpTargetNdc;

        void main() {
          // If particle was culled (30% reduction of big particles), discard immediately
          if (aSize <= 0.0) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 0.0;
            vAlpha = 0.0;
            return;
          }

          // Staggered C2 quintic smootherstep for liquid starfield emergence & scatter
          float starStagger = fract(aPhase * 0.15915) * 0.24;
          float hRaw = clamp((uCtaHover - starStagger * 0.65) / (1.0 - starStagger * 0.65), 0.0, 1.0);
          float h = hRaw * hRaw * hRaw * (hRaw * (hRaw * 6.0 - 15.0) + 10.0);
          vColor = mix(color, aHoverColor, h * 0.88);
          vec3 pos = position + aScatter * (h * 2.35);
          pos.y += sin(uTime * (0.8 + h * 0.45) + aPhase) * (0.14 + h * 0.24) + h * 0.25;
          pos.x += cos(uTime * (0.65 + h * 0.35) + aPhase * 1.3) * (0.1 + h * 0.22);

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          // Fan starfield orbs outward from center vanishing point across the entire screen
          float mvCenterDist = length(mvPosition.xy);
          vec2 mvOutDir = mvCenterDist > 0.05
            ? normalize(mvPosition.xy)
            : vec2(cos(aPhase * 7.13), sin(aPhase * 7.13));
          float mvCenterFan = smoothstep(5.8, 0.0, mvCenterDist) * 2.8 * h;
          mvPosition.xy += vec2(mvOutDir.x * 1.45, mvOutDir.y * 1.05) * mvCenterFan;

          float dist = max(0.8, -mvPosition.z);

          float fogDensity = mix(0.062, 0.036, h);
          float fogFade = exp(-pow(dist * fogDensity, 2.0));
          float nearFade = smoothstep(0.55, 2.4, dist);
          float twinkle = (0.76 - h * 0.08) + (0.24 + h * 0.22) * sin(uTime * (1.5 + h * 1.4) + aPhase * 2.3);
          float presence = 1.0 - aHoverOnly;
          float intensity = mix(0.56, 1.0, h);
          vAlpha = fogFade * nearFade * twinkle * presence * intensity;

          // 50% smaller hover bokeh point sizes for delicate full-screen firefly stardust
          float sizeBoost = mix(1.0, 0.825, h);
          float maxPt = mix(72.0, 71.0, h);
          float basePtSize = clamp((aSize * sizeBoost * 210.0 * uPixelRatio) / dist, 1.5, maxPt);

          gl_Position = projectionMatrix * mvPosition;

          // Gravitational Gulp Suction: ALL existing screen bokeh particles pulled into music button
          if (uGulpProgress > 0.0001 && gl_Position.w > 0.001) {
            float pStart = fract(aPhase * 0.318) * 0.22;
            float pT = clamp((uGulpProgress - pStart) / max(0.01, 1.0 - pStart), 0.0, 1.0);
            float pull = pow(pT, 2.4);

            vec2 currNdc = gl_Position.xy / gl_Position.w;
            vec2 delta = uGulpTargetNdc - currNdc;

            float curl = sin(aPhase * 9.27) > 0.0 ? 1.0 : -1.0;
            vec2 tangent = vec2(-delta.y, delta.x) * curl;
            float swirl = sin(pT * 3.14159) * (1.0 - pT) * 0.32;

            vec2 targetNdc = mix(currNdc, uGulpTargetNdc, pull) + tangent * swirl;
            gl_Position.xy = targetNdc * gl_Position.w;

            // Size collapses to 0 as it enters the music button
            float sizeShrink = 1.0 - smoothstep(0.65, 1.0, pT);
            basePtSize *= sizeShrink;
          }

          gl_PointSize = basePtSize;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uGulpProgress;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          float alpha = tex.a * vAlpha;
          if (uGulpProgress > 0.0) {
            alpha *= (1.0 - smoothstep(0.85, 1.0, uGulpProgress));
          }
          if (alpha < 0.005) discard;
          // Incandescent creamy center + glowing colored aura
          vec3 hotCenter = vec3(1.0, 0.98, 0.9) * smoothstep(0.75, 1.0, tex.a) * 0.55;
          gl_FragColor = vec4(vColor * tex.rgb * 1.45 + hotCenter, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
    bokehPoints.frustumCulled = false;
    bokehPoints.renderOrder = 4;
    scene.add(bokehPoints);

    // 5. Delicate Composite 3D Sapphire Butterflies weaving evenly around the closed loop
    const butterflyBodyMat = new THREE.MeshStandardMaterial({
      color: 0x0b1120,
      roughness: 0.78,
      metalness: 0.12,
    });
    const butterflyAccentMat = new THREE.MeshStandardMaterial({
      color: 0xffd51c,
      roughness: 0.3,
      metalness: 0.65,
    });
    const wingPlaneGeo = new THREE.PlaneGeometry(0.22, 0.24);
    wingPlaneGeo.translate(0.11, 0, 0);

    const butterflies: ButterflyActor[] = [];
    const BUTTERFLY_COUNT = 9;
    for (let i = 0; i < BUTTERFLY_COUNT; i++) {
      const actor = buildCompositeButterfly(
        butterflyWingTex,
        butterflyBodyMat,
        butterflyAccentMat,
        wingPlaneGeo,
      );
      actor.baseT = wrap01(0.024 + i / BUTTERFLY_COUNT);
      actor.phase = i * 1.85;
      actor.orbitRadius = 0.72 + (i % 3) * 0.32;
      actor.speed = 0.78 + (i % 4) * 0.16;
      actor.group.scale.setScalar(0.46 + (i % 2) * 0.1);
      scene.add(actor.group);
      butterflies.push(actor);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    const cursorNdcTarget = { x: 99, y: 99 };
    const cursorNdcSmooth = { x: 99, y: 99 };
    const cursorVelSmooth = { x: 0, y: 0 };
    let pointerInside = false;
    let hasPointerEntered = false;
    let pointerActiveSmooth = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const nx = (e.clientX / w) * 2 - 1;
      const nyDown = (e.clientY / h) * 2 - 1;
      pointerTarget.x = nx;
      pointerTarget.y = nyDown;

      // WebGL NDC has +Y pointing up
      const ndcY = -nyDown;
      cursorNdcTarget.x = nx;
      cursorNdcTarget.y = ndcY;
      if (!hasPointerEntered) {
        cursorNdcSmooth.x = nx;
        cursorNdcSmooth.y = ndcY;
        hasPointerEntered = true;
      }
      pointerInside = true;
    };
    const handlePointerLeave = () => {
      pointerInside = false;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      bokehMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
      sharedUniforms.uAspect.value = w / Math.max(1, h);
      sharedUniforms.uGulpTargetNdc.value.set(0, -1.0 + 88.0 / Math.max(1, h));
    };
    window.addEventListener('resize', handleResize);

    // Unbounded continuous depth state + critically damped CTA hover scatter spring
    let currentDepth = targetScrollRef.current;
    let ctaHoverMorph = 0;
    let ctaHoverVelocity = 0;
    let gulpProgress = galleryModeRef.current ? 1.0 : 0.0;
    let lastCameraFov = 58;
    let lastReportTime = 0;
    let lastTickMs = performance.now();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 85);
      }
    };

    const updateScene = (dt: number) => {
      const motionScale = prefersReducedMotion ? 0.25 : 1.0;
      elapsed += dt * motionScale;
      sharedUniforms.uTime.value = elapsed;

      // Critically damped spring for silky, zero-jerk CTA hover scattering & poetic reformation
      const isCtaHovered = Boolean(galleryCtaHoveredRef?.current) || Boolean(isGulpingRef?.current);
      const springStep = stepSmoothScatterSpring(ctaHoverMorph, ctaHoverVelocity, isCtaHovered, dt);
      ctaHoverMorph = springStep.value;
      ctaHoverVelocity = springStep.velocity;
      sharedUniforms.uCtaHover.value = ctaHoverMorph;

      // Gravitational particle gulp progress (all particles pulled into music button, leaving screen blank)
      const isCurrentlyGulping = Boolean(isGulpingRef?.current);
      if (isCurrentlyGulping) {
        gulpProgress = Math.min(1.0, gulpProgress + dt / 0.95);
      } else if (galleryModeRef.current) {
        gulpProgress = 1.0;
      } else {
        gulpProgress = Math.max(0.0, gulpProgress - dt * 2.5);
      }
      sharedUniforms.uGulpProgress.value = gulpProgress;

      const targetFov = 58 + ctaHoverMorph * 4.5;
      if (Math.abs(targetFov - lastCameraFov) > 0.01) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
        lastCameraFov = targetFov;
      }

      const prevDepth = currentDepth;
      currentDepth = dampSmoothScroll(currentDepth, targetScrollRef.current, dt, SMOOTH_SCROLL_FACTOR);
      const velocity = (currentDepth - prevDepth) / Math.max(dt, 0.001);

      const pointerAlpha = 1 - Math.exp(-4.5 * dt);
      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * pointerAlpha;
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * pointerAlpha;

      // Snappy cursor tracking for localized flower hover micro-motion + breeze wake
      const cursorAlpha = 1 - Math.exp(-14.0 * dt);
      const prevCursorX = cursorNdcSmooth.x;
      const prevCursorY = cursorNdcSmooth.y;
      cursorNdcSmooth.x += (cursorNdcTarget.x - cursorNdcSmooth.x) * cursorAlpha;
      cursorNdcSmooth.y += (cursorNdcTarget.y - cursorNdcSmooth.y) * cursorAlpha;

      const safeDt = Math.max(dt, 0.008);
      const rawVelX = THREE.MathUtils.clamp((cursorNdcSmooth.x - prevCursorX) / safeDt, -1.8, 1.8);
      const rawVelY = THREE.MathUtils.clamp((cursorNdcSmooth.y - prevCursorY) / safeDt, -1.8, 1.8);
      const velAlpha = 1 - Math.exp(-9.0 * dt);
      cursorVelSmooth.x += (rawVelX * motionScale - cursorVelSmooth.x) * velAlpha;
      cursorVelSmooth.y += (rawVelY * motionScale - cursorVelSmooth.y) * velAlpha;

      const activeTarget = pointerInside ? (prefersReducedMotion ? 0.45 : 1.0) : 0.0;
      const activeAlpha = 1 - Math.exp(-(pointerInside ? 9.5 : 4.5) * dt);
      pointerActiveSmooth += (activeTarget - pointerActiveSmooth) * activeAlpha;

      sharedUniforms.uPointerNdc.value.set(cursorNdcSmooth.x, cursorNdcSmooth.y);
      sharedUniforms.uPointerVel.value.set(cursorVelSmooth.x, cursorVelSmooth.y);
      sharedUniforms.uPointerActive.value = pointerActiveSmooth;

      const splineT = wrap01(currentDepth);
      const camPt = sampleValleyPoint(splineT);
      const lookPt = sampleValleyPoint(splineT + 0.032);
      const tanNow = sampleValleyTangent(splineT);
      const tanAhead = sampleValleyTangent(splineT + 0.045);

      _forward.set(tanNow.x, tanNow.y, tanNow.z).normalize();
      _right.crossVectors(_forward, _worldUp).normalize();
      _up.crossVectors(_right, _forward).normalize();

      const swayRight = Math.sin(elapsed * 0.42) * 0.12 * motionScale + pointerSmooth.x * 0.56;
      const swayUp =
        Math.cos(elapsed * 0.36) * 0.08 * motionScale -
        pointerSmooth.y * 0.36 +
        0.24 +
        ctaHoverMorph * 0.18;

      camera.position.set(
        camPt.x + _right.x * swayRight + _up.x * swayUp,
        camPt.y + _right.y * swayRight + _up.y * swayUp,
        camPt.z + _right.z * swayRight + _up.z * swayUp,
      );

      _lookTarget.set(
        lookPt.x + _right.x * (pointerSmooth.x * 0.3),
        lookPt.y - pointerSmooth.y * 0.18 + 0.05 + ctaHoverMorph * 0.12,
        lookPt.z + _right.z * (pointerSmooth.x * 0.3),
      );
      camera.lookAt(_lookTarget);

      // True circular-loop banking from horizontal curvature cross product (seamless at every 360° angle)
      _forwardAhead.set(tanAhead.x, tanAhead.y, tanAhead.z).normalize();
      _cross.crossVectors(_forward, _forwardAhead);
      const bankRoll = THREE.MathUtils.clamp(_cross.y * 0.26 - pointerSmooth.x * 0.03, -0.14, 0.14);
      camera.rotateZ(bankRoll);

      // Update traveling warm & twilight illumination smoothly ahead along the ring
      const lightPtA = sampleValleyPoint(splineT + 0.028);
      sharedUniforms.uLightPosA.value.set(lightPtA.x, lightPtA.y - 1.1, lightPtA.z);

      const lightPtB = sampleValleyPoint(splineT + 0.062);
      sharedUniforms.uLightPosB.value.set(lightPtB.x, lightPtB.y + 0.15, lightPtB.z);

      // Animate sapphire butterflies weaving along the closed botanical loop
      const butterflyGulpScale = Math.max(0, 1.0 - gulpProgress * 1.5);
      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];
        b.group.scale.setScalar((0.46 + (i % 2) * 0.1) * butterflyGulpScale);
        const bt = wrap01(b.baseT + elapsed * 0.0045 * b.speed);
        const bp = sampleValleyPoint(bt);
        const bTan = sampleValleyTangent(bt);
        _forward.set(bTan.x, bTan.y, bTan.z).normalize();
        _right.crossVectors(_forward, _worldUp).normalize();
        _up.crossVectors(_right, _forward).normalize();

        const ox = Math.sin(elapsed * 1.15 * b.speed + b.phase) * b.orbitRadius;
        const oy = Math.cos(elapsed * 1.6 * b.speed + b.phase * 1.4) * 0.32 - 1.05;
        b.group.position.set(
          bp.x + _right.x * ox + _up.x * oy,
          bp.y + _right.y * ox + _up.y * oy,
          bp.z + _right.z * ox + _up.z * oy,
        );

        _lookTarget.set(
          b.group.position.x + _forward.x,
          b.group.position.y + _forward.y + Math.sin(elapsed * 1.6 + b.phase) * 0.15,
          b.group.position.z + _forward.z,
        );
        b.group.lookAt(_lookTarget);

        const flap = Math.sin(elapsed * 11.5 * b.speed + b.phase * 3.0) * 0.84;
        b.rightWing.rotation.z = flap;
        b.leftWing.rotation.z = -flap;
      }

      const now = performance.now();
      if (now - lastReportTime > 64) {
        lastReportTime = now;
        onScrollUpdateRef.current?.(currentDepth, velocity);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0.001, (now - lastTickMs) / 1000));
      lastTickMs = now;

      updateScene(dt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    updateScene(0.016);
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);

      foliageGeo.dispose();
      foliageMat.dispose();
      cosmosInstanced.geometry.dispose();
      (cosmosInstanced.material as THREE.Material).dispose();
      sprayInstanced.geometry.dispose();
      (sprayInstanced.material as THREE.Material).dispose();
      bokehGeo.dispose();
      bokehMat.dispose();
      wingPlaneGeo.dispose();
      butterflyBodyMat.dispose();
      butterflyAccentMat.dispose();
      foliageTex.dispose();
      cosmosTex.dispose();
      sprayTex.dispose();
      bokehTex.dispose();
      butterflyWingTex.dispose();
      envRT.dispose();

      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [targetScrollRef, galleryCtaHoveredRef]);

  if (webglFailed) {
    return (
      <div
        className="fixed inset-0 z-0 bg-[#020202]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 95%, rgba(168, 85, 247, 0.28) 0%, rgba(22, 59, 27, 0.24) 36%, rgba(2, 2, 2, 1) 74%)',
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 h-full w-full overflow-hidden bg-[#020202]"
      aria-hidden="true"
    />
  );
}
