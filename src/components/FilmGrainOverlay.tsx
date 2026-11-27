import { useEffect, useState } from 'react';

const GRAIN_TILE_SIZE = 256;

/**
 * Generates a tileable 256x256 warm-monochrome 35mm film grain data URL once on mount.
 * Uses a triangular-distributed emulsion profile (both subtle alabaster specks in shadows
 * and fine dark silver-halide specks in highlights) so grain reads authentically over both
 * the #020202 nocturnal void and luminous wildflowers.
 */
function buildFilmGrainDataUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = GRAIN_TILE_SIZE;
  canvas.height = GRAIN_TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(GRAIN_TILE_SIZE, GRAIN_TILE_SIZE);
  const data = img.data;

  // Deterministic fast LCG so the tile builds in <1ms with clean high-frequency organic grain
  let state = 0x5f3759df;
  const nextRand = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };

  for (let i = 0; i < data.length; i += 4) {
    // Triangular distribution centers noise cleanly like organic silver-halide emulsion
    const n = (nextRand() + nextRand()) * 0.5;
    if (n >= 0.42) {
      // Fine warm-alabaster grain speckle visible over #020202 dark void
      const intensity = (n - 0.42) / 0.58;
      const shaped = intensity * intensity;
      data[i] = 239;
      data[i + 1] = 237;
      data[i + 2] = 227;
      data[i + 3] = Math.round(shaped * 68);
    } else {
      // Subtle dark emulsion micro-grain visible over bright blossoms & highlights
      const depth = (0.42 - n) / 0.42;
      data[i] = 2;
      data[i + 1] = 2;
      data[i + 2] = 2;
      data[i + 3] = Math.round(depth * depth * 53);
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export interface FilmGrainOverlayProps {
  visible?: boolean;
  /** Effective opacity of the grain overlay. Defaults to 0.405 (50% reduction from original 0.81). */
  opacity?: number;
}

export function FilmGrainOverlay({
  visible = true,
  opacity = 0.405,
}: FilmGrainOverlayProps) {
  const [grainUrl, setGrainUrl] = useState<string>('');

  useEffect(() => {
    setGrainUrl(buildFilmGrainDataUrl());
  }, []);

  // When not visible (e.g. Gallery mode / second screen), completely unmount to guarantee zero grain
  if (!visible || !grainUrl) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="film-grain-overlay"
      className="pointer-events-none fixed inset-0 z-[35] overflow-hidden transition-opacity duration-500"
    >
      <div
        className="film-grain-layer absolute -inset-[12%] bg-repeat will-change-transform"
        style={{
          opacity,
          backgroundImage: `url(${grainUrl})`,
          backgroundSize: `${GRAIN_TILE_SIZE}px ${GRAIN_TILE_SIZE}px`,
        }}
      />
    </div>
  );
}
