import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOTANICAL_COUNTS,
  LOOP_RADIUS,
  SMOOTH_SCROLL_FACTOR,
  computeCursorReaction,
  computeFlowerHoverMorphProfile,
  computeHoverInfluence,
  computeSubtleFlowerHover,
  dampCtaHoverMorph,
  stepSmoothScatterSpring,
  wrap01,
  dampSmoothScroll,
  createSeededRandom,
  sampleValleyPoint,
  sampleValleyTangent,
  sampleValleyCrossSection,
  sampleBotanicalAngle,
  sampleFlowerDriftPalette,
  validateInquiryForm,
} from './depthPath';

test('dampSmoothScroll applies 40% smooth scroll easing without overshoot', () => {
  assert.equal(SMOOTH_SCROLL_FACTOR, 0.4);
  let current = 0;
  const target = 1;
  for (let i = 0; i < 60; i++) {
    const next = dampSmoothScroll(current, target, 1 / 60, SMOOTH_SCROLL_FACTOR);
    assert.ok(next > current && next <= target, `step ${i} moved smoothly without overshoot`);
    current = next;
  }
  // After 1 second of 40% smooth easing (lambda = 3.0), progress should be ~1 - e^-3 ~= 0.95
  assert.ok(current > 0.92 && current < 0.98, `expected ~0.95 after 1s, got ${current}`);
});

test('wrap01 seamlessly wraps positive, negative, and multi-lap values into [0, 1)', () => {
  assert.equal(wrap01(0), 0);
  assert.equal(wrap01(1), 0);
  assert.ok(Math.abs(wrap01(2.35) - 0.35) < 1e-12);
  assert.ok(Math.abs(wrap01(-0.25) - 0.75) < 1e-12);
  assert.ok(Math.abs(wrap01(-3.1) - 0.9) < 1e-12);
});

test('circular valley loop is seamless across t = 0 and t = 1 with unit tangents', () => {
  const p0 = sampleValleyPoint(0);
  const p1 = sampleValleyPoint(1);
  const pNeg = sampleValleyPoint(-1);
  const pTwo = sampleValleyPoint(2);

  assert.ok(Math.hypot(p0.x - p1.x, p0.y - p1.y, p0.z - p1.z) < 1e-9);
  assert.ok(Math.hypot(p0.x - pNeg.x, p0.y - pNeg.y, p0.z - pNeg.z) < 1e-9);
  assert.ok(Math.hypot(p0.x - pTwo.x, p0.y - pTwo.y, p0.z - pTwo.z) < 1e-9);

  // Opposite points across the circular ring remain well separated beyond fog horizon
  const pHalf = sampleValleyPoint(0.5);
  const diameter = Math.hypot(pHalf.x - p0.x, pHalf.y - p0.y, pHalf.z - p0.z);
  assert.ok(diameter > LOOP_RADIUS * 1.5, `expected wide diameter, got ${diameter}`);

  const t0 = sampleValleyTangent(0);
  const t1 = sampleValleyTangent(1);
  assert.ok(Math.hypot(t0.x - t1.x, t0.y - t1.y, t0.z - t1.z) < 1e-6);

  for (const t of [0, 0.25, 0.5, 0.75, 1.33, -0.4]) {
    const tan = sampleValleyTangent(t);
    const mag = Math.hypot(tan.x, tan.y, tan.z);
    assert.ok(Math.abs(mag - 1) < 1e-6, `tangent magnitude at t=${t} should be unit`);
  }
});

test('botanical cross-section keeps central camera clearing unobstructed and preserves top void', () => {
  const rand = createSeededRandom(2026);
  for (let i = 0; i < 400; i++) {
    const t = rand();
    const angle = sampleBotanicalAngle(rand, false);
    const wrappedDiff = Math.abs(Math.atan2(Math.sin(angle - Math.PI / 2), Math.cos(angle - Math.PI / 2)));
    assert.ok(wrappedDiff >= 0.61, `top void violated: diff=${wrappedDiff}`);

    const offset = sampleValleyCrossSection(t, angle, rand());
    assert.ok(
      offset.distanceFromCenter >= 1.65,
      `foliage placed too close to camera ray: ${offset.distanceFromCenter}`,
    );
  }
});

