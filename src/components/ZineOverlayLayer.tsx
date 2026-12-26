'use client';

import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { getLibraryItem, type LibraryItem } from '@/lib/element-library';
import { getPrintEffectFilter } from '@/lib/print-effects';
import type { PrintEffectType, ZineOverlayElement } from '@/types/zine';

/** Render a crisp vector shape / graphic sticker primitive as SVG. */
export function VectorShapeSvg({
  shape,
  color = '#1A1A1A',
  strokeColor,
  className = 'h-full w-full',
}: {
  shape: NonNullable<LibraryItem['shape']>;
  color?: string;
  strokeColor?: string;
  className?: string;
}) {
  const stroke = strokeColor ?? 'none';
  const strokeWidth = strokeColor ? 2.5 : 0;

  switch (shape) {
    case 'rect':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <rect x="6" y="6" width="88" height="88" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'circle':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'triangle':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <polygon points="50,6 94,90 6,90" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <polygon points="50,4 94,50 50,96 6,50" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'pentagon':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <polygon points="50,5 95,38 78,92 22,92 5,38" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'hexagon':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <polygon points="25,6 75,6 96,50 75,94 25,94 4,50" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <polygon
            points="50,4 62,36 96,38 69,59 78,92 50,73 22,92 31,59 4,38 38,36"
            fill={color}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M50 88 C20 68 6 48 6 29 C6 15 17 6 30 6 C39 6 46 11 50 18 C54 11 61 6 70 6 C83 6 94 15 94 29 C94 48 80 68 50 88 Z"
            fill={color}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'burst': {
      const pts: string[] = [];
      const spikes = 12;
      for (let i = 0; i < spikes * 2; i += 1) {
        const r = i % 2 === 0 ? 48 : 26;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        pts.push(`${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`);
      }
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <polygon points={pts.join(' ')} fill={color} />
        </svg>
      );
    }
    case 'asterisk':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <g stroke={color} strokeWidth="10" strokeLinecap="butt">
            <line x1="50" y1="8" x2="50" y2="92" />
            <line x1="12" y1="28" x2="88" y2="72" />
            <line x1="88" y1="28" x2="12" y2="72" />
          </g>
        </svg>
      );
    case 'arrow':
      return (
        <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
          <path
            d="M8 40 H96 M70 14 L98 40 L70 66"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'corners':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <g fill="none" stroke={color} strokeWidth="5" strokeLinecap="square">
            <path d="M6 26 V6 H26" />
            <path d="M74 6 H94 V26" />
            <path d="M94 74 V94 H74" />
            <path d="M26 94 H6 V74" />
          </g>
        </svg>
      );
    case 'barcode': {
      const bars = [4, 2, 6, 3, 2, 5, 4, 2, 3, 6, 2, 4, 3, 5, 2, 4, 2, 5, 3];
      let x = 8;
      return (
        <svg viewBox="0 0 168 80" className={className} aria-hidden="true">
          {bars.map((bw, idx) => {
            const curX = x;
            x += bw + (idx % 3 === 0 ? 4 : 3.2);
            return <rect key={idx} x={curX} y="8" width={bw} height="50" fill={color} />;
          })}
          <text
            x="84"
            y="72"
            textAnchor="middle"
            fill={color}
            fontFamily="monospace"
            fontSize="11"
            fontWeight="700"
            letterSpacing="2"
          >
            0426-FANG-01
          </text>
        </svg>
      );
    }
    case 'postmark':
      return (
        <svg viewBox="0 0 150 82" className={className} aria-hidden="true">
          <g fill="none" stroke={color} strokeWidth="3">
            <circle cx="40" cy="41" r="30" />
            <circle cx="40" cy="41" r="22" strokeDasharray="3 2" />
            <path d="M74 25 Q90 19 106 25 T142 25" />
            <path d="M74 41 Q90 35 106 41 T142 41" />
            <path d="M74 57 Q90 51 106 57 T142 57" />
          </g>
          <text x="40" y="38" textAnchor="middle" fill={color} fontFamily="monospace" fontSize="9" fontWeight="700">
            ISSUE
          </text>
          <text x="40" y="50" textAnchor="middle" fill={color} fontFamily="monospace" fontSize="9" fontWeight="700">
            2026
          </text>
        </svg>
      );
    case 'crosshair':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <g fill="none" stroke={color} strokeWidth="4">
            <circle cx="50" cy="50" r="26" />
            <line x1="50" y1="6" x2="50" y2="94" />
            <line x1="6" y1="50" x2="94" y2="50" />
          </g>
        </svg>
      );
    case 'cmyk':
      return (
        <svg viewBox="0 0 160 100" className={className} aria-hidden="true">
          <circle cx="38" cy="50" r="20" fill="#00A8E8" fillOpacity="0.9" />
          <circle cx="68" cy="50" r="20" fill="#E6007E" fillOpacity="0.9" />
          <circle cx="98" cy="50" r="20" fill="#FFD400" fillOpacity="0.92" />
          <circle cx="128" cy="50" r="20" fill="#1A1A1A" stroke={color} strokeWidth="2" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path d="M50 6 L59 38 L92 48 L59 58 L50 92 L41 58 L8 48 L41 38 Z" fill={color} />
          <path d="M82 10 L85 21 L96 24 L85 27 L82 38 L79 27 L68 24 L79 21 Z" fill={color} />
          <circle cx="18" cy="20" r="4.5" fill={color} />
        </svg>
      );
    case 'loop-arrow':
      return (
        <svg viewBox="0 0 140 92" className={className} aria-hidden="true">
          <path
            d="M10 72 C46 76 74 42 54 22 C36 6 20 34 48 48 C76 62 104 42 126 30"
            fill="none"
            stroke={color}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M106 24 L128 29 L116 49"
            fill="none"
            stroke={color}
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'scribble-circle':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-hidden="true">
          <path
            d="M22 46 C18 20 56 8 92 14 C128 20 132 54 108 78 C82 98 28 92 16 64 C10 46 38 14 78 18"
            fill="none"
            stroke={color}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'zigzag':
      return (
        <svg viewBox="0 0 210 64" className={className} aria-hidden="true">
          <polyline
            points="8,48 34,14 60,48 86,14 112,48 138,14 164,48 190,14 202,32"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'bolt':
      return (
        <svg viewBox="0 0 75 100" className={className} aria-hidden="true">
          <polygon points="44,4 8,56 36,56 26,96 67,42 39,42" fill={color} />
        </svg>
      );
    case 'smile':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="6" />
          <circle cx="35" cy="40" r="5" fill={color} />
          <circle cx="65" cy="40" r="5" fill={color} />
          <path d="M30 60 Q50 78 70 60" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'scissors':
      return (
        <svg viewBox="0 0 220 68" className={className} aria-hidden="true">
          <g fill="none" stroke={color} strokeWidth="4" strokeLinecap="round">
            <circle cx="22" cy="22" r="9" />
            <circle cx="22" cy="48" r="9" />
            <line x1="29" y1="26" x2="66" y2="46" />
            <line x1="29" y1="44" x2="66" y2="24" />
            <line x1="76" y1="35" x2="212" y2="35" strokeDasharray="10 8" />
          </g>
        </svg>
      );
  }
}

