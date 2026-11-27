import React, {
  forwardRef,
  useEffect,
  useRef,
  useSyncExternalStore,
  useImperativeHandle,
  ReactNode,
  CSSProperties,
} from 'react';
import * as THREE from 'three';

export interface GlimmerWrapProps {
  colors?: [string, string];
  backgroundColor?: string;
  count?: number;
  size?: number;
  sizeVariance?: number;
  brightness?: number;
  spread?: number;
  hollow?: number;
  perspective?: number;
  centerX?: number;
  centerY?: number;
  speed?: number;
  direction?: 'outward' | 'inward';
  twist?: number;
  turbulence?: number;
  trail?: number;
  glitter?: number;
  glintSize?: number;
  twinkle?: number;
  focus?: number;
  aperture?: number;
  boost?: number;
  parallax?: number;
  waves?: boolean;
  intro?: boolean;
  paused?: boolean;
  dpr?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface GlimmerWrapRef {
  wave: (x?: number, y?: number) => void;
  warp: (seconds?: number) => void;
  replay: () => void;
}

const TWO_PI = 2 * Math.PI;
const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

const subscribeReducedMotion = (callback: () => void) => {
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
};

const getReducedMotionSnapshot = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const tempColor = new THREE.Color();
const parseCssColor = (colorStr: string): [number, number, number] | null => {
  const str = colorStr.trim().toLowerCase();
  if (!str || str === 'transparent' || str === 'none') return null;
  try {
    tempColor.setStyle(str, THREE.SRGBColorSpace);
    return [tempColor.r, tempColor.g, tempColor.b];
  } catch {
    return null;
  }
};

const srgbToLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
const linearToSrgb = (c: number) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;

const srgbToOklab = ([r, g, b]: [number, number, number]): [number, number, number] => {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

const oklabToSrgb = ([L, a, b]: [number, number, number]): [number, number, number] => {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    clamp(linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), 0, 1),
    clamp(linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), 0, 1),
    clamp(linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s), 0, 1),
  ];
};

