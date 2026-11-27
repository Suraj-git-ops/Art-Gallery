import * as THREE from 'three';

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to acquire 2D canvas context for procedural botanical texture');
  }
  return [canvas, ctx];
}

/**
 * Generates an airy cluster of small, delicate botanical leaves with soft dreamy edges.
 */
export function createFoliageSprigTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  ctx.clearRect(0, 0, size, size);

  const drawSmallLeaf = (
    cx: number,
    cy: number,
    length: number,
    width: number,
    angle: number,
    baseColor: string,
    midColor: string,
    tipColor: string,
  ) => {
    // 1. Subtle soft-focus outer veil so leaves blend seamlessly with dreamy flowers
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.filter = 'blur(2.2px)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-width * 1.15, -length * 0.28, -width * 0.95, -length * 0.82, 0, -length * 1.04);
    ctx.bezierCurveTo(width * 0.95, -length * 0.82, width * 1.15, -length * 0.28, 0, 0);
    ctx.closePath();
    ctx.fillStyle = midColor;
    ctx.globalAlpha = 0.42;
    ctx.fill();
    ctx.restore();

    // 2. Velvety petite teardrop leaf body
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.filter = 'blur(0.65px)';

    const grad = ctx.createLinearGradient(0, 0, 0, -length);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(0.58, midColor);
    grad.addColorStop(1, tipColor);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-width, -length * 0.26, -width * 0.88, -length * 0.78, 0, -length);
    ctx.bezierCurveTo(width * 0.88, -length * 0.78, width, -length * 0.26, 0, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.92;
    ctx.fill();

    // Whisper-fine luminous midrib highlight
    ctx.beginPath();
    ctx.moveTo(0, -length * 0.08);
    ctx.lineTo(0, -length * 0.78);
    ctx.strokeStyle = 'rgba(220, 245, 200, 0.34)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  };

  // Three delicate, curving gossamer stems with generous airy spacing
  const twigs = [
    { startX: 128, startY: 224, ctrlX: 98, ctrlY: 162, endX: 74, endY: 108 },
    { startX: 128, startY: 224, ctrlX: 126, ctrlY: 146, endX: 132, endY: 74 },
    { startX: 128, startY: 224, ctrlX: 160, ctrlY: 166, endX: 184, endY: 112 },
  ];

  ctx.save();
  ctx.filter = 'blur(0.6px)';
  ctx.strokeStyle = 'rgba(72, 128, 76, 0.48)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  for (const twig of twigs) {
    ctx.beginPath();
    ctx.moveTo(twig.startX, twig.startY);
    ctx.quadraticCurveTo(twig.ctrlX, twig.ctrlY, twig.endX, twig.endY);
    ctx.stroke();
  }
  ctx.restore();

  // Petite, softly spaced rounded/teardrop leaves (no heavy comb-like fern fronds)
  const leaves: Array<[number, number, number, number, number, string, string, string]> = [
    // Left delicate sprig
    [98, 174, 24, 11.5, -1.05, '#2b6135', '#589c57', '#a6d692'],
    [106, 158, 22, 10.5, 0.42, '#30693a', '#63a660', '#b1de9c'],
    [86, 138, 25, 11.5, -0.88, '#2f6b3a', '#67ab63', '#b8e4a2'],
    [74, 108, 22, 10.0, -0.38, '#387842', '#73b86e', '#c5eba9'],

    // Center airy sprig
    [126, 168, 25, 12.0, -0.78, '#285c32', '#529452', '#9fcf8b'],
    [131, 152, 24, 11.5, 0.72, '#2d6638', '#5fa15d', '#addb97'],
    [128, 118, 26, 12.0, -0.58, '#326f3c', '#6bb067', '#bce7a4'],
    [132, 106, 23, 10.5, 0.62, '#35743f', '#71b56b', '#c2eaa9'],
    [132, 74, 24, 11.0, 0.04, '#3d8047', '#7dc275', '#d0f2b6'],

    // Right delicate sprig
    [156, 176, 23, 11.0, 1.02, '#2a6034', '#579a56', '#a4d490'],
    [150, 156, 21, 10.0, -0.45, '#316a3b', '#64a861', '#b2df9d'],
    [172, 140, 24, 11.5, 0.86, '#306c3b', '#69ad65', '#b9e5a2'],
    [184, 112, 22, 10.0, 0.36, '#397a43', '#75ba70', '#c7ecac'],
  ];

  for (const [cx, cy, len, wid, ang, cBase, cMid, cTip] of leaves) {
    drawSmallLeaf(cx, cy, len, wid, ang, cBase, cMid, cTip);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates natural daisy wildflowers matching the user's reference:
 * - Variant 'cosmos': 3 distinct daisies of varied sizes nestled in a cozy natural bunch (not concentric).
 * - Variant 'spray': 2 distinct daisies of varied sizes nestled close together.
 * - Variant 'single': A single prominent hero daisy (not in a bunch), larger in size.
 * - Each daisy features authentic spatulate ray petals, ribbed striations, soft ambient occlusion,
 *   and a rich golden-amber stamen capitulum disc.
 */
export function createWildflowerTexture(
  variant: 'cosmos' | 'spray' | 'single',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  ctx.clearRect(0, 0, size, size);

  // Helper: draw an authentic daisy at (cx, cy) with radius R
  const drawDaisy = (
    cx: number,
    cy: number,
    flowerRadius: number,
    rotOffset: number = 0,
    seed: number = 0,
  ) => {
    const discRadius = flowerRadius * 0.31;

    // 1. Soft atmospheric misty bloom behind the daisy
    const halo = ctx.createRadialGradient(cx, cy, discRadius * 0.4, cx, cy, flowerRadius * 1.06);
    halo.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    halo.addColorStop(0.5, 'rgba(255, 250, 245, 0.16)');
    halo.addColorStop(0.85, 'rgba(255, 245, 235, 0.04)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, flowerRadius * 1.06, 0, Math.PI * 2);
    ctx.fill();

    // Helper: draw ray floret petal
    const drawPetal = (
      angle: number,
      length: number,
      width: number,
      isBackLayer: boolean,
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      const baseR = discRadius * 0.76;
      const petalLen = length - baseR;
      const maxW = width;

      // Soft ambient contact shadow
      if (!isBackLayer) {
        ctx.save();
        ctx.filter = 'blur(2.6px)';
        ctx.fillStyle = 'rgba(15, 12, 20, 0.32)';
        ctx.beginPath();
        ctx.moveTo(0, -baseR);
        ctx.bezierCurveTo(
          -maxW * 0.48, -baseR - petalLen * 0.28,
          -maxW * 0.62, -baseR - petalLen * 0.72,
          -maxW * 0.22, -length,
        );
        ctx.lineTo(maxW * 0.22, -length);
        ctx.bezierCurveTo(
          maxW * 0.62, -baseR - petalLen * 0.72,
          maxW * 0.48, -baseR - petalLen * 0.28,
          0, -baseR,
        );
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Smooth white luminance gradient
      const grad = ctx.createLinearGradient(0, -baseR, 0, -length);
      if (isBackLayer) {
        grad.addColorStop(0, 'rgba(202, 198, 208, 0.94)');
        grad.addColorStop(0.2, 'rgba(232, 230, 238, 0.96)');
        grad.addColorStop(0.68, 'rgba(244, 242, 248, 0.98)');
        grad.addColorStop(0.92, 'rgba(250, 248, 252, 0.94)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.88)');
      } else {
        grad.addColorStop(0, 'rgba(224, 222, 230, 0.97)');
        grad.addColorStop(0.18, 'rgba(248, 246, 252, 0.99)');
        grad.addColorStop(0.65, 'rgba(255, 255, 255, 1.0)');
        grad.addColorStop(0.94, 'rgba(255, 255, 255, 0.98)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.92)');
      }

      // Spatulate daisy contour
      ctx.beginPath();
      ctx.moveTo(0, -baseR);
      ctx.bezierCurveTo(
        -maxW * 0.34, -baseR - petalLen * 0.18,
        -maxW * 0.54, -baseR - petalLen * 0.64,
        -maxW * 0.38, -baseR - petalLen * 0.92,
      );
      ctx.bezierCurveTo(
        -maxW * 0.28, -length - 0.5,
        -maxW * 0.08, -length + 1.2,
        0, -length + 0.3,
      );
      ctx.bezierCurveTo(
        maxW * 0.08, -length + 1.2,
        maxW * 0.28, -length - 0.5,
        maxW * 0.38, -baseR - petalLen * 0.92,
      );
      ctx.bezierCurveTo(
        maxW * 0.54, -baseR - petalLen * 0.64,
        maxW * 0.34, -baseR - petalLen * 0.18,
        0, -baseR,
      );
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Ribbing & Highlights
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -baseR - petalLen * 0.1);
      ctx.lineTo(0, -baseR - petalLen * 0.94);
      ctx.strokeStyle = isBackLayer ? 'rgba(168, 162, 178, 0.32)' : 'rgba(188, 184, 198, 0.34)';
      ctx.lineWidth = Math.max(0.8, flowerRadius * 0.012);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-maxW * 0.18, -baseR - petalLen * 0.14);
      ctx.bezierCurveTo(-maxW * 0.24, -baseR - petalLen * 0.5, -maxW * 0.2, -baseR - petalLen * 0.82, -maxW * 0.1, -baseR - petalLen * 0.95);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = Math.max(0.9, flowerRadius * 0.014);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(maxW * 0.18, -baseR - petalLen * 0.14);
      ctx.bezierCurveTo(maxW * 0.24, -baseR - petalLen * 0.5, maxW * 0.2, -baseR - petalLen * 0.82, maxW * 0.1, -baseR - petalLen * 0.95);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = Math.max(0.9, flowerRadius * 0.014);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    };

    // Layer 1: Back petals
    const backCount = 18;
    for (let i = 0; i < backCount; i++) {
      const angle = (i / backCount) * Math.PI * 2 + (Math.PI / backCount) + rotOffset + Math.sin(i * 3.3 + seed) * 0.015;
      const len = flowerRadius * (0.93 + Math.sin(i * 4.2 + seed) * 0.035);
      const w = (flowerRadius * 0.21) + Math.cos(i * 2.7 + seed) * 2;
      drawPetal(angle, len, w, true);
    }

    // Layer 2: Front petals
    const frontCount = 20;
    for (let i = 0; i < frontCount; i++) {
      const angle = (i / frontCount) * Math.PI * 2 + rotOffset + Math.sin(i * 3.7 + seed) * 0.02;
      const len = flowerRadius * (0.97 + Math.sin(i * 5.1 + seed) * 0.03);
      const w = (flowerRadius * 0.23) + Math.cos(i * 3.3 + seed) * 2;
      drawPetal(angle, len, w, false);
    }

    // Central Disc - Capitulum (Golden Sunflower/Daisy Core)
    const discBase = ctx.createRadialGradient(cx, cy, discRadius * 0.45, cx, cy, discRadius * 1.06);
    discBase.addColorStop(0, '#e89400');
    discBase.addColorStop(0.68, '#c76e00');
    discBase.addColorStop(0.88, '#914500');
    discBase.addColorStop(1, 'rgba(120, 50, 0, 0.0)');
    ctx.fillStyle = discBase;
    ctx.beginPath();
    ctx.arc(cx, cy, discRadius * 1.08, 0, Math.PI * 2);
    ctx.fill();

    // Dense tubular fringe collar
    const fringeCount = Math.round(discRadius * 1.4);
    for (let i = 0; i < fringeCount; i++) {
      const a = (i / fringeCount) * Math.PI * 2 + Math.sin(i * 9 + seed) * 0.03;
      const rInner = discRadius * (0.84 + Math.sin(i * 6) * 0.05);
      const rOuter = discRadius * (1.12 + Math.cos(i * 8) * 0.07);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -rInner);
      ctx.lineTo((i % 2 === 0 ? 1 : -1) * 1.2, -rOuter);
      ctx.strokeStyle = i % 4 === 0 ? '#ffea3b' : (i % 2 === 0 ? '#ffb300' : '#d97706');
      ctx.lineWidth = Math.max(1.0, flowerRadius * 0.015);
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // Phyllotaxis packed disc florets
    const floretCount = Math.round(discRadius * 3.8);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let n = 1; n <= floretCount; n++) {
      const r = Math.sqrt(n / floretCount) * (discRadius * 0.94);
      const theta = n * goldenAngle;
      const fx = cx + Math.cos(theta) * r;
      const fy = cy + Math.sin(theta) * r;
      const normR = r / discRadius;
      const floretR = Math.max(1.2, (1.6 + normR * 1.3) * (flowerRadius / 230));
      const fGrad = ctx.createRadialGradient(fx - floretR * 0.35, fy - floretR * 0.4, 0.2, fx, fy, floretR);
      if (normR < 0.3) {
        fGrad.addColorStop(0, '#ffd84d');
        fGrad.addColorStop(0.42, '#e09400');
        fGrad.addColorStop(1, '#8f4a00');
      } else if (normR < 0.72) {
        fGrad.addColorStop(0, '#fff57a');
        fGrad.addColorStop(0.45, '#ffb800');
        fGrad.addColorStop(1, '#a85a00');
      } else {
        fGrad.addColorStop(0, '#ffff9e');
        fGrad.addColorStop(0.42, '#ffcc00');
        fGrad.addColorStop(1, '#bf7000');
      }
      ctx.beginPath();
      ctx.arc(fx, fy, floretR, 0, Math.PI * 2);
      ctx.fillStyle = fGrad;
      ctx.fill();
    }

    // Subtle sunlit dome sheen
    const domeHighlight = ctx.createRadialGradient(cx - discRadius * 0.25, cy - discRadius * 0.3, 2, cx, cy, discRadius * 0.88);
    domeHighlight.addColorStop(0, 'rgba(255, 255, 230, 0.32)');
    domeHighlight.addColorStop(0.45, 'rgba(255, 238, 140, 0.12)');
    domeHighlight.addColorStop(1, 'rgba(255, 200, 40, 0)');
    ctx.fillStyle = domeHighlight;
    ctx.beginPath();
    ctx.arc(cx, cy, discRadius * 0.95, 0, Math.PI * 2);
    ctx.fill();
  };

  if (variant === 'cosmos') {
    // 3-Daisy bunch of varied sizes nestled closely (not concentric!)
    // Flower 1 (upper-left companion)
    drawDaisy(185, 175, 110, 0.3, 10);
    // Flower 2 (upper-right companion)
    drawDaisy(345, 195, 96, 1.1, 20);
    // Flower 3 (main front daisy nestled close to them)
    drawDaisy(256, 335, 126, 2.2, 30);
  } else if (variant === 'spray') {
    // 2-Daisy bunch of varied sizes nestled close together
    // Flower 1 (upper companion)
    drawDaisy(310, 195, 115, 0.8, 40);
    // Flower 2 (lower-left main daisy)
    drawDaisy(195, 315, 138, 2.5, 50);
  } else {
    // 'single': One prominent, single hero daisy (not in a bunch), larger in size
    drawDaisy(256, 256, 218, 0.15, 60);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a soft luminous radial bokeh orb texture for glowing wildflower patches & pollen.
 */
export function createBokehGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = createCanvas(size);
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.22, 'rgba(255, 252, 240, 0.78)');
  grad.addColorStop(0.55, 'rgba(255, 240, 220, 0.22)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a delicate 4-point star sparkle + soft bloom texture for cursor-hover glitter dust.
 */
export function createGlitterSparkTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = createCanvas(size);
  ctx.clearRect(0, 0, size, size);
  const half = size / 2;

  // Soft warm ambient halo
  const halo = ctx.createRadialGradient(half, half, 0, half, half, half);
  halo.addColorStop(0, 'rgba(255, 254, 245, 0.95)');
  halo.addColorStop(0.2, 'rgba(255, 244, 210, 0.55)');
  halo.addColorStop(0.5, 'rgba(255, 232, 175, 0.14)');
  halo.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Crisp 4-point diamond star flare rays
  const drawRay = (angle: number, length: number, thickness: number, alpha: number) => {
    ctx.save();
    ctx.translate(half, half);
    ctx.rotate(angle);
    const rayGrad = ctx.createLinearGradient(0, -length, 0, length);
    rayGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    rayGrad.addColorStop(0.35, `rgba(255, 250, 230, ${alpha * 0.55})`);
    rayGrad.addColorStop(0.5, `rgba(255, 255, 255, ${alpha})`);
    rayGrad.addColorStop(0.65, `rgba(255, 250, 230, ${alpha * 0.55})`);
    rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(0, -length);
    ctx.quadraticCurveTo(thickness, 0, 0, length);
    ctx.quadraticCurveTo(-thickness, 0, 0, -length);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawRay(0, half * 0.94, 4.2, 0.98);
  drawRay(Math.PI / 2, half * 0.94, 4.2, 0.98);
  drawRay(Math.PI / 4, half * 0.52, 2.4, 0.65);
  drawRay(-Math.PI / 4, half * 0.52, 2.4, 0.65);

  // Bright diamond center core
  const core = ctx.createRadialGradient(half, half, 0, half, half, 12);
  core.addColorStop(0, 'rgba(255, 255, 255, 1)');
  core.addColorStop(0.55, 'rgba(255, 250, 235, 0.85)');
  core.addColorStop(1, 'rgba(255, 245, 210, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(half, half, 12, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates an iridescent cobalt-sapphire butterfly wing texture matching the reference video.
 */
export function createButterflyWingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  ctx.clearRect(0, 0, size, size);

  // Forewing + hindwing extending to the right from x = 8 (hinge at body)
  const wingGrad = ctx.createRadialGradient(48, 118, 12, 118, 128, 155);
  wingGrad.addColorStop(0, '#93c5fd');
  wingGrad.addColorStop(0.32, '#3b82f6');
  wingGrad.addColorStop(0.72, '#1d4ed8');
  wingGrad.addColorStop(1, '#0f172a');

  // Forewing
  ctx.beginPath();
  ctx.moveTo(10, 126);
  ctx.bezierCurveTo(38, 32, 164, 14, 232, 68);
  ctx.bezierCurveTo(246, 108, 180, 142, 110, 140);
  ctx.closePath();
  ctx.fillStyle = wingGrad;
  ctx.fill();

  // Hindwing
  ctx.beginPath();
  ctx.moveTo(10, 134);
  ctx.bezierCurveTo(92, 132, 184, 156, 174, 212);
  ctx.bezierCurveTo(148, 244, 52, 228, 14, 168);
  ctx.closePath();
  ctx.fillStyle = wingGrad;
  ctx.fill();

  // Delicate luminous champagne edge flecks
  ctx.fillStyle = 'rgba(239, 237, 227, 0.85)';
  const dots = [
    [206, 76, 4.5],
    [194, 96, 3.8],
    [176, 112, 3.2],
    [152, 196, 3.6],
    [126, 212, 3.2],
  ];
  for (const [x, y, r] of dots) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark delicate wing veins
  ctx.strokeStyle = 'rgba(10, 15, 35, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 126);
  ctx.quadraticCurveTo(105, 86, 214, 72);
  ctx.moveTo(12, 128);
  ctx.quadraticCurveTo(96, 112, 196, 106);
  ctx.moveTo(12, 138);
  ctx.quadraticCurveTo(92, 168, 156, 200);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a tileable grayscale bump texture for the nocturnal moss-earth valley banks.
 */
export function createMossSoilBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const n1 = Math.sin(x * 0.098) * Math.cos(y * 0.098);
      const n2 = Math.sin((x + y) * 0.196) * 0.5;
      const grain = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const frac = grain - Math.floor(grain);
      const val = Math.max(0, Math.min(255, Math.floor((0.5 + n1 * 0.2 + n2 * 0.15 + (frac - 0.5) * 0.35) * 255)));
      d[idx] = val;
      d[idx + 1] = val;
      d[idx + 2] = val;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 36);
  texture.needsUpdate = true;
  return texture;
}