/** Render a single library item preview (used in dock, library popover, and sheet canvas). */
export function LibraryItemVisual({
  item,
  color,
  strokeColor,
}: {
  item: LibraryItem;
  color?: string;
  strokeColor?: string;
}) {
  if (item.src) {
    return (
      <img
        src={item.src}
        alt=""
        draggable={false}
        className="pointer-events-none h-full w-full select-none object-contain"
        style={{
          mixBlendMode: item.blendMode ?? 'normal',
        }}
      />
    );
  }

  if (item.kind === 'stamp') {
    const ink = color ?? item.defaultColor ?? '#D93829';
    return (
      <svg viewBox="0 0 220 92" className="h-full w-full" aria-hidden="true">
        <rect
          x="5"
          y="5"
          width="210"
          height="82"
          fill="none"
          stroke={ink}
          strokeWidth="6"
        />
        <rect
          x="12"
          y="12"
          width="196"
          height="68"
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
          strokeOpacity="0.65"
        />
        <text
          x="110"
          y={item.stampSub ? '50' : '56'}
          textAnchor="middle"
          fill={ink}
          fontFamily="var(--font-display), Impact, sans-serif"
          fontSize="36"
          letterSpacing="3"
        >
          {item.stampText}
        </text>
        {item.stampSub && (
          <text
            x="110"
            y="71"
            textAnchor="middle"
            fill={ink}
            fontFamily="var(--font-mono), monospace"
            fontSize="13"
            fontWeight="700"
            letterSpacing="3"
          >
            {item.stampSub}
          </text>
        )}
      </svg>
    );
  }

  if (item.shape) {
    return (
      <VectorShapeSvg
        shape={item.shape}
        color={color ?? item.defaultColor ?? '#1A1A1A'}
        strokeColor={strokeColor}
      />
    );
  }

  return null;
}

