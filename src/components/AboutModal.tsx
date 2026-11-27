import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
  onOpenGallery: () => void;
  onOpenInquiry: () => void;
}

const PRACTICE_PILLARS = [
  {
    index: '01',
    title: 'Spatial Ecology',
    detail:
      'Real-time WebGL ecosystems and depth-driven installations that translate living botanical rhythms into tactile digital environments.',
  },
  {
    index: '02',
    title: 'Editorial Direction',
    detail:
      'Quiet museum-grade typography, archival pacing, and luminous nocturnal color systems crafted for cultural institutions and design studios.',
  },
  {
    index: '03',
    title: 'Generative Sound & Motion',
    detail:
      'Procedural soundscapes and responsive physics that reward slow exploration and preserve emotional stillness on screen.',
  },
] as const;

export function AboutModal({
  open,
  onClose,
  onOpenGallery,
  onOpenInquiry,
}: AboutModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#020202]/90 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto border border-[#EFEDE3]/16 bg-[#080808] p-6 sm:p-10 text-[#EFEDE3]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-6 border-b border-[#EFEDE3]/12 pb-6">
          <div>
            <p className="text-[11px] font-light tracking-[0.14em] text-[#ffd51c]">
              Lumen Botanical · Studio Practice
            </p>
            <h2
              id="about-modal-title"
              className="mt-2 font-editorial text-3xl sm:text-5xl font-light leading-[1.08] text-[#EFEDE3]"
            >
              Crafting <em className="italic">living</em> digital atmospheres
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close about me"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EFEDE3]/18 text-[#EFEDE3]/75 transition-colors hover:border-[#ffd51c] hover:text-[#EFEDE3] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd51c]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Practice Statement */}
        <div className="mt-7 space-y-4 text-sm sm:text-[15px] font-light leading-relaxed text-[#EFEDE3]/78">
          <p>
            Independent creative technologist and spatial designer working at the intersection of
            botanical observation, real-time 3D craft, and regenerative storytelling. Each piece is
            built to feel less like a webpage and more like stepping into a quiet nocturnal
            pavilion.
          </p>
          <p className="text-[#EFEDE3]/62">
            Collaborating with museums, ecological initiatives, and forward-thinking creative
            directors across Kyoto, Oslo, and Zurich to shape bespoke interactive archives and
            sensory web experiences.
          </p>
        </div>

        {/* Practice Pillars */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#EFEDE3]/12 pt-7 sm:grid-cols-3">
          {PRACTICE_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="border border-[#EFEDE3]/12 bg-[#0C0C0C] p-5"
            >
              <span className="text-[11px] font-light tracking-[0.12em] text-[#ffd51c] tabular-nums">
                {pillar.index}
              </span>
              <h3 className="mt-2.5 font-editorial text-xl font-light text-[#EFEDE3]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-xs font-light leading-relaxed text-[#EFEDE3]/68">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFEDE3]/12 pt-6">
          <button
            type="button"
            onClick={onOpenGallery}
            className="inline-flex items-center gap-1.5 text-xs font-light tracking-[0.06em] text-[#EFEDE3]/75 transition-colors hover:text-[#ffd51c] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd51c]"
          >
            <span>Explore curated gallery</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onOpenInquiry}
            className="rounded-full border border-[#EFEDE3]/28 px-6 py-2.5 text-xs font-light tracking-[0.06em] text-[#EFEDE3] transition-colors hover:border-[#ffd51c] hover:text-[#ffd51c] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd51c]"
          >
            Commission Inquiry
          </button>
        </div>
      </div>
    </div>
  );
}
