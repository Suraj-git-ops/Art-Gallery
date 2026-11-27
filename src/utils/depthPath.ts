export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface InquiryFormValues {
  name: string;
  email: string;
  organization: string;
  message: string;
}

export interface InquiryFormErrors {
  name?: string;
  email?: string;
  message?: string;
}

/**
 * Base radius of the closed circular 3D botanical loop in world units.
 * Circumference is ~239 units, keeping the opposite side of the ring (~76 units away)
 * well beyond the exponential void fog horizon for an endless curving corridor illusion.
 */
export const LOOP_RADIUS = 38;

/**
 * Botanical instance counts around the closed 360-degree circular loop:
 * - Green foliage leaves: +15% over base 3,000 => 3,450
 * - Wildflower bouquets: +30% over base 2,800 => 3,640 (1,820 cosmos + 1,820 meadow sprays)
 */
export const BOTANICAL_COUNTS = {
  foliage: 3450,
  orchidFlowers: 1050,
  lilyFlowers: 850,
  peonyFlowers: 850,
  cosmosFlowers: 950,
  sprayFlowers: 850,
  totalFlowers: 4550,
  bokehHalos: 806,
  butterflies: 9,
  cursorGlitterPool: 180,
} as const;

/**
 * Computes smooth radial cursor hover influence in [0, 1] for aspect-corrected NDC distance.
 */
export function computeHoverInfluence(distance: number, radius = 0.38): number {
  if (!Number.isFinite(distance) || radius <= 0) return 0;
  const t = Math.max(0, Math.min(1, (radius - distance) / radius));
  return t * t * (3 - 2 * t);
}

export interface CursorReactionResult {
  influence: number;
  pushX: number;
  pushY: number;
  bloomScale: number;
  glowBoost: number;
}

/**
 * Pure mirror of the GPU botanical hover shader math:
 * computes smooth radial parting, velocity-driven breeze wake, unfurl scale, and hover glow
 * for a blossom at (screenDx, screenDy) relative to the cursor in NDC space.
 */
export function computeCursorReaction(
  screenDx: number,
  screenDy: number,
  aspect: number,
  velX: number,
  velY: number,
  radius = 0.38,
): CursorReactionResult {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const corrX = screenDx * safeAspect;
  const corrY = screenDy;
  const dist = Math.hypot(corrX, corrY);
  const influence = computeHoverInfluence(dist, radius);

  if (influence <= 0) {
    return { influence: 0, pushX: 0, pushY: 0, bloomScale: 1, glowBoost: 0 };
  }

  const invLen = dist > 1e-4 ? 1 / dist : 0;
  const dirX = corrX * invLen;
  const dirY = corrY * invLen;

  const pushX = dirX * influence * 0.72 + velX * influence * 1.45;
  const pushY = dirY * influence * 0.72 + velY * influence * 1.45;
  const bloomScale = 1 + influence * 0.24;
  const glowBoost = influence * 0.48;

  return { influence, pushX, pushY, bloomScale, glowBoost };
}

export interface SubtleFlowerHoverResult {
  influence: number;
  offsetX: number;
  offsetY: number;
  liftZ: number;
  tiltRad: number;
  scale: number;
  glowBoost: number;
}

/**
 * Pure mirror of the subtle, lively flower cursor-hover micro-reaction in the 3D shader:
 * gentle localized parting, breeze wake from pointer velocity, soft petal tilt, slight unfurl, and dewy glow.
 */
export function computeSubtleFlowerHover(
  screenDx: number,
  screenDy: number,
  aspect: number,
  velX: number,
  velY: number,
  radius = 0.28,
): SubtleFlowerHoverResult {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const corrX = screenDx * safeAspect;
  const corrY = screenDy;
  const dist = Math.hypot(corrX, corrY);
  const influence = computeHoverInfluence(dist, radius);

  if (influence <= 0) {
    return { influence: 0, offsetX: 0, offsetY: 0, liftZ: 0, tiltRad: 0, scale: 1, glowBoost: 0 };
  }

  const invLen = dist > 5e-4 ? 1 / dist : 0;
  const dirX = dist > 5e-4 ? corrX * invLen : 0;
  const dirY = dist > 5e-4 ? corrY * invLen : 1;
  const clampedVx = Math.max(-1.6, Math.min(1.6, Number.isFinite(velX) ? velX : 0));
  const clampedVy = Math.max(-1.6, Math.min(1.6, Number.isFinite(velY) ? velY : 0));

  return {
    influence,
    offsetX: dirX * 0.16 * influence + clampedVx * 0.2 * influence,
    offsetY: dirY * 0.16 * influence + clampedVy * 0.2 * influence,
    liftZ: 0.08 * influence,
    tiltRad: (dirX * 0.15 + Math.max(-1.5, Math.min(1.5, clampedVx)) * 0.12) * influence,
    scale: 1 + 0.13 * influence,
    glowBoost: 0.24 * influence,
  };
}

/**
 * Wraps any unbounded scroll depth t into [0, 1) seamlessly for infinite forward/backward looping.
 */
