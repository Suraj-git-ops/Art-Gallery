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
 * Generates multi-blossom wildflower spray textures tinted cleanly by vivid per-instance colors.
 * Uses pure white-to-soft-gray luminance gradients so multiplying by instanceColor yields
 * deep, saturated amethyst, tangerine, buttercup gold, and rose-magenta blossoms.
 */
export function createWildflowerTexture(
  variant: 'cosmos' | 'spray',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  ctx.clearRect(0, 0, size, size);

  const drawDreamyFlower = (
    cx: number,
    cy: number,
    radius: number,
    petals: number,
    rotationOffset: number,
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotationOffset);

    // 1. Soft dreamy atmospheric misty aura behind each blossom
    const halo = ctx.createRadialGradient(0, 0, radius * 0.05, 0, 0, radius * 1.48);
    halo.addColorStop(0, 'rgba(255, 252, 248, 0.68)');
    halo.addColorStop(0.38, 'rgba(255, 248, 255, 0.34)');
    halo.addColorStop(0.72, 'rgba(255, 246, 255, 0.11)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.48, 0, Math.PI * 2);
    ctx.fill();

    // 2. Soft-focus diffused outer watercolor petal veil (macro shallow-DOF feel)
    ctx.save();
    ctx.filter = 'blur(4.6px)';
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);

      const blurGrad = ctx.createRadialGradient(0, -radius * 0.48, radius * 0.04, 0, -radius * 0.56, radius * 0.72);
      blurGrad.addColorStop(0, 'rgba(255, 255, 255, 0.76)');
      blurGrad.addColorStop(0.58, 'rgba(255, 255, 255, 0.42)');
      blurGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');

      const w = radius * (petals <= 6 ? 0.5 : 0.39);
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.02);
      ctx.bezierCurveTo(-w, -radius * 0.34, -w * 0.98, -radius * 0.94, 0, -radius * 1.12);
      ctx.bezierCurveTo(w * 0.98, -radius * 0.94, w, -radius * 0.34, 0, -radius * 0.02);
      ctx.closePath();
      ctx.fillStyle = blurGrad;
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 3. Silky translucent velvety inner petals with feathered mist tips
    ctx.save();
    ctx.filter = 'blur(1.9px)';
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2 + 0.08;
      ctx.save();
      ctx.rotate(a);

      const pGrad = ctx.createLinearGradient(0, 0, 0, -radius * 1.02);
      pGrad.addColorStop(0, 'rgba(210, 206, 218, 0.88)');
      pGrad.addColorStop(0.32, 'rgba(248, 246, 252, 0.9)');
      pGrad.addColorStop(0.72, 'rgba(255, 255, 255, 0.72)');
      pGrad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');

      const w = radius * (petals <= 6 ? 0.4 : 0.31);
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.04);
      ctx.bezierCurveTo(-w, -radius * 0.34, -w * 0.94, -radius * 0.86, 0, -radius * 0.98);
      ctx.bezierCurveTo(w * 0.94, -radius * 0.86, w, -radius * 0.34, 0, -radius * 0.04);
      ctx.closePath();
      ctx.fillStyle = pGrad;
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 4. Warm diffused glowing stamen heart
    const coreGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.38);
    coreGrad.addColorStop(0, 'rgba(255, 254, 242, 0.98)');
    coreGrad.addColorStop(0.38, 'rgba(255, 238, 172, 0.78)');
    coreGrad.addColorStop(0.74, 'rgba(255, 216, 128, 0.24)');
    coreGrad.addColorStop(1, 'rgba(255, 200, 90, 0.0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  if (variant === 'cosmos') {
    drawDreamyFlower(128, 122, 60, 8, 0.2);
    drawDreamyFlower(64, 166, 40, 7, 0.9);
    drawDreamyFlower(192, 82, 38, 7, 1.4);
    drawDreamyFlower(78, 74, 34, 6, 2.1);
    drawDreamyFlower(184, 174, 36, 7, 0.6);
  } else {
    drawDreamyFlower(128, 118, 36, 6, 0.1);
    drawDreamyFlower(74, 80, 29, 5, 0.7);
    drawDreamyFlower(180, 86, 31, 6, 1.2);
    drawDreamyFlower(82, 166, 33, 5, 1.8);
    drawDreamyFlower(176, 172, 30, 6, 2.3);
    drawDreamyFlower(132, 196, 26, 5, 0.5);
    drawDreamyFlower(126, 54, 24, 5, 1.5);
    drawDreamyFlower(48, 126, 24, 5, 2.6);
    drawDreamyFlower(206, 134, 24, 5, 0.9);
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