/**
 * Pure SVG/CSS print-native effect overlay + hidden `<svg>` `<filter id="fang-posterize">`
 * so halftone, dither, duotone, photocopy, and posterize preview live at 60fps.
 */
export function PrintEffectOverlay({
  effect = 'none',
  accentColor = '#FF4D00',
}: {
  effect?: PrintEffectType;
  accentColor?: string;
}) {
  if (effect === 'none') return null;

  return (
    <>
      {effect === 'posterize' && (
        <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
          <defs>
            <filter id="fang-posterize">
              <feComponentTransfer>
                <feFuncR type="discrete" tableValues="0 0.33 0.66 1" />
                <feFuncG type="discrete" tableValues="0 0.33 0.66 1" />
                <feFuncB type="discrete" tableValues="0 0.33 0.66 1" />
              </feComponentTransfer>
            </filter>
          </defs>
        </svg>
      )}
      {effect === 'halftone' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[27]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(20,18,16,0.58) 1px, transparent 1.35px)',
            backgroundSize: '4px 4px',
            mixBlendMode: 'multiply',
            opacity: 0.42,
          }}
        />
      )}
      {effect === 'dither' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[27]"
          style={{
            backgroundImage:
              'repeating-conic-gradient(rgba(18,18,18,0.45) 0% 25%, transparent 0% 50%)',
            backgroundSize: '3px 3px',
            mixBlendMode: 'multiply',
            opacity: 0.35,
          }}
        />
      )}
      {effect === 'duotone' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[27]"
          style={{
            backgroundColor: accentColor,
            mixBlendMode: 'screen',
            opacity: 0.34,
          }}
        />
      )}
      {effect === 'photocopy' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[27]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(0,0,0,0.22) 0.6px, transparent 0.9px)',
            backgroundSize: '6px 6px',
            mixBlendMode: 'multiply',
            opacity: 0.4,
          }}
        />
      )}
    </>
  );
}

export { getPrintEffectFilter };

interface ZineOverlayLayerProps {
  overlays: ZineOverlayElement[];
  drawingDataUrl?: string;
  interactive?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onUpdateOverlay?: (id: string, patch: Partial<ZineOverlayElement>, commitHistory?: boolean) => void;
  onDuplicateOverlay?: (id: string) => void;
  onDeleteOverlay?: (id: string) => void;
}

