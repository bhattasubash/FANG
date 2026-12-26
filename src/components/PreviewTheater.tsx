'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Layers,
  Maximize2,
  Minimize2,
  Printer,
  X,
} from 'lucide-react';
import { ASSETS, formatIssueStamp } from '@/lib/constants';
import { generateDeckleClipPath, generateSpread } from '@/lib/layout-engine';
import { playShuffleRustle, playXpClick } from '@/lib/foley';
import { getTemplate, getTemplatePalette, type BookSectionId } from '@/lib/zine-templates';
import type { ZineIssue } from '@/types/zine';
import { CropMark, RulerTicks, TapeStrip } from './PrintIcons';
import Zine3DPreview from './Zine3DPreview';
import ZineOverlayLayer, { PrintEffectOverlay, getPrintEffectFilter } from './ZineOverlayLayer';
import ZinePageRenderer from './ZinePageRenderer';

interface PreviewTheaterProps {
  issue: ZineIssue;
  open: boolean;
  initialSection?: BookSectionId;
  onClose: () => void;
  onOpenExport: () => void;
}

interface TheaterSlide {
  id: BookSectionId | 'classic';
  label: string;
  pagesLabel: string;
  isSpread: boolean;
}

const BOOKLET_SLIDES: TheaterSlide[] = [
  { id: 'cover', label: 'Cover', pagesLabel: 'Front', isSpread: false },
  { id: 'spread-1', label: '01–02', pagesLabel: 'Pages 1–2', isSpread: true },
  { id: 'spread-2', label: '03–04', pagesLabel: 'Pages 3–4', isSpread: true },
  { id: 'spread-3', label: '05–06', pagesLabel: 'Pages 5–6', isSpread: true },
  { id: 'back', label: 'Back', pagesLabel: 'Back Cover', isSpread: false },
];

const CLASSIC_SLIDES: TheaterSlide[] = [
  { id: 'classic', label: 'Sheet', pagesLabel: 'Single Sheet', isSpread: false },
];

