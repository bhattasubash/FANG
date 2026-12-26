'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ASSETS } from '@/lib/constants';
import { generateDeckleClipPath } from '@/lib/layout-engine';
import {
  getEffectiveBook,
  getEmulsionFilter,
  getTemplate,
  getTemplatePalette,
  resolveSlotImage,
  type BookSectionId,
} from '@/lib/zine-templates';
import type {
  EmulsionType,
  SlotFraming,
  SlotMaskKind,
  ZineBookContent,
  ZineIssue,
} from '@/types/zine';
import ZineOverlayLayer, { PrintEffectOverlay, getPrintEffectFilter } from './ZineOverlayLayer';

export type EditableFieldKey = keyof Omit<
  ZineBookContent,
  'slotImages' | 'slotFraming' | 'primaryColor' | 'accentColor' | 'paperColor'
>;

interface ZinePageRendererProps {
  issue: ZineIssue;
  section: BookSectionId;
  /** Optional single-page slice when previewing/exporting carousel pages */
  pageSide?: 'both' | 'left' | 'right';
  showGuides?: boolean;
  selectedField?: EditableFieldKey | null;
  selectedSlot?: string | null;
  onSelectField?: (field: EditableFieldKey) => void;
  onSelectSlot?: (slotKey: string) => void;
  /** Optional direct inline text edit callback */
  onChangeField?: (field: EditableFieldKey, value: string, recordHistory?: boolean) => void;
  /** Optional slot framing (pan/zoom/mask) update callback */
  onUpdateSlotFraming?: (slotKey: string, patch: Partial<SlotFraming>, recordHistory?: boolean) => void;
  /** Optional drop-photo-from-roll onto slot callback */
  onDropToSlot?: (slotKey: string, dropId: string) => void;
  interactive?: boolean;
  /** Scale mode for thumbnail cards vs full editor */
  compact?: boolean;
  /** Hide built-in overlays when ComposeStudio mounts interactive overlay/drawing layers above */
  suppressOverlays?: boolean;
}

const DEFAULT_FRAMING: SlotFraming = { x: 50, y: 50, zoom: 1, mask: 'rect' };
const MASK_CHOICES: { id: SlotMaskKind; label: string }[] = [
  { id: 'rect', label: 'Box' },
  { id: 'circle', label: 'O' },
  { id: 'torn', label: 'Torn' },
  { id: 'polaroid', label: 'Frame' },
];

