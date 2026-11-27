import { useCallback, useEffect, useRef, useState } from 'react';
import { useScroll, useSpring } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import type { RegenerativeWork } from './data/chapters';
import { BotanicalTunnelCanvas } from './scene/BotanicalTunnelCanvas';
import { GalleryGridCards } from './components/GalleryGridCards';
import { GalleryModal } from './components/GalleryModal';
import { WorkDetailModal } from './components/WorkDetailModal';
import { InquiryModal } from './components/InquiryModal';
import { FilmGrainOverlay } from './components/FilmGrainOverlay';
import { InstagramProfileSection } from './components/InstagramProfileSection';
import { ContactFooter } from './components/ContactFooter';
import { BotanicalAmbientAudio } from './utils/ambientAudio';
import { wrap01 } from './utils/depthPath';
import { GlimmerWrap } from './components/GlimmerWrap';
import { ParticleGulpVortex } from './components/ParticleGulpVortex';

// Scroll sensitivity tuned for silky, tactile infinite flight around the circular botanical loop
const WHEEL_DEPTH_SCALE = 0.000145;
const TOUCH_DEPTH_SCALE = 0.00038;

export default function App() {
  const targetScrollRef = useRef(0);
  const galleryCtaHoveredRef = useRef(false);
  const isGulpingRef = useRef(false);
  const audioEngineRef = useRef<BotanicalAmbientAudio | null>(null);
  const touchYRef = useRef<number | null>(null);

  const [loopDepth, setLoopDepth] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [galleryCtaHovered, setGalleryCtaHovered] = useState(false);
  const [isGulping, setIsGulping] = useState(false);
  const [galleryMode, setGalleryMode] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<RegenerativeWork | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySubject, setInquirySubject] = useState<string | undefined>(undefined);

  const anyModalOpen = galleryMode || galleryOpen || aboutOpen || Boolean(selectedWork) || inquiryOpen;
  const anyModalOpenRef = useRef(anyModalOpen);
  anyModalOpenRef.current = anyModalOpen;
  const isMusicButtonVisible = !anyModalOpen;

  const galleryTrackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: galleryTrackRef,
    offset: ['start start', 'end end'],
  });

  // Heavy, luxurious inertial spring smoothing for calm, buttery scroll progression
  const smoothGalleryProgress = useSpring(0, {
    stiffness: 55,
    damping: 32,
    mass: 0.9,
    restDelta: 0.0001,
  });

  useEffect(() => {
    smoothGalleryProgress.jump(0);
  }, [galleryMode, smoothGalleryProgress]);

  useEffect(() => {
    return scrollYProgress.on('change', (latest) => {
      if (galleryMode) {
        smoothGalleryProgress.set(latest);
      } else {
        smoothGalleryProgress.jump(0);
      }
    });
  }, [galleryMode, scrollYProgress, smoothGalleryProgress]);

  // Reset scroll and notify scroll listeners when entering or exiting gallery mode
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('resize'));
    });
  }, [galleryMode]);

  // Escape key handler to exit gallery mode
  const handleCloseGallery = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setGalleryMode(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && galleryMode) {
        handleCloseGallery();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [galleryMode, handleCloseGallery]);

  // Smooth scroll sync via mousewheel, touch drag, and keyboard navigation (only when not in gallery mode)
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (anyModalOpenRef.current) return;
      if (window.scrollY < window.innerHeight * 1.5) {
        const modeMultiplier = e.deltaMode === 1 ? 28 : e.deltaMode === 2 ? window.innerHeight : 1;
        const delta = e.deltaY * modeMultiplier;
        targetScrollRef.current += delta * WHEEL_DEPTH_SCALE;
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (anyModalOpenRef.current || e.touches.length === 0) return;
      touchYRef.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (anyModalOpenRef.current || touchYRef.current === null || e.touches.length === 0) return;
      const currentY = e.touches[0].clientY;
      const deltaY = touchYRef.current - currentY;
      touchYRef.current = currentY;
      targetScrollRef.current += deltaY * TOUCH_DEPTH_SCALE;
    };

    const handleTouchEnd = () => {
      touchYRef.current = null;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpenRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        targetScrollRef.current += e.key === 'PageDown' ? 0.14 : 0.045;
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        targetScrollRef.current -= e.key === 'PageUp' ? 0.14 : 0.045;
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Dispose procedural audio context on unmount
  useEffect(() => {
    return () => {
      audioEngineRef.current?.dispose();
    };
  }, []);

  // Smoothly fade sound to 0 whenever the music button disappears,
  // and smoothly fade sound back up when the music button reappears (if audio was turned on)
  useEffect(() => {
    if (!audioEngineRef.current) return;
    if (isMusicButtonVisible) {
      if (audioEnabled) {
        audioEngineRef.current.fadeIn(0.22);
      }
    } else {
      if (audioEnabled) {
        audioEngineRef.current.fadeOut(0.12);
      }
    }
  }, [isMusicButtonVisible, audioEnabled]);

  const handleToggleAudio = useCallback(() => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = new BotanicalAmbientAudio();
    }
    const next = audioEngineRef.current.toggle();
    setAudioEnabled(next);
  }, []);

  const handleScrollUpdate = useCallback((unboundedDepth: number, velocity: number) => {
    setLoopDepth(unboundedDepth);
    audioEngineRef.current?.setScrollVelocity(velocity);
  }, []);

  const handleOpenInquiry = useCallback((subject?: string) => {
    setInquirySubject(subject);
    setGalleryOpen(false);
    setAboutOpen(false);
    setSelectedWork(null);
    setInquiryOpen(true);
  }, []);

  const handleOpenGalleryFromAbout = useCallback(() => {
    setAboutOpen(false);
    setGalleryMode(true);
  }, []);

  const handleSelectWorkFromGallery = useCallback((work: RegenerativeWork) => {
    setGalleryOpen(false);
    setSelectedWork(work);
  }, []);

  const handleViewGalleryClick = useCallback(() => {
    if (isGulping || galleryMode) return;
    setIsGulping(true);
    isGulpingRef.current = true;
  }, [isGulping, galleryMode]);

  const handleGulpComplete = useCallback(() => {
    setIsGulping(false);
    isGulpingRef.current = false;
    galleryCtaHoveredRef.current = false;
    setGalleryCtaHovered(false);
    setGalleryMode(true);
  }, []);

  const loopAngleDeg = Math.round(wrap01(loopDepth) * 360);

  return (
    <div
      className={`relative w-full overflow-x-clip text-[#EFEDE3] select-none transition-colors duration-500 ${
        galleryMode ? 'bg-[#000000]' : 'bg-[#020202]'
      }`}
      style={{ backgroundColor: galleryMode ? '#000000' : '#020202' }}
    >
      {/* Infinite 360-Degree Circular 3D Botanical Tunnel */}
      <BotanicalTunnelCanvas
        targetScrollRef={targetScrollRef}
        galleryCtaHoveredRef={galleryCtaHoveredRef}
        isGulpingRef={isGulpingRef}
        galleryMode={galleryMode}
        onScrollUpdate={handleScrollUpdate}
      />

      {/* Gravitational Particle Gulp Vortex: Music button gulps all particles into its center */}
      <ParticleGulpVortex
        active={isGulping}
        onComplete={handleGulpComplete}
        duration={980}
      />

      {/* React Bits Pro Glimmer Wrap Particle Field on Hero View My Gallery CTA Hover */}
      <div
        className="pointer-events-none fixed inset-0 z-[5]"
        style={{
          mixBlendMode: 'screen',
          transformOrigin: '50% calc(100% - 44px)',
          transition: isGulping
            ? 'transform 950ms cubic-bezier(0.5, 0, 0.75, 0), opacity 950ms ease-in'
            : 'opacity 300ms ease-out',
          transform: isGulping ? 'scale(0.01)' : 'scale(1)',
          opacity: galleryCtaHovered && !galleryMode ? (isGulping ? 0 : 1) : 0,
        }}
      >
        <GlimmerWrap
          colors={["#ffce00", "#ff5600"]}
          count={450}
          size={1}
          brightness={1.11}
          spread={1}
          hollow={0.3}
          perspective={0.7}
          centerX={0.5}
          centerY={0.5}
          speed={0.26}
          direction={"outward"}
          twist={0}
          turbulence={1.07}
          trail={0.11}
          glitter={0.18}
          twinkle={0.09}
          focus={0.62}
          aperture={0.45}
          backgroundColor={"#0A0A0A"}
          sizeVariance={0.52}
          glintSize={0.84}
          boost={7}
          parallax={1}
          waves
          intro
          paused={false}
        />
      </div>

      {/* Moving 35mm cinema film-grain atmospheric screen texture - only on rest hero section, hidden on hover & gallery */}
      <FilmGrainOverlay visible={!galleryMode && !galleryCtaHovered} />

      {/* Solid Matte Black Background for Gallery Mode (Strictly no gradients, no effects) */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 bg-[#000000] z-[4] transition-opacity duration-500 pointer-events-none ${
          galleryMode ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundColor: '#000000' }}
      />

      {/* Back Button in Gallery Mode (Top-Left Chevron, White -> Gold on hover) */}
      <div
        className={`fixed top-6 left-6 z-50 transition-opacity duration-300 ${
          galleryMode ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={handleCloseGallery}
          aria-label="Back to main view"
          title="Back"
          className="flex h-10 w-10 items-center justify-center text-white hover:text-[#ffd51c] transition-colors duration-300 cursor-pointer focus-visible:outline-none"
        >
          <ChevronLeft className="h-7 w-7 stroke-[2.5]" />
        </button>
      </div>

      {/* Hero & Gallery Scroll Track Container */}
      <div
        ref={galleryTrackRef}
        className={`relative w-full ${
          galleryMode ? 'min-h-[550vh]' : 'min-h-screen'
        }`}
      >
        <section
          className={`sticky top-0 h-screen w-full flex flex-col items-center justify-center px-6 text-center ${
            galleryMode ? 'z-20' : 'z-10'
          }`}
        >
        {/* Subtle radial contrast vignette - smoothly fades away in Gallery Mode */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[2] transition-opacity duration-500 ${
            galleryMode ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            background:
              'radial-gradient(ellipse 68% 54% at 50% 44%, rgba(2, 2, 2, 0.28) 0%, rgba(2, 2, 2, 0.04) 62%, rgba(2, 2, 2, 0.45) 100%)',
          }}
        />

        {/* 12-Card Scroll Gallery Grid Layer (Rendered at z-0 inside sticky stage behind the text) */}
        <GalleryGridCards progress={smoothGalleryProgress} active={galleryMode} />

        {/* Centered Typography: The h1 never unmounts or shifts spatial coordinates */}
        <div
          data-loop-depth={loopDepth.toFixed(3)}
          data-loop-angle={loopAngleDeg}
          data-audio-enabled={String(audioEnabled)}
          data-cta-hovered={String(galleryCtaHovered)}
          className="pointer-events-none relative z-10 flex max-w-3xl flex-col items-center"
        >
          <h1 className="font-editorial text-[clamp(2.4rem,5.4vw,4.7rem)] font-light leading-[1.09] tracking-[-0.01em] text-[#EFEDE3] text-shadow-hero [text-wrap:balance]">
            <span className="block">I shape things</span>
            <span className="block">
              that <em className="italic font-normal text-[#FFFFFF]">dont exists</em>
            </span>
          </h1>

          {/* Subtitle & Buttons: Fade out and slide down smoothly while maintaining layout dimensions so h1 does not shift */}
          <div
            className={`transition-all duration-500 ease-out flex flex-col items-center ${
              galleryMode
                ? 'opacity-0 pointer-events-none translate-y-4'
                : 'opacity-100 pointer-events-auto translate-y-0'
            }`}
          >
            <p className="mt-4 font-ui text-[16px] font-light tracking-[0.04em] text-[#EFEDE3]/82 text-shadow-hero">
              Visual storyteller <span className="mx-1.5 text-[#ffd51c]/90" aria-hidden="true">·</span> Digital Creator
            </p>

            {/* Primary View My Gallery CTA + Equal-sized secondary liquid-glass About me CTA */}
            <div className="mt-8 inline-flex flex-col items-stretch gap-3.5">
              <button
                type="button"
                onMouseEnter={() => {
                  galleryCtaHoveredRef.current = true;
                  setGalleryCtaHovered(true);
                }}
                onMouseLeave={() => {
                  galleryCtaHoveredRef.current = false;
                  setGalleryCtaHovered(false);
                }}
                onFocus={() => {
                  galleryCtaHoveredRef.current = true;
                  setGalleryCtaHovered(true);
                }}
                onBlur={() => {
                  galleryCtaHoveredRef.current = false;
                  setGalleryCtaHovered(false);
                }}
                onClick={handleViewGalleryClick}
                className="gallery-cta pointer-events-auto relative inline-flex h-[50px] w-full items-center justify-center rounded-full px-9 text-[15px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd51c]"
              >
                {/* Deep dark interior revealed as solid white fill fades out */}
                <span
                  aria-hidden="true"
                  className="gallery-cta-backdrop absolute inset-[1.5px] rounded-full bg-[#040404]/85"
                />
                {/* Rest-state solid crisp white pill fill */}
                <span
                  aria-hidden="true"
                  className="gallery-cta-fill absolute inset-0 rounded-full bg-[#FFFFFF]"
                />
                {/* Base white curved top & bottom border revealed during transition before gold sweep completes */}
                <span
                  aria-hidden="true"
                  className="gallery-cta-border-white absolute inset-0 rounded-full border-[2.5px] border-[#FFFFFF]"
                />
                {/* Gold top arc sweeping smoothly from right -> left */}
                <span
                  aria-hidden="true"
                  className="gallery-cta-gold-top absolute inset-0 rounded-full border-[2.5px] border-[#ffd51c]"
                />
                {/* Gold bottom arc sweeping smoothly from left -> right after top completes */}
                <span
                  aria-hidden="true"
                  className="gallery-cta-gold-bottom absolute inset-0 rounded-full border-[2.5px] border-[#ffd51c]"
                />
                <span className="gallery-cta-label relative z-10">
                  View My Gallery
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAboutOpen(true)}
                className="about-liquid-glass pointer-events-auto relative inline-flex h-[50px] w-full items-center justify-center overflow-hidden rounded-full border border-[#EFEDE3]/28 px-9 text-[15px] font-light tracking-[0.03em] text-[#EFEDE3]/95 transition-all duration-300 hover:border-[#ffd51c]/80 hover:text-[#ffd51c] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd51c]"
              >
                {/* Subtle upper curved specular liquid reflection */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-[1px] h-[42%] rounded-full bg-gradient-to-b from-white/18 to-transparent"
                />
                <span className="relative z-10">About me</span>
              </button>
            </div>
          </div>
        </div>
      </section>
      </div>

      {/* Yellow Contact Footer at the bottom of the View My Gallery scroll experience */}
      {galleryMode && (
        <div className="relative z-30 w-full bg-[#ffc200]">
          <ContactFooter
            onBackToTop={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}

      {/* Soundscape Waveform Icon Button (borderless, gold hover, kept playing with no border circles) */}
      <div
        className={`fixed inset-x-0 bottom-6 z-40 flex justify-center transition-all duration-300 ${
          isMusicButtonVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          disabled={!isMusicButtonVisible}
          tabIndex={isMusicButtonVisible ? 0 : -1}
          onClick={handleToggleAudio}
          aria-label={audioEnabled ? 'Mute nocturnal meadow soundscape' : 'Play nocturnal meadow soundscape'}
          aria-pressed={audioEnabled}
          className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 focus-visible:outline-none ${
            isMusicButtonVisible ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
          } ${
            isGulping || audioEnabled
              ? 'text-[#ffd51c]'
              : 'text-[#EFEDE3]/85 hover:text-[#ffd51c]'
          }`}
        >
          <span className="flex h-5 items-center gap-[3px] relative z-10" aria-hidden="true">
            <span
              className={`w-[2px] rounded-full bg-current origin-center transition-all duration-200 ${
                isGulping || audioEnabled ? 'h-3 animate-wave-1' : 'h-1.5'
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-current origin-center transition-all duration-200 ${
                isGulping || audioEnabled ? 'h-5 animate-wave-2' : 'h-3.5'
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-current origin-center transition-all duration-200 ${
                isGulping || audioEnabled ? 'h-4 animate-wave-3' : 'h-2.5'
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-current origin-center transition-all duration-200 ${
                isGulping || audioEnabled ? 'h-5 animate-wave-4' : 'h-3.5'
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-current origin-center transition-all duration-200 ${
                isGulping || audioEnabled ? 'h-3 animate-wave-5' : 'h-1.5'
              }`}
            />
          </span>
        </button>
      </div>

      {/* Curated Lumen Artspace Gallery Archive Modal */}
      <GalleryModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onSelectWork={handleSelectWorkFromGallery}
        onOpenInquiry={() => handleOpenInquiry(undefined)}
      />

      {/* About Me Instagram Profile Modal (Connected exclusively with About me button) */}
      <InstagramProfileSection
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onOpenGallery={handleOpenGalleryFromAbout}
        onOpenInquiry={handleOpenInquiry}
      />

      {/* Archival Work Detail Modal */}
      <WorkDetailModal
        work={selectedWork}
        onClose={() => setSelectedWork(null)}
        onInquireWork={(w) => handleOpenInquiry(`${w.title} (${w.accession})`)}
      />

      {/* Commission Inquiry Modal */}
      <InquiryModal
        open={inquiryOpen}
        initialSubject={inquirySubject}
        onClose={() => setInquiryOpen(false)}
      />
    </div>
  );
}
