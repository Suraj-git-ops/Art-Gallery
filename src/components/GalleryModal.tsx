import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { REGENERATIVE_WORKS, type RegenerativeWork } from '../data/chapters';

interface GalleryModalProps {
  open: boolean;
  onClose: () => void;
  onSelectWork: (work: RegenerativeWork) => void;
  onOpenInquiry: () => void;
}

export function GalleryModal({
  open,
  onClose,
  onSelectWork,
  onOpenInquiry,
}: GalleryModalProps) {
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
      aria-labelledby="gallery-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#020202]/90 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-5xl overflow-y-auto border border-[#EFEDE3]/16 bg-[#080808] p-6 sm:p-10 text-[#EFEDE3]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-6 border-b border-[#EFEDE3]/12 pb-6">
          <div>
            <p className="text-[11px] font-light tracking-[0.14em] text-[#ffd51c]">
              Lumen Botanical · Curated Archive
            </p>
            <h2
              id="gallery-modal-title"
              className="mt-2 font-editorial text-3xl sm:text-5xl font-light leading-[1.08] text-[#EFEDE3]"
            >
              Impressions of <em className="italic">regenerative</em> craft
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery archive"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EFEDE3]/18 text-[#EFEDE3]/75 transition-colors hover:border-[#ffd51c] hover:text-[#EFEDE3] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd51c]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Curated Works Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {REGENERATIVE_WORKS.map((work) => (
            <button
              key={work.id}
              type="button"
              onClick={() => onSelectWork(work)}
              className="group flex flex-col justify-between border border-[#EFEDE3]/14 bg-[#0C0C0C] p-6 text-left transition-colors duration-200 hover:border-[#ffd51c]/75 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd51c]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-light tracking-[0.08em] text-[#EFEDE3]/50 tabular-nums">
                  <span>{work.accession}</span>
                  <span>{work.year}</span>
                </div>

                {/* Habitat Chromatic Strip */}
                <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
                  {work.paletteSwatches.map((hex) => (
                    <span
                      key={hex}
                      className="h-1.5 flex-1"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>

                <h3 className="mt-5 font-editorial text-2xl font-light text-[#EFEDE3] transition-colors group-hover:text-[#ffd51c]">
                  {work.title}
                </h3>
                <p className="mt-1 font-editorial text-sm italic text-[#EFEDE3]/65">
                  {work.italicSubtitle}
                </p>
                <p className="mt-3 text-xs font-light leading-relaxed text-[#EFEDE3]/72">
                  {work.summary}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#EFEDE3]/10 pt-4 text-xs font-light tracking-[0.05em] text-[#EFEDE3]/80 group-hover:text-[#ffd51c]">
                <span>{work.location}</span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  <span>View Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Quiet Footer Action */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFEDE3]/12 pt-6">
          <p className="text-xs font-light tracking-[0.04em] text-[#EFEDE3]/50">
            Kyoto · Oslo · Zurich — Available for museum and spatial ecology commissions
          </p>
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