/** Render a photo slot tinted accurately to the active emulsion + pan/zoom/mask + drop target. */
function ZinePhoto({
  issue,
  slotKey,
  fallback,
  className = '',
  mode = 'auto',
  accentColor,
  onSelectSlot,
  onUpdateSlotFraming,
  onDropToSlot,
  selectedSlot,
  interactive,
  objectPosition = 'center',
}: {
  issue: ZineIssue;
  slotKey: string;
  fallback: number;
  className?: string;
  mode?: 'auto' | 'duotone' | 'color' | 'cobalt' | 'bw';
  accentColor: string;
  onSelectSlot?: (slotKey: string) => void;
  onUpdateSlotFraming?: (slotKey: string, patch: Partial<SlotFraming>, recordHistory?: boolean) => void;
  onDropToSlot?: (slotKey: string, dropId: string) => void;
  selectedSlot?: string | null;
  interactive?: boolean;
  objectPosition?: string;
}) {
  const src = resolveSlotImage(issue, slotKey, fallback);
  const emulsion: EmulsionType = issue.emulsion ?? getTemplate(issue.templateId).defaultEmulsion;
  const isSelected = selectedSlot === slotKey;
  const framing: SlotFraming = {
    ...DEFAULT_FRAMING,
    ...(issue.zineBook?.slotFraming?.[slotKey] ?? {}),
  };
  const mask: SlotMaskKind = framing.mask ?? 'rect';

  const [isDropOver, setIsDropOver] = useState(false);
  const panRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const effectiveMode =
    mode !== 'auto'
      ? mode
      : emulsion === 'duotone-accent'
        ? 'duotone'
        : emulsion === 'riso-blue'
          ? 'cobalt'
          : emulsion === 'bw-xerox'
            ? 'bw'
            : 'color';

  const imgFilter =
    effectiveMode === 'duotone'
      ? 'grayscale(1) contrast(1.18) brightness(1.04)'
      : effectiveMode === 'cobalt'
        ? 'grayscale(1) contrast(1.38) brightness(1.06)'
        : effectiveMode === 'bw'
          ? 'grayscale(1) contrast(1.42) brightness(1.04)'
          : getEmulsionFilter(emulsion);

  const maskClip =
    mask === 'torn'
      ? generateDeckleClipPath(
          slotKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 13),
          2.2
        )
      : undefined;

  const computedObjPos =
    issue.zineBook?.slotFraming?.[slotKey] !== undefined
      ? `${framing.x}% ${framing.y}%`
      : objectPosition;

  const clampPct = (v: number) => Math.max(0, Math.min(100, Math.round(v * 10) / 10));

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `Edit image slot ${slotKey}. Drag to pan when selected.` : undefined}
      onClick={
        interactive && onSelectSlot
          ? (e) => {
              e.stopPropagation();
              onSelectSlot(slotKey);
            }
          : undefined
      }
      onPointerDown={
        interactive && isSelected && onUpdateSlotFraming
          ? (e) => {
              if (e.button !== 0) return;
              if ((e.target as HTMLElement).closest('button')) return;
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              panRef.current = {
                startX: e.clientX,
                startY: e.clientY,
                originX: framing.x,
                originY: framing.y,
                moved: false,
              };
            }
          : undefined
      }
      onPointerMove={
        interactive && isSelected && onUpdateSlotFraming
          ? (e) => {
              const st = panRef.current;
              if (!st || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const dx = e.clientX - st.startX;
              const dy = e.clientY - st.startY;
              if (!st.moved && Math.hypot(dx, dy) < 3) return;
              st.moved = true;
              const nextX = clampPct(st.originX - dx * 0.35);
              const nextY = clampPct(st.originY - dy * 0.35);
              onUpdateSlotFraming(slotKey, { x: nextX, y: nextY }, false);
            }
          : undefined
      }
      onPointerUp={
        interactive && isSelected && onUpdateSlotFraming
          ? (e) => {
              const st = panRef.current;
              if (!st) return;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              if (st.moved) {
                const nextX = clampPct(st.originX - (e.clientX - st.startX) * 0.35);
                const nextY = clampPct(st.originY - (e.clientY - st.startY) * 0.35);
                onUpdateSlotFraming(slotKey, { x: nextX, y: nextY }, true);
              }
              panRef.current = null;
            }
          : undefined
      }
      onLostPointerCapture={() => {
        panRef.current = null;
      }}
      onDragOver={
        interactive && onDropToSlot
          ? (e) => {
              e.preventDefault();
              setIsDropOver(true);
            }
          : undefined
      }
      onDragLeave={
        interactive && onDropToSlot ? () => setIsDropOver(false) : undefined
      }
      onDrop={
        interactive && onDropToSlot
          ? (e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDropOver(false);
              const dropId = e.dataTransfer.getData('text/fang-drop-id');
              if (dropId) {
                onSelectSlot?.(slotKey);
                onDropToSlot(slotKey, dropId);
              }
            }
          : undefined
      }
      onKeyDown={
        interactive && onSelectSlot
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onSelectSlot(slotKey);
              }
            }
          : undefined
      }
      className={`${className.includes('absolute') ? '' : 'relative'} overflow-hidden ${
        interactive
          ? isSelected
            ? 'cursor-move'
            : 'cursor-pointer transition-shadow hover:ring-2 hover:ring-[#316ac5]'
          : ''
      } ${isSelected ? 'ring-2 ring-[#ff4d00] ring-offset-1 z-30' : ''} ${
        isDropOver ? 'ring-4 ring-[#FF4D00] ring-inset' : ''
      } ${mask === 'polaroid' ? 'bg-[#FAF7F1] p-1.5 pb-4 shadow-[0_3px_10px_rgba(0,0,0,0.2)]' : ''} ${className}`}
      style={{
        backgroundColor:
          mask === 'polaroid'
            ? '#FAF7F1'
            : effectiveMode === 'duotone' || effectiveMode === 'cobalt'
              ? accentColor
              : '#2a2623',
        borderRadius: mask === 'circle' ? '9999px' : undefined,
        clipPath: maskClip,
        touchAction: interactive && isSelected ? 'none' : undefined,
      }}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        className="pointer-events-none h-full w-full select-none object-cover transition-transform duration-100"
        style={{
          objectPosition: computedObjPos,
          transform: framing.zoom !== 1 ? `scale(${framing.zoom})` : undefined,
          transformOrigin: computedObjPos,
          filter: imgFilter,
          mixBlendMode:
            effectiveMode === 'duotone' || effectiveMode === 'cobalt' ? 'multiply' : 'normal',
          opacity: effectiveMode === 'duotone' || effectiveMode === 'cobalt' ? 0.92 : 1,
        }}
      />
      {(effectiveMode === 'duotone' || effectiveMode === 'cobalt') && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: accentColor,
            mixBlendMode: 'screen',
            opacity: effectiveMode === 'cobalt' ? 0.24 : 0.14,
          }}
        />
      )}

      {/* Drop target hint */}
      {isDropOver && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#FF4D00]/25 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
          Drop Photo
        </div>
      )}

      {/* Floating inline framing pill when photo slot is selected */}
      {interactive && isSelected && onUpdateSlotFraming && (
        <div
          role="toolbar"
          aria-label="Photo framing"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-1.5 left-1/2 z-40 flex max-w-[96%] -translate-x-1/2 flex-wrap items-center justify-center gap-1 rounded-full border border-white/15 bg-[#1A1A1A]/95 px-2 py-0.5 font-mono text-[9.5px] text-[#F4F0E8] shadow-[0_6px_20px_rgba(0,0,0,0.45)]"
        >
          <button
            type="button"
            aria-label="Zoom out photo"
            onClick={() =>
              onUpdateSlotFraming(
                slotKey,
                { zoom: Math.max(1, Math.round((framing.zoom - 0.15) * 100) / 100) },
                true
              )
            }
            className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-white/20"
          >
            −
          </button>
          <span className="min-w-[28px] text-center">{Math.round(framing.zoom * 100)}%</span>
          <button
            type="button"
            aria-label="Zoom in photo"
            onClick={() =>
              onUpdateSlotFraming(
                slotKey,
                { zoom: Math.min(2.8, Math.round((framing.zoom + 0.15) * 100) / 100) },
                true
              )
            }
            className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-white/20"
          >
            +
          </button>
          <span className="h-3 w-px bg-white/20" />
          {MASK_CHOICES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onUpdateSlotFraming(slotKey, { mask: m.id }, true)}
              className={`rounded-full px-1.5 py-0.5 text-[9px] transition ${
                mask === m.id ? 'bg-[#FF4D00] text-white' : 'text-[#DDD] hover:bg-white/15'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Editable text region wrapper — supports direct inline editing right on the zine page! */
function EditText({
  field,
  selectedField,
  onSelectField,
  onChangeField,
  interactive,
  className = '',
  style,
  children,
}: {
  field: EditableFieldKey;
  selectedField?: EditableFieldKey | null;
  onSelectField?: (field: EditableFieldKey) => void;
  onChangeField?: (field: EditableFieldKey, value: string, recordHistory?: boolean) => void;
  interactive?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: ReactNode;
}) {
  const isSelected = selectedField === field;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isSelected) setEditing(false);
  }, [isSelected]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const rawText = typeof children === 'string' ? children : '';
  const canInlineEdit = interactive && Boolean(onChangeField) && typeof children === 'string';

  if (editing && canInlineEdit) {
    return (
      <textarea
        ref={inputRef}
        value={draft}
        rows={Math.max(1, draft.split('\n').length)}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onChange={(e) => {
          const val = e.target.value;
          setDraft(val);
          onChangeField?.(field, val, false);
        }}
        onBlur={() => {
          onChangeField?.(field, draft, true);
          setEditing(false);
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Escape') {
            setEditing(false);
          } else if (e.key === 'Enter' && !e.shiftKey && !draft.includes('\n')) {
            e.preventDefault();
            onChangeField?.(field, draft, true);
            setEditing(false);
          }
        }}
        className={`resize-none border-0 bg-[#ff4d00]/12 p-0 outline outline-2 outline-[#ff4d00] ${className}`}
        style={{
          ...style,
          color: style?.color ?? 'inherit',
          width: '100%',
          minWidth: '4ch',
        }}
      />
    );
  }

  return (
    <span
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      title={canInlineEdit ? 'Click to select · Double-click to edit right here' : undefined}
      onClick={
        interactive && onSelectField
          ? (e) => {
              e.stopPropagation();
              if (isSelected && canInlineEdit) {
                setDraft(rawText);
                setEditing(true);
              } else {
                onSelectField(field);
              }
            }
          : undefined
      }
      onDoubleClick={
        canInlineEdit
          ? (e) => {
              e.stopPropagation();
              onSelectField?.(field);
              setDraft(rawText);
              setEditing(true);
            }
          : undefined
      }
      onKeyDown={
        interactive && onSelectField
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                if (canInlineEdit) {
                  setDraft(rawText);
                  setEditing(true);
                } else {
                  onSelectField(field);
                }
              }
            }
          : undefined
      }
      className={`${interactive ? 'cursor-text rounded-[2px] hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#316ac5]' : ''} ${isSelected ? 'outline outline-2 outline-[#ff4d00] bg-[#ff4d00]/10' : ''} ${className}`}
      style={style}
    >
      {children}
    </span>
  );
}