export function wrap01(t: number): number {
  if (!Number.isFinite(t)) return 0;
  const mod = t % 1;
  return mod < 0 ? mod + 1 : mod;
}

/**
 * Deterministic PRNG (Mulberry32) so botanical meadows and flower drifts are reproducible.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Samples the closed 3D circular undulating botanical valley centerline at any unbounded t.
 * Strictly periodic with period 1.0 (C-infinity seamless across t = 0 and t = 1).
 */
export function sampleValleyPoint(t: number): Vec3Tuple {
  const u = wrap01(t);
  const theta = u * Math.PI * 2;

  // Integer-frequency radial & vertical harmonics guarantee seamless closed-loop continuity
  const radialWave =
    Math.sin(theta * 3) * 5.2 +
    Math.cos(theta * 5 + 0.7) * 2.1;
  const r = LOOP_RADIUS + radialWave;

  const x = Math.cos(theta) * r;
  const z = Math.sin(theta) * r;
  const y =
    Math.sin(theta * 2) * 3.2 +
    Math.cos(theta * 4 + 0.5) * 1.35;

  return { x, y, z };
}

/**
 * Computes the normalized forward tangent vector along the closed circular valley at t.
 */
export function sampleValleyTangent(t: number): Vec3Tuple {
  const eps = 0.0008;
  const p0 = sampleValleyPoint(t - eps);
  const p1 = sampleValleyPoint(t + eps);
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const dz = p1.z - p0.z;
  const len = Math.hypot(dx, dy, dz) || 1;
  return { x: dx / len, y: dy / len, z: dz / len };
}

/**
 * Computes organic cross-sectional placement around the closed valley centerline.
 * Angle 0 = right, +PI/2 = top (kept open as the dark void clearing), -PI/2 = bottom floor.
 * Uses integer-frequency harmonics along the loop so geometry closes seamlessly at t = 0 / 1.
 */
export function sampleValleyCrossSection(
  t: number,
  angleRad: number,
  radialBias: number,
): { right: number; up: number; distanceFromCenter: number } {
  const theta = wrap01(t) * Math.PI * 2;
  const breath = 1 + 0.11 * Math.sin(theta * 6 + angleRad * 2.0);
  const rx = (2.85 + radialBias * 2.85) * breath;
  const ry = (2.15 + radialBias * 2.15) * breath;

  const right = Math.cos(angleRad) * rx;
  const up = Math.sin(angleRad) * ry - 0.36;
  const distanceFromCenter = Math.hypot(right, up);

  return { right, up, distanceFromCenter };
}

/**
 * Generates an angle distributed around the bottom trough, left/right banks,
 * and arching upper shoulders while preserving the deep black top-center clearing.
 */
export function sampleBotanicalAngle(rand: () => number, allowHighCanopy: boolean): number {
  const voidHalfAngle = allowHighCanopy ? 0.44 : 0.62;
  const minAngle = Math.PI / 2 + voidHalfAngle;
  const maxAngle = Math.PI * 2 + Math.PI / 2 - voidHalfAngle;
  const u = rand();

  const shaped = u < 0.5
    ? 0.5 - 0.5 * Math.pow(1 - u * 2, 0.85)
    : 0.5 + 0.5 * Math.pow((u - 0.5) * 2, 0.85);

  return minAngle + shaped * (maxAngle - minAngle);
}

export const SMOOTH_SCROLL_FACTOR = 0.4;

/**
 * Frame-rate-independent smooth scroll interpolation calibrated to a 40% smoothness factor.
 * Converts the 0..1 smoothness ratio into an exponential damping rate so scrolling glides
 * with plush inertia on both 60Hz/120Hz GPUs and lower-framerate displays.
 */
export function dampSmoothScroll(
  current: number,
  target: number,
  dt: number,
  smoothness: number = SMOOTH_SCROLL_FACTOR,
): number {
  const safeDt = Math.max(0, Math.min(0.15, dt));
  const clampedSmooth = Math.max(0.05, Math.min(0.95, smoothness));
  // 40% smoothness corresponds to lambda = 7.5 * 0.40 = 3.0 (plush cinematic glide)
  const lambda = 7.5 * clampedSmooth;
  const alpha = 1 - Math.exp(-lambda * safeDt);
  return current + (target - current) * alpha;
}

/**
 * Critically damped spring integrator for silky, zero-jerk scatter transitions:
 * - Zero velocity & zero acceleration discontinuity on hover start/leave (even mid-flight)
 * - Strictly monotonic with zero overshoot
 * - Hover-in (omega = 3.6) glides gracefully over ~1.1s; hover-out (omega = 2.8) reforms poetically over ~1.4s
 */
