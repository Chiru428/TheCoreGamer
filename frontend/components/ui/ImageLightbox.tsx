'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

/** The minimum an image needs to be shown in the lightbox (a game screenshot satisfies this). */
export interface LightboxImage {
  id: string;
  imageUrl: string;
  /** Plain text, or "Caption | Credit: Someone" to show the credit dimmed after the caption */
  caption?: string | null;
  User?: { displayName: string } | null;
}

/* Full-viewport image viewer, rendered via a portal into document.body.
   Shared by the game media tab and by article image galleries.
   Navigation wraps around, the thumbnail strip scrolls with the mouse wheel or by dragging. */
export default function ImageLightbox({
  screenshots,
  index,
  onClose,
  onNavigate,
}: {
  screenshots: LightboxImage[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const activeThumbRef = useRef<HTMLButtonElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 });
  const hasStrip = screenshots.length > 1;
  const current = screenshots[index];
  // Wrap around: last → first, first → last
  const prevIndex = (index - 1 + screenshots.length) % screenshots.length;
  const nextIndex = (index + 1) % screenshots.length;
  // Largest 16:9 box that fits the viewport (leaves room for counter, caption and thumbnails)
  const boxMaxWidth = 'min(94vw, calc((100vh - 280px) * 16 / 9))';

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && screenshots.length > 1) onNavigate(prevIndex);
      else if (e.key === 'ArrowRight' && screenshots.length > 1) onNavigate(nextIndex);
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [index, prevIndex, nextIndex, screenshots.length, onClose, onNavigate]);

  useEffect(() => {
    activeThumbRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [index]);

  // Mouse wheel scrolls the thumbnail strip sideways. Registered natively (non-passive)
  // so we can stop the wheel from scrolling the page behind the lightbox.
  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      e.preventDefault();
      el.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [hasStrip]);

  // Click-and-drag scrolling for the thumbnail strip
  const onStripMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stripRef.current;
    if (!el || e.button !== 0) return;
    drag.current = { active: true, moved: false, startX: e.clientX, startScroll: el.scrollLeft };
  };
  const onStripMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = stripRef.current;
    if (!d.active || !el) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 5) d.moved = true;
    if (d.moved) el.scrollLeft = d.startScroll - dx;
  };
  const endStripDrag = () => { drag.current.active = false; };

  if (!current) return null;

  return createPortal(
    <>
      <style>{`
        @keyframes lb-scale-in {
          from { opacity: 0; transform: scale(0.96) translateY(6px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
      <div
        className="fixed inset-0 z-9999 flex flex-col items-center justify-center bg-black py-4 md:p-8"
        onClick={onClose}
      >
        <button
          className="absolute top-6 right-6 z-110 p-3 bg-white/10 hover:bg-red-600 text-white rounded-full transition-all duration-300 hover:scale-110 active:scale-95 backdrop-blur-md border border-white/10 shadow-2xl"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close lightbox"
        >
          <X size={28} />
        </button>

        {/* Mobile Nav */}
        <div className="flex md:hidden w-full justify-between items-center mb-4 px-4 z-110">
          {screenshots.length > 1 ? (
            <button
              className="p-2 bg-white/10 hover:bg-[#00A5E0] text-white rounded-full transition-all border border-white/20 shadow-lg"
              onClick={(e) => { e.stopPropagation(); onNavigate(prevIndex); }}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          ) : ( <div className="w-10" /> )}
          
          {screenshots.length > 1 && (
            <span className="text-white/80 text-sm font-medium tracking-wide">
              {index + 1} of {screenshots.length}
            </span>
          )}

          {screenshots.length > 1 ? (
            <button
              className="p-2 bg-white/10 hover:bg-[#00A5E0] text-white rounded-full transition-all border border-white/20 shadow-lg"
              onClick={(e) => { e.stopPropagation(); onNavigate(nextIndex); }}
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          ) : ( <div className="w-10" /> )}
        </div>

        {/* Desktop Title & Index */}
        <div className="hidden md:block w-full mb-3 text-center z-110 pointer-events-none" style={{ maxWidth: boxMaxWidth }}>
          {screenshots.length > 1 && (
            <p className="text-white/70 text-sm mt-1 font-medium tracking-wide">
              {index + 1} of {screenshots.length}
            </p>
          )}
        </div>

        <div className="relative w-full mb-4 flex items-center justify-center" style={{ maxWidth: boxMaxWidth }}>
          {screenshots.length > 1 && (
            <button
              className="hidden md:block absolute left-3 top-1/2 -translate-y-1/2 z-110 p-3 bg-white/10 hover:bg-[#00A5E0] text-white rounded-full transition-all backdrop-blur-md opacity-70 hover:opacity-100 hover:scale-110 border border-white/20 shadow-lg"
              onClick={(e) => { e.stopPropagation(); onNavigate(prevIndex); }}
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          <div
            className="w-full flex flex-col bg-[#0e121a] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: 'lb-scale-in 0.18s ease both' }}
          >
            <div className="relative w-full" style={{ aspectRatio: '16 / 9', background: '#04060a' }}>
              <Image
                src={current.imageUrl}
                alt={current.caption || 'Screenshot'}
                fill
                unoptimized
                priority
                className="object-contain"
                sizes="100vw"
              />
            </div>
            
            {/* Footer */}
            <div className="flex items-center justify-between gap-4 flex-wrap p-3 md:p-4 border-t border-white/10 bg-black/40">
               <div className="min-w-0">
                {current.caption && (
                  <p className="truncate text-white text-sm font-medium">
                    {current.caption.includes(' | Credit: ') ? (
                      <>
                        {current.caption.split(' | Credit: ')[0]}
                        <span className="text-white/50">
                          {' | Credit: '}{current.caption.split(' | Credit: ')[1]}
                        </span>
                      </>
                    ) : (
                      current.caption
                    )}
                  </p>
                )}
                {current.User && <p className="text-white/50 text-xs mt-0.5">by {current.User.displayName}</p>}
              </div>
            </div>
          </div>

          {screenshots.length > 1 && (
            <button
              className="hidden md:block absolute right-3 top-1/2 -translate-y-1/2 z-110 p-3 bg-white/10 hover:bg-[#00A5E0] text-white rounded-full transition-all backdrop-blur-md opacity-70 hover:opacity-100 hover:scale-110 border border-white/20 shadow-lg"
              onClick={(e) => { e.stopPropagation(); onNavigate(nextIndex); }}
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}
        </div>

        {screenshots.length > 1 && (
          <div
            ref={stripRef}
            className="flex gap-3 overflow-x-auto w-full py-2 select-none cursor-grab active:cursor-grabbing scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent px-4 md:px-0"
            style={{ maxWidth: boxMaxWidth }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={onStripMouseDown}
            onMouseMove={onStripMouseMove}
            onMouseUp={endStripDrag}
            onMouseLeave={endStripDrag}
          >
            {screenshots.map((s, i) => (
              <button
                key={s.id}
                ref={i === index ? activeThumbRef : undefined}
                onClick={() => {
                  // A drag that ended on a thumbnail shouldn't also select it
                  if (drag.current.moved) { drag.current.moved = false; return; }
                  onNavigate(i);
                }}
                className={`relative shrink-0 w-32 md:w-40 aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                  i === index ? 'border-accent scale-105 opacity-100 z-10' : 'border-transparent opacity-40 hover:opacity-100'
                }`}
              >
                <Image src={s.imageUrl} alt={s.caption || 'Thumbnail'} fill unoptimized draggable={false} className="object-cover" sizes="160px" />
              </button>
            ))}
          </div>
        )}
      </div>
    </>,
    document.body
  );
}