/** Paper texture film applied cleanly to every sheet. */
function PaperFinish({ texture }: { texture: ZineIssue['texture'] }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[25]"
      style={{
        backgroundImage: `url(${ASSETS.textures[texture]})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        mixBlendMode: texture === 'wrinkled' ? 'soft-light' : 'multiply',
        opacity: texture === 'wrinkled' ? 0.36 : texture === 'grain' ? 0.16 : 0.14,
      }}
    />
  );
}

/** Highlighted back-cover quote with italic accent phrase. */
function HighlightedQuote({
  quote,
  phrase,
  accentColor,
}: {
  quote: string;
  phrase: string;
  accentColor: string;
}) {
  if (!phrase?.trim()) return <>{quote}</>;
  const idx = quote.toLowerCase().indexOf(phrase.trim().toLowerCase());
  if (idx === -1) return <>{quote}</>;
  const before = quote.slice(0, idx);
  const match = quote.slice(idx, idx + phrase.trim().length);
  const after = quote.slice(idx + phrase.trim().length);
  return (
    <>
      {before}
      <em className="italic" style={{ color: accentColor }}>
        {match}
      </em>
      {after}
    </>
  );
}

export default function ZinePageRenderer({
  issue,
  section,
  pageSide = 'both',
  showGuides = false,
  selectedField,
  selectedSlot,
  onSelectField,
  onSelectSlot,
  onChangeField,
  onUpdateSlotFraming,
  onDropToSlot,
  interactive = true,
  compact = false,
  suppressOverlays = false,
}: ZinePageRendererProps) {
  const tplId = issue.templateId ?? 'monster-crimson';
  const book = getEffectiveBook(issue);
  const pal = getTemplatePalette(issue);
  const isSpread = section === 'spread-1' || section === 'spread-2' || section === 'spread-3';
  const singleMode = !isSpread || pageSide !== 'both';

  // Common props bundle
  const txt = { selectedField, onSelectField, onChangeField, interactive };
  const pic = {
    issue,
    accentColor: pal.primary,
    onSelectSlot,
    onUpdateSlotFraming,
    onDropToSlot,
    selectedSlot,
    interactive,
  };

  const duotoneMode: 'auto' | 'duotone' | 'cobalt' =
    tplId === 'cobalt-riso' ? 'cobalt' : tplId === 'monster-crimson' ? 'duotone' : 'auto';

  const renderMonster = (): ReactNode => {
    if (section === 'cover') {
      return (
        <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: pal.primary }}>
          <ZinePhoto
            {...pic}
            slotKey="cover-hero"
            fallback={0}
            mode={duotoneMode}
            className="absolute inset-0 h-full w-full"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(180deg, ${pal.primary}cc 0%, ${pal.primary}55 48%, ${pal.primary}bb 100%)`,
            }}
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-[8%]">
            <div className="flex items-start justify-between gap-2">
              <EditText
                {...txt}
                field="coverKicker"
                className="font-mono text-[9px] uppercase tracking-[0.09em]"
                style={{ color: pal.onPrimary }}
              >
                {book.coverKicker}
              </EditText>
              <EditText
                {...txt}
                field="coverYear"
                className="font-mono text-[9px] tracking-[0.08em]"
                style={{ color: pal.accent }}
              >
                {book.coverYear}
              </EditText>
            </div>
            <div className="my-auto text-center">
              <EditText
                {...txt}
                field="coverTitle"
                className="block whitespace-pre-line font-serif leading-[0.88] tracking-tight"
                style={{
                  color: pal.onPrimary,
                  fontSize: compact ? '1.35rem' : 'clamp(2.2rem, 5.2vw, 3.8rem)',
                }}
              >
                {book.coverTitle}
              </EditText>
              <div className="mx-auto my-3 h-[1.5px] w-12" style={{ backgroundColor: pal.accent }} />
              <EditText
                {...txt}
                field="coverSubtitle"
                className="mx-auto block max-w-[78%] font-serif italic leading-snug"
                style={{
                  color: `${pal.onPrimary}e6`,
                  fontSize: compact ? '0.52rem' : 'clamp(0.75rem, 1.3vw, 0.98rem)',
                }}
              >
                {book.coverSubtitle}
              </EditText>
            </div>
            <div className="flex items-center justify-between border-t border-white/25 pt-2">
              <EditText
                {...txt}
                field="coverBadge"
                className="font-mono text-[10px] uppercase tracking-[0.09em]"
                style={{ color: pal.accent }}
              >
                {book.coverBadge}
              </EditText>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: `${pal.onPrimary}cc` }}>
                FANG PRESS
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (section === 'back') {
      return (
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden p-[8%]"
          style={{ backgroundColor: pal.primary, color: pal.onPrimary }}
        >
          <div className="flex items-start justify-between gap-4">
            <EditText
              {...txt}
              field="backQuote"
              className="block max-w-[82%] font-serif leading-[1.06]"
              style={{
                color: pal.onPrimary,
                fontSize: compact ? '0.8rem' : 'clamp(1.35rem, 2.7vw, 2.15rem)',
              }}
            >
              <HighlightedQuote quote={book.backQuote} phrase={book.backHighlight} accentColor={pal.accent} />
            </EditText>
            <EditText
              {...txt}
              field="backVertical"
              className="font-mono text-[10px] uppercase tracking-[0.09em] opacity-80"
              style={{ writingMode: 'vertical-rl', color: pal.onPrimary }}
            >
              {book.backVertical}
            </EditText>
          </div>
          <div className="my-auto pt-4">
            <ZinePhoto
              {...pic}
              slotKey="back-strip"
              fallback={2}
              mode={duotoneMode}
              className="aspect-[16/7] w-full opacity-90"
            />
          </div>
          <div className="flex items-end justify-between border-t border-white/20 pt-2">
            <EditText
              {...txt}
              field="backColophon"
              className="font-serif italic text-[9.5px]"
              style={{ color: pal.accent }}
            >
              {book.backColophon}
            </EditText>
            <img src={ASSETS.logos.snake} alt="" className="h-6 w-6 opacity-70 brightness-0 invert" />
          </div>
        </div>
      );
    }

    if (section === 'spread-1') {
      return (
        <div className={`grid h-full w-full overflow-hidden ${singleMode ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {pageSide !== 'right' && (
            <div
              className="relative flex h-full min-h-0 flex-col justify-between overflow-hidden p-[7%]"
              style={{ backgroundColor: pal.primary, color: pal.onPrimary }}
            >
              <div className="flex shrink-0 items-baseline justify-between gap-2">
                <EditText
                  {...txt}
                  field="p1Title"
                  className="font-serif leading-none"
                  style={{ fontSize: compact ? '0.78rem' : 'clamp(1.05rem, 2.1vw, 1.55rem)' }}
                >
                  {book.p1Title}
                </EditText>
                <EditText
                  {...txt}
                  field="p1Meta"
                  className="font-serif text-[10px]"
                  style={{ color: pal.accent }}
                >
                  {book.p1Meta}
                </EditText>
              </div>
              <div className="my-2 flex min-h-0 flex-1 flex-col gap-1.5">
                <ZinePhoto
                  {...pic}
                  slotKey="p1-top"
                  fallback={0}
                  mode="color"
                  className="min-h-0 flex-1 w-full border border-white/15"
                />
                <ZinePhoto
                  {...pic}
                  slotKey="p1-bottom"
                  fallback={1}
                  mode="color"
                  className="min-h-0 flex-1 w-full border border-white/15"
                />
              </div>
              <div className="grid shrink-0 grid-cols-12 items-end gap-2 border-t border-white/20 pt-1.5">
                <EditText
                  {...txt}
                  field="p1CreditsLeft"
                  className="col-span-5 whitespace-pre-line font-serif text-[9.5px] leading-[1.25] opacity-90"
                >
                  {book.p1CreditsLeft}
                </EditText>
                <EditText
                  {...txt}
                  field="p1CreditsRight"
                  className="col-span-5 whitespace-pre-line font-serif text-[9.5px] leading-[1.25] opacity-90"
                >
                  {book.p1CreditsRight}
                </EditText>
                <span
                  className="col-span-2 text-right font-display text-lg leading-none"
                  style={{ color: pal.accent }}
                >
                  01
                </span>
              </div>
            </div>
          )}

          {pageSide !== 'left' && (
            <div
              className="relative flex h-full min-h-0 flex-col justify-between overflow-hidden p-[6%]"
              style={{ backgroundColor: pal.paper }}
            >
              <EditText
                {...txt}
                field="p2TitleTop"
                className="shrink-0 text-center font-serif leading-[0.88] tracking-tight"
                style={{
                  color: pal.primary,
                  fontSize: compact ? '0.88rem' : 'clamp(1.2rem, 2.5vw, 1.9rem)',
                }}
              >
                {book.p2TitleTop}
              </EditText>
              <ZinePhoto
                {...pic}
                slotKey="p2-hero"
                fallback={2}
                mode={duotoneMode}
                className="my-1.5 min-h-0 flex-1 w-full"
              />
              <div className="shrink-0">
                <EditText
                  {...txt}
                  field="p2TitleBottom"
                  className="block text-right font-serif leading-[0.88] tracking-tight"
                  style={{
                    color: pal.primary,
                    fontSize: compact ? '0.88rem' : 'clamp(1.2rem, 2.5vw, 1.9rem)',
                  }}
                >
                  {book.p2TitleBottom}
                </EditText>
                <div className="mt-1 flex items-end justify-between gap-2">
                  <EditText
                    {...txt}
                    field="p2Caption"
                    className="max-w-[80%] font-mono text-[9.5px] leading-tight"
                    style={{ color: pal.ink }}
                  >
                    {book.p2Caption}
                  </EditText>
                  <span className="font-serif text-sm leading-none" style={{ color: pal.ink }}>
                    02
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (section === 'spread-2') {
      return (
        <div className={`grid h-full w-full ${singleMode ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {pageSide !== 'right' && (
            <div
              className="relative flex h-full flex-col justify-between p-[5.5%]"
              style={{ backgroundColor: pal.primary }}
            >
              <div
                className="flex h-full flex-col justify-between p-[6%]"
                style={{ backgroundColor: pal.paper, color: pal.ink }}
              >
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <ZinePhoto
                      {...pic}
                      slotKey="p3-top"
                      fallback={3}
                      mode={duotoneMode}
                      className="aspect-[16/9] w-full"
                    />
                    <EditText
                      {...txt}
                      field="p3Coords"
                      className="mt-1 block font-mono text-[9.5px] tracking-[0.14em]"
                      style={{ color: pal.ink }}
                    >
                      {book.p3Coords}
                    </EditText>
                  </div>
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-serif text-xs"
                    style={{ borderColor: pal.primary, color: pal.primary }}
                  >
                    03
                  </span>
                </div>

                <div className="grid grid-cols-12 items-start gap-2 py-2">
                  <EditText
                    {...txt}
                    field="p3Label"
                    className="col-span-4 whitespace-pre-line font-mono text-[9.5px] font-bold uppercase tracking-wider"
                    style={{ color: pal.ink }}
                  >
                    {book.p3Label}
                  </EditText>
                  <div className="col-span-8">
                    <ZinePhoto
                      {...pic}
                      slotKey="p3-mid"
                      fallback={0}
                      mode="color"
                      className="aspect-[16/10] w-full"
                    />
                    <EditText
                      {...txt}
                      field="p3Body"
                      className="mt-1 block font-serif text-[9.5px] leading-[1.25]"
                      style={{ color: pal.muted }}
                    >
                      {book.p3Body}
                    </EditText>
                  </div>
                </div>

                <div className="grid grid-cols-12 items-end gap-2">
                  <div className="col-span-6 space-y-1">
                    <ZinePhoto
                      {...pic}
                      slotKey="p3-bot-a"
                      fallback={1}
                      mode={duotoneMode}
                      className="aspect-[16/9] w-full"
                    />
                    <ZinePhoto
                      {...pic}
                      slotKey="p3-bot-b"
                      fallback={2}
                      mode="color"
                      className="aspect-[16/9] w-full"
                    />
                  </div>
                  <EditText
                    {...txt}
                    field="p3Credits"
                    className="col-span-6 whitespace-pre-line text-right font-serif text-[9.5px] leading-[1.35]"
                    style={{ color: pal.primary }}
                  >
                    {book.p3Credits}
                  </EditText>
                </div>
              </div>
            </div>
          )}

          {pageSide !== 'left' && (
            <div className="grid h-full grid-cols-12 overflow-hidden" style={{ backgroundColor: pal.primary }}>
              <div
                className="relative col-span-8 flex flex-col justify-between p-[10%]"
                style={{ color: pal.onPrimary }}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ backgroundColor: pal.paper }} />
                  <EditText
                    {...txt}
                    field="p4BodyTop"
                    className="flex-1 text-right font-serif text-[9.5px] leading-[1.35]"
                  >
                    {book.p4BodyTop}
                  </EditText>
                </div>

                <div
                  className="my-auto text-center font-serif leading-none tracking-tight"
                  style={{ fontSize: compact ? '2rem' : 'clamp(3.2rem, 6.2vw, 4.8rem)' }}
                >
                  04
                </div>

                <div className="flex items-end justify-between gap-2">
                  <EditText
                    {...txt}
                    field="p4BodyBottom"
                    className="max-w-[82%] font-serif text-[9.5px] leading-[1.3] opacity-90"
                  >
                    {book.p4BodyBottom}
                  </EditText>
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: pal.paper }} />
                </div>
              </div>
              <ZinePhoto
                {...pic}
                slotKey="p4-strip"
                fallback={3}
                mode="color"
                className="col-span-4 h-full w-full"
              />
            </div>
          )}
        </div>
      );
    }

    // spread-3 (Cross-gutter panoramic hero!)
    return (
      <div
        className="relative h-full overflow-hidden"
        style={{
          backgroundColor: pal.paper,
          width: singleMode ? '200%' : '100%',
          transform: pageSide === 'right' ? 'translateX(-50%)' : undefined,
        }}
      >
        {/* Left crimson vertical index bar */}
        <div
          className="absolute inset-y-0 left-0 z-10 flex w-[13%] flex-col items-center justify-between py-[6%]"
          style={{ backgroundColor: pal.primary, color: pal.onPrimary }}
        >
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: pal.paper }} />
          <span
            className="font-serif text-[clamp(1.6rem,3.4vw,2.6rem)] leading-none tracking-tight"
            style={{ writingMode: 'vertical-rl' }}
          >
            05—
          </span>
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: pal.paper }} />
        </div>

        {/* Cross-gutter hero photo */}
        <div className="absolute left-[13%] right-[12%] top-[24%] bottom-[17%] z-10">
          <ZinePhoto {...pic} slotKey="p5-hero" fallback={0} mode="color" className="h-full w-full" />
          <span
            className="pointer-events-none absolute -left-2 -top-2 h-4 w-4 rounded-full"
            style={{ backgroundColor: pal.primary }}
          />
          <span
            className="pointer-events-none absolute -right-2 -top-2 h-4 w-4 rounded-full"
            style={{ backgroundColor: pal.primary }}
          />
          <span
            className="pointer-events-none absolute bottom-[-8px] left-[42%] h-3.5 w-3.5 rounded-full"
            style={{ backgroundColor: pal.primary }}
          />
        </div>

        {/* Top row */}
        <div className="absolute left-[16%] right-[4%] top-[5%] z-20 grid grid-cols-12 items-start gap-2">
          <EditText
            {...txt}
            field="p5Quote"
            className="col-span-5 font-serif text-[9.5px] leading-[1.3]"
            style={{ color: pal.ink }}
          >
            {book.p5Quote}
          </EditText>
          <div className="col-span-7 text-right">
            <EditText
              {...txt}
              field="p5Headline"
              className="block whitespace-pre-line font-display uppercase leading-[0.9] tracking-tight"
              style={{
                color: pal.ink,
                fontSize: compact ? '0.85rem' : 'clamp(1.25rem, 2.7vw, 2rem)',
              }}
            >
              {book.p5Headline}
            </EditText>
            <EditText
              {...txt}
              field="p6Subhead"
              className="mt-0.5 block font-mono text-[9.5px] font-bold uppercase tracking-wider"
              style={{ color: pal.primary }}
            >
              {book.p6Subhead}
            </EditText>
          </div>
        </div>

        {/* Right vertical note */}
        <div className="absolute right-[2.5%] top-[28%] bottom-[20%] z-20 flex w-[8%] flex-col items-center justify-between">
          <EditText
            {...txt}
            field="p6Body"
            className="font-serif text-[9.5px] leading-[1.25]"
            style={{ color: pal.muted }}
          >
            {book.p6Body}
          </EditText>
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-serif text-[9px]"
            style={{ borderColor: pal.primary, color: pal.primary }}
          >
            06
          </span>
        </div>

        {/* Bottom row */}
        <div className="absolute bottom-[4%] left-[16%] right-[4%] z-20 grid grid-cols-12 items-end gap-3">
          <EditText
            {...txt}
            field="p6Headline"
            className="col-span-6 whitespace-pre-line font-display uppercase leading-[0.9]"
            style={{
              color: pal.ink,
              fontSize: compact ? '0.8rem' : 'clamp(1.1rem, 2.3vw, 1.65rem)',
            }}
          >
            {book.p6Headline}
          </EditText>
          <EditText
            {...txt}
            field="p6Footer"
            className="col-span-6 text-right font-serif italic text-[9.5px] uppercase leading-[1.2]"
            style={{ color: pal.ink }}
          >
            {book.p6Footer}
          </EditText>
        </div>
      </div>
    );
  };

  /** Reverse-engineered 2-Ink Cobalt Blue & Carbon Riso Zine (Listen to the Light — English Edition) */
  const renderCobaltRiso = (): ReactNode => {
    if (section === 'cover') {
      return (
        <div
          className="relative flex h-full w-full flex-col justify-between p-[8%]"
          style={{ backgroundColor: pal.paper, color: pal.primary }}
        >
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.09em]" style={{ color: pal.ink }}>
            <EditText {...txt} field="coverKicker">{book.coverKicker}</EditText>
            <EditText {...txt} field="coverYear">{book.coverYear}</EditText>
          </div>
          <div className="grid flex-1 grid-cols-12 items-center gap-3 py-4">
            <div className="col-span-6">
              <EditText
                {...txt}
                field="coverTitle"
                className="block whitespace-pre-line font-display uppercase leading-[0.86] tracking-[-0.02em]"
                style={{
                  color: pal.primary,
                  fontSize: compact ? '1.3rem' : 'clamp(2.2rem, 5vw, 3.6rem)',
                }}
              >
                {book.coverTitle}
              </EditText>
              <EditText
                {...txt}
                field="coverSubtitle"
                className="mt-3 block font-serif italic text-xs"
                style={{ color: pal.ink }}
              >
                {book.coverSubtitle}
              </EditText>
            </div>
            <div className="col-span-6 h-[78%]">
              <ZinePhoto {...pic} slotKey="cover-hero" fallback={0} mode="bw" className="h-full w-full border-2 border-[#141414]" />
            </div>
          </div>
          <div className="flex items-center justify-between border-t-2 pt-2 font-mono text-[10px] uppercase tracking-[0.08em]" style={{ borderColor: pal.primary, color: pal.ink }}>
            <EditText {...txt} field="coverBadge">{book.coverBadge}</EditText>
            <span>COBALT + CARBON</span>
          </div>
        </div>
      );
    }

    if (section === 'back') {
      return (
        <div
          className="relative flex h-full w-full flex-col justify-between p-[8%]"
          style={{ backgroundColor: pal.paper, color: pal.ink }}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="h-4 w-4" style={{ backgroundColor: pal.primary }} />
            <EditText {...txt} field="backVertical" className="font-mono text-[10px] uppercase tracking-[0.09em]" style={{ color: pal.primary }}>
              {book.backVertical}
            </EditText>
          </div>
          <div className="my-auto space-y-4">
            <EditText
              {...txt}
              field="backQuote"
              className="block font-display uppercase leading-[0.95]"
              style={{
                color: pal.primary,
                fontSize: compact ? '0.95rem' : 'clamp(1.5rem, 3.2vw, 2.3rem)',
              }}
            >
              <HighlightedQuote quote={book.backQuote} phrase={book.backHighlight} accentColor={pal.ink} />
            </EditText>
            <ZinePhoto {...pic} slotKey="back-strip" fallback={2} mode="cobalt" className="aspect-[16/7] w-full border-2 border-[#141414]" />
          </div>
          <div className="flex items-center justify-between border-t-2 pt-2 font-mono text-[10px]" style={{ borderColor: pal.ink }}>
            <EditText {...txt} field="backColophon">{book.backColophon}</EditText>
            <span style={{ color: pal.primary }}>p. 08</span>
          </div>
        </div>
      );
    }

    // Poster Spreads (01-02, 03-04, 05-06)
    const headlineLeft = section === 'spread-1' ? book.p1Title : section === 'spread-2' ? book.p3Label : book.p5Headline;
    const headlineRight = section === 'spread-1' ? book.p2TitleTop : section === 'spread-2' ? book.p4BodyTop : book.p6Headline;
    const bodyText = section === 'spread-1' ? book.p1Body : section === 'spread-2' ? book.p3Body : book.p6Body;
    const fieldL: EditableFieldKey = section === 'spread-1' ? 'p1Title' : section === 'spread-2' ? 'p3Label' : 'p5Headline';
    const fieldR: EditableFieldKey = section === 'spread-1' ? 'p2TitleTop' : section === 'spread-2' ? 'p4BodyTop' : 'p6Headline';
    const fieldB: EditableFieldKey = section === 'spread-1' ? 'p1Body' : section === 'spread-2' ? 'p3Body' : 'p6Body';
    const slotL = section === 'spread-1' ? 'p1-top' : section === 'spread-2' ? 'p3-top' : 'p5-hero';
    const slotR = section === 'spread-1' ? 'p2-hero' : section === 'spread-2' ? 'p4-strip' : 'p6-inset';

    return (
      <div className={`grid h-full w-full ${singleMode ? 'grid-cols-1' : 'grid-cols-2'}`} style={{ backgroundColor: pal.paper }}>
        {pageSide !== 'right' && (
          <div className="flex h-full flex-col justify-between p-[8%]">
            <EditText
              {...txt}
              field={fieldL}
              className="block whitespace-pre-line font-display uppercase leading-[0.84]"
              style={{
                color: pal.primary,
                fontSize: compact ? '0.95rem' : 'clamp(1.65rem, 3.6vw, 2.75rem)',
              }}
            >
              {headlineLeft}
            </EditText>
            <div className="my-2 flex-1">
              <ZinePhoto {...pic} slotKey={slotL} fallback={section === 'spread-1' ? 0 : section === 'spread-2' ? 2 : 1} mode="bw" className="h-full w-full border-2 border-[#141414]" />
            </div>
            <EditText {...txt} field={fieldB} className="whitespace-pre-line font-mono text-[9.5px] leading-[1.35]" style={{ color: pal.ink }}>
              {bodyText}
            </EditText>
          </div>
        )}
        {pageSide !== 'left' && (
          <div
            className="flex h-full flex-col justify-between p-[8%]"
            style={{ backgroundColor: section === 'spread-2' ? pal.ink : pal.paper, color: section === 'spread-2' ? pal.paper : pal.primary }}
          >
            <div className="flex-1">
              <ZinePhoto {...pic} slotKey={slotR} fallback={section === 'spread-1' ? 1 : 3} mode={section === 'spread-2' ? 'cobalt' : 'bw'} className="h-full w-full" />
            </div>
            <EditText
              {...txt}
              field={fieldR}
              className="mt-3 block whitespace-pre-line font-display uppercase leading-[0.86]"
              style={{
                color: section === 'spread-2' ? pal.paper : pal.primary,
                fontSize: compact ? '0.88rem' : 'clamp(1.4rem, 3vw, 2.3rem)',
              }}
            >
              {headlineRight}
            </EditText>
          </div>
        )}
      </div>
    );
  };

  /** Reverse-engineered First Gen Collage, PULSE, Color-Block & Quiet Lookbook */
  const renderEditorialVariant = (): ReactNode => {
    const isColorBlock = tplId === 'color-block';
    const isPulse = tplId === 'pulse-mag';
    const isLookbook = tplId === 'home-lookbook';
    const isFirstGen = tplId === 'first-gen';

    if (section === 'cover') {
      return (
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden"
          style={{
            backgroundColor: isColorBlock ? pal.secondary : pal.paper,
            color: pal.ink,
          }}
        >
          {isPulse ? (
            <div className="flex h-full flex-col p-[7%]">
              <EditText
                {...txt}
                field="coverTitle"
                className="block text-center font-display uppercase leading-[0.82] tracking-[-0.03em]"
                style={{ fontSize: compact ? '1.8rem' : 'clamp(3.2rem, 7vw, 5.2rem)', color: pal.ink }}
              >
                {book.coverTitle}
              </EditText>
              <div className="mt-3 grid min-h-0 flex-1 grid-cols-12 gap-3">
                <div className="relative col-span-8 overflow-hidden rounded-tr-[42px]">
                  <ZinePhoto {...pic} slotKey="cover-hero" fallback={0} mode="auto" className="h-full w-full" />
                  <span
                    className="absolute bottom-3 left-3 px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                    style={{ backgroundColor: pal.accent, color: pal.primary }}
                  >
                    {book.coverBadge}
                  </span>
                </div>
                <div className="col-span-4 flex flex-col justify-between border-l border-[#141517]/20 pl-3">
                  <EditText {...txt} field="coverSubtitle" className="font-mono text-[9.5px] font-bold uppercase leading-[1.45]">
                    {book.coverSubtitle}
                  </EditText>
                  <div className="space-y-2 border-t border-[#141517]/20 pt-2">
                    <EditText {...txt} field="coverKicker" className="block font-mono text-[9.5px] uppercase text-[#6B6D70]">
                      {book.coverKicker}
                    </EditText>
                    <EditText {...txt} field="coverYear" className="block font-display text-xl leading-none">
                      {book.coverYear}
                    </EditText>
                  </div>
                </div>
              </div>
            </div>
          ) : isLookbook ? (
            <div className="flex h-full flex-col">
              <div className="px-[7%] pt-[5%] pb-2">
                <EditText
                  {...txt}
                  field="coverTitle"
                  className="block font-serif uppercase leading-[0.82] tracking-[-0.02em]"
                  style={{ fontSize: compact ? '2rem' : 'clamp(3.2rem, 7.2vw, 5.4rem)', color: pal.accent }}
                >
                  {book.coverTitle}
                </EditText>
                <div className="flex items-end justify-between gap-2">
                  <EditText {...txt} field="coverSubtitle" className="font-serif italic text-[11px]" style={{ color: pal.muted }}>
                    {book.coverSubtitle}
                  </EditText>
                  <EditText {...txt} field="coverYear" className="font-mono text-[10px] uppercase tracking-widest" style={{ color: pal.muted }}>
                    {book.coverYear}
                  </EditText>
                </div>
              </div>
              <ZinePhoto {...pic} slotKey="cover-hero" fallback={0} mode="auto" className="h-[46%] w-full" />
              <div
                className="flex flex-1 flex-col justify-between p-[7%]"
                style={{ backgroundColor: pal.primary, color: pal.onPrimary }}
              >
                <EditText {...txt} field="coverKicker" className="max-w-[75%] font-mono text-[10px] uppercase tracking-[0.08em] opacity-85">
                  {book.coverKicker}
                </EditText>
                <div className="flex items-end justify-between border-t border-white/20 pt-2">
                  <EditText {...txt} field="coverBadge" className="font-mono text-[10px] tracking-[0.09em]" style={{ color: pal.accent }}>
                    {book.coverBadge}
                  </EditText>
                  <span className="font-mono text-[10px] opacity-70">FANG Press</span>
                </div>
              </div>
            </div>
          ) : isColorBlock ? (
            <div className="flex h-full flex-col justify-between pt-[12%]">
              <div className="px-[8%] text-center">
                <EditText
                  {...txt}
                  field="coverTitle"
                  className="block font-serif lowercase leading-none tracking-tight text-white"
                  style={{ fontSize: compact ? '1.6rem' : 'clamp(2.5rem, 5.4vw, 3.8rem)' }}
                >
                  {book.coverTitle}
                </EditText>
                <div className="mx-auto my-2 h-[1px] w-16 bg-white/70" />
                <EditText {...txt} field="coverSubtitle" className="font-serif italic text-[11px] text-white/90">
                  {book.coverSubtitle}
                </EditText>
              </div>
              <div className="mx-auto mt-4 h-[52%] w-[72%] overflow-hidden bg-[#f7f5f0] p-2 pb-0 shadow-md">
                <ZinePhoto {...pic} slotKey="cover-hero" fallback={0} mode="color" className="h-full w-full" />
              </div>
            </div>
          ) : (
            /* First Gen Collage Cover */
            <div className="relative flex h-full flex-col justify-between p-[7%]" style={{ backgroundColor: pal.paper }}>
              <div className="flex items-start justify-between">
                <EditText {...txt} field="coverKicker" className="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: pal.accent }}>
                  {book.coverKicker}
                </EditText>
                <EditText {...txt} field="coverBadge" className="font-mono text-[10px]" style={{ color: pal.muted }}>
                  {book.coverBadge}
                </EditText>
              </div>
              <div className="grid flex-1 grid-cols-12 items-center gap-3 py-3">
                <div className="col-span-6 space-y-2">
                  <EditText
                    {...txt}
                    field="coverTitle"
                    className="block whitespace-pre-line font-serif leading-[0.88] tracking-tight"
                    style={{ fontSize: compact ? '1.5rem' : 'clamp(2.4rem, 5.2vw, 3.8rem)' }}
                  >
                    {book.coverTitle}
                  </EditText>
                  <EditText {...txt} field="coverSubtitle" className="block font-mono text-[10px] leading-[1.4]" style={{ color: pal.muted }}>
                    {book.coverSubtitle}
                  </EditText>
                </div>
                <div className="col-span-6 relative">
                  <ZinePhoto {...pic} slotKey="cover-hero" fallback={0} mode="color" className="aspect-[3/4] w-full shadow-[5px_7px_0_rgba(26,26,26,0.14)]" />
                </div>
              </div>
              <div className="flex justify-between border-t border-[#1e1d1b]/15 pt-2 font-mono text-[10px]" style={{ color: pal.muted }}>
                <span>{book.coverYear}</span>
                <span>FIRST GEN ARCHIVE</span>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (section === 'back') {
      if (isLookbook) {
        return (
          <div className="flex h-full flex-col">
            <div className="flex h-[48%] flex-col justify-between p-[8%]" style={{ backgroundColor: pal.paper }}>
              <EditText
                {...txt}
                field="backQuote"
                className="font-serif uppercase leading-[0.88]"
                style={{ fontSize: compact ? '1.1rem' : 'clamp(1.8rem, 4vw, 2.8rem)', color: pal.accent }}
              >
                {book.backQuote}
              </EditText>
              <EditText {...txt} field="backColophon" className="font-mono text-[10px] uppercase tracking-widest" style={{ color: pal.muted }}>
                {book.backColophon}
              </EditText>
            </div>
            <div className="relative flex h-[52%] items-end justify-end p-[6%]" style={{ backgroundColor: pal.primary }}>
              <ZinePhoto {...pic} slotKey="back-strip" fallback={2} mode="auto" className="h-full w-[65%]" />
            </div>
          </div>
        );
      }
      return (
        <div
          className="relative flex h-full flex-col justify-between p-[8%]"
          style={{
            backgroundColor: isColorBlock ? '#B85A3A' : isPulse ? pal.primary : pal.paper,
            color: isColorBlock || isPulse ? '#F7F5F0' : pal.ink,
          }}
        >
          <EditText {...txt} field="backVertical" className="font-mono text-[10px] uppercase tracking-[0.09em] opacity-80">
            {book.backVertical}
          </EditText>
          <div className="my-auto space-y-4">
            <EditText
              {...txt}
              field="backQuote"
              className="block font-serif leading-[1.06]"
              style={{ fontSize: compact ? '0.9rem' : 'clamp(1.5rem, 3vw, 2.2rem)' }}
            >
              <HighlightedQuote
                quote={book.backQuote}
                phrase={book.backHighlight}
                accentColor={isPulse ? pal.accent : isFirstGen ? pal.accent : '#F5D28A'}
              />
            </EditText>
            <ZinePhoto {...pic} slotKey="back-strip" fallback={2} mode="auto" className="aspect-[16/8] w-full" />
          </div>
          <div className="flex items-center justify-between border-t border-current/20 pt-2 font-mono text-[10px]">
            <EditText {...txt} field="backColophon">{book.backColophon}</EditText>
            <span>FANG Press</span>
          </div>
        </div>
      );
    }

    // Body spreads for First Gen / PULSE / Color-Block / Lookbook
    const leftTitle = section === 'spread-1' ? book.p1Title : section === 'spread-2' ? book.p3Label : book.p5Headline;
    const rightTitle = section === 'spread-1' ? book.p2TitleTop : section === 'spread-2' ? book.p4BodyTop : book.p6Headline;
    const leftBody = section === 'spread-1' ? book.p1Body : section === 'spread-2' ? book.p3Body : book.p5Quote;
    const rightBody = section === 'spread-1' ? book.p2Caption : section === 'spread-2' ? book.p4BodyBottom : book.p6Body;
    const fLT: EditableFieldKey = section === 'spread-1' ? 'p1Title' : section === 'spread-2' ? 'p3Label' : 'p5Headline';
    const fRT: EditableFieldKey = section === 'spread-1' ? 'p2TitleTop' : section === 'spread-2' ? 'p4BodyTop' : 'p6Headline';
    const fLB: EditableFieldKey = section === 'spread-1' ? 'p1Body' : section === 'spread-2' ? 'p3Body' : 'p5Quote';
    const fRB: EditableFieldKey = section === 'spread-1' ? 'p2Caption' : section === 'spread-2' ? 'p4BodyBottom' : 'p6Body';
    const sA = section === 'spread-1' ? 'p1-top' : section === 'spread-2' ? 'p3-top' : 'p5-hero';
    const sB = section === 'spread-1' ? 'p1-bottom' : section === 'spread-2' ? 'p3-mid' : 'p6-inset';
    const sC = section === 'spread-1' ? 'p2-hero' : 'p4-strip';

    const leftBg = isColorBlock
      ? section === 'spread-1'
        ? '#A82424'
        : section === 'spread-2'
          ? '#E8C4C4'
          : '#2347A8'
      : isPulse && section === 'spread-2'
        ? pal.primary
        : pal.paper;
    const leftInk = isColorBlock && section !== 'spread-2' ? '#F7F5F0' : isPulse && section === 'spread-2' ? '#F7F7F4' : pal.ink;

    return (
      <div className={`grid h-full w-full ${singleMode ? 'grid-cols-1' : 'grid-cols-2'}`} style={{ backgroundColor: pal.paper }}>
        {pageSide !== 'right' && (
          <div className="relative flex h-full flex-col justify-between p-[7%]" style={{ backgroundColor: leftBg, color: leftInk }}>
            <div className="grid grid-cols-12 items-start gap-2">
              <EditText
                {...txt}
                field={fLT}
                className="col-span-6 whitespace-pre-line font-serif leading-[0.88]"
                style={{ fontSize: compact ? '0.8rem' : 'clamp(1.25rem, 2.5vw, 1.9rem)' }}
              >
                {leftTitle}
              </EditText>
              <EditText {...txt} field={fLB} className="col-span-6 font-mono text-[9.5px] leading-[1.35] opacity-90">
                {leftBody}
              </EditText>
            </div>
            <div className="my-2 grid flex-1 grid-cols-12 gap-2">
              <ZinePhoto {...pic} slotKey={sA} fallback={0} mode="auto" className="col-span-7 h-full" />
              <ZinePhoto {...pic} slotKey={sB} fallback={1} mode="auto" className="col-span-5 h-full" />
            </div>
            <div className="flex items-center justify-between border-t border-current/20 pt-1 font-mono text-[9.5px] opacity-80">
              <span>{section === 'spread-1' ? '01' : section === 'spread-2' ? '03' : '05'}</span>
              <span>{isPulse ? 'Pulse · Index' : isLookbook ? 'No. 01 · Lookbook' : 'FANG'}</span>
            </div>
          </div>
        )}

        {pageSide !== 'left' && (
          <div className="relative flex h-full flex-col justify-between p-[7%]" style={{ backgroundColor: isPulse && section === 'spread-1' ? pal.primary : pal.paper, color: isPulse && section === 'spread-1' ? '#F7F7F4' : pal.ink }}>
            <div className="flex-1 overflow-hidden">
              <ZinePhoto {...pic} slotKey={sC} fallback={2} mode="auto" className="h-full w-full" />
            </div>
            <div className="mt-2 flex items-end justify-between gap-2">
              <div>
                <EditText
                  {...txt}
                  field={fRT}
                  className="block whitespace-pre-line font-display uppercase leading-[0.9]"
                  style={{
                    color: isPulse && section === 'spread-1' ? pal.accent : isFirstGen ? pal.ink : pal.primary,
                    fontSize: compact ? '0.82rem' : 'clamp(1.2rem, 2.5vw, 1.8rem)',
                  }}
                >
                  {rightTitle}
                </EditText>
                <EditText {...txt} field={fRB} className="mt-1 block font-mono text-[9.5px] leading-[1.3] opacity-80">
                  {rightBody}
                </EditText>
              </div>
              <span className="font-mono text-[10px] font-bold opacity-70">
                {section === 'spread-1' ? '02' : section === 'spread-2' ? '04' : '06'}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const printEffect = issue.printEffect ?? 'none';
  const printFilter = getPrintEffectFilter(printEffect);
  const sectionOverlays = !suppressOverlays
    ? (issue.overlays ?? []).filter((o) => o.section === section)
    : [];
  const sectionDrawing = !suppressOverlays ? issue.drawings?.[section] : undefined;

  return (
    <div
      className="relative h-full w-full overflow-hidden select-none"
      style={{ backgroundColor: pal.paper }}
    >
      <div
        className="relative h-full w-full"
        style={{ filter: printFilter !== 'none' ? printFilter : undefined }}
      >
        {tplId === 'monster-crimson'
          ? renderMonster()
          : tplId === 'cobalt-riso'
            ? renderCobaltRiso()
            : renderEditorialVariant()}
      </div>

      {/* Print-native screen overlay (halftone, dither, duotone, photocopy) */}
      <PrintEffectOverlay effect={printEffect} accentColor={pal.accent} />

      {/* Center fold gutter crease for double spreads */}
      {isSpread && pageSide === 'both' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-5 -translate-x-1/2"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.08) 42%, rgba(0,0,0,0.22) 50%, rgba(0,0,0,0.08) 58%, rgba(0,0,0,0) 100%)',
          }}
        />
      )}

      {/* Optional Print Bleed / Trim / Fold Guides */}
      {showGuides && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40">
          <div className="absolute inset-[3%] border border-dashed border-[#00a8ff]/80" />
          {isSpread && pageSide === 'both' && (
            <div className="absolute inset-y-0 left-1/2 w-px border-l border-dashed border-[#ff4d00]/90" />
          )}
        </div>
      )}

      {/* Read-only overlays & drawings for Preview Theater, All Pages grid, and Export proofs */}
      {!suppressOverlays && pageSide === 'both' && (sectionOverlays.length > 0 || sectionDrawing) && (
        <ZineOverlayLayer
          overlays={sectionOverlays}
          drawingDataUrl={sectionDrawing}
          interactive={false}
        />
      )}

      <PaperFinish texture={issue.texture} />
    </div>
  );
}