const vertexShader = `
attribute vec4 aSeed;
attribute vec4 aLook;
uniform vec2 uView;
uniform vec2 uCenter;
uniform float uFocal;
uniform float uTravel;
uniform float uExposure;
uniform float uTime;
uniform float uSpread;
uniform float uHollow;
uniform float uNear;
uniform float uTwist;
uniform float uTurbulence;
uniform vec2 uLook;
uniform float uSize;
uniform float uSizeVariance;
uniform float uBrightness;
uniform float uFocus;
uniform float uAperture;
uniform float uGlitter;
uniform float uGlintSize;
uniform float uTwinkle;
uniform float uFade;
uniform float uDpr;
uniform vec4 uWaves[4];
varying vec2 vLocal;
varying float vHalfLength;
varying float vSigma;
varying float vIntensity;
varying float vGlint;
varying float vSpike;
varying vec2 vSpikeAxis;
varying float vTone;

float hash(float n) {
  return fract(sin(n * 12.9898 + 78.233) * 43758.5453);
}

vec3 place(float cycle, float depth) {
  float radius = mix(uHollow, 1.0, sqrt(hash(aSeed.y * 91.7 + cycle * 1.371)));
  float angle = hash(aSeed.z * 47.3 + cycle * 2.113) * 6.2831853;
  angle += uTwist * (1.0 - depth) * 2.6;
  vec2 offset = vec2(cos(angle), sin(angle)) * radius * uSpread;
  float wobble = uTurbulence * 0.09;
  offset += wobble * vec2(
    sin(depth * 11.0 + aSeed.x * 31.0 + uTime * 0.7),
    cos(depth * 9.0 + aSeed.w * 27.0 - uTime * 0.6)
  );
  float z = mix(uNear, 1.0, depth);
  return vec3(offset, z);
}

vec3 project(vec3 p) {
  float cy = cos(uLook.x);
  float sy = sin(uLook.x);
  float cp = cos(uLook.y);
  float sp = sin(uLook.y);
  vec3 q = vec3(p.x * cy - p.z * sy, p.y, p.x * sy + p.z * cy);
  q = vec3(q.x, q.y * cp - q.z * sp, q.y * sp + q.z * cp);
  float z = max(q.z, 0.02);
  return vec3(uCenter + uFocal * q.xy / z, z);
}

void main() {
  float cycle = aSeed.x + uTravel;
  float k = floor(cycle);
  float depth = 1.0 - fract(cycle);
  vec3 star = place(k, depth);
  float previousDepth = clamp(depth + uExposure, 0.0, 1.0);
  vec3 before = place(k, previousDepth);
  vec3 now = project(star);
  vec3 then = project(before);

  float sizeFactor = mix(1.0, 0.35 + 1.3 * aSeed.w, uSizeVariance);
  float sizePx = uSize * sizeFactor * pow(1.0 / star.z, 0.5);
  float focusZ = mix(uNear, 1.0, uFocus);
  float coc = uAperture * 1.1 * abs(1.0 / star.z - 1.0 / focusZ);
  float core = max(sizePx * 0.5, 0.5 / uDpr);
  float sigma = sqrt(core * core + coc * coc);
  float energy = max((core * core) / (sigma * sigma), 0.035);

  vec2 segment = now.xy - then.xy;
  float streak = length(segment);
  vec2 axis = streak > 1e-3 ? segment / streak : vec2(1.0, 0.0);
  energy *= (sigma * 2.5) / (sigma * 2.5 + streak);

  float far = 1.0 - smoothstep(0.76, 1.0, depth);
  float near = smoothstep(0.0, 0.09, depth);
  float twinkle = 1.0 - uTwinkle * 0.55 * (0.5 + 0.5 * sin(uTime * (1.1 + 2.3 * aLook.y) + aLook.y * 40.0));

  float glint = 0.0;
  if (uGlitter > 0.0) {
    float rate = (0.03 + 0.16 * aLook.w) * uGlitter;
    float phase = fract(uTime * rate + aLook.z);
    float width = 0.22 * rate;
    glint = phase < width ? pow(sin(3.14159265 * phase / width), 2.0) : 0.0;
  }
  for (int i = 0; i < 4; i++) {
    vec4 w = uWaves[i];
    if (w.w <= 0.001) continue;
    float d = abs(distance(now.xy, w.xy) - w.z);
    float band = 34.0 + w.z * 0.08;
    float catchLight = step(0.68, hash(aSeed.z * 13.1 + float(i) * 7.7));
    glint = max(glint, 0.5 * w.w * catchLight * exp(-d * d / (band * band)));
  }

  float intensity = uBrightness * energy * far * near * twinkle * uFade * (1.0 + 5.0 * glint);
  float spike = uGlintSize * glint * (10.0 + 14.0 * aSeed.w) * clamp(1.4 - coc / 6.0, 0.25, 1.0);
  float reach = max(sigma * 3.0, spike) + 1.0 + glint * (sigma * 6.0 + 4.0);
  float halfLength = streak * 0.5;
  vec2 middle = (now.xy + then.xy) * 0.5;
  vec2 normal = vec2(-axis.y, axis.x);
  vec2 local = vec2(position.x * (halfLength + reach), position.y * reach);
  vec2 screen = middle + axis * local.x + normal * local.y;

  vec2 clip = vec2(screen.x / uView.x * 2.0 - 1.0, 1.0 - screen.y / uView.y * 2.0);
  bool hidden = intensity < 0.002 || now.z <= 0.021;
  gl_Position = hidden ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(clip, 0.0, 1.0);

  float spikeAngle = aSeed.w * 6.2831853 + 0.4;
  float relative = spikeAngle - atan(axis.y, axis.x);
  vLocal = local;
  vHalfLength = halfLength;
  vSigma = sigma;
  vIntensity = intensity;
  vGlint = glint;
  vSpike = spike;
  vSpikeAxis = vec2(cos(relative), sin(relative));
  vTone = aLook.x;
}
`;

