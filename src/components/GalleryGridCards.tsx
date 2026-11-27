import React, { useEffect, useState } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';

export interface GalleryArtwork {
  id: number;
  title: string;
  image: string;
  initial: {
    x: number;
    y: number;
    rotate: number;
    scale: number;
  };
}

export const GALLERY_ARTWORKS: GalleryArtwork[] = [
  // Row 1 (Top Row in final grid):
  // Start clustered below center text, will blossom up and outward
  {
    id: 1,
    title: 'Crimson Stratum I',
    image: '/gallery/pic_01.jpg',
    initial: { x: 440, y: 445, rotate: -4, scale: 0.09 },
  },
  {
    id: 2,
    title: 'Ochre Seal & Verdigris',
    image: '/gallery/pic_02.jpg',
    initial: { x: 145, y: 440, rotate: 2, scale: 0.09 },
  },
  {
    id: 3,
    title: 'Terracotta Horizon',
    image: '/gallery/pic_03.jpg',
    initial: { x: -145, y: 440, rotate: -2, scale: 0.09 },
  },
  {
    id: 4,
    title: 'Cyan Glyph Sanctuary',
    image: '/gallery/pic_04.jpg',
    initial: { x: -440, y: 445, rotate: 4, scale: 0.09 },
  },
  // Row 2 (Middle Row in final grid):
  // Start in middle of cluster below center text
  {
    id: 5,
    title: 'Turquoise Strata',
    image: '/gallery/pic_05.jpg',
    initial: { x: 445, y: 200, rotate: -3, scale: 0.10 },
  },
  {
    id: 6,
    title: 'Golden Reliquary',
    image: '/gallery/pic_06.jpg',
    initial: { x: 150, y: 195, rotate: 1.5, scale: 0.10 },
  },
  {
    id: 7,
    title: 'Sage Spiral Manuscript',
    image: '/gallery/pic_07.jpg',
    initial: { x: -150, y: 195, rotate: -1.5, scale: 0.10 },
  },
  {
    id: 8,
    title: 'Umber & Vermilion Ray',
    image: '/gallery/pic_08.jpg',
    initial: { x: -445, y: 200, rotate: 3, scale: 0.10 },
  },
  // Row 3 (Bottom Row in final grid):
  // Start in bottom of cluster below center text
  {
    id: 9,
    title: 'Patina Columns Triptych',
    image: '/gallery/pic_09.jpg',
    initial: { x: 440, y: -50, rotate: 3, scale: 0.09 },
  },
  {
    id: 10,
    title: 'Nocturnal Crescent Seal',
    image: '/gallery/pic_10.jpg',
    initial: { x: 145, y: -55, rotate: -2, scale: 0.09 },
  },
  {
    id: 11,
    title: 'Emerald & Rust Fragment',
    image: '/gallery/pic_11.jpg',
    initial: { x: -145, y: -55, rotate: 2, scale: 0.09 },
  },
  {
    id: 12,
    title: 'Azure Coastal Ridge',
    image: '/gallery/pic_12.jpg',
    initial: { x: -440, y: -50, rotate: -3, scale: 0.09 },
  },
];

interface ArtworkCardProps {
  artwork: GalleryArtwork;
  index: number;
  progress: MotionValue<number>;
  isAnyActive: boolean;
  isThisActive: boolean;
  onHover: (id: number | null) => void;
}

/**
 * Ken Perlin's Smootherstep polynomial: 6t^5 - 15t^4 + 10t^3
 * Features zero 1st and 2nd derivatives at endpoints, preventing abrupt starts and stops
 * for an ultra-silky, gradual opening motion as user scrolls.
 */
const smootherstep = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
};