export default function ZineOverlayLayer({
  overlays,
  drawingDataUrl,
  interactive = false,
  selectedId,
  onSelect,
  onUpdateOverlay,
  onDuplicateOverlay,
  onDeleteOverlay,
}: ZineOverlayLayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    originXPct: number;
    originYPct: number;
    moved: boolean;
  } | null>(null);

  const sorted = [...overlays].sort((a, b) => a.zIndex - b.zIndex);

  const clampPct = (val: number) => Math.max(4, Math.min(96, val));

  const announceMove = (label: string, dir: string) => {
    setAnnouncement(`${label} moved ${dir}`);
    window.setTimeout(() => setAnnouncement(''), 900);
  };

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 z-[32] ${interactive ? 'overflow-visible' : 'overflow-hidden'}`}
    >
      {/* Screen-reader live region (drag accessibility) */}
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      {/* Freehand drawing PNG layer */}
      {drawingDataUrl && (
        <img
          src={drawingDataUrl}
          alt=""
          draggable={false}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-contain"
        />
      )}

      {/* Placed Stickers, Tapes, Stamps & Shapes */}
      {sorted.map((el) => {
        const item = getLibraryItem(el.itemId);
        if (!item) return null;
        const isSelected = interactive && selectedId === el.id;
        const isDragging = draggingId === el.id;

        return (
          <div
            key={el.id}
            style={{
              left: `${el.xPct}%`,
              top: `${el.yPct}%`,
              width: `${el.widthPct}%`,
              aspectRatio: String(item.aspectRatio),
              zIndex: isSelected ? 50 : 10 + el.zIndex,
              transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
              opacity: el.opacity,
            }}
            className={`absolute ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
          >
            <div
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={
                interactive
                  ? `${item.label}. Use arrow keys to move, Delete to remove.`
                  : undefined
              }
              style={{
                WebkitUserSelect: interactive ? 'none' : undefined,
                userSelect: interactive ? 'none' : undefined,
                touchAction: interactive ? 'none' : undefined,
              }}
              className={`h-full w-full ${
                interactive
                  ? isDragging
                    ? 'cursor-grabbing'
                    : 'cursor-grab hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#FF4D00]/80'
                  : ''
              } ${
                isSelected
                  ? 'outline outline-2 outline-[#FF4D00] outline-offset-1'
                  : ''
              }`}
              onPointerDown={
                interactive
                  ? (e) => {
                      if (e.button !== 0) return;
                      e.stopPropagation();
                      onSelect?.(el.id);
                      e.currentTarget.setPointerCapture(e.pointerId);
                      dragStateRef.current = {
                        id: el.id,
                        startClientX: e.clientX,
                        startClientY: e.clientY,
                        originXPct: el.xPct,
                        originYPct: el.yPct,
                        moved: false,
                      };
                    }
                  : undefined
              }
              onPointerMove={
                interactive
                  ? (e) => {
                      const st = dragStateRef.current;
                      if (!st || st.id !== el.id) return;
                      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                      const dx = e.clientX - st.startClientX;
                      const dy = e.clientY - st.startClientY;
                      if (!st.moved && Math.hypot(dx, dy) < 4) return;
                      st.moved = true;
                      setDraggingId(el.id);
                      const rect = containerRef.current?.getBoundingClientRect();
                      if (!rect || rect.width === 0 || rect.height === 0) return;
                      const nextX = clampPct(st.originXPct + (dx / rect.width) * 100);
                      const nextY = clampPct(st.originYPct + (dy / rect.height) * 100);
                      onUpdateOverlay?.(el.id, { xPct: nextX, yPct: nextY }, false);
                    }
                  : undefined
              }
              onPointerUp={
                interactive
                  ? (e) => {
                      const st = dragStateRef.current;
                      if (!st || st.id !== el.id) return;
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                      if (st.moved) {
                        const rect = containerRef.current?.getBoundingClientRect();
                        if (rect && rect.width > 0 && rect.height > 0) {
                          const nextX = clampPct(
                            st.originXPct + ((e.clientX - st.startClientX) / rect.width) * 100
                          );
                          const nextY = clampPct(
                            st.originYPct + ((e.clientY - st.startClientY) / rect.height) * 100
                          );
                          onUpdateOverlay?.(el.id, { xPct: nextX, yPct: nextY }, true);
                        }
                      }
                      dragStateRef.current = null;
                      setDraggingId(null);
                    }
                  : undefined
              }
              onLostPointerCapture={() => {
                dragStateRef.current = null;
                setDraggingId(null);
              }}
              onKeyDown={
                interactive
                  ? (e) => {
                      if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        onUpdateOverlay?.(el.id, { xPct: clampPct(el.xPct - 2) }, true);
                        announceMove(item.label, 'left');
                      } else if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        onUpdateOverlay?.(el.id, { xPct: clampPct(el.xPct + 2) }, true);
                        announceMove(item.label, 'right');
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        onUpdateOverlay?.(el.id, { yPct: clampPct(el.yPct - 2) }, true);
                        announceMove(item.label, 'up');
                      } else if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        onUpdateOverlay?.(el.id, { yPct: clampPct(el.yPct + 2) }, true);
                        announceMove(item.label, 'down');
                      } else if (e.key === 'Delete' || e.key === 'Backspace') {
                        e.preventDefault();
                        onDeleteOverlay?.(el.id);
                      } else if (e.key === 'Escape') {
                        onSelect?.(null);
                      }
                    }
                  : undefined
              }
            >
              <LibraryItemVisual
                item={item}
                color={el.color}
                strokeColor={el.strokeColor}
              />
            </div>

            {/* Corner handle dots when selected */}
            {isSelected && (
              <>
                <span className="pointer-events-none absolute -left-1 -top-1 h-2 w-2 border border-[#FF4D00] bg-white" />
                <span className="pointer-events-none absolute -right-1 -top-1 h-2 w-2 border border-[#FF4D00] bg-white" />
                <span className="pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 border border-[#FF4D00] bg-white" />
                <span className="pointer-events-none absolute -bottom-1 -right-1 h-2 w-2 border border-[#FF4D00] bg-white" />
              </>
            )}
          </div>
        );
      })}

      {/* Floating Compact Charcoal Contextual Toolbar Pill for selected overlay */}
      {interactive && selectedId && (() => {
        const el = overlays.find((o) => o.id === selectedId);
        if (!el) return null;
        const barTop = el.yPct < 20 ? `${Math.min(86, el.yPct + 14)}%` : `${Math.max(4, el.yPct - 14)}%`;
        return (
          <div
            role="toolbar"
            aria-label="Selected element actions"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ left: `${Math.max(22, Math.min(78, el.xPct))}%`, top: barTop }}
            className="pointer-events-auto absolute z-[70] flex -translate-x-1/2 -translate-y-1/2 items-center gap-0.5 rounded-full border border-white/15 bg-[#1A1A1A] px-1.5 py-1 text-[#F4F0E8] shadow-[0_8px_24px_rgba(0,0,0,0.42)]"
          >
            <button
              type="button"
              title="Smaller"
              aria-label="Decrease size"
              onClick={() => onUpdateOverlay?.(el.id, { widthPct: Math.max(6, el.widthPct - 3) }, true)}
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="Larger"
              aria-label="Increase size"
              onClick={() => onUpdateOverlay?.(el.id, { widthPct: Math.min(60, el.widthPct + 3) }, true)}
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15"
            >
              <Plus className="h-3 w-3" />
            </button>
            <span className="mx-0.5 h-3.5 w-px bg-white/20" />
            <button
              type="button"
              title="Rotate left"
              aria-label="Rotate counter-clockwise"
              onClick={() => onUpdateOverlay?.(el.id, { rotation: el.rotation - 12 }, true)}
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="Rotate right"
              aria-label="Rotate clockwise"
              onClick={() => onUpdateOverlay?.(el.id, { rotation: el.rotation + 12 }, true)}
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15"
            >
              <RotateCw className="h-3 w-3" />
            </button>
            <span className="mx-0.5 h-3.5 w-px bg-white/20" />
            <button
              type="button"
              title="Send backward"
              aria-label="Send backward"
              onClick={() => onUpdateOverlay?.(el.id, { zIndex: Math.max(1, el.zIndex - 1) }, true)}
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15"
            >
              <ArrowDown className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="Bring forward"
              aria-label="Bring forward"
              onClick={() => onUpdateOverlay?.(el.id, { zIndex: el.zIndex + 1 }, true)}
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15"
            >
              <ArrowUp className="h-3 w-3" />
            </button>
            <span className="mx-0.5 h-3.5 w-px bg-white/20" />
            <button
              type="button"
              title="Duplicate"
              aria-label="Duplicate element"
              onClick={() => onDuplicateOverlay?.(el.id)}
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15"
            >
              <Copy className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="Delete"
              aria-label="Delete element"
              onClick={() => onDeleteOverlay?.(el.id)}
              className="flex h-6 w-6 items-center justify-center rounded-full text-[#FF6B4A] hover:bg-[#FF4D00]/25"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        );
      })()}
    </div>
  );
}
