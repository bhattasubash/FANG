'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MousePointer2, Plus, Trash2, X } from 'lucide-react';
import {
  INK_SWATCHES,
  SHAPE_LIBRARY,
  STAMP_LIBRARY,
  STICKER_LIBRARY,
  TAPE_LIBRARY,
  type ElementCategory,
  type LibraryItem,
} from '@/lib/element-library';
import { playXpClick } from '@/lib/foley';
import { LibraryItemVisual } from './ZineOverlayLayer';
import type { DrawToolMode } from './DrawingCanvasLayer';

export type DockToolMode = 'select' | DrawToolMode;

interface StudioDockProps {
  activeMode: DockToolMode;
  onModeChange: (mode: DockToolMode) => void;
  drawColor: string;
  onDrawColorChange: (color: string) => void;
  drawSize: number;
  onDrawSizeChange: (size: number) => void;
  hasDrawing: boolean;
  onClearDrawing: () => void;
  onAddItem: (item: LibraryItem, color?: string) => void;
  compact?: boolean;
}

/** Tactile illustrated chisel-tip marker poking above the dock rim. */
function MarkerIllo({ color, active }: { color: string; active: boolean }) {
  return (
    <svg
      viewBox="0 0 36 52"
      className={`h-11 w-7 transition-transform duration-150 ${active ? '-translate-y-2 scale-105' : 'group-hover:-translate-y-1'}`}
      aria-hidden="true"
    >
      <polygon points="12,10 24,4 24,18 12,18" fill={color} stroke="#1A1A1A" strokeWidth="1.5" />
      <rect x="8" y="18" width="20" height="34" rx="2" fill="#EAE4D7" stroke="#1A1A1A" strokeWidth="1.5" />
      <rect x="8" y="25" width="20" height="7" fill={color} opacity="0.92" />
      <line x1="12" y1="38" x2="24" y2="38" stroke="#1A1A1A" strokeOpacity="0.35" strokeWidth="1.2" />
    </svg>
  );
}

/** Tactile illustrated fountain pen nib poking above the dock rim. */
function PenIllo({ color, active }: { color: string; active: boolean }) {
  return (
    <svg
      viewBox="0 0 36 52"
      className={`h-11 w-7 transition-transform duration-150 ${active ? '-translate-y-2 scale-105' : 'group-hover:-translate-y-1'}`}
      aria-hidden="true"
    >
      <path d="M18 3 L27 20 L22 28 L14 28 L9 20 Z" fill="#C9C5BD" stroke="#1A1A1A" strokeWidth="1.5" />
      <line x1="18" y1="3" x2="18" y2="17" stroke="#1A1A1A" strokeWidth="1.4" />
      <circle cx="18" cy="18" r="2" fill="#1A1A1A" />
      <rect x="11" y="28" width="14" height="24" rx="1.5" fill={color} stroke="#1A1A1A" strokeWidth="1.5" />
    </svg>
  );
}

/** Tactile illustrated rubber block eraser. */
function EraserIllo({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 38 52"
      className={`h-11 w-7 transition-transform duration-150 ${active ? '-translate-y-2 scale-105' : 'group-hover:-translate-y-1'}`}
      aria-hidden="true"
    >
      <rect x="5" y="10" width="28" height="40" rx="4" fill="#E39D8E" stroke="#1A1A1A" strokeWidth="1.5" />
      <rect x="5" y="34" width="28" height="16" rx="2" fill="#F4F0E8" stroke="#1A1A1A" strokeWidth="1.5" />
      <line x1="10" y1="42" x2="28" y2="42" stroke="#1A1A1A" strokeOpacity="0.3" strokeWidth="1.4" />
    </svg>
  );
}

const POPOVER_TITLES: Record<ElementCategory, string> = {
  tape: 'Tape Strips',
  stamps: 'Rubber Stamps',
  stickers: 'Stickers & Marks',
  shapes: 'Shapes',
};

const POPOVER_ITEMS: Record<ElementCategory, LibraryItem[]> = {
  tape: TAPE_LIBRARY,
  stamps: STAMP_LIBRARY,
  stickers: STICKER_LIBRARY,
  shapes: SHAPE_LIBRARY,
};