const fragmentShader = `
precision highp float;
uniform vec3 uLut[8];
uniform vec3 uGlintColor;
uniform float uInk;
varying vec2 vLocal;
varying float vHalfLength;
varying float vSigma;
varying float vIntensity;
varying float vGlint;
varying float vSpike;
varying vec2 vSpikeAxis;
varying float vTone;

vec3 tone(float t) {
  float x = clamp(t, 0.0, 1.0) * 7.0;
  int i = int(floor(x));
  int j = min(i + 1, 7);
  return mix(uLut[i], uLut[j], x - float(i));
}

void main() {
  float along = max(abs(vLocal.x) - vHalfLength, 0.0);
  float d2 = along * along + vLocal.y * vLocal.y;
  float core = exp(-d2 / (2.0 * vSigma * vSigma));
  float halo = exp(-sqrt(d2) / (vSigma * 3.0 + 1.5)) * 0.16 * vGlint;
  float spikes = 0.0;
  if (vSpike > 0.5) {
    vec2 q = vec2(dot(vLocal, vSpikeAxis), dot(vLocal, vec2(-vSpikeAxis.y, vSpikeAxis.x)));
    float width = 0.6;
    float decay = vSpike * 0.3;
    spikes = exp(-abs(q.x) / decay) * exp(-q.y * q.y / (2.0 * width * width))
      + exp(-abs(q.y) / decay) * exp(-q.x * q.x / (2.0 * width * width));
    spikes *= vGlint * 0.7;
  }
  float light = (core + halo + spikes) * vIntensity;
  vec3 color = mix(tone(vTone), uGlintColor, clamp(vGlint * 0.7, 0.0, 1.0));
  if (uInk > 0.5) {
    float alpha = clamp(light, 0.0, 1.0);
    if (alpha < 0.002) discard;
    gl_FragColor = vec4(color * alpha, alpha);
  } else {
    if (light < 0.0015) discard;
    gl_FragColor = vec4(color * light, 1.0);
  }
}
`;

