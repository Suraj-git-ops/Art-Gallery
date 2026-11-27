import React, { useState, useRef, useEffect } from 'react';
import SlideCommit from './SlideCommit';
import { ContactFooter } from './ContactFooter';
import {
  ChevronLeft,
  Film,
  Heart,
  MessageCircle,
  X,
  Share2,
  Bookmark,
  Play,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';

// Stacked Photos Icon matching user reference image exactly
function StackedPhotosIcon({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 86"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 16 81 L 17 82 L 17 83 L 19 85 L 26 85 L 27 84 L 29 84 L 30 83 L 32 83 L 33 82 L 36 82 L 37 81 L 40 81 L 43 79 L 46 79 L 16 79 Z M 6 20 L 5 21 L 3 21 L 1 23 L 1 24 L 0 25 L 0 27 L 1 28 L 1 31 L 2 32 L 2 35 L 3 36 L 3 38 L 4 39 L 4 41 L 5 42 L 5 44 L 6 45 L 6 47 L 7 48 L 7 50 L 8 51 L 8 54 L 8 20 Z M 98 9 L 95 7 L 85 7 L 83 5 L 83 4 L 82 3 L 82 2 L 80 0 L 73 0 L 72 1 L 70 1 L 69 2 L 66 2 L 65 3 L 63 3 L 62 4 L 59 4 L 56 6 L 53 6 L 52 7 L 17 7 L 16 8 L 15 8 L 13 11 L 13 70 L 14 71 L 14 72 L 16 74 L 95 74 L 96 73 L 97 73 L 98 72 L 98 70 L 99 69 L 99 12 L 98 11 Z M 17 12 L 18 11 L 93 11 L 95 13 L 95 52 L 94 53 L 88 47 L 88 46 L 83 41 L 83 40 L 80 37 L 80 36 L 74 30 L 74 29 L 71 26 L 67 26 L 64 29 L 64 30 L 61 33 L 61 34 L 56 39 L 56 40 L 53 43 L 53 44 L 47 50 L 44 50 L 41 47 L 41 46 L 37 42 L 37 41 L 35 39 L 34 39 L 33 38 L 31 38 L 25 44 L 25 45 L 21 49 L 21 50 L 18 53 L 17 52 Z M 41 18 L 39 21 L 39 28 L 42 31 L 44 31 L 45 32 L 47 32 L 48 31 L 50 31 L 53 28 L 53 26 L 54 25 L 54 23 L 53 22 L 53 21 L 52 20 L 52 19 L 49 17 L 43 17 L 42 18 Z"
      />
    </svg>
  );
}

// Rounded Solid Video Camera Icon matching user reference image exactly
function VideoReelsIcon({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 435 281"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 406 15 L 405 16 L 402 16 L 401 17 L 396 19 L 392 23 L 391 23 L 385 29 L 384 29 L 378 35 L 377 35 L 372 40 L 371 40 L 358 52 L 357 52 L 352 57 L 351 57 L 346 62 L 345 62 L 339 68 L 338 68 L 331 75 L 330 75 L 325 80 L 324 80 L 319 86 L 319 87 L 317 90 L 317 92 L 316 93 L 316 185 L 317 186 L 317 189 L 318 190 L 319 193 L 321 195 L 321 196 L 326 201 L 327 201 L 332 206 L 333 206 L 339 212 L 340 212 L 354 225 L 355 225 L 360 230 L 361 230 L 367 236 L 368 236 L 374 242 L 375 242 L 382 249 L 383 249 L 395 260 L 396 260 L 398 262 L 399 262 L 402 264 L 404 264 L 405 265 L 415 265 L 416 264 L 418 264 L 419 263 L 424 261 L 430 255 L 430 254 L 432 251 L 432 249 L 433 248 L 433 141 L 434 140 L 434 39 L 433 38 L 433 32 L 432 31 L 432 29 L 431 28 L 430 25 L 424 19 L 423 19 L 418 16 L 415 16 L 414 15 Z M 12 25 L 12 26 L 8 31 L 8 32 L 4 39 L 4 41 L 3 42 L 3 44 L 2 45 L 2 48 L 1 49 L 1 52 L 0 53 L 0 227 L 1 228 L 1 232 L 2 233 L 2 235 L 3 236 L 4 241 L 5 242 L 8 249 L 10 251 L 10 252 L 12 254 L 12 255 L 24 267 L 25 267 L 30 271 L 31 271 L 38 275 L 40 275 L 43 277 L 46 277 L 47 278 L 50 278 L 51 279 L 59 279 L 60 280 L 248 280 L 249 279 L 258 279 L 259 278 L 263 278 L 264 277 L 266 277 L 267 276 L 272 275 L 273 274 L 280 271 L 282 269 L 283 269 L 285 267 L 286 267 L 297 256 L 297 255 L 300 252 L 301 249 L 303 247 L 303 246 L 305 243 L 305 241 L 306 240 L 306 239 L 307 238 L 307 236 L 308 235 L 308 232 L 309 231 L 309 227 L 310 226 L 310 55 L 309 54 L 309 49 L 308 48 L 308 45 L 307 44 L 307 42 L 305 39 L 305 37 L 304 36 L 303 33 L 301 31 L 300 28 L 297 25 L 297 24 L 287 14 L 286 14 L 280 9 L 279 9 L 272 5 L 270 5 L 269 4 L 267 4 L 266 3 L 264 3 L 263 2 L 259 2 L 258 1 L 250 1 L 249 0 L 61 0 L 60 1 L 52 1 L 51 2 L 47 2 L 46 3 L 43 3 L 40 5 L 38 5 L 37 6 L 30 9 L 28 11 L 27 11 L 25 13 L 24 13 Z"
      />
    </svg>
  );
}

// Browser / Webpage Layout Icon matching user reference image exactly
function WebLayoutIcon({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="171 213 682 598"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 171 319 A 106 106 0 0 1 277 213 H 747 A 106 106 0 0 1 853 319 V 384 H 171 Z M 171 441 H 853 V 705 A 106 106 0 0 1 747 811 H 277 A 106 106 0 0 1 171 705 Z M 312.5 269 A 29.5 29.5 0 1 0 312.5 328 A 29.5 29.5 0 1 0 312.5 269 Z M 398.5 269 A 29.5 29.5 0 1 0 398.5 328 A 29.5 29.5 0 1 0 398.5 269 Z M 497.5 269 H 711.5 A 29.5 29.5 0 0 1 741 298.5 A 29.5 29.5 0 0 1 711.5 328 H 497.5 A 29.5 29.5 0 0 1 468 298.5 A 29.5 29.5 0 0 1 497.5 269 Z M 341.5 511 H 440.5 A 29.5 29.5 0 0 1 470 540.5 V 696.5 A 29.5 29.5 0 0 1 440.5 726 H 341.5 A 29.5 29.5 0 0 1 312 696.5 V 540.5 A 29.5 29.5 0 0 1 341.5 511 Z M 568.5 539 H 682.5 A 29.5 29.5 0 0 1 712 568.5 A 29.5 29.5 0 0 1 682.5 598 H 568.5 A 29.5 29.5 0 0 1 539 568.5 A 29.5 29.5 0 0 1 568.5 539 Z M 568.5 625 H 625.5 A 29.5 29.5 0 0 1 655 654.5 A 29.5 29.5 0 0 1 625.5 684 H 568.5 A 29.5 29.5 0 0 1 539 654.5 A 29.5 29.5 0 0 1 568.5 625 Z"
      />
    </svg>
  );
}

interface InstagramPost {
  id: number;
  type: 'image' | 'quote' | 'pebble';
  image?: string;
  tagline?: string;
  subtag?: string;
  quoteTitle?: string;
  quoteBody?: string;
  likes: string;
  comments: string;
  caption: string;
  date: string;
}

// 14 Posts arranged in 3-column grid
const INSTAGRAM_POSTS: InstagramPost[] = [
  {
    id: 1,
    type: 'image',
    image: '/gallery/gallery_item_01.jpg',
    tagline: 'ishapethings.art',
    likes: '3,842',
    comments: '124',
    caption: 'Soft light through translucent linen. Capturing spaces where stillness breathes.',
    date: 'YESTERDAY',
  },
  {
    id: 2,
    type: 'image',
    image: '/gallery/gallery_item_02.jpg',
    tagline: 'luminous shadows',
    likes: '4,190',
    comments: '168',
    caption: 'Natural lighting studies and textural contours in quiet harmony.',
    date: '2 DAYS AGO',
  },
  {
    id: 3,
    type: 'image',
    image: '/gallery/gallery_item_03.jpg',
    tagline: 'dopamine for the mind',
    likes: '2,940',
    comments: '94',
    caption: 'Flowing contours and golden wavelengths. Sculptural forms existing between dream and waking.',
    date: '3 DAYS AGO',
  },
  {
    id: 4,
    type: 'image',
    image: '/gallery/gallery_item_04.jpg',
    tagline: 'editorial silence',
    likes: '5,310',
    comments: '210',
    caption: 'Slow down. The noise of the world is temporary; the quiet within is infinite.',
    date: '4 DAYS AGO',
  },
  {
    id: 5,
    type: 'image',
    image: '/gallery/gallery_item_05.jpg',
    tagline: 'lumen · digital dimensions',
    likes: '6,420',
    comments: '312',
    caption: 'Digital portraits bathed in cathedral light. Blending procedural generative aesthetics with organic emotion.',
    date: '5 DAYS AGO',
  },
  {
    id: 6,
    type: 'image',
    image: '/gallery/gallery_item_06.jpg',
    tagline: 'spaces that hold stillness',
    likes: '3,108',
    comments: '115',
    caption: 'Minimalist forms, warm tallow light, and pure geometry for peaceful interiors.',
    date: '1 WEEK AGO',
  },
  {
    id: 7,
    type: 'image',
    image: '/gallery/gallery_item_07.jpg',
    tagline: 'procedural serenity',
    likes: '4,750',
    comments: '182',
    caption: 'Parametric balance. Studying the weight of organic curves against structured negative space.',
    date: '1 WEEK AGO',
  },
  {
    id: 8,
    type: 'image',
    image: '/gallery/gallery_item_08.jpg',
    tagline: 'tactile dreams',
    likes: '5,820',
    comments: '246',
    caption: 'Deep tones and gentle gradients. Creating meditative atmospheres for the nocturnal observer.',
    date: '1 WEEK AGO',
  },
  {
    id: 9,
    type: 'image',
    image: '/gallery/gallery_item_09.jpg',
    tagline: 'geometry of peace',
    likes: '3,670',
    comments: '139',
    caption: 'Echoes of form and rhythm. Architectural perspective softened by natural decay.',
    date: '2 WEEKS AGO',
  },
  {
    id: 10,
    type: 'image',
    image: '/gallery/gallery_item_10.jpg',
    tagline: 'nocturnal frames',
    likes: '7,150',
    comments: '388',
    caption: 'Cinematic compositions from the motion dimension archive. High contrast and deep warmth.',
    date: '2 WEEKS AGO',
  },
  {
    id: 11,
    type: 'image',
    image: '/gallery/gallery_item_11.jpg',
    tagline: 'visual poetry',
    likes: '4,890',
    comments: '175',
    caption: 'A fleeting gesture frozen in digital medium. Warm highlights and quiet presence.',
    date: '2 WEEKS AGO',
  },
  {
    id: 12,
    type: 'image',
    image: '/gallery/gallery_item_12.jpg',
    tagline: 'curated stillness',
    likes: '6,230',
    comments: '290',
    caption: 'Subtle textural details and deliberate stillness. A study in quiet spatial awareness.',
    date: '3 WEEKS AGO',
  },
  {
    id: 13,
    type: 'image',
    image: '/gallery/gallery_item_13.jpg',
    tagline: 'ambient aesthetics',
    likes: '5,410',
    comments: '232',
    caption: 'Light refractions across textured materials. Where modern design meets contemplative space.',
    date: '3 WEEKS AGO',
  },
  {
    id: 14,
    type: 'image',
    image: '/gallery/gallery_item_14.jpg',
    tagline: 'dimension manifesto',
    likes: '8,920',
    comments: '462',
    caption: 'The complete visual manifesto. Curating quiet dimensions for nocturnal minds.',
    date: '1 MONTH AGO',
  },
];

// 6 Pictures in Pen/Tool Section arranged vertically in one column
const EDITORIAL_POSTS: InstagramPost[] = [
  {
    id: 101,
    type: 'image',
    image: '/gallery/art_01.jpg',
    tagline: 'vector contours · ink study',
    likes: '4,510',
    comments: '178',
    caption: 'Fine nib vector strokes and fluid curvature studies. When ink meets mathematics.',
    date: '2 DAYS AGO',
  },
  {
    id: 102,
    type: 'image',
    image: '/gallery/art_02.jpg',
    tagline: 'procedural drafting',
    likes: '6,140',
    comments: '289',
    caption: 'Parametric calligraphy. Exploring the cadence of vector anchor points.',
    date: '4 DAYS AGO',
  },
  {
    id: 103,
    type: 'image',
    image: '/gallery/art_03.jpg',
    tagline: 'monograph dimension I',
    likes: '4,760',
    comments: '192',
    caption: 'Archival monograph edition I. Light refractions across fluted glass and pressed paper.',
    date: '1 WEEK AGO',
  },
  {
    id: 104,
    type: 'image',
    image: '/gallery/art_04.jpg',
    tagline: 'sculptural sketches',
    likes: '4,105',
    comments: '166',
    caption: 'Linear perspective meets organic softness. Warm tallow candlelight and pressed cotton.',
    date: '1 WEEK AGO',
  },
  {
    id: 105,
    type: 'image',
    image: '/gallery/art_05.jpg',
    tagline: 'tangible silence',
    likes: '5,230',
    comments: '210',
    caption: 'Tactile folds and ambient shadows. Sculptural forms existing between dream and waking.',
    date: '2 WEEKS AGO',
  },
  {
    id: 106,
    type: 'image',
    image: '/gallery/art_06.jpg',
    tagline: 'dimension manifesto',
    likes: '7,430',
    comments: '394',
    caption: 'The core nocturnal manifesto. Curating quiet dimensions for nocturnal minds.',
    date: '3 WEEKS AGO',
  },
];

interface ReelItem {
  id: number;
  video: string;
  poster: string;
  views: string;
  likes: string;
  comments: string;
  title: string;
  caption: string;
  date: string;
}

// 6 Reels arranged vertically in one column
const REELS_DATA: ReelItem[] = [
  {
    id: 1,
    video: '/reels/reel_01.mp4',
    poster: '/reels/reel_poster_01.jpg',
    views: '48.2K',
    likes: '4,820',
    comments: '184',
    title: 'Nocturnal Motion I',
    caption: 'Procedural depth horizons and layered nocturnal forms. Sculpting quiet dimensions.',
    date: '3 DAYS AGO',
  },
  {
    id: 2,
    video: '/reels/reel_02.mp4',
    poster: '/reels/reel_poster_02.jpg',
    views: '112K',
    likes: '12.4K',
    comments: '439',
    title: 'Botanical Drift',
    caption: 'Tactile interactive spatial dynamics. Flowing movement in quiet ambient light.',
    date: '5 DAYS AGO',
  },
  {
    id: 3,
    video: '/reels/reel_03.mp4',
    poster: '/reels/reel_poster_03.jpg',
    views: '34.9K',
    likes: '3,190',
    comments: '97',
    title: 'Atmospheric Layers',
    caption: 'Layered parallax and ambient light refractions in dark architectural spaces.',
    date: '1 WEEK AGO',
  },
  {
    id: 4,
    video: '/reels/reel_04.mp4',
    poster: '/reels/reel_poster_04.jpg',
    views: '89.6K',
    likes: '9,410',
    comments: '312',
    title: 'Fluid Harmonics',
    caption: 'Particulate flow and smooth dissipation. Disintegrating geometry into ambient starlight.',
    date: '1 WEEK AGO',
  },
  {
    id: 5,
    video: '/reels/reel_05.mp4',
    poster: '/reels/reel_poster_05.jpg',
    views: '67.4K',
    likes: '6,230',
    comments: '241',
    title: 'Infinite Continuum',
    caption: 'Perpetual spatial resonance loop. A sanctuary of endless gentle visual rhythm.',
    date: '2 WEEKS AGO',
  },
  {
    id: 6,
    video: '/reels/reel_06.mp4',
    poster: '/reels/reel_poster_06.jpg',
    views: '93.1K',
    likes: '8,750',
    comments: '360',
    title: 'Luminous Silhouette',
    caption: 'Silken light catching dark surfaces. Movement drifting between dream states.',
    date: '2 WEEKS AGO',
  },
];

function ReelCard({
  reel,
  onSelect,
  isDimmed = false,
  onHoverStart,
  onHoverEnd,
}: {
  reel: ReelItem;
  onSelect?: (reel: ReelItem) => void;
  isDimmed?: boolean;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isDimmed && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isDimmed]);

  useEffect(() => {
    return () => {
      if (videoRef.current) {
        videoRef.current.pause();
      }
    };
  }, []);

  const handleMouseEnter = () => {
    onHoverStart?.();
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
      vid.muted = true;
      const playPromise = vid.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  };

  const handleMouseLeave = () => {
    onHoverEnd?.();
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative aspect-square w-full overflow-hidden bg-[#0a0a0a] rounded-[2px] cursor-default shadow-lg transition-opacity duration-300 ease-out select-none ${
        isDimmed ? 'opacity-25' : 'opacity-100'
      }`}
    >
      <video
        ref={videoRef}
        src={reel.video}
        poster={reel.poster}
        muted
        loop
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        preload="metadata"
        className="pointer-events-none h-full w-full object-cover object-center group-hover:brightness-[1.08] transition-all duration-300 select-none"
      />
    </div>
  );
}

function ReelModal({
  reel,
  onClose,
  onOpenInquiry,
}: {
  reel: ReelItem;
  onClose: () => void;
  onOpenInquiry?: (subject?: string) => void;
}) {
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    if (modalVideoRef.current) {
      if (modalVideoRef.current.paused) {
        modalVideoRef.current.play();
        setIsPlaying(true);
      } else {
        modalVideoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const toggleMute = () => {
    if (modalVideoRef.current) {
      modalVideoRef.current.muted = !modalVideoRef.current.muted;
      setIsMuted(modalVideoRef.current.muted);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-6 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col md:flex-row max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-sm border border-[#EFEDE3]/15 bg-[#0a0a0a] text-[#EFEDE3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Visual Media (Left side) */}
        <div className="relative md:w-3/5 bg-black flex items-center justify-center min-h-[340px] md:min-h-[500px] overflow-hidden group">
          <video
            ref={modalVideoRef}
            src={reel.video}
            poster={reel.poster}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            onClick={togglePlay}
            className="max-h-[60vh] md:max-h-[82vh] w-full object-contain cursor-pointer"
          />

          {/* Video Control Overlays */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="pointer-events-auto p-2 rounded-full bg-black/60 text-white hover:text-[#ffd51c] hover:bg-black/80 transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 fill-white" />
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleMute();
              }}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="pointer-events-auto p-2 rounded-full bg-black/60 text-white hover:text-[#ffd51c] hover:bg-black/80 transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Reel Information & Interaction (Right side) */}
        <div className="flex flex-col justify-between p-5 md:w-2/5 border-t md:border-t-0 md:border-l border-[#EFEDE3]/10">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#EFEDE3]/10">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-[#121212] overflow-hidden">
                  <img
                    src="/pfp.jpg"
                    alt="Avatar"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#EFEDE3]">ishapethings</p>
                  <p className="text-[10px] text-[#EFEDE3]/50">Nocturnal Reels</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="text-[#EFEDE3]/60 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Title & Caption */}
            <div className="mt-4 space-y-2 text-xs font-light text-[#EFEDE3]/85 leading-relaxed">
              <p className="font-editorial text-sm font-normal text-[#EFEDE3]">
                {reel.title}
              </p>
              <p>
                <span className="font-semibold text-white mr-1.5">ishapethings</span>
                {reel.caption}
              </p>
              <p className="text-[#ffd51c]/80 text-[11px]">
                #ishapethings #reels #motiondimension #nocturnalaesthetic #procedural
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-[#EFEDE3]/10 space-y-3">
            <div className="flex items-center justify-between text-[#EFEDE3]">
              <div className="flex items-center gap-3">
                <Heart className="h-5 w-5 hover:text-[#ffd51c] transition-colors cursor-pointer" />
                <MessageCircle className="h-5 w-5 hover:text-[#ffd51c] transition-colors cursor-pointer" />
                <Share2 className="h-5 w-5 hover:text-[#ffd51c] transition-colors cursor-pointer" />
              </div>
              <Bookmark className="h-5 w-5 hover:text-[#ffd51c] transition-colors cursor-pointer" />
            </div>

            <div>
              <p className="text-xs font-semibold text-white">
                {reel.likes} likes · {reel.views} views
              </p>
              <p className="text-[10px] text-[#EFEDE3]/40 tracking-[0.04em] mt-0.5">
                {reel.date}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInquiry?.(`Inquiry about Reel: ${reel.title}`);
              }}
              className="w-full rounded-md border border-[#ffd51c]/70 bg-[#ffd51c]/15 py-2 text-xs font-light text-[#ffd51c] hover:bg-[#ffd51c] hover:text-[#020202] transition-colors cursor-pointer"
            >
              Inquire About This Piece
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface InstagramProfileSectionProps {
  open?: boolean;
  onClose?: () => void;
  onOpenInquiry?: (subject?: string) => void;
  onOpenGallery?: () => void;
}

interface ProfileActionButtonProps {
  href?: string;
  onClick?: () => void;
  target?: string;
  rel?: string;
  children: React.ReactNode;
}

function ProfileActionButton({
  href,
  onClick,
  target,
  rel,
  children,
}: ProfileActionButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 44;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 28;
    setOffset({ x, y });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setOffset({ x: 0, y: 0 });
  };

  const commonProps = {
    onMouseMove: handleMouseMove,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    className:
      'group pointer-events-auto relative inline-flex h-[46px] sm:h-[48px] w-full items-center justify-center overflow-hidden rounded-full border border-[#EFEDE3]/25 bg-[#0e0e0e] px-5 sm:px-7 text-[13.5px] sm:text-[14.5px] font-light tracking-[0.03em] text-[#EFEDE3]/90 transition-all duration-300 hover:border-[#ffd51c]/80 hover:text-[#ffd51c] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd51c]',
  };

  const content = (
    <>
      {/* Background Starfield Image on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-35%] transition-opacity duration-300"
        style={{
          opacity: isHovered ? 0.85 : 0,
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${isHovered ? 1.15 : 1.05})`,
          transition: isHovered
            ? 'opacity 300ms ease, transform 120ms cubic-bezier(0.2, 0.8, 0.2, 1)'
            : 'opacity 350ms ease, transform 350ms ease',
          backgroundImage: 'url(/starfield.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <span className="relative z-10 transition-colors duration-300 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} {...commonProps}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} {...commonProps}>
      {content}
    </button>
  );
}