function ArtworkCard({
  artwork,
  index,
  progress,
  isAnyActive,
  isThisActive,
  onHover,
}: ArtworkCardProps) {
  // 4 columns x 3 rows grid coordinates
  const col = index % 4; // 0, 1, 2, 3
  const row = Math.floor(index / 4); // 0, 1, 2

  // Normalized distance from center (inner cards start earlier, outer cards follow)
  const dx = Math.abs((col - 1.5) / 1.5); // 0.33 to 1.0
  const dy = Math.abs(row - 1.0); // 0.0 to 1.0
  const centerDist = (dx + dy) * 0.5; // ~0.165 to 1.0

  // Animation spans across majority of scroll distance (0.01 -> ~0.91)
  const startP = 0.01 + centerDist * 0.05; // 0.01 to 0.06
  const endP = 0.84 + centerDist * 0.07;   // 0.85 to 0.91

  // Mathematical smootherstep transforms for silky 60/120fps hardware deceleration
  const x = useTransform(progress, (p) => {
    if (p <= startP) return `${artwork.initial.x}px`;
    if (p >= endP) return '0px';
    const t = smootherstep((p - startP) / (endP - startP));
    return `${artwork.initial.x * (1 - t)}px`;
  });

  const y = useTransform(progress, (p) => {
    if (p <= startP) return `${artwork.initial.y}px`;
    if (p >= endP) return '0px';
    const t = smootherstep((p - startP) / (endP - startP));
    return `${artwork.initial.y * (1 - t)}px`;
  });

  const rotate = useTransform(progress, (p) => {
    if (p <= startP) return artwork.initial.rotate;
    if (p >= endP) return 0;
    const t = smootherstep((p - startP) / (endP - startP));
    return artwork.initial.rotate * (1 - t);
  });

  // Scale starts really small (0.09 - 0.10) and smoothly blossoms up to 1.0 on scroll
  const scale = useTransform(progress, (p) => {
    if (p <= startP) return artwork.initial.scale;
    if (p >= endP) return 1.0;
    const t = smootherstep((p - startP) / (endP - startP));
    return artwork.initial.scale + (1.0 - artwork.initial.scale) * t;
  });

  // Screen starts completely blank (opacity: 0, no static cards).
  // Cards smoothly fade in only when you start scrolling down.
  const opacity = useTransform(progress, (p) => {
    if (p <= 0.02) return 0;
    if (p >= 0.13) return 1;
    return smootherstep((p - 0.02) / (0.13 - 0.02));
  });

  const pointerEvents = useTransform(progress, (p) => (p <= 0.02 ? 'none' : 'auto'));

  return (
    <motion.div
      style={{
        x,
        y,
        rotate,
        scale,
        opacity,
        pointerEvents,
        willChange: 'transform, opacity',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
      onMouseEnter={() => onHover(artwork.id)}
      onMouseLeave={() => onHover(null)}
      className="group relative h-full w-full overflow-hidden rounded-[2px] bg-[#000000] shadow-2xl transform-gpu cursor-pointer"
    >
      {/* Card Content with 50% opacity when loaded, 100% & bright on hover, and 30% for the rest 11 */}
      <div
        className={`h-full w-full transition-all duration-300 ease-out ${
          isThisActive ? 'opacity-100' : isAnyActive ? 'opacity-30' : 'opacity-50'
        }`}
        style={{
          opacity: isThisActive ? 1 : isAnyActive ? 0.3 : 0.5,
        }}
      >
        <img
          src={artwork.image}
          alt={artwork.title}
          loading="eager"
          decoding="async"
          className={`h-full w-full object-cover object-center transition-all duration-300 ${
            isThisActive ? 'brightness-[1.18] contrast-[1.05]' : 'brightness-100'
          }`}
        />

        {/* Subtle luminous hover bloom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </div>
    </motion.div>
  );
}

export interface GalleryGridCardsProps {
  progress: MotionValue<number>;
  active?: boolean;
}

export function GalleryGridCards({ progress, active = true }: GalleryGridCardsProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const activeId = hoveredId;
  const isAnyActive = activeId !== null;

  // Preload all 12 images on mount for instant zero-lag display
  useEffect(() => {
    GALLERY_ARTWORKS.forEach((art) => {
      const img = new Image();
      img.src = art.image;
    });
  }, []);

  if (!active) return null;

  return (
    <div
      onMouseLeave={() => setHoveredId(null)}
      className="absolute inset-0 grid grid-cols-4 grid-rows-[1fr_1.3fr_1fr] gap-2 sm:gap-2.5 md:gap-3 p-2 sm:p-3 md:p-4 z-0 pointer-events-auto"
    >
      {GALLERY_ARTWORKS.map((artwork, index) => (
        <ArtworkCard
          key={artwork.id}
          index={index}
          artwork={artwork}
          progress={progress}
          isAnyActive={isAnyActive}
          isThisActive={activeId === artwork.id}
          onHover={setHoveredId}
        />
      ))}
    </div>
  );
}