export const GlimmerWrap = forwardRef<GlimmerWrapRef, GlimmerWrapProps>(function GlimmerWrap(
  {
    colors = ['#ffce00', '#ff5600'],
    backgroundColor = 'transparent',
    count = 450,
    size = 1,
    sizeVariance = 0.52,
    brightness = 1.11,
    spread = 1,
    hollow = 0.3,
    perspective = 0.7,
    centerX = 0.5,
    centerY = 0.5,
    speed = 0.26,
    direction = 'outward',
    twist = 0,
    turbulence = 1.07,
    trail = 0.11,
    glitter = 0.18,
    glintSize = 0.84,
    twinkle = 0.09,
    focus = 0.62,
    aperture = 0.45,
    boost = 7,
    parallax = 1,
    waves = true,
    intro = true,
    paused = false,
    dpr = 2,
    children,
    className,
    style,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<{
    sync: () => void;
    wave: (x?: number, y?: number) => void;
    warp: (seconds?: number) => void;
    replay: () => void;
    destroy: () => void;
  } | null>(null);

  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);

  const propsRef = useRef({
    colors,
    backgroundColor,
    count,
    size,
    sizeVariance,
    brightness,
    spread,
    hollow,
    perspective,
    centerX,
    centerY,
    speed,
    direction,
    twist,
    turbulence,
    trail,
    glitter,
    glintSize,
    twinkle,
    focus,
    aperture,
    boost,
    parallax,
    waves,
    intro,
    paused,
    dpr,
    reduced: reducedMotion,
  });

  useEffect(() => {
    propsRef.current = {
      colors,
      backgroundColor,
      count,
      size,
      sizeVariance,
      brightness,
      spread,
      hollow,
      perspective,
      centerX,
      centerY,
      speed,
      direction,
      twist,
      turbulence,
      trail,
      glitter,
      glintSize,
      twinkle,
      focus,
      aperture,
      boost,
      parallax,
      waves,
      intro,
      paused,
      dpr,
      reduced: reducedMotion,
    };
    controllerRef.current?.sync();
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvasWrap = canvasWrapRef.current;
    if (!container || !canvasWrap) return;

    let renderer: THREE.WebGLRenderer;
    const doc = container.ownerDocument;
    const win = doc.defaultView ?? window;
    const canvas = doc.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';

    const isTransparentBg =
      !propsRef.current.backgroundColor ||
      propsRef.current.backgroundColor === 'transparent' ||
      propsRef.current.backgroundColor === 'none';

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: isTransparentBg,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    canvasWrap.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
    const planeGeo = new THREE.PlaneGeometry(2, 2);
    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = planeGeo.index;
    instGeo.setAttribute('position', planeGeo.getAttribute('position'));
    instGeo.instanceCount = 0;

    const lutVectors = Array.from({ length: 8 }, () => new THREE.Vector3(1, 1, 1));
    const waveVectors = Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uView: { value: new THREE.Vector2(1, 1) },
        uCenter: { value: new THREE.Vector2(0, 0) },
        uFocal: { value: 300 },
        uTravel: { value: 0 },
        uExposure: { value: 0 },
        uTime: { value: 0 },
        uSpread: { value: 1 },
        uHollow: { value: 0.2 },
        uNear: { value: 0.05 },
        uTwist: { value: 0 },
        uTurbulence: { value: 0 },
        uLook: { value: new THREE.Vector2(0, 0) },
        uSize: { value: 1.6 },
        uSizeVariance: { value: 0.6 },
        uBrightness: { value: 1 },
        uFocus: { value: 0.6 },
        uAperture: { value: 0.4 },
        uGlitter: { value: 0.4 },
        uGlintSize: { value: 1 },
        uTwinkle: { value: 0.5 },
        uFade: { value: 0 },
        uDpr: { value: 1 },
        uWaves: { value: waveVectors },
        uLut: { value: lutVectors },
        uGlintColor: { value: new THREE.Vector3(1, 1, 1) },
        uInk: { value: 0 },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const mesh = new THREE.Mesh(instGeo, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    let viewWidth = 0;
    let viewHeight = 0;
    let currentDpr = 1;
    let initialized = false;
    let lastCount = -1;
    let bgColorRgb: [number, number, number] = [0.04, 0.04, 0.04];
    let cachedColorKey = '';
    let isLightBg = false;
    let lastColorSyncTime = -10;
    let travelOffset = 0;
    let totalTime = 0;
    let currentWarpFactor = 1;
    let warpVelocity = 0;
    let warpUntil = 0;
    let isPointerBoosting = false;
    let activePointer: { id: number; x: number; y: number; at: number; moved: boolean } | null = null;
    const viewAngle = { yaw: 0, pitch: 0, yawV: 0, pitchV: 0, tx: 0, ty: 0 };
    const waveList: Array<{ x: number; y: number; born: number }> = [];
    let introStartTime = -1;
    let introComplete = false;
    let lastFrameTime = 0;
    let isIntersecting = false;
    let destroyed = false;
    let contextLost = false;
    let needsRerender = false;
    let rafId = 0;

    const resize = () => {
      const cfg = propsRef.current;
      const w = Math.round(container.clientWidth);
      const h = Math.round(container.clientHeight);
      if (w < 2 || h < 2) {
        initialized = false;
        return false;
      }
      const targetDpr = Math.min(win.devicePixelRatio || 1, Math.max(cfg.dpr, 0.5));
      if (!initialized || w !== viewWidth || h !== viewHeight || targetDpr !== currentDpr) {
        initialized = true;
        viewWidth = w;
        viewHeight = h;
        currentDpr = targetDpr;
        renderer.setPixelRatio(currentDpr);
        renderer.setSize(viewWidth, viewHeight, false);
        needsRerender = false;
        return true;
      }
      return false;
    };

    const syncBackground = () => {
      const bg = parseCssColor(propsRef.current.backgroundColor);
      if (bg) {
        bgColorRgb = bg;
      } else {
        bgColorRgb = [0.04, 0.04, 0.04];
      }
    };

    const syncColors = () => {
      const cfg = propsRef.current;
      const key = [bgColorRgb.join(','), cfg.colors[0], cfg.colors[1]].join('|');
      if (key === cachedColorKey) return;
      cachedColorKey = key;

      isLightBg = 0.2126 * bgColorRgb[0] + 0.7152 * bgColorRgb[1] + 0.0722 * bgColorRgb[2] > 0.55;

      const isTransparent =
        !cfg.backgroundColor || cfg.backgroundColor === 'transparent' || cfg.backgroundColor === 'none';

      if (isTransparent) {
        renderer.setClearColor(0x000000, 0);
      } else {
        renderer.setClearColor(new THREE.Color().setRGB(bgColorRgb[0], bgColorRgb[1], bgColorRgb[2]), 1);
      }

      const colA = srgbToOklab(parseCssColor(cfg.colors[0]) ?? [1, 1, 1]);
      const colB = srgbToOklab(parseCssColor(cfg.colors[1]) ?? [0.69, 0.62, 0.94]);

      for (let i = 0; i < 8; i++) {
        const t = i / 7;
        const oklabInterp: [number, number, number] = [
          colA[0] + (colB[0] - colA[0]) * t,
          colA[1] + (colB[1] - colA[1]) * t,
          colA[2] + (colB[2] - colA[2]) * t,
        ];
        const srgb = oklabToSrgb(oklabInterp);
        lutVectors[i].set(srgb[0], srgb[1], srgb[2]);
      }

      material.uniforms.uGlintColor.value.set(1, 1, 1);
      material.uniforms.uInk.value = isLightBg ? 1 : 0;
      material.blending = isLightBg ? THREE.CustomBlending : THREE.AdditiveBlending;
      material.needsUpdate = true;
      needsRerender = false;
    };

    const syncParticles = () => {
      const targetCount = clamp(Math.round(propsRef.current.count), 0, 9000);
      if (targetCount === lastCount) return;
      lastCount = targetCount;

      let seed = 9173;
      const rng = () => {
        seed = (16807 * seed) % 0x7fffffff;
        return (seed - 1) / 0x7ffffffe;
      };

      const seedData = new Float32Array(4 * Math.max(targetCount, 1));
      const lookData = new Float32Array(4 * Math.max(targetCount, 1));

      for (let i = 0; i < targetCount; i++) {
        seedData[4 * i] = rng();
        seedData[4 * i + 1] = 100 * rng();
        seedData[4 * i + 2] = 100 * rng();
        seedData[4 * i + 3] = rng();

        lookData[4 * i] = Math.pow(rng(), 1.6);
        lookData[4 * i + 1] = rng();
        lookData[4 * i + 2] = rng();
        lookData[4 * i + 3] = rng();
      }

      instGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seedData, 4));
      instGeo.setAttribute('aLook', new THREE.InstancedBufferAttribute(lookData, 4));
      instGeo.instanceCount = targetCount;
      needsRerender = false;
    };

    const triggerFrame = () => {
      if (destroyed || contextLost || !isIntersecting || rafId) return;
      rafId = requestAnimationFrame(animate);
    };

    const sendWave = (normX?: number, normY?: number) => {
      if (propsRef.current.reduced || !initialized) return;
      const px = normX === undefined ? viewWidth / 2 : clamp(normX, 0, 1) * viewWidth;
      const py = normY === undefined ? viewHeight / 2 : clamp(normY, 0, 1) * viewHeight;
      if (waveList.length >= 4) waveList.shift();
      waveList.push({ x: px, y: py, born: performance.now() / 1000 });
      triggerFrame();
    };

    function animate(nowMs: number) {
      rafId = 0;
      if (destroyed || contextLost || (!initialized && (resize(), !initialized))) return;

      const cfg = propsRef.current;
      const dt = lastFrameTime && nowMs - lastFrameTime < 100
        ? Math.min(Math.max((nowMs - lastFrameTime) / 1000, 0), 0.05)
        : 1 / 60;
      lastFrameTime = nowMs;

      const nowSec = performance.now() / 1000;
      const isReduced = cfg.reduced;

      if (needsRerender) {
        resize();
        syncBackground();
        syncColors();
        syncParticles();
        needsRerender = false;
      }

      if (introStartTime < 0) {
        introStartTime = nowSec;
        introComplete = isReduced || !cfg.intro;
      }

      let fade = 1;
      let introSpeedMult = 1;
      if (!introComplete) {
        const elapsed = nowSec - introStartTime;
        fade = 1 - Math.pow(1 - clamp(elapsed / 1.1, 0, 1), 3);
        introSpeedMult = 1 + 7 * Math.exp(-elapsed / 0.45);
        if (elapsed > 2.6) introComplete = true;
      }

      const active = !cfg.paused && !isReduced;
      const isBoosting = active && (isPointerBoosting || nowSec < warpUntil);
      const targetFactor = isBoosting ? Math.max(cfg.boost, 1) : 1;
      const springW = TWO_PI / (isBoosting ? 0.9 : 1.3);

      const subSteps = Math.max(1, Math.ceil(240 * dt));
      const subDt = dt / subSteps;
      for (let s = 0; s < subSteps; s++) {
        warpVelocity += (springW * springW * (targetFactor - currentWarpFactor) - 2 * springW * warpVelocity) * subDt;
        currentWarpFactor += warpVelocity * subDt;
      }

      const dirSign = cfg.direction === 'inward' ? -1 : 1;
      const baseSpeed = 0.1 * clamp(cfg.speed, 0, 5);
      const finalSpeed = active ? baseSpeed * currentWarpFactor * introSpeedMult : 0;

      travelOffset += finalSpeed * dt * dirSign;
      if (travelOffset > 10000 || travelOffset < -10000) {
        travelOffset -= Math.round(travelOffset);
      }
      if (active) totalTime += dt;

      const parallaxStrength = isReduced ? 0 : clamp(cfg.parallax, 0, 1);
      const pSpringW = TWO_PI / 1.1;
      for (let s = 0; s < subSteps; s++) {
        viewAngle.yawV +=
          (pSpringW * pSpringW * (viewAngle.tx * parallaxStrength * 0.16 - viewAngle.yaw) -
            2 * pSpringW * viewAngle.yawV) *
          subDt;
        viewAngle.pitchV +=
          (pSpringW * pSpringW * (viewAngle.ty * parallaxStrength * 0.11 - viewAngle.pitch) -
            2 * pSpringW * viewAngle.pitchV) *
          subDt;
        viewAngle.yaw += viewAngle.yawV * subDt;
        viewAngle.pitch += viewAngle.pitchV * subDt;
      }

      const diagonal = Math.hypot(viewWidth, viewHeight);
      let activeWavesCount = 0;
      for (let i = waveList.length - 1; i >= 0; i--) {
        if (nowSec - waveList[i].born > 2.4) waveList.splice(i, 1);
      }
      for (let i = 0; i < 4; i++) {
        const w = waveList[i];
        if (!w) {
          waveVectors[i].set(0, 0, 0, 0);
          continue;
        }
        const age = nowSec - w.born;
        const waveRadius = age * diagonal * 0.42;
        const waveAmp = Math.exp(-age / 0.9) * Math.min(age / 0.06, 1);
        waveVectors[i].set(w.x, w.y, waveRadius, waveAmp);
        activeWavesCount++;
      }

      const minDim = Math.min(viewWidth, viewHeight);
      const u = material.uniforms;
      u.uView.value.set(viewWidth, viewHeight);
      u.uCenter.value.set(clamp(cfg.centerX, -1, 2) * viewWidth, clamp(cfg.centerY, -1, 2) * viewHeight);
      u.uFocal.value = 0.42 * minDim;
      u.uTravel.value = travelOffset;
      u.uExposure.value = Math.min(finalSpeed * clamp(cfg.trail, 0, 1) * 0.6, 0.6);
      u.uTime.value = totalTime;
      u.uSpread.value = clamp(cfg.spread, 0.1, 4);
      u.uHollow.value = clamp(cfg.hollow, 0, 0.95);
      u.uNear.value = 0.26 - 0.235 * clamp(cfg.perspective, 0, 1);
      u.uTwist.value = clamp(cfg.twist, -2, 2);
      u.uTurbulence.value = clamp(cfg.turbulence, 0, 2);
      u.uLook.value.set(viewAngle.yaw, viewAngle.pitch);
      u.uSize.value = clamp(cfg.size, 0.2, 8);
      u.uSizeVariance.value = clamp(cfg.sizeVariance, 0, 1);
      u.uBrightness.value = clamp(cfg.brightness, 0, 3) * (isLightBg ? 1.3 : 1);
      u.uFocus.value = clamp(cfg.focus, 0, 1);
      u.uAperture.value = 1.6 * clamp(cfg.aperture, 0, 1);
      u.uGlitter.value = isReduced ? 0 : clamp(cfg.glitter, 0, 2);
      u.uGlintSize.value = clamp(cfg.glintSize, 0, 3);
      u.uTwinkle.value = isReduced ? 0 : clamp(cfg.twinkle, 0, 1);
      u.uFade.value = fade;
      u.uDpr.value = currentDpr;

      renderer.render(scene, camera);
      needsRerender = true;

      const keepLooping =
        active ||
        !introComplete ||
        activeWavesCount > 0 ||
        Math.abs(currentWarpFactor - targetFactor) > 0.001 ||
        Math.abs(viewAngle.yawV) + Math.abs(viewAngle.pitchV) > 1e-5;

      if (keepLooping) {
        triggerFrame();
      }
    }

    const getLocalPos = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const isInteractiveTarget = (el: EventTarget | null) =>
      el instanceof Element &&
      Boolean(el.closest('a,button,input,textarea,select,label,summary,[role=button],[contenteditable=true]'));

    let holdTimer = 0;
    const onPointerMove = (e: PointerEvent) => {
      const pos = getLocalPos(e);
      if (e.pointerType !== 'touch') {
        viewAngle.tx = clamp((pos.x / Math.max(viewWidth, 1)) * 2 - 1, -1, 1);
        viewAngle.ty = clamp((pos.y / Math.max(viewHeight, 1)) * 2 - 1, -1, 1);
      }
      if (activePointer && activePointer.id === e.pointerId) {
        if (Math.hypot(pos.x - activePointer.x, pos.y - activePointer.y) > 10) {
          activePointer.moved = true;
          if (e.pointerType === 'touch') {
            isPointerBoosting = false;
            win.clearTimeout(holdTimer);
          }
        }
      }
      triggerFrame();
    };

    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        viewAngle.tx = 0;
        viewAngle.ty = 0;
        triggerFrame();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!e.isPrimary || e.button > 0 || isInteractiveTarget(e.target)) return;
      const pos = getLocalPos(e);
      activePointer = { id: e.pointerId, x: pos.x, y: pos.y, at: performance.now(), moved: false };
      win.clearTimeout(holdTimer);
      holdTimer = win.setTimeout(() => {
        if (activePointer && !activePointer.moved) {
          isPointerBoosting = true;
          triggerFrame();
        }
      }, 180);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!activePointer || activePointer.id !== e.pointerId) return;
      const ptr = activePointer;
      activePointer = null;
      win.clearTimeout(holdTimer);
      const wasBoosting = isPointerBoosting;
      isPointerBoosting = false;
      triggerFrame();

      if (e.type !== 'pointercancel' && !wasBoosting && !ptr.moved && !isInteractiveTarget(e.target)) {
        if (propsRef.current.waves) {
          sendWave(ptr.x / Math.max(viewWidth, 1), ptr.y / Math.max(viewHeight, 1));
        }
      }
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointercancel', onPointerUp);

    const resizeObs = new ResizeObserver(() => {
      if (resize()) triggerFrame();
    });
    resizeObs.observe(container);

    const intersectObs =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            ([entry]) => {
              isIntersecting = entry.isIntersecting;
              if (isIntersecting) {
                lastFrameTime = 0;
                triggerFrame();
              } else {
                if (rafId) cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { rootMargin: '80px' }
          );

    if (intersectObs) {
      intersectObs.observe(container);
    } else {
      isIntersecting = true;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const onContextRestored = () => {
      contextLost = false;
      cachedColorKey = '';
      lastCount = -1;
      triggerFrame();
    };

    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    resize();
    syncBackground();
    syncColors();
    syncParticles();
    renderer.compile(scene, camera);
    triggerFrame();

    controllerRef.current = {
      sync: () => {
        resize();
        syncBackground();
        if (!needsRerender) triggerFrame();
        triggerFrame();
      },
      wave: sendWave,
      warp: (sec = 1.2) => {
        if (!propsRef.current.reduced) {
          warpUntil = Math.max(warpUntil, performance.now() / 1000 + clamp(sec, 0.1, 10));
          triggerFrame();
        }
      },
      replay: () => {
        introStartTime = -1;
        introComplete = false;
        triggerFrame();
      },
      destroy: () => {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        win.clearTimeout(holdTimer);
        intersectObs?.disconnect();
        resizeObs.disconnect();
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerleave', onPointerLeave);
        container.removeEventListener('pointerdown', onPointerDown);
        container.removeEventListener('pointerup', onPointerUp);
        container.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        canvas.removeEventListener('webglcontextrestored', onContextRestored);
        instGeo.dispose();
        planeGeo.dispose();
        material.dispose();
        renderer.dispose();
        if (canvas.parentNode === canvasWrap) {
          canvasWrap.removeChild(canvas);
        }
      },
    };

    return () => {
      controllerRef.current?.destroy();
      controllerRef.current = null;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      wave: (x?: number, y?: number) => controllerRef.current?.wave(x, y),
      warp: (seconds?: number) => controllerRef.current?.warp(seconds),
      replay: () => controllerRef.current?.replay(),
    }),
    []
  );

  return (
    <div
      ref={containerRef}
      className={`relative isolate h-full min-h-[320px] w-full overflow-hidden ${className || ''}`}
      style={{
        backgroundColor:
          !backgroundColor || backgroundColor === 'transparent' || backgroundColor === 'none'
            ? undefined
            : backgroundColor,
        touchAction: 'pan-y',
        ...style,
      }}
    >
      <div
        ref={canvasWrapRef}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, zIndex: 0 }}
      />
      {children && (
        <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>
          {children}
        </div>
      )}
    </div>
  );
});

export default GlimmerWrap;