test('seeded random generator is deterministic and colourful floral palettes cover all 8 drifts', () => {
  const r1 = createSeededRandom(42);
  const r2 = createSeededRandom(42);
  for (let i = 0; i < 20; i++) {
    assert.equal(r1(), r2());
  }

  const seen = new Set<string>();
  const r3 = createSeededRandom(99);
  for (let i = 0; i < 900; i++) {
    seen.add(sampleFlowerDriftPalette(r3(), r3() * Math.PI * 2, r3()));
  }
  assert.deepEqual(
    Array.from(seen).sort(),
    [
      'blush',
      'buttercup',
      'cobaltIris',
      'coralSunset',
      'ivory',
      'lavender',
      'meadowWhite',
      'orchidMagenta',
    ],
  );
});

test('inquiry form validation rejects empty or invalid inputs and accepts valid submissions', () => {
  const emptyErrors = validateInquiryForm({
    name: '',
    email: '',
    organization: '',
    message: '',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.message);

  const validErrors = validateInquiryForm({
    name: 'Elena Vance',
    email: 'elena@kewstudio.org',
    organization: 'Kew Studio',
    message: 'Interested in commissioning an ecological spatial installation for autumn.',
  });
  assert.deepEqual(validErrors, {});
});

test('multi-species botanical counts sum cleanly and cursor hover reaction parts and scales flowers', () => {
  assert.equal(BOTANICAL_COUNTS.foliage, 3450);
  const speciesSum =
    BOTANICAL_COUNTS.orchidFlowers +
    BOTANICAL_COUNTS.lilyFlowers +
    BOTANICAL_COUNTS.peonyFlowers +
    BOTANICAL_COUNTS.cosmosFlowers +
    BOTANICAL_COUNTS.sprayFlowers;
  assert.equal(speciesSum, BOTANICAL_COUNTS.totalFlowers);
  assert.ok(BOTANICAL_COUNTS.orchidFlowers >= 1000);
  assert.ok(BOTANICAL_COUNTS.cursorGlitterPool >= 150);

  assert.equal(computeHoverInfluence(0, 0.38), 1);
  assert.equal(computeHoverInfluence(0.38, 0.38), 0);
  assert.equal(computeHoverInfluence(0.8, 0.38), 0);

  // Flower positioned to the right of the cursor is pushed further right (+pushX) and blooms up
  const rightFlower = computeCursorReaction(0.1, 0, 1.6, 0, 0, 0.38);
  assert.ok(rightFlower.influence > 0.5, `expected strong influence, got ${rightFlower.influence}`);
  assert.ok(rightFlower.pushX > 0.25, `expected outward right push, got ${rightFlower.pushX}`);
  assert.ok(rightFlower.bloomScale > 1.1, `expected scale expansion, got ${rightFlower.bloomScale}`);
  assert.ok(rightFlower.glowBoost > 0.2, `expected glow boost, got ${rightFlower.glowBoost}`);

  // Sweeping cursor upward adds upward wake deflection
  const swept = computeCursorReaction(0.08, 0, 1.6, 0, 0.3, 0.38);
  assert.ok(swept.pushY > 0.2, `expected upward breeze wake, got ${swept.pushY}`);

  // Flower outside hover radius receives zero displacement
  const farFlower = computeCursorReaction(0.9, 0.5, 1.6, 0.4, 0.4, 0.38);
  assert.equal(farFlower.influence, 0);
  assert.equal(farFlower.pushX, 0);
  assert.equal(farFlower.bloomScale, 1);
});

test('CTA hover metamorphosis bursts rapidly into hero orbs/stardust and reforms smoothly on leave', () => {
  // Asymmetric timing: hover-in reaches >80% within 0.3s, while hover-out reforms more gently
  let hoverIn = 0;
  for (let i = 0; i < 18; i++) {
    hoverIn = dampCtaHoverMorph(hoverIn, true, 1 / 60);
  }
  assert.ok(hoverIn > 0.8, `expected rapid hover-in burst (>0.8 after 0.3s), got ${hoverIn}`);

  let hoverOut = 1;
  for (let i = 0; i < 18; i++) {
    hoverOut = dampCtaHoverMorph(hoverOut, false, 1 / 60);
  }
  assert.ok(hoverOut > 0.4 && hoverOut < 0.65, `expected lush slower hover-out reformation, got ${hoverOut}`);

  // 3-tier metamorphosis invariants at full hover (h = 1)
  const heroOrb = computeFlowerHoverMorphProfile(0.9, 1);
  assert.equal(heroOrb.tier, 'heroOrb');
  assert.equal(heroOrb.orbBlend, 1);
  assert.equal(heroOrb.alphaMultiplier, 1);
  assert.ok(heroOrb.scaleMultiplier > 1.2);
  assert.ok(heroOrb.scatterAmount > 3.0);

  const stardust = computeFlowerHoverMorphProfile(0.6, 1);
  assert.equal(stardust.tier, 'stardust');
  assert.ok(stardust.scaleMultiplier < 0.35);
  assert.ok(stardust.alphaMultiplier > 0.7);

  const dissolved = computeFlowerHoverMorphProfile(0.2, 1);
  assert.equal(dissolved.tier, 'dissolve');
  assert.equal(dissolved.alphaMultiplier, 0);

  // At rest (h = 0), every tier preserves full normal botanical scale & visibility
  for (const seed of [0.1, 0.55, 0.92]) {
    const rest = computeFlowerHoverMorphProfile(seed, 0);
    assert.equal(rest.orbBlend, 0);
    assert.equal(rest.scaleMultiplier, 1);
    assert.equal(rest.alphaMultiplier, 1);
    assert.equal(rest.scatterAmount, 0);
  }
});

test('subtle flower cursor hover produces gentle localized sway, tilt, and unfurl without over-displacement', () => {
  const nearby = computeSubtleFlowerHover(0.06, 0.02, 1.6, 0.5, 0.2, 0.28);
  assert.ok(nearby.influence > 0.5 && nearby.influence < 1);
  assert.ok(nearby.offsetX > 0.08 && nearby.offsetX < 0.3, `expected subtle offsetX, got ${nearby.offsetX}`);
  assert.ok(nearby.scale > 1.05 && nearby.scale <= 1.13, `expected gentle unfurl scale, got ${nearby.scale}`);
  assert.ok(nearby.liftZ > 0 && nearby.liftZ <= 0.08);
  assert.ok(Math.abs(nearby.tiltRad) > 0.05 && Math.abs(nearby.tiltRad) < 0.35);
  assert.ok(nearby.glowBoost > 0.1 && nearby.glowBoost <= 0.24);

  const far = computeSubtleFlowerHover(0.4, 0.2, 1.6, 1.2, -0.8, 0.28);
  assert.equal(far.influence, 0);
  assert.equal(far.offsetX, 0);
  assert.equal(far.scale, 1);
  assert.equal(far.glowBoost, 0);
});

test('stepSmoothScatterSpring eases in with zero initial jerk, never overshoots, and reverses smoothly mid-flight', () => {
  let state = { value: 0, velocity: 0 };
  // First 50ms (3 frames at 60Hz): gentle acceleration without an abrupt snap
  for (let i = 0; i < 3; i++) {
    state = stepSmoothScatterSpring(state.value, state.velocity, true, 1 / 60);
  }
  assert.ok(state.value > 0.005 && state.value < 0.05, `expected soft zero-jerk launch, got ${state.value}`);

  // By 0.5s: smooth mid-flight glide
  for (let i = 0; i < 27; i++) {
    state = stepSmoothScatterSpring(state.value, state.velocity, true, 1 / 60);
    assert.ok(state.value >= 0 && state.value <= 1);
  }
  assert.ok(state.value > 0.4 && state.value < 0.68, `expected silky mid-flight progress, got ${state.value}`);

  // By 1.5s total: gently settles near 1 without overshoot
  for (let i = 0; i < 60; i++) {
    state = stepSmoothScatterSpring(state.value, state.velocity, true, 1 / 60);
    assert.ok(state.value <= 1);
  }
  assert.ok(state.value > 0.94, `expected settled near 1 after 1.5s, got ${state.value}`);

  // Reversing back on hover-out returns smoothly to 0 without undershoot
  for (let i = 0; i < 120; i++) {
    state = stepSmoothScatterSpring(state.value, state.velocity, false, 1 / 60);
    assert.ok(state.value >= 0 && state.value <= 1);
  }
  assert.ok(state.value < 0.05, `expected settled back near 0 on leave, got ${state.value}`);
});