export default function PreviewTheater({
  issue,
  open,
  initialSection = 'cover',
  onClose,
  onOpenExport,
}: PreviewTheaterProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isClassic = (issue.templateId ?? 'monster-crimson') === 'classic-collage';
  const slides = isClassic ? CLASSIC_SLIDES : BOOKLET_SLIDES;

  const initialIdx = useMemo(() => {
    if (isClassic) return 0;
    const found = slides.findIndex((s) => s.id === initialSection);
    return found >= 0 ? found : 0;
  }, [initialSection, isClassic, slides]);

  const [index, setIndex] = useState(initialIdx);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [viewKind, setViewKind] = useState<'2d' | '3d'>('2d');
  const [renderedCount, setRenderedCount] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const tpl = getTemplate(issue.templateId);
  const pal = getTemplatePalette(issue);
  const stampText = formatIssueStamp(issue.issueNumber, issue.dateLabel);
  const layout = useMemo(
    () => generateSpread(issue.drops, issue.layoutSeed, issue.chaos),
    [issue.drops, issue.layoutSeed, issue.chaos]
  );

  // Manage native top-layer <dialog> lifecycle
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setIndex(initialIdx);
      setDirection(1);
      dialog.showModal();

      const reduceMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduceMotion) {
        setRenderedCount(slides.length);
        setIsReady(true);
      } else {
        setRenderedCount(0);
        setIsReady(false);
        let step = 0;
        const timer = window.setInterval(() => {
          step += 1;
          setRenderedCount(Math.min(step, slides.length));
          if (step >= slides.length) {
            window.clearInterval(timer);
            window.setTimeout(() => setIsReady(true), 80);
          }
        }, 55);
        return () => window.clearInterval(timer);
      }
    } else if (!open && dialog.open) {
      if (document.fullscreenElement === dialog) {
        void document.exitFullscreen().catch(() => {});
      }
      dialog.close();
    }
  }, [open, initialIdx, slides.length]);

  // Safari fallback for closedby="any" light dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) {
        dialog.close();
      }
    };
    dialog.addEventListener('click', handleBackdropClick);
    return () => dialog.removeEventListener('click', handleBackdropClick);
  }, []);

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const goTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIdx));
    if (clamped === index) return;
    setDirection(clamped > index ? 1 : -1);
    setIndex(clamped);
    playShuffleRustle();
  };

  const toggleFullscreen = async () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    playXpClick();
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await dialog.requestFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in some embedded webviews
    }
  };

  // Keyboard navigation while open
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        if (index < slides.length - 1) {
          setDirection(1);
          setIndex((i) => Math.min(slides.length - 1, i + 1));
          playShuffleRustle();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (index > 0) {
          setDirection(-1);
          setIndex((i) => Math.max(0, i - 1));
          playShuffleRustle();
        }
      } else if (e.key === 'f' || e.key === 'F') {
        void toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, index, slides.length]);

  const activeSlide = slides[index] ?? slides[0];
  const progressPct = ((index + 1) / slides.length) * 100;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-label={`Preview ${issue.title || tpl.name}`}
      onClose={onClose}
      className="fang-theater-dialog"
    >
      <div
        className="relative flex h-dvh w-screen flex-col justify-between overflow-hidden text-[#F4F0E8]"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, #1d1a18 0%, #0d0c0b 58%, #070606 100%)',
        }}
      >
        {/* Top Theater Bar */}
        <header className="relative z-20 flex h-14 shrink-0 items-center justify-between px-4 sm:px-6">
          <div className="min-w-0 flex-1 pr-3">
            <p className="truncate font-serif text-lg leading-none text-[#F4F0E8]">
              {issue.title || tpl.name}
            </p>
            <p className="mt-0.5 truncate font-mono text-[10px] tracking-[0.16em] text-[#A8A196] uppercase">
              {tpl.name} · {stampText}
            </p>
          </div>

          {/* Center Pagination Pill */}
          <div className="flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-black/55 px-1.5 py-1 backdrop-blur-md">
            <button
              type="button"
              aria-label="Previous spread"
              disabled={index === 0}
              onClick={() => goTo(index - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#FF4D00] transition hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[54px] text-center font-mono text-[11px] font-bold tracking-wider text-[#F4F0E8]">
              {index + 1} / {slides.length}
            </span>
            <button
              type="button"
              aria-label="Next spread"
              disabled={index === slides.length - 1}
              onClick={() => goTo(index + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#FF4D00] transition hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Right Actions */}
          <div className="flex flex-1 items-center justify-end gap-2">
            {!isClassic && (
              <div
                className="flex items-center rounded-full border border-white/15 bg-black/55 p-0.5 backdrop-blur-md"
                role="tablist"
                aria-label="Preview mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewKind === '2d'}
                  onClick={() => {
                    playXpClick();
                    setViewKind('2d');
                  }}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                    viewKind === '2d'
                      ? 'bg-[#FF4D00] text-white'
                      : 'text-[#CFC8BC] hover:text-white'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  2D
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewKind === '3d'}
                  onClick={() => {
                    playXpClick();
                    setViewKind('3d');
                  }}
                  className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                    viewKind === '3d'
                      ? 'bg-[#FF4D00] text-white'
                      : 'text-[#CFC8BC] hover:text-white'
                  }`}
                >
                  <Box className="h-3 w-3" />
                  3D Book
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                playXpClick();
                onClose();
                onOpenExport();
              }}
              className="hidden items-center gap-1.5 rounded-[4px] border border-[#FF4D00]/70 bg-[#FF4D00] px-2.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-white transition hover:bg-[#ff5f1a] sm:flex"
            >
              <Printer className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              type="button"
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'}
              onClick={() => void toggleFullscreen()}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/45 text-[#E8E1D3] transition hover:border-white/35 hover:bg-white/10"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              aria-label="Close preview"
              title="Close preview (Esc)"
              onClick={() => {
                playXpClick();
                onClose();
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main Spread Stage */}
        <main className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-3 sm:px-14">
          {!isReady && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-[80] flex flex-col items-center justify-center gap-3 bg-[#0b0a09]"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E8E1D3]">
                Rendering proof… · {renderedCount} / {slides.length} {slides.length === 1 ? 'sheet' : 'pages'}
              </span>
              <div className="h-[2px] w-48 overflow-hidden bg-white/15">
                <div
                  className="h-full bg-[#FF4D00] transition-all duration-100"
                  style={{ width: `${(renderedCount / slides.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Side Hit Buttons */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous page"
                disabled={index === 0}
                onClick={() => goTo(index - 1)}
                className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-[#F4F0E8] backdrop-blur-sm transition hover:border-[#FF4D00] hover:text-[#FF4D00] disabled:opacity-15 sm:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next page"
                disabled={index === slides.length - 1}
                onClick={() => goTo(index + 1)}
                className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-[#F4F0E8] backdrop-blur-sm transition hover:border-[#FF4D00] hover:text-[#FF4D00] disabled:opacity-15 sm:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {viewKind === '3d' && !isClassic ? (
            <div className="h-full w-full">
              <Zine3DPreview
                issue={issue}
                spreadIndex={index}
                onSpreadChange={(next) => goTo(next)}
              />
            </div>
          ) : (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeSlide.id}
              custom={direction}
              initial={{ opacity: 0, x: direction * 28, scale: 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction * -28, scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className={`relative isolate overflow-hidden bg-white shadow-[0_32px_90px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.08)] ${
                activeSlide.isSpread
                  ? 'aspect-[8/5] max-h-[min(74dvh,640px)] w-[min(92vw,1020px)]'
                  : 'aspect-[4/5] h-[min(74dvh,660px)] w-auto max-w-[92vw]'
              }`}
            >
              {isClassic ? (
                <div
                  className="relative h-full w-full"
                  style={{
                    backgroundColor:
                      issue.preset === 'minimal_print'
                        ? '#F7F4EE'
                        : issue.preset === 'cut_and_tape'
                          ? '#EFE9DC'
                          : '#F4F0E8',
                    filter:
                      getPrintEffectFilter(issue.printEffect) !== 'none'
                        ? getPrintEffectFilter(issue.printEffect)
                        : undefined,
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[1]"
                    style={{
                      backgroundImage: `url(${ASSETS.textures[issue.texture]})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      mixBlendMode: issue.texture === 'wrinkled' ? 'soft-light' : 'multiply',
                      opacity: issue.texture === 'wrinkled' ? 0.56 : 0.22,
                    }}
                  />
                  <RulerTicks orientation="horizontal" className="pointer-events-none absolute inset-x-0 top-0 z-[5]" />
                  <RulerTicks orientation="vertical" className="pointer-events-none absolute inset-y-0 left-0 z-[5]" />
                  <CropMark className="pointer-events-none absolute left-2 top-2 z-[5]" />
                  <CropMark className="pointer-events-none absolute right-2 top-2 z-[5]" />
                  <CropMark className="pointer-events-none absolute bottom-2 left-2 z-[5]" />
                  <CropMark className="pointer-events-none absolute bottom-2 right-2 z-[5]" />
                  <div className="pointer-events-none absolute left-6 top-5 z-[4] max-w-[70%]">
                    <h2 className="font-serif text-[2.2rem] leading-[0.95] text-[#1a1a1a]">
                      {issue.title || `Issue #${String(issue.issueNumber).padStart(2, '0')}`}
                    </h2>
                    <div className="mt-1.5 h-[3px] w-12" style={{ backgroundColor: pal.accent }} />
                  </div>
                  <img
                    src={ASSETS.logos.seal}
                    alt=""
                    className="fang-ink-mark pointer-events-none absolute right-4 top-4 z-[4] h-14 w-14 rotate-12 opacity-75"
                  />
                  <div className="absolute inset-x-0 bottom-[6%] top-[10%] z-10">
                    {layout.placements.map((placement) => {
                      const drop = issue.drops.find((d) => d.id === placement.dropId);
                      if (!drop) return null;
                      const isCutTape = issue.preset === 'cut_and_tape';
                      const isMinimal = issue.preset === 'minimal_print';
                      const clipPath = isCutTape
                        ? generateDeckleClipPath(placement.deckleSeed, 1.8)
                        : undefined;
                      return (
                        <div
                          key={drop.id}
                          style={{
                            left: `${placement.xPct}%`,
                            top: `${placement.yPct}%`,
                            width: `${placement.widthPct}%`,
                            zIndex: 10 + placement.zIndex,
                            transform: `translate(-50%, -50%) rotate(${placement.rotation}deg) scale(${placement.scale})`,
                          }}
                          className="absolute"
                        >
                          {!isMinimal &&
                            placement.tapes.map((tape, tIdx) => (
                              <TapeStrip
                                key={`${drop.id}-pt-${tIdx}`}
                                variant={tape.variant}
                                className={`absolute z-30 ${
                                  tape.anchor === 'top-left'
                                    ? 'left-1 -top-3.5'
                                    : tape.anchor === 'top-right'
                                      ? 'right-1 -top-3.5'
                                      : 'left-1/2 -top-4 -translate-x-1/2'
                                }`}
                                style={{
                                  width: `${tape.widthPct}%`,
                                  transform: `rotate(${tape.rotation}deg)`,
                                }}
                              />
                            ))}
                          <div
                            style={{ clipPath }}
                            className="block w-full border border-[#1a1a1a]/20 bg-[#faf7f1] p-1.5 pb-4 shadow-[3px_5px_0_rgba(26,26,26,0.18)]"
                          >
                            <div
                              className="w-full overflow-hidden bg-[#e8e1d3]"
                              style={{ aspectRatio: String(placement.aspectRatio) }}
                            >
                              <img
                                src={drop.imageData}
                                alt=""
                                className="fang-photo-print h-full w-full object-cover"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="pointer-events-none absolute bottom-3 left-8 right-8 z-[45] flex justify-between font-mono text-[9px] text-[#1a1a1a]/75">
                    <span>{stampText}</span>
                    <span>FANG</span>
                  </div>
                  <PrintEffectOverlay effect={issue.printEffect} accentColor={pal.accent} />
                  <ZineOverlayLayer
                    overlays={(issue.overlays ?? []).filter((o) => o.section === 'classic')}
                    drawingDataUrl={issue.drawings?.classic}
                    interactive={false}
                  />
                </div>
              ) : (
                <ZinePageRenderer
                  issue={issue}
                  section={activeSlide.id as BookSectionId}
                  interactive={false}
                />
              )}
            </motion.div>
          </AnimatePresence>
          )}
        </main>

        {/* Bottom Reading Strip + Progress Bar */}
        <footer className="relative z-20 shrink-0">
          <div className="flex items-center justify-center gap-1.5 px-4 pb-3">
            {slides.map((s, idx) => {
              const active = idx === index;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider transition ${
                    active
                      ? 'border-[#FF4D00] bg-[#FF4D00]/20 text-white'
                      : 'border-white/15 bg-black/40 text-[#B8B1A6] hover:border-white/35 hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
            <span className="ml-2 hidden font-mono text-[10px] text-[#8C857B] sm:inline">
              ← → keys · F fullscreen · Esc close
            </span>
          </div>
          <div className="h-[3px] w-full bg-white/10">
            <motion.div
              className="h-full bg-[#FF4D00]"
              animate={{ width: `${progressPct}%` }}
              transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            />
          </div>
        </footer>
      </div>
    </dialog>
  );
}