export default function StudioDock({
  activeMode,
  onModeChange,
  drawColor,
  onDrawColorChange,
  drawSize,
  onDrawSizeChange,
  hasDrawing,
  onClearDrawing,
  onAddItem,
}: StudioDockProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [openCategory, setOpenCategory] = useState<ElementCategory | null>(null);
  const [shapeColor, setShapeColor] = useState<string>('#FF4D00');

  const isDrawing = activeMode === 'marker' || activeMode === 'pen' || activeMode === 'eraser';

  const scrollDock = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleSelectDrawTool = (mode: DrawToolMode) => {
    playXpClick();
    setOpenCategory(null);
    onModeChange(activeMode === mode ? 'select' : mode);
  };

  const handleToggleCategory = (cat: ElementCategory) => {
    playXpClick();
    onModeChange('select');
    setOpenCategory((prev) => (prev === cat ? null : cat));
  };

  const handlePickItem = (item: LibraryItem) => {
    playXpClick();
    const tint =
      item.kind === 'shape' || item.kind === 'stamp'
        ? shapeColor
        : undefined;
    onAddItem(item, tint);
    setOpenCategory(null);
  };

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-2.5 z-40 flex flex-col items-center gap-2 px-2 sm:px-4"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpenCategory(null);
          onModeChange('select');
        }
      }}
    >
      {/* Floating Popover Pill (Draw Tool Slider OR Library Category Browser) */}
      <AnimatePresence mode="wait">
        {isDrawing && (
          <motion.div
            key={`draw-pill-${activeMode}`}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="pointer-events-auto flex max-w-full flex-wrap items-center gap-2.5 rounded-[12px] border border-[#1A1A1A]/25 bg-[#F6F1E7]/95 px-3.5 py-2 text-[#1A1A1A] shadow-[0_10px_28px_rgba(20,18,16,0.28)] backdrop-blur-md"
          >
            <label className="flex items-center gap-2">
              <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#5C574E]">
                {activeMode === 'eraser' ? 'Radius' : 'Size'}
              </span>
              <input
                type="range"
                min={activeMode === 'pen' ? 2 : 6}
                max={activeMode === 'eraser' ? 42 : 30}
                value={drawSize}
                onChange={(e) => onDrawSizeChange(Number(e.target.value))}
                className="h-1.5 w-24 cursor-pointer accent-[#FF4D00]"
              />
              <span className="w-6 text-right font-mono text-[10.5px] font-bold">
                {drawSize}
              </span>
            </label>

            {activeMode !== 'eraser' && (
              <>
                <span className="h-4 w-px bg-[#1A1A1A]/15" />
                <div className="flex items-center gap-1" role="group" aria-label="Ink color">
                  {INK_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Color ${c}`}
                      aria-pressed={drawColor === c}
                      onClick={() => {
                        playXpClick();
                        onDrawColorChange(c);
                      }}
                      className={`h-5 w-5 rounded-full border transition ${
                        drawColor === c
                          ? 'scale-110 border-[#FF4D00] ring-2 ring-[#FF4D00]/40'
                          : 'border-black/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </>
            )}

            {hasDrawing && (
              <>
                <span className="h-4 w-px bg-[#1A1A1A]/15" />
                <button
                  type="button"
                  onClick={() => {
                    playXpClick();
                    onClearDrawing();
                  }}
                  className="flex items-center gap-1 rounded-[5px] border border-[#D93829]/40 bg-white px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase text-[#D93829] hover:bg-[#fdebe9]"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear
                </button>
              </>
            )}

            <button
              type="button"
              aria-label="Done drawing"
              onClick={() => {
                playXpClick();
                onModeChange('select');
              }}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#1A1A1A]/20 bg-white hover:bg-[#1A1A1A] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}

        {!isDrawing && openCategory && (
          <motion.div
            key={`cat-${openCategory}`}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="pointer-events-auto w-full max-w-[min(100%,380px)] rounded-[12px] border border-[#1A1A1A]/25 bg-[#F6F1E7]/97 p-3 text-[#1A1A1A] shadow-[0_14px_34px_rgba(20,18,16,0.3)] backdrop-blur-md"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4E4940]">
                {POPOVER_TITLES[openCategory]}
              </span>
              <button
                type="button"
                aria-label="Close library"
                onClick={() => setOpenCategory(null)}
                className="flex h-5 w-5 items-center justify-center rounded-full border border-[#1A1A1A]/20 bg-white hover:bg-[#1A1A1A] hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>

            {(openCategory === 'shapes' || openCategory === 'stamps') && (
              <div className="mb-2 flex items-center gap-1.5 border-b border-[#1A1A1A]/10 pb-2">
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#6D675D]">
                  Ink:
                </span>
                {INK_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Ink ${c}`}
                    onClick={() => setShapeColor(c)}
                    className={`h-4 w-4 rounded-full border ${
                      shapeColor === c ? 'scale-110 border-[#FF4D00] ring-2 ring-[#FF4D00]/40' : 'border-black/25'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            )}

            <div className="grid max-h-[200px] grid-cols-3 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-4">
              {POPOVER_ITEMS[openCategory].map((item) => {
                const effColor =
                  item.kind === 'shape' || item.kind === 'stamp' ? shapeColor : item.defaultColor;
                const needsDarkTile =
                  effColor?.toUpperCase() === '#F4F0E8' || effColor?.toUpperCase() === '#E8C547';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickItem(item)}
                    title={`Add ${item.label}`}
                    className={`group flex aspect-square flex-col items-center justify-center gap-1 rounded-[6px] border p-1.5 transition hover:border-[#FF4D00] hover:shadow-sm ${
                      needsDarkTile
                        ? 'border-[#1A1A1A]/30 bg-[#252220] text-[#F4F0E8]'
                        : 'border-[#1A1A1A]/12 bg-white text-[#4C473F]'
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center">
                      <LibraryItemVisual
                        item={item}
                        color={item.kind === 'shape' || item.kind === 'stamp' ? shapeColor : undefined}
                      />
                    </div>
                    <span className="max-w-full truncate font-mono text-[8.5px]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Physical Warm-Paper Pill Dock */}
      <div
        role="toolbar"
        aria-label="Zine craft dock"
        className="pointer-events-auto relative flex h-[48px] w-full max-w-[590px] min-w-0 items-stretch overflow-visible rounded-[14px] border border-[#1A1A1A]/25 bg-[#F6F1E7]/95 shadow-[0_6px_22px_rgba(20,18,16,0.22),0_1px_2px_rgba(0,0,0,0.12)] backdrop-blur-md"
      >
        {/* Pinned Left: Select Tool */}
        <button
          type="button"
          title="Select & drag elements (Esc)"
          aria-label="Select tool"
          aria-pressed={activeMode === 'select'}
          onClick={() => {
            playXpClick();
            setOpenCategory(null);
            onModeChange('select');
          }}
          className={`flex w-10 shrink-0 items-center justify-center rounded-l-[13px] border-r border-[#1A1A1A]/12 transition ${
            activeMode === 'select'
              ? 'bg-[#1A1A1A] text-[#F4F0E8]'
              : 'text-[#1A1A1A] hover:bg-black/5'
          }`}
        >
          <MousePointer2 className="h-4 w-4" />
        </button>

        {/* Scrollable Physical Tools & Quick-Pick Elements */}
        <div
          ref={scrollRef}
          className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto overflow-y-visible px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* Illustrated Physical Drawing Tools */}
          <button
            type="button"
            title="Chisel marker"
            aria-label="Marker tool"
            aria-pressed={activeMode === 'marker'}
            onClick={() => handleSelectDrawTool('marker')}
            className={`group relative flex h-11 w-9 shrink-0 items-end justify-center rounded-t-[6px] transition ${
              activeMode === 'marker' ? 'bg-[#FF4D00]/12' : ''
            }`}
          >
            <MarkerIllo color={drawColor} active={activeMode === 'marker'} />
          </button>

          <button
            type="button"
            title="Ink pen"
            aria-label="Pen tool"
            aria-pressed={activeMode === 'pen'}
            onClick={() => handleSelectDrawTool('pen')}
            className={`group relative flex h-11 w-9 shrink-0 items-end justify-center rounded-t-[6px] transition ${
              activeMode === 'pen' ? 'bg-[#FF4D00]/12' : ''
            }`}
          >
            <PenIllo color={drawColor} active={activeMode === 'pen'} />
          </button>

          <button
            type="button"
            title="Eraser"
            aria-label="Eraser tool"
            aria-pressed={activeMode === 'eraser'}
            onClick={() => handleSelectDrawTool('eraser')}
            className={`group relative flex h-11 w-9 shrink-0 items-end justify-center rounded-t-[6px] transition ${
              activeMode === 'eraser' ? 'bg-[#FF4D00]/12' : ''
            }`}
          >
            <EraserIllo active={activeMode === 'eraser'} />
          </button>

          <span className="mx-1 mb-2.5 h-6 w-px shrink-0 bg-[#1A1A1A]/15" aria-hidden="true" />

          {/* Quick-Pick: Tape */}
          {TAPE_LIBRARY.slice(0, 2).map((item) => (
            <button
              key={item.id}
              type="button"
              title={`Add ${item.label}`}
              onClick={() => handlePickItem(item)}
              className="mb-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-transparent p-0.5 transition hover:-translate-y-0.5 hover:border-[#1A1A1A]/20 hover:bg-white"
            >
              <LibraryItemVisual item={item} />
            </button>
          ))}
          <button
            type="button"
            title="More tape strips"
            aria-label="Open tape library"
            aria-expanded={openCategory === 'tape'}
            onClick={() => handleToggleCategory('tape')}
            className={`mb-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px] transition ${
              openCategory === 'tape'
                ? 'border-[#FF4D00] bg-[#FF4D00] text-white'
                : 'border-[#1A1A1A]/20 bg-white text-[#1A1A1A] hover:border-[#FF4D00]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 mb-2.5 h-6 w-px shrink-0 bg-[#1A1A1A]/15" aria-hidden="true" />

          {/* Quick-Pick: Stamps */}
          {STAMP_LIBRARY.slice(0, 2).map((item) => (
            <button
              key={item.id}
              type="button"
              title={`Add ${item.label}`}
              onClick={() => handlePickItem(item)}
              className="mb-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-transparent p-1 transition hover:-translate-y-0.5 hover:border-[#1A1A1A]/20 hover:bg-white"
            >
              <LibraryItemVisual item={item} color={item.id === 'stamp-barcode' ? '#1A1A1A' : undefined} />
            </button>
          ))}
          <button
            type="button"
            title="All rubber stamps"
            aria-label="Open stamps library"
            aria-expanded={openCategory === 'stamps'}
            onClick={() => handleToggleCategory('stamps')}
            className={`mb-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
              openCategory === 'stamps'
                ? 'border-[#FF4D00] bg-[#FF4D00] text-white'
                : 'border-[#1A1A1A]/20 bg-white text-[#1A1A1A] hover:border-[#FF4D00]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 mb-2.5 h-6 w-px shrink-0 bg-[#1A1A1A]/15" aria-hidden="true" />

          {/* Quick-Pick: Stickers */}
          {[STICKER_LIBRARY[0], STICKER_LIBRARY[5]].map((item) => (
            <button
              key={item.id}
              type="button"
              title={`Add ${item.label}`}
              onClick={() => handlePickItem(item)}
              className="mb-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-transparent p-1 transition hover:-translate-y-0.5 hover:border-[#1A1A1A]/20 hover:bg-white"
            >
              <LibraryItemVisual item={item} />
            </button>
          ))}
          <button
            type="button"
            title="All stickers & marks"
            aria-label="Open stickers library"
            aria-expanded={openCategory === 'stickers'}
            onClick={() => handleToggleCategory('stickers')}
            className={`mb-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
              openCategory === 'stickers'
                ? 'border-[#FF4D00] bg-[#FF4D00] text-white'
                : 'border-[#1A1A1A]/20 bg-white text-[#1A1A1A] hover:border-[#FF4D00]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 mb-2.5 h-6 w-px shrink-0 bg-[#1A1A1A]/15" aria-hidden="true" />

          {/* Quick-Pick: Shapes */}
          {[SHAPE_LIBRARY[0], SHAPE_LIBRARY[1], SHAPE_LIBRARY[6]].map((item) => (
            <button
              key={item.id}
              type="button"
              title={`Add ${item.label}`}
              onClick={() => handlePickItem(item)}
              className="mb-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-transparent p-1.5 transition hover:-translate-y-0.5 hover:border-[#1A1A1A]/20 hover:bg-white"
            >
              <LibraryItemVisual item={item} color={item.defaultColor} />
            </button>
          ))}
          <button
            type="button"
            title="All shapes"
            aria-label="Open shapes library"
            aria-expanded={openCategory === 'shapes'}
            onClick={() => handleToggleCategory('shapes')}
            className={`mb-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
              openCategory === 'shapes'
                ? 'border-[#FF4D00] bg-[#FF4D00] text-white'
                : 'border-[#1A1A1A]/20 bg-white text-[#1A1A1A] hover:border-[#FF4D00]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Pinned Right: Stacked Scroll Arrows */}
        <div className="flex w-7 shrink-0 flex-col border-l border-[#1A1A1A]/12">
          <button
            type="button"
            aria-label="Scroll tools right"
            onClick={() => scrollDock(130)}
            className="flex flex-1 items-center justify-center rounded-tr-[13px] text-[#1A1A1A]/70 hover:bg-black/5 hover:text-[#1A1A1A]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Scroll tools left"
            onClick={() => scrollDock(-130)}
            className="flex flex-1 items-center justify-center rounded-br-[13px] border-t border-[#1A1A1A]/10 text-[#1A1A1A]/70 hover:bg-black/5 hover:text-[#1A1A1A]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