export function stepSmoothScatterSpring(
  current: number,
  velocity: number,
  hovered: boolean,
  dt: number,
): { value: number; velocity: number } {
  const safeCurrent = Number.isFinite(current) ? Math.max(0, Math.min(1, current)) : 0;
  const safeVel = Number.isFinite(velocity) ? velocity : 0;
  const safeDt = Math.max(0, Math.min(0.1, dt));
  const target = hovered ? 1 : 0;
  const omega = hovered ? 7.6 : 6.0;

  const exp = Math.exp(-omega * safeDt);
  const change = safeCurrent - target;
  const temp = (safeVel + omega * change) * safeDt;
  const nextVel = (safeVel - omega * temp) * exp;
  const rawNext = target + (change + temp) * exp;

  if (Math.abs(target - rawNext) < 1e-4 && Math.abs(nextVel) < 1e-4) {
    return { value: target, velocity: 0 };
  }
  return {
    value: Math.max(0, Math.min(1, rawNext)),
    velocity: nextVel,
  };
}

/**
 * Asymmetric frame-rate-independent damping for the View My Gallery CTA hover metamorphosis.
 */
export function dampCtaHoverMorph(current: number, hovered: boolean, dt: number): number {
  const safeCurrent = Number.isFinite(current) ? Math.max(0, Math.min(1, current)) : 0;
  const safeDt = Math.max(0, Math.min(0.15, dt));
  const target = hovered ? 1 : 0;
  const lambda = hovered ? 6.2 : 2.6;
  const alpha = 1 - Math.exp(-lambda * safeDt);
  const next = safeCurrent + (target - safeCurrent) * alpha;
  if (Math.abs(target - next) < 1e-4) return target;
  return Math.max(0, Math.min(1, next));
}

export interface FlowerHoverMorphProfile {
  tier: 'dissolve' | 'stardust' | 'heroOrb';
  orbBlend: number;
  scaleMultiplier: number;
  alphaMultiplier: number;
  scatterAmount: number;
}

function smoothstep01(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Pure mirror of the GPU 3-tier flower metamorphosis on View My Gallery CTA hover:
 * - Hero Orbs (sparkSeed > 0.78): morph into glowing radial bokeh orbs & expand slightly
 * - Stardust (0.44..0.78): condense into crisp twinkling firefly specks floating in 3D space
 * - Dissolving Petals (<= 0.44): gently disperse and fade into the cosmic void
 */
export function computeFlowerHoverMorphProfile(
  sparkSeed: number,
  hoverMorph: number,
): FlowerHoverMorphProfile {
  const h = Math.max(0, Math.min(1, Number.isFinite(hoverMorph) ? hoverMorph : 0));
  const seed = Math.max(0, Math.min(1, Number.isFinite(sparkSeed) ? sparkSeed : 0));
  const orbBlend = smoothstep01(0.06, 0.65, h);
  const scatterAmount = h * (1.8 + seed * 2.4);

  if (seed > 0.78) {
    return {
      tier: 'heroOrb',
      orbBlend,
      scaleMultiplier: 1 + h * 0.34,
      alphaMultiplier: 1,
      scatterAmount,
    };
  }
  if (seed > 0.44) {
    return {
      tier: 'stardust',
      orbBlend,
      scaleMultiplier: 1 - h * 0.72,
      alphaMultiplier: 1 - h * 0.14,
      scatterAmount,
    };
  }
  return {
    tier: 'dissolve',
    orbBlend,
    scaleMultiplier: 1 + h * 0.25,
    alphaMultiplier: 1 - smoothstep01(0.04, 0.52, h),
    scatterAmount,
  };
}

export type FlowerDriftPalette =
  | 'orchidMagenta'
  | 'cobaltIris'
  | 'coralSunset'
  | 'lavender'
  | 'blush'
  | 'buttercup'
  | 'meadowWhite'
  | 'ivory';

/**
 * Determines which vibrant botanical flower drift dominates at a given (t, angle)
 * using periodic integer harmonics so drifts weave seamlessly around the 360-degree loop.
 */
export function sampleFlowerDriftPalette(
  t: number,
  angleRad: number,
  jitter: number,
): FlowerDriftPalette {
  const theta = wrap01(t) * Math.PI * 2;
  const waveA = Math.sin(theta * 7 + Math.cos(angleRad) * 2.4);
  const waveB = Math.cos(theta * 5 - Math.sin(angleRad) * 2.1);
  const score = waveA * 0.52 + waveB * 0.48 + (jitter - 0.5) * 0.62;

  if (score < -0.58) return 'cobaltIris';
  if (score < -0.34) return 'orchidMagenta';
  if (score < -0.1) return 'coralSunset';
  if (score < 0.12) return 'lavender';
  if (score < 0.32) return 'blush';
  if (score < 0.52) return 'buttercup';
  if (score < 0.72) return 'meadowWhite';
  return 'ivory';
}

/**
 * Validates the Lumen commission/inquiry form without bypassing empty or malformed fields.
 */
export function validateInquiryForm(values: InquiryFormValues): InquiryFormErrors {
  const errors: InquiryFormErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!trimmedEmail) {
    errors.email = 'Please provide an email address.';
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 12) {
    errors.message = 'Please share a brief note about your project (at least 12 characters).';
  }

  return errors;
}