function OtherSideTabButton({
  active,
  onClick,
  onMouseEnter,
}: {
  active: boolean;
  onClick: () => void;
  onMouseEnter?: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setOffset({ x: x * 0.18, y: y * 0.18 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    onMouseEnter?.();
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label="Other Side - View Projects & Websites"
      className={`group relative inline-flex items-center gap-2 sm:gap-2.5 h-[42px] sm:h-[46px] px-4 sm:px-5 rounded-full overflow-hidden border transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd51c] ${
        active
          ? 'border-[#ffd51c] bg-[#0e0e0e] text-[#ffd51c]'
          : 'border-[#EFEDE3]/25 bg-[#0e0e0e] text-white hover:border-[#ffd51c]/80 hover:text-[#ffd51c]'
      }`}
    >
      {/* Background Starfield Image on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-35%] transition-opacity duration-300"
        style={{
          opacity: isHovered || active ? 0.75 : 0,
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${isHovered ? 1.15 : 1.05})`,
          transition: isHovered
            ? 'opacity 300ms ease, transform 120ms cubic-bezier(0.2, 0.8, 0.2, 1)'
            : 'opacity 350ms ease, transform 350ms ease',
          backgroundImage: 'url(/starfield.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Button content: WebLayoutIcon and "Other Side" text */}
      <div className="relative z-10 flex items-center gap-2 sm:gap-2.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
        <WebLayoutIcon className="h-5 w-6 sm:h-5.5 sm:w-6.5 shrink-0" />
        <div className="flex flex-col text-left font-editorial italic select-none leading-none">
          <span className="text-[12px] sm:text-[13px] md:text-[14px]">Other</span>
          <span className="flex text-[12px] sm:text-[13px] md:text-[14px] mt-0.5">
            <span className="invisible select-none pointer-events-none" aria-hidden="true">Other</span>
            <span>Side</span>
          </span>
        </div>
      </div>
    </button>
  );
}

function UxPortfolioButton({
  onClick,
}: {
  onClick: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="gallery-cta relative inline-flex h-[46px] sm:h-[50px] items-center justify-center rounded-full px-8 sm:px-9 text-xs sm:text-sm md:text-[15px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd51c]"
    >
      {/* Deep dark interior revealed as solid white fill fades out */}
      <span
        aria-hidden="true"
        className="gallery-cta-backdrop absolute inset-[1.5px] rounded-full bg-[#040404]/85"
      />
      {/* Rest-state solid crisp white fill */}
      <span
        aria-hidden="true"
        className="gallery-cta-fill absolute inset-0 rounded-full bg-[#FFFFFF]"
      />

      {/* Video playing inside button on hover with 60% opacity */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 rounded-full overflow-hidden transition-opacity duration-300 pointer-events-none z-[4] ${
          isHovered ? 'opacity-[0.6]' : 'opacity-0'
        }`}
      >
        <video
          ref={videoRef}
          src="/pm.mp4"
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="auto"
          className="pointer-events-none h-full w-full object-cover object-center select-none"
        />
      </div>

      {/* Button Text Over the Video */}
      <span className="gallery-cta-label relative z-10 font-medium">
        View my UX portfolio
      </span>
    </button>
  );
}

function VolumeMutedIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 4L8.5 9H3.5v6h5L14 20V4z" />
      <line x1="2" y1="19.5" x2="19" y2="5.5" />
    </svg>
  );
}

function VolumeUnmutedIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M13 4L7.5 9H2.5v6h5L13 20V4z" />
      <path d="M16.5 9.5c1.2 1.2 1.2 3.8 0 5" />
      <path d="M19.5 6.5c3 3 3 8 0 11" />
    </svg>
  );
}

function ShowcaseVideo({ isDimmed = false }: { isDimmed?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Fix React muted property bug: explicitly set muted on the DOM element
    video.defaultMuted = true;
    video.muted = true;
    setIsMuted(true);

    const playVideo = () => {
      const p = video.play();
      if (p !== undefined) {
        p.catch(() => {
          // If browser policy blocks autoplay before interaction, unlock on first interaction
          const unlock = () => {
            if (video) {
              video.muted = true;
              video.play().catch(() => {});
            }
            window.removeEventListener('pointerdown', unlock);
            window.removeEventListener('touchstart', unlock);
          };
          window.addEventListener('pointerdown', unlock, { once: true });
          window.addEventListener('touchstart', unlock, { once: true });
        });
      }
    };

    playVideo();
    video.addEventListener('loadeddata', playVideo);
    video.addEventListener('canplay', playVideo);

    return () => {
      video.removeEventListener('loadeddata', playVideo);
      video.removeEventListener('canplay', playVideo);
    };
  }, []);

  // When any other video is hovered and playing, pause and mute ShowcaseVideo
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isDimmed) {
      video.pause();
      video.muted = true;
      setIsMuted(true);
    } else {
      const p = video.play();
      if (p !== undefined) {
        p.catch(() => {});
      }
    }
  }, [isDimmed]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      video.play().catch(() => {});
    }
  };

  return (
    <div
      className="group relative aspect-video aspect-[16/9] w-full overflow-hidden bg-[#0a0a0a] rounded-[4px] border border-white/10 hover:border-[#ffd51c]/40 shadow-2xl transition-all duration-300 cursor-default"
    >
      <video
        ref={videoRef}
        src="/WE.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        className="h-full w-full object-cover object-center select-none group-hover:brightness-[1.06] transition-all duration-300"
      >
        <source src="/WE.mp4" type="video/mp4" />
        <source src="/showcase_practice.mp4" type="video/mp4" />
      </video>

      {/* Mute/Unmute Toggle Button at Bottom Right - Just the bare icon, no round background or border */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
        className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 flex items-center justify-center p-1.5 text-white/95 hover:text-[#ffd51c] transition-all duration-200 cursor-pointer drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] active:scale-90 focus:outline-none"
      >
        {isMuted ? (
          <VolumeMutedIcon className="h-6 w-6 sm:h-7 sm:w-7" />
        ) : (
          <VolumeUnmutedIcon className="h-6 w-6 sm:h-7 sm:w-7" />
        )}
      </button>
    </div>
  );
}

export interface UxCardData {
  id: string;
  title: string;
  videoUrl?: string; // Attach video file here (e.g. '/videos/my_video.mp4')
  aspectClassName: string;
  type: 'human' | 'ride' | 'brand' | 'review' | 'container';
  objectFitClassName?: string;
  cardBg?: string;
}

export const UX_PORTFOLIO_CARDS: UxCardData[] = [
  {
    id: 'ux-human',
    title: 'HUMAN - Where the Body Learns to Speak',
    videoUrl: '/videos/human.mp4',
    aspectClassName: 'aspect-[16/10]',
    type: 'human',
  },
  {
    id: 'ux-ride',
    title: 'Searching in Progress - Ride Experience',
    videoUrl: '/videos/Co-Ride_1.mp4',
    aspectClassName: 'aspect-[1080/762]',
    type: 'ride',
    objectFitClassName: 'object-contain object-center',
    cardBg: '#ffffff',
  },
  {
    id: 'ux-brand',
    title: 'WE DO - UI/UX Design & Brand Experience',
    videoUrl: '/videos/reel008.mp4',
    aspectClassName: 'aspect-[3/4]',
    type: 'brand',
  },
  {
    id: 'ux-review',
    title: 'Interactive Rating & Review Experience',
    videoUrl: '/videos/cine_suggest.mp4',
    aspectClassName: 'aspect-[16/10]',
    type: 'review',
  },
  {
    id: 'ux-container',
    title: 'Container - Visual Storytelling & Interaction Design',
    videoUrl: '/videos/Container_1.mp4',
    aspectClassName: 'aspect-[1390/550]',
    type: 'container',
    objectFitClassName: 'object-cover object-center',
    cardBg: '#0a0a0a',
  },
];

function UxPortfolioCardItem({
  card,
  isDimmed,
  onHoverStart,
  onHoverEnd,
}: {
  card: UxCardData;
  isDimmed: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    if (!card.videoUrl) return;
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;
    setIsMuted(true);

    const playVideo = () => {
      const p = video.play();
      if (p !== undefined) {
        p.catch(() => {});
      }
    };

    playVideo();
    video.addEventListener('loadeddata', playVideo);
    video.addEventListener('canplay', playVideo);
    return () => {
      video.removeEventListener('loadeddata', playVideo);
      video.removeEventListener('canplay', playVideo);
    };
  }, [card.videoUrl]);

  // If another video is hovered and playing, pause and mute this video
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !card.videoUrl) return;

    if (isDimmed) {
      video.pause();
      video.muted = true;
      setIsMuted(true);
    } else {
      const p = video.play();
      if (p !== undefined) {
        p.catch(() => {});
      }
    }
  }, [isDimmed, card.videoUrl]);

  const handleMouseEnter = () => {
    onHoverStart();
    const video = videoRef.current;
    if (video) {
      const p = video.play();
      if (p !== undefined) {
        p.catch(() => {});
      }
    }
  };

  const handleMouseLeave = () => {
    onHoverEnd();
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (video) {
      const nextMuted = !video.muted;
      video.muted = nextMuted;
      setIsMuted(nextMuted);
      if (!nextMuted && video.paused) {
        video.play().catch(() => {});
      }
    } else {
      setIsMuted((prev) => !prev);
    }
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={card.cardBg ? { backgroundColor: card.cardBg } : undefined}
      className={`group relative w-full overflow-hidden rounded-xl sm:rounded-2xl border border-white/12 hover:border-[#ffd51c]/40 bg-[#0a0a0a] shadow-2xl transition-all duration-300 ${
        card.aspectClassName
      } ${isDimmed ? 'opacity-35 scale-[0.99]' : 'opacity-100 hover:scale-[1.01]'}`}
    >
      {card.videoUrl ? (
        <div className="relative h-full w-full flex items-center justify-center">
          <video
            ref={videoRef}
            src={card.videoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            className={`h-full w-full select-none group-hover:brightness-[1.06] transition-all duration-300 ${
              card.objectFitClassName || 'object-cover object-center'
            }`}
          />
        </div>
      ) : (
        /* High-fidelity visual mockup matching user reference */
        <>
          {card.type === 'human' && (
            <div className="relative h-full w-full flex flex-col items-center justify-center p-6 bg-[#000000] select-none text-center">
              <div className="absolute inset-0 bg-radial from-[#32E875]/8 to-transparent pointer-events-none" />
              <h4 className="font-sans font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-[-0.03em] leading-none uppercase">
                <span className="text-[#32E875] drop-shadow-[0_0_24px_rgba(50,232,117,0.35)]">HU</span>
                <span className="text-white">MAN</span>
              </h4>
              <p className="text-white/70 font-sans text-xs sm:text-sm font-light tracking-wide mt-2 sm:mt-3">
                Where the Body Learns to Speak
              </p>
            </div>
          )}

          {card.type === 'ride' && (
            <div className="relative h-full w-full flex flex-col justify-between p-4 sm:p-5 bg-white text-gray-900 select-none overflow-hidden">
              {/* Map header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-gray-400">
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-[#EA4335]">o</span>
                  <span className="text-[#FBBC05]">o</span>
                  <span className="text-[#4285F4]">g</span>
                  <span className="text-[#34A853]">l</span>
                  <span className="text-[#EA4335]">e</span>
                  <span className="text-gray-500 font-normal ml-0.5">Maps</span>
                </div>
                <div className="flex items-center gap-1.5 bg-gray-100/90 rounded-full px-2.5 py-1 text-[10px] text-gray-700">
                  <span className="h-2 w-2 rounded-full bg-[#34A853] animate-pulse" />
                  <span className="truncate max-w-[140px]">Ajinkya DY Patil Campus</span>
                </div>
              </div>

              {/* Searching In Progress section */}
              <div className="my-auto py-2">
                <h5 className="font-semibold text-xs sm:text-sm md:text-base text-gray-900 mb-2">
                  Searching in progress
                </h5>
                <div className="relative h-2.5 sm:h-3 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                  <div className="absolute top-0 bottom-0 left-0 w-1/3 bg-[#0B57D0] rounded-full animate-pulse" />
                </div>

                <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="text-base sm:text-lg">🛺</span>
                    <div>
                      <p className="text-[10px] text-gray-500 leading-tight">Total Fare</p>
                      <p className="font-bold text-xs sm:text-sm text-gray-900 leading-tight">₹41.0</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#0B57D0]">Trip Details</span>
                </div>
              </div>

              {/* Ad / banner */}
              <div className="pt-2 border-t border-dashed border-gray-200">
                <p className="text-[8px] sm:text-[9px] text-center text-gray-400 uppercase tracking-wider mb-1.5">
                  While you're waiting
                </p>
                <div className="rounded-lg bg-gradient-to-r from-[#00897B] to-[#004D40] p-2 sm:p-2.5 text-white flex items-center justify-between">
                  <div>
                    <p className="text-[8px] sm:text-[9px] font-bold tracking-wider text-amber-300">FURLENCO</p>
                    <p className="text-[9px] sm:text-[10px] font-semibold leading-tight">Rent Furniture & Appliances</p>
                    <p className="text-[8px] sm:text-[9px] text-white/80 leading-tight">Get Up to ₹1000 Off</p>
                  </div>
                  <span className="bg-[#FFB300] text-black font-bold text-[8px] sm:text-[9px] px-2 py-1 rounded">
                    RENT NOW
                  </span>
                </div>
              </div>
            </div>
          )}

          {card.type === 'brand' && (
            <div className="relative h-full w-full flex items-center justify-center p-6 bg-[#000000] select-none text-center">
              <div className="absolute inset-0 bg-radial from-[#FF2E2E]/6 to-transparent pointer-events-none" />
              <div className="flex items-center gap-2.5 sm:gap-3.5 flex-wrap justify-center">
                <span className="font-mono text-xs sm:text-sm md:text-base lg:text-lg text-white font-semibold tracking-[0.2em] uppercase">
                  WE DO
                </span>
                <span className="font-serif italic text-sm sm:text-base md:text-lg lg:text-xl text-[#FF2E2E] font-medium tracking-wide drop-shadow-[0_0_16px_rgba(255,46,46,0.45)]">
                  Brand Management
                </span>
              </div>
            </div>
          )}

          {card.type === 'review' && (
            <div
              className="relative h-full w-full flex flex-col justify-center p-5 sm:p-6 bg-[#07131e] text-white select-none overflow-hidden"
              style={{
                backgroundImage: 'radial-gradient(rgba(0, 245, 196, 0.1) 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
            >
              {/* Turquoise Glowing Circles */}
              <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 mb-4 sm:mb-5">
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className="h-6 w-6 sm:h-8 sm:w-8 md:h-9 md:w-9 rounded-full bg-[#00F5C4] shadow-[0_0_18px_rgba(0,245,196,0.65)]"
                  />
                ))}
                {/* Half circle */}
                <div className="h-6 w-6 sm:h-8 sm:w-8 md:h-9 md:w-9 rounded-full overflow-hidden border border-[#00F5C4] relative shadow-[0_0_18px_rgba(0,245,196,0.3)]">
                  <div className="h-full w-1/2 bg-[#00F5C4]" />
                </div>
                {/* Empty circle */}
                <div className="h-6 w-6 sm:h-8 sm:w-8 md:h-9 md:w-9 rounded-full border border-white/20" />
              </div>

              {/* Review Input Pill */}
              <div className="flex items-center gap-2 bg-[#0e1d2c]/90 border border-white/10 rounded-full px-3.5 sm:px-4 py-2 sm:py-2.5 max-w-xs mx-auto w-full">
                <span className="text-[#00F5C4] text-xs sm:text-sm">👤</span>
                <span className="text-[11px] sm:text-xs md:text-sm text-gray-300 font-light truncate">
                  Add your review<span className="inline-block w-0.5 h-3 bg-[#00F5C4] ml-1 animate-pulse align-middle" />
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {/* Mute/Unmute Toggle Button at Bottom Right - Just the bare icon, matching above ShowcaseVideo */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
        className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 flex items-center justify-center p-1.5 text-white/95 hover:text-[#ffd51c] transition-all duration-200 cursor-pointer drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] active:scale-90 focus:outline-none"
      >
        {isMuted ? (
          <VolumeMutedIcon className="h-6 w-6 sm:h-7 sm:w-7" />
        ) : (
          <VolumeUnmutedIcon className="h-6 w-6 sm:h-7 sm:w-7" />
        )}
      </button>
    </div>
  );
}

export function InstagramProfileSection({
  open = true,
  onClose,
  onOpenInquiry,
  onOpenGallery,
}: InstagramProfileSectionProps) {
  const [activeTab, setActiveTab] = useState<'grid' | 'reels' | 'editorial'>('grid');
  const [selectedPost, setSelectedPost] = useState<InstagramPost | null>(null);
  const [selectedReel, setSelectedReel] = useState<ReelItem | null>(null);
  const [hoveredCardId, setHoveredCardId] = useState<number | string | null>(null);

  const isAnyHovered = hoveredCardId !== null;
  const modalScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedPost) {
          setSelectedPost(null);
        } else if (selectedReel) {
          setSelectedReel(null);
        } else {
          onClose?.();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, selectedPost, selectedReel]);

  if (!open) return null;

  return (
    <div
      ref={modalScrollRef}
      role="dialog"
      aria-modal="true"
      aria-label="About Me - ishapethings"
      className="fixed inset-0 z-40 overflow-y-auto bg-[#000000] text-[#EFEDE3] animate-about-backdrop"
      onClick={onClose}
    >
      {/* Top Gold Horizon Page-Load Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-[2.5px] z-50 bg-gradient-to-r from-transparent via-[#ffd51c] to-transparent pointer-events-none animate-about-loadbar shadow-[0_0_12px_rgba(255,213,28,0.85)]"
      />

      {/* Back Button (Top-Left Chevron, White -> Gold on hover, identical to Gallery Mode) */}
      {onClose && (
        <div className="fixed top-6 left-6 z-50 animate-about-stagger-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to main view"
            title="Back"
            className="flex h-10 w-10 items-center justify-center text-white hover:text-[#ffd51c] transition-colors duration-300 cursor-pointer focus-visible:outline-none"
          >
            <ChevronLeft className="h-7 w-7 stroke-[2.5]" />
          </button>
        </div>
      )}

      <div
        className="relative w-full max-w-[1540px] mx-auto pt-12 sm:pt-20 pb-0 px-3 sm:px-6 md:px-10 lg:px-16 animate-about-container"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row items-start gap-5 sm:gap-7 md:gap-9 pb-8 sm:pb-12 animate-about-stagger-1">
          {/* Square PFP with rounded corners */}
          <div className="relative shrink-0">
            <div className="h-28 w-28 sm:h-36 sm:w-36 md:h-40 md:w-40 rounded-2xl sm:rounded-3xl overflow-hidden bg-[#090909] shadow-2xl relative">
              <img
                src="/pfp.jpg"
                alt="Profile Avatar"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Bio Details */}
          <div
            className="flex-1 min-w-0 -mt-1 sm:-mt-2 md:-mt-2.5"
            style={{ transform: 'translateY(5px)' }}
          >
            <div>
              <h2 className="font-editorial italic text-3xl sm:text-4xl md:text-5xl font-normal tracking-[-0.01em] text-[#FFFFFF] leading-none">
                SURAJ PRAKHAR
              </h2>
            </div>

            <div className="mt-2 sm:mt-2.5">
              <p className="font-editorial italic text-lg sm:text-xl md:text-2xl font-light text-[#EFEDE3]/90 leading-snug">
                I'm your person to get sh*t done
              </p>
            </div>
          </div>
        </div>

        {/* 4 Action Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 md:gap-5 pb-10 sm:pb-14 w-full animate-about-stagger-2">
          <ProfileActionButton
            href="https://www.instagram.com/with_spark_/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </ProfileActionButton>

          <ProfileActionButton
            href="https://www.linkedin.com/in/suraj-prakhar"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </ProfileActionButton>

          <ProfileActionButton
            href="mailto:spraspra38@gmail.com"
          >
            E-mail
          </ProfileActionButton>

          <ProfileActionButton
            href="tel:+917070857067"
          >
            Phone
          </ProfileActionButton>
        </div>

        {/* Tab Navigation: Aligned directly above each column in the 3-column grid (no top border line) */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 lg:gap-5 w-full mb-6 sm:mb-8 animate-about-stagger-3">
          {/* Column 1: Stacked Photos Icon (above Column 1) */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onMouseEnter={() => setActiveTab('grid')}
              onClick={() => setActiveTab('grid')}
              aria-label="View Posts"
              className={`h-10 w-10 sm:h-11 sm:w-11 flex items-center justify-center rounded-full transition-colors duration-200 cursor-pointer ${
                activeTab === 'grid'
                  ? 'text-[#ffd51c]'
                  : 'text-white hover:text-[#ffd51c]'
              }`}
            >
              <StackedPhotosIcon className="h-5 w-6 sm:h-6 sm:w-7 md:h-7 md:w-8" />
            </button>
          </div>

          {/* Column 2: Video Camera Icon (above Column 2) */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onMouseEnter={() => setActiveTab('reels')}
              onClick={() => setActiveTab('reels')}
              aria-label="View Reels"
              className={`h-10 w-10 sm:h-11 sm:w-11 flex items-center justify-center rounded-full transition-colors duration-200 cursor-pointer ${
                activeTab === 'reels'
                  ? 'text-[#ffd51c]'
                  : 'text-white hover:text-[#ffd51c]'
              }`}
            >
              <VideoReelsIcon className="h-5 w-7 sm:h-6 sm:w-8.5 md:h-6.5 md:w-9.5" />
            </button>
          </div>

          {/* Column 3: SlideCommit Interactive Slider */}
          <div className="flex items-center justify-center">
            <SlideCommit
              active={activeTab === 'editorial'}
              onClickActive={() => setActiveTab('grid')}
              label="Slide to other side"
              doneLabel=""
              errorLabel="failed"
              onConfirm={() => {
                setActiveTab('editorial');
              }}
              onDone={() => {
                setActiveTab('editorial');
              }}
              onError={(reason) => console.log(reason)}
              trackColor="#000000"
              handleColor="#ffd51c"
              successColor="#ffd51c"
              dangerColor="#e5484d"
              width={196}
              height={46}
              radius={100}
              speed={55}
              returnBounce={0.2}
              landingDip={0.015}
              holdMs={0}
              disabled={false}
            />
          </div>
        </div>

        {/* 2 Rows x 3 Columns Grid for each Active Tab */}
        <div onMouseLeave={() => setHoveredCardId(null)} className="w-full animate-about-stagger-4">
          {/* Photo / Gallery Grid (14 cards in 3 columns) */}
          {activeTab === 'grid' && (
            <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 lg:gap-5 w-full animate-in fade-in duration-200">
              {INSTAGRAM_POSTS.map((post) => {
                const isDimmed = isAnyHovered && hoveredCardId !== post.id;
                return (
                  <div
                    key={post.id}
                    onMouseEnter={() => setHoveredCardId(post.id)}
                    onMouseLeave={() => setHoveredCardId(null)}
                    className={`group relative aspect-square w-full overflow-hidden bg-[#0a0a0a] rounded-[2px] cursor-default shadow-lg transition-opacity duration-300 ease-out ${
                      isDimmed ? 'opacity-25' : 'opacity-100'
                    }`}
                  >
                    {post.type === 'image' && post.image && (
                      <div className="relative h-full w-full">
                        <img
                          src={post.image}
                          alt={post.caption}
                          loading="lazy"
                          className="h-full w-full object-cover object-center group-hover:brightness-[1.08] transition-all duration-300"
                        />
                      </div>
                    )}

                    {post.type === 'quote' && (
                      <div className="relative h-full w-full flex flex-col items-center justify-center p-4 sm:p-6 text-center bg-[#070707] group-hover:brightness-[1.08] transition-all duration-300">
                        <div className="flex-1 flex flex-col items-center justify-center">
                          <h3 className="font-editorial text-sm sm:text-base md:text-lg lg:text-xl font-normal leading-tight text-[#EFEDE3] whitespace-pre-line">
                            {post.quoteTitle}
                          </h3>
                          {post.quoteBody && (
                            <p className="mt-2.5 text-[10px] sm:text-xs font-light text-[#EFEDE3]/80 max-w-[90%] leading-relaxed">
                              {post.quoteBody}
                            </p>
                          )}
                          <div className="mt-3 text-[#ffd51c]/80">
                            <svg
                              viewBox="0 0 40 40"
                              fill="none"
                              className="h-5 w-5 sm:h-7 sm:w-7"
                            >
                              <path
                                d="M20 8 C25 2, 33 6, 31 14 C29 22, 21 20, 20 20 C19 20, 11 22, 9 14 C7 6, 15 2, 20 8 Z"
                                stroke="currentColor"
                                strokeWidth="1.8"
                              />
                              <path
                                d="M20 32 C25 38, 33 34, 31 26 C29 18, 21 20, 20 20 C19 20, 11 18, 9 26 C7 34, 15 38, 20 32 Z"
                                stroke="currentColor"
                                strokeWidth="1.8"
                              />
                            </svg>
                          </div>
                        </div>
                        {post.subtag && (
                          <span className="text-[9px] sm:text-[10px] tracking-[0.08em] font-light text-[#EFEDE3]/40">
                            {post.subtag}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Video / Reels Grid (6 cards: 2 rows x 3 columns) */}
          {activeTab === 'reels' && (
            <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 lg:gap-5 w-full animate-in fade-in duration-200">
              {REELS_DATA.map((reel) => {
                const isDimmed = isAnyHovered && hoveredCardId !== reel.id;
                return (
                  <ReelCard
                    key={reel.id}
                    reel={reel}
                    isDimmed={isDimmed}
                    onHoverStart={() => setHoveredCardId(reel.id)}
                    onHoverEnd={() => setHoveredCardId(null)}
                  />
                );
              })}
            </div>
          )}

          {/* Tools / Other Side Section: 1 Card + Title/Lines/Button, then 3 Cards Below */}
          {activeTab === 'editorial' && (
            <div className="flex flex-col gap-10 sm:gap-16 md:gap-[100px] w-full animate-in fade-in duration-200 mt-10 sm:mt-16 md:mt-[100px]">
              {/* Top Featured Row: WE.mp4 Video Showcase (16:9 widescreen dimensions) + Title & Description & CTA Button */}
              <div className="flex flex-col md:flex-row gap-6 sm:gap-8 md:gap-10 lg:gap-12 w-full items-start">
                {/* WE.mp4 Video Showcase - Preserves native 16:9 dimension (not card-square) */}
                <div
                  onMouseEnter={() => setHoveredCardId('showcase-video')}
                  onMouseLeave={() => setHoveredCardId(null)}
                  className={`w-full md:w-[50%] lg:w-[52%] shrink-0 transition-opacity duration-300 ease-out ${
                    isAnyHovered && hoveredCardId !== 'showcase-video' ? 'opacity-30' : 'opacity-100'
                  }`}
                >
                  <ShowcaseVideo isDimmed={isAnyHovered && hoveredCardId !== 'showcase-video'} />
                </div>

                {/* Right Side: TITLE, justified BODY, and View My Gallery-styled BUTTON */}
                <div className="flex-1 flex flex-col items-start justify-start space-y-3 sm:space-y-4 md:space-y-5">
                  <h3 className="font-editorial italic text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal tracking-[-0.01em] text-[#FFFFFF] leading-none -mt-0.5 sm:-mt-1">
                    The Other Practice.
                  </h3>

                  <p className="font-inter font-light text-[11px] sm:text-[13px] md:text-[15px] lg:text-[19px] text-[#EFEDE3]/85 leading-relaxed text-left">
                    Some ideas are better felt than explained. I explore the space between imagination and execution, turning fleeting thoughts into visual experiences through design, motion and experimentation.
                  </p>

                  <div className="pt-2 sm:pt-3">
                    <UxPortfolioButton
                      onClick={() => {
                        if (onOpenGallery) {
                          onClose?.();
                          onOpenGallery();
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* 4 Cards Bento Grid Below View My UX Portfolio Button */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6 w-full">
                {/* Column 1 (Left): Card 1 (Landscape) + Card 2 (Co-Ride) + Card 5 (Container) */}
                <div className="flex flex-col gap-4 sm:gap-5 md:gap-6 w-full">
                  <UxPortfolioCardItem
                    card={UX_PORTFOLIO_CARDS[0]}
                    isDimmed={isAnyHovered && hoveredCardId !== UX_PORTFOLIO_CARDS[0].id}
                    onHoverStart={() => setHoveredCardId(UX_PORTFOLIO_CARDS[0].id)}
                    onHoverEnd={() => setHoveredCardId(null)}
                  />
                  <UxPortfolioCardItem
                    card={UX_PORTFOLIO_CARDS[1]}
                    isDimmed={isAnyHovered && hoveredCardId !== UX_PORTFOLIO_CARDS[1].id}
                    onHoverStart={() => setHoveredCardId(UX_PORTFOLIO_CARDS[1].id)}
                    onHoverEnd={() => setHoveredCardId(null)}
                  />
                  {UX_PORTFOLIO_CARDS[4] && (
                    <UxPortfolioCardItem
                      card={UX_PORTFOLIO_CARDS[4]}
                      isDimmed={isAnyHovered && hoveredCardId !== UX_PORTFOLIO_CARDS[4].id}
                      onHoverStart={() => setHoveredCardId(UX_PORTFOLIO_CARDS[4].id)}
                      onHoverEnd={() => setHoveredCardId(null)}
                    />
                  )}
                </div>

                {/* Column 2 (Right): Card 3 (Portrait) + Card 4 (Landscape) */}
                <div className="flex flex-col gap-4 sm:gap-5 md:gap-6 w-full">
                  <UxPortfolioCardItem
                    card={UX_PORTFOLIO_CARDS[2]}
                    isDimmed={isAnyHovered && hoveredCardId !== UX_PORTFOLIO_CARDS[2].id}
                    onHoverStart={() => setHoveredCardId(UX_PORTFOLIO_CARDS[2].id)}
                    onHoverEnd={() => setHoveredCardId(null)}
                  />
                  <UxPortfolioCardItem
                    card={UX_PORTFOLIO_CARDS[3]}
                    isDimmed={isAnyHovered && hoveredCardId !== UX_PORTFOLIO_CARDS[3].id}
                    onHoverStart={() => setHoveredCardId(UX_PORTFOLIO_CARDS[3].id)}
                    onHoverEnd={() => setHoveredCardId(null)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Yellow Contact Footer - full-bleed, flush with bottom (zero gap after) */}
      <div className="w-full shrink-0 mt-16 sm:mt-24" onClick={(e) => e.stopPropagation()}>
        <ContactFooter
          onBackToTop={() => {
            modalScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>

      {/* Instagram Post Detail Modal */}
      {selectedPost && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-6 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="relative flex flex-col md:flex-row max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-sm border border-[#EFEDE3]/15 bg-[#0a0a0a] text-[#EFEDE3] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Visual Media (Left side) */}
            <div className="relative md:w-3/5 bg-black flex items-center justify-center min-h-[300px] md:min-h-[460px]">
              {selectedPost.type === 'image' && selectedPost.image ? (
                <img
                  src={selectedPost.image}
                  alt={selectedPost.caption}
                  className="max-h-[60vh] md:max-h-[80vh] w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-[#070707]">
                  <h3 className="font-editorial text-2xl font-light leading-tight text-[#EFEDE3] whitespace-pre-line">
                    {selectedPost.quoteTitle}
                  </h3>
                  {selectedPost.quoteBody && (
                    <p className="mt-4 text-sm font-light text-[#EFEDE3]/80 max-w-md leading-relaxed">
                      {selectedPost.quoteBody}
                    </p>
                  )}
                  <span className="mt-6 text-xs text-[#ffd51c] tracking-[0.1em]">
                    {selectedPost.subtag}
                  </span>
                </div>
              )}
            </div>

            {/* Post Information & Interaction (Right side) */}
            <div className="flex flex-col justify-between p-5 md:w-2/5 border-t md:border-t-0 md:border-l border-[#EFEDE3]/10">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-[#EFEDE3]/10">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-[#121212] overflow-hidden">
                      <img
                        src="/pfp.jpg"
                        alt="Avatar"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#EFEDE3]">ishapethings</p>
                      <p className="text-[10px] text-[#EFEDE3]/50">Nocturnal Studio</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPost(null)}
                    aria-label="Close"
                    className="text-[#EFEDE3]/60 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Caption */}
                <div className="mt-4 space-y-2 text-xs font-light text-[#EFEDE3]/85 leading-relaxed">
                  <p>
                    <span className="font-semibold text-white mr-1.5">ishapethings</span>
                    {selectedPost.caption}
                  </p>
                  <p className="text-[#ffd51c]/80 text-[11px]">
                    #ishapethings #digitalcreator #editorial #nocturnalaesthetic #dimension
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-[#EFEDE3]/10 space-y-3">
                <div className="flex items-center justify-between text-[#EFEDE3]">
                  <div className="flex items-center gap-3">
                    <Heart className="h-5 w-5 hover:text-[#ffd51c] transition-colors cursor-pointer" />
                    <MessageCircle className="h-5 w-5 hover:text-[#ffd51c] transition-colors cursor-pointer" />
                    <Share2 className="h-5 w-5 hover:text-[#ffd51c] transition-colors cursor-pointer" />
                  </div>
                  <Bookmark className="h-5 w-5 hover:text-[#ffd51c] transition-colors cursor-pointer" />
                </div>

                <div>
                  <p className="text-xs font-semibold text-white">
                    {selectedPost.likes} likes
                  </p>
                  <p className="text-[10px] text-[#EFEDE3]/40 tracking-[0.04em] mt-0.5">
                    {selectedPost.date}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPost(null);
                    onOpenInquiry?.(`Inquiry about post #${selectedPost.id}`);
                  }}
                  className="w-full rounded-md border border-[#ffd51c]/70 bg-[#ffd51c]/15 py-2 text-xs font-light text-[#ffd51c] hover:bg-[#ffd51c] hover:text-[#020202] transition-colors cursor-pointer"
                >
                  Inquire About This Piece
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instagram Reel Detail Modal */}
      {selectedReel && (
        <ReelModal
          reel={selectedReel}
          onClose={() => setSelectedReel(null)}
          onOpenInquiry={onOpenInquiry}
        />
      )}
    </div>
  );
}
