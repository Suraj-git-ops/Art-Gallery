import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { RegenerativeWork } from '../data/chapters';

interface WorkDetailModalProps {
  work: RegenerativeWork | null;
  onClose: () => void;
  onInquireWork: (work: RegenerativeWork) => void;
}

export function WorkDetailModal({ work, onClose, onInquireWork }: WorkDetailModalProps) {
  useEffect(() => {
    if (!work) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [work, onClose]);

  if (!work) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="work-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020202]/88 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-[#EFEDE3]/18 bg-[#090909] p-6 sm:p-10 text-[#EFEDE3]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EFEDE3]/12 pb-6">
          <div>
            <p className="text-xs font-light tracking-[0.14em] text-[#ffd51c] tabular-nums">
              {work.accession} · {work.category} · {work.year}
            </p>
            <h2
              id="work-modal-title"
              className="mt-2 font-editorial text-3xl sm:text-4xl font-light tracking-[0.01em] text-[#EFEDE3]"
            >
              {work.title}
            </h2>
            <p className="mt-1 font-editorial text-lg italic text-[#EFEDE3]/70">
              {work.italicSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close work archive view"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EFEDE3]/18 text-[#EFEDE3]/75 transition-colors hover:border-[#ffd51c] hover:text-[#EFEDE3] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd51c]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Curatorial summary */}
        <p className="mt-6 text-[15px] font-light leading-[1.75] text-[#EFEDE3]/82">
          {work.summary}
        </p>

        {/* Botanical chromatic study */}
        <div className="mt-6 flex items-center gap-3 text-xs text-[#EFEDE3]/55">
          <span>Habitat Palette</span>
          <span aria-hidden="true">·</span>
          <div className="flex items-center gap-2">
            {work.paletteSwatches.map((hex) => (
              <span
                key={hex}
                className="h-3.5 w-3.5 rounded-full border border-[#EFEDE3]/20"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>
        </div>

        {/* Museum accession definition grid */}
        <dl className="mt-7 grid grid-cols-1 gap-4 border-t border-[#EFEDE3]/12 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-[11px] tracking-[0.1em] text-[#EFEDE3]/45">Location</dt>
            <dd className="mt-1 text-sm font-light text-[#EFEDE3]">{work.location}</dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-[0.1em] text-[#EFEDE3]/45">Spatial Scale</dt>
            <dd className="mt-1 text-sm font-light text-[#EFEDE3] tabular-nums">{work.scale}</dd>
          </div>
          <div className="sm:col-span-2 border-t border-[#EFEDE3]/8 pt-4">
            <dt className="text-[11px] tracking-[0.1em] text-[#EFEDE3]/45">Materials &amp; Medium</dt>
            <dd className="mt-1 text-sm font-light text-[#EFEDE3]/85">{work.materials}</dd>
          </div>
          <div className="sm:col-span-2 border-t border-[#EFEDE3]/8 pt-4">
            <dt className="text-[11px] tracking-[0.1em] text-[#ffd51c]">Measured Ecological Outcome</dt>
            <dd className="mt-1 text-sm font-light text-[#EFEDE3] tabular-nums">{work.ecologicalImpact}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFEDE3]/12 pt-6">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-light tracking-[0.06em] text-[#EFEDE3]/60 transition-colors hover:text-[#EFEDE3] cursor-pointer"
          >
            Return to Corridor
          </button>
          <button
            type="button"
            onClick={() => onInquireWork(work)}
            className="inline-flex items-center gap-2 rounded-full border border-[#ffd51c]/65 bg-[#ffd51c]/12 px-6 py-2.5 text-xs font-light tracking-[0.06em] text-[#EFEDE3] transition-colors hover:bg-[#ffd51c] hover:text-[#020202] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd51c]"
          >
            <span>Request Dossier</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
