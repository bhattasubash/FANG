'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ASSETS,
  CHAOS_OPTIONS,
  COPY,
  MAX_CAPTION_LEN,
  MIN_PHOTOS,
  PRESET_OPTIONS,
  TEXTURE_OPTIONS,
  formatIssueStamp,
} from '@/lib/constants';
import { generateDeckleClipPath, generateSpread } from '@/lib/layout-engine';
import { compressImageToWebp, isSupportedImageFile } from '@/lib/image-utils';
import { playShuffleRustle, playShutterSnap, playXpClick } from '@/lib/foley';
import {
  EMULSION_OPTIONS,
  SECTION_FIELDS,
  SECTION_IMAGE_SLOTS,
  SECTION_TABS,
  ZINE_TEMPLATES,
  getEffectiveBook,
  getTemplate,
  getTemplatePalette,
  type BookSectionId,
} from '@/lib/zine-templates';
import {
  PAGE_SHADOW_OPTIONS,
  PRINT_EFFECT_OPTIONS,
  getPageShadowCss,
  getPrintEffectFilter,
} from '@/lib/print-effects';
import type { LibraryItem } from '@/lib/element-library';
import type {
  CanvasSurfaceMode,
  ChaosLevel,
  EmulsionType,
  PageShadowPreset,
  PresetType,
  PrintEffectType,
  SlotFraming,
  TemplateId,
  TextureType,
  ZineBookContent,
  ZineIssue,
  ZineOverlayElement,
} from '@/types/zine';
import { CropMark, RulerTicks, TapeStrip } from './PrintIcons';
import PreviewTheater from './PreviewTheater';
import DrawingCanvasLayer from './DrawingCanvasLayer';
import StudioDock, { type DockToolMode } from './StudioDock';
import ZineOverlayLayer, { PrintEffectOverlay } from './ZineOverlayLayer';
import ZinePageRenderer, { type EditableFieldKey } from './ZinePageRenderer';
import XpWindow from './XpWindow';
import { IconPrinter, IconZineStudio } from './XpIcons';

interface ComposeStudioProps {
  issue: ZineIssue;
  onUpdate: (patch: Partial<ZineIssue>) => void;
  onBackToPhotos: () => void;
  onOpenExport: () => void;
  onCloseWindow: () => void;
  onToast: (message: string) => void;
}

type RailTool = 'templates' | 'style' | 'photos' | 'text' | 'pages';
type ViewMode = 'editor' | 'grid';

const SPRING = { type: 'spring' as const, stiffness: 320, damping: 24 };

function XpImg({ src, size = 16, className = '' }: { src: string; size?: number; className?: string }) {
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size }}
      className={`pointer-events-none shrink-0 select-none object-contain ${className}`}
    />
  );
}

export default function ComposeStudio({
  issue,
  onUpdate,
  onBackToPhotos,
  onOpenExport,
  onCloseWindow,
  onToast,
}: ComposeStudioProps) {
  const activeTemplateId: TemplateId = issue.templateId ?? 'monster-crimson';
  const activeTemplate = getTemplate(activeTemplateId);
  const isClassic = activeTemplateId === 'classic-collage';
  const book = useMemo(() => getEffectiveBook(issue), [issue]);
  const pal = useMemo(() => getTemplatePalette(issue), [issue]);

  const [section, setSection] = useState<BookSectionId>('cover');
  const [viewMode, setViewMode] = useState<ViewMode>('editor');
  const [activeTool, setActiveTool] = useState<RailTool>('templates');
  const [paneOpen, setPaneOpen] = useState(true);
  const [showGuides, setShowGuides] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [zoom, setZoom] = useState(100);

  const [selectedField, setSelectedField] = useState<EditableFieldKey | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [selectedDropId, setSelectedDropId] = useState<string | null>(null);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);

  // Physical dock drawing & craft mode
  const [dockMode, setDockMode] = useState<DockToolMode>('select');
  const [drawColor, setDrawColor] = useState<string>('#FF4D00');
  const [drawSize, setDrawSize] = useState<number>(10);

  // Undo / Redo snapshot history for issue edits & shuffles
  const [history, setHistory] = useState<Partial<ZineIssue>[]>([]);
  const [future, setFuture] = useState<Partial<ZineIssue>[]>([]);

  const swapInputRef = useRef<HTMLInputElement>(null);
  const slotUploadRef = useRef<HTMLInputElement>(null);
  const fieldInputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});

  const layout = useMemo(
    () => generateSpread(issue.drops, issue.layoutSeed, issue.chaos),
    [issue.drops, issue.layoutSeed, issue.chaos]
  );

  const selectedDrop = issue.drops.find((d) => d.id === selectedDropId) ?? null;
  const stampText = formatIssueStamp(issue.issueNumber, issue.dateLabel);

  const snapshotIssue = (): Partial<ZineIssue> => ({
    templateId: issue.templateId,
    emulsion: issue.emulsion,
    preset: issue.preset,
    texture: issue.texture,
    chaos: issue.chaos,
    layoutSeed: issue.layoutSeed,
    title: issue.title,
    printEffect: issue.printEffect,
    pageShadow: issue.pageShadow,
    canvasMode: issue.canvasMode,
    overlays: issue.overlays ? issue.overlays.map((o) => ({ ...o })) : undefined,
    drawings: issue.drawings ? { ...issue.drawings } : undefined,
    zineBook: issue.zineBook
      ? { ...issue.zineBook, slotImages: { ...issue.zineBook.slotImages } }
      : undefined,
  });

  const commitPatch = (patch: Partial<ZineIssue>, recordHistory = true) => {
    if (recordHistory) {
      setHistory((prev) => [...prev.slice(-19), snapshotIssue()]);
      setFuture([]);
    }
    onUpdate(patch);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    playXpClick();
    const prev = history[history.length - 1];
    setFuture((f) => [snapshotIssue(), ...f.slice(0, 19)]);
    setHistory((h) => h.slice(0, -1));
    onUpdate(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    playXpClick();
    const next = future[0];
    setHistory((h) => [...h.slice(-19), snapshotIssue()]);
    setFuture((f) => f.slice(1));
    onUpdate(next);
  };

  const activeSectionKey = isClassic ? 'classic' : section;
  const sectionOverlays = useMemo(
    () => (issue.overlays ?? []).filter((o) => o.section === activeSectionKey),
    [issue.overlays, activeSectionKey]
  );
  const sectionDrawing = issue.drawings?.[activeSectionKey];

  const handleAddLibraryItem = (item: LibraryItem, color?: string) => {
    const existing = issue.overlays ?? [];
    const maxZ = existing.reduce((m, o) => Math.max(m, o.zIndex), 0);
    const jitterX = ((existing.length * 7) % 18) - 9;
    const jitterY = ((existing.length * 5) % 14) - 7;
    const el: ZineOverlayElement = {
      id: `ov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      section: activeSectionKey,
      kind: item.kind,
      itemId: item.id,
      xPct: 50 + jitterX,
      yPct: 50 + jitterY,
      widthPct: item.defaultWidthPct,
      rotation: item.defaultRotation,
      opacity: item.kind === 'tape' ? 0.92 : 1,
      color: color ?? item.defaultColor,
      zIndex: maxZ + 1,
    };
    setDockMode('select');
    setSelectedField(null);
    setSelectedSlot(null);
    setSelectedDropId(null);
    setSelectedOverlayId(el.id);
    if (viewMode === 'grid') setViewMode('editor');
    commitPatch({ overlays: [...existing, el] });
    onToast(`Added ${item.label} — drag to place`);
  };

  const handleUpdateOverlay = (
    id: string,
    patch: Partial<ZineOverlayElement>,
    recordHistory = true
  ) => {
    const next = (issue.overlays ?? []).map((o) => (o.id === id ? { ...o, ...patch } : o));
    commitPatch({ overlays: next }, recordHistory);
  };

  const handleDuplicateOverlay = (id: string) => {
    const src = (issue.overlays ?? []).find((o) => o.id === id);
    if (!src) return;
    playXpClick();
    const maxZ = (issue.overlays ?? []).reduce((m, o) => Math.max(m, o.zIndex), 0);
    const copy: ZineOverlayElement = {
      ...src,
      id: `ov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      xPct: Math.min(92, src.xPct + 4),
      yPct: Math.min(92, src.yPct + 4),
      zIndex: maxZ + 1,
    };
    setSelectedOverlayId(copy.id);
    commitPatch({ overlays: [...(issue.overlays ?? []), copy] });
  };

  const handleDeleteOverlay = (id: string) => {
    playXpClick();
    setSelectedOverlayId(null);
    commitPatch({ overlays: (issue.overlays ?? []).filter((o) => o.id !== id) });
  };

  const handleCommitDrawing = (dataUrl: string | undefined) => {
    const nextDrawings = { ...(issue.drawings ?? {}) };
    if (dataUrl) {
      nextDrawings[activeSectionKey] = dataUrl;
    } else {
      delete nextDrawings[activeSectionKey];
    }
    commitPatch({ drawings: nextDrawings });
  };

  const handleChangeFieldInline = (
    field: EditableFieldKey,
    value: string,
    recordHistory = false
  ) => {
    handleUpdateBook({ [field]: value } as Partial<ZineBookContent>, recordHistory);
  };

  const handleUpdateSlotFraming = (
    slotKey: string,
    patch: Partial<SlotFraming>,
    recordHistory = true
  ) => {
    const cur = book.slotFraming?.[slotKey] ?? { x: 50, y: 50, zoom: 1, mask: 'rect' as const };
    const nextFraming = {
      ...(book.slotFraming ?? {}),
      [slotKey]: { ...cur, ...patch },
    };
    handleUpdateBook({ slotFraming: nextFraming }, recordHistory);
  };

  const handleSelectTemplate = (tplId: TemplateId) => {
    playXpClick();
    const tpl = getTemplate(tplId);
    const freshBook: ZineBookContent = {
      ...tpl.defaults,
      coverBadge: `ISSUE #${String(issue.issueNumber).padStart(2, '0')}`,
      slotImages: {},
    };
    setSelectedField(null);
    setSelectedSlot(null);
    commitPatch({
      templateId: tplId,
      emulsion: tpl.defaultEmulsion,
      zineBook: freshBook,
    });
  };

  const handleUpdateBook = (patch: Partial<ZineBookContent>, recordHistory = false) => {
    const nextBook: ZineBookContent = {
      ...book,
      ...patch,
      slotImages: patch.slotImages ?? book.slotImages ?? {},
    };
    const syncTitle = patch.coverTitle !== undefined ? patch.coverTitle.replace(/\n/g, ' ') : undefined;
    commitPatch(
      {
        zineBook: nextBook,
        ...(syncTitle !== undefined ? { title: syncTitle } : {}),
      },
      recordHistory
    );
  };

  const handleShuffle = () => {
    const nextSeed =
      (issue.layoutSeed * 1664525 + 1013904223 + Math.floor(Date.now() % 9973)) >>> 0;
    playShuffleRustle();
    if (isClassic) {
      setSelectedDropId(null);
      commitPatch({ layoutSeed: nextSeed });
      return;
    }
    const slots = [
      'cover-hero',
      'p1-top',
      'p1-bottom',
      'p2-hero',
      'p3-top',
      'p3-mid',
      'p3-bot-a',
      'p3-bot-b',
      'p4-strip',
      'p5-hero',
      'p6-inset',
      'back-strip',
    ];
    const nextSlots: Record<string, string> = {};
    if (issue.drops.length > 0) {
      const offset = nextSeed % issue.drops.length;
      slots.forEach((key, idx) => {
        nextSlots[key] = issue.drops[(idx + offset + (nextSeed % 3)) % issue.drops.length].id;
      });
    }
    const swatch = activeTemplate.swatches[nextSeed % activeTemplate.swatches.length];
    commitPatch({
      layoutSeed: nextSeed,
      zineBook: {
        ...book,
        slotImages: nextSlots,
        primaryColor: swatch.primary,
        accentColor: swatch.accent,
        paperColor: swatch.paper,
      },
    });
    onToast(`Remixed photos & ${swatch.label} ink`);
  };

  // Space hotkey for Shuffle/Remix & Ctrl+Z Undo/Redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleShuffle();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSelectFieldOnCanvas = (field: EditableFieldKey) => {
    playXpClick();
    setSelectedSlot(null);
    setSelectedField(field);
    setActiveTool('text');
    setPaneOpen(true);
    requestAnimationFrame(() => {
      fieldInputRefs.current[field]?.focus();
    });
  };

  const handleSelectSlotOnCanvas = (slotKey: string) => {
    playXpClick();
    setSelectedField(null);
    setSelectedSlot(slotKey);
    setActiveTool('photos');
    setPaneOpen(true);
  };

  const handleAssignDropToSlot = (slotKey: string, dropId: string) => {
    playXpClick();
    handleUpdateBook(
      { slotImages: { ...book.slotImages, [slotKey]: dropId } },
      true
    );
  };

  const handleUploadSlotPhoto = async (file: File) => {
    if (!isSupportedImageFile(file)) {
      onToast(COPY.toasts.badType);
      return;
    }
    try {
      const compressed = await compressImageToWebp(file);
      playShutterSnap();
      if (selectedSlot) {
        handleUpdateBook(
          { slotImages: { ...book.slotImages, [selectedSlot]: compressed.dataUrl } },
          true
        );
      } else if (selectedDrop) {
        onUpdate({
          drops: issue.drops.map((d) =>
            d.id === selectedDrop.id
              ? { ...d, imageData: compressed.dataUrl, width: compressed.width, height: compressed.height }
              : d
          ),
        });
      }
    } catch {
      onToast(COPY.toasts.badType);
    } finally {
      if (slotUploadRef.current) slotUploadRef.current.value = '';
      if (swapInputRef.current) swapInputRef.current.value = '';
    }
  };

  const handleRemoveDrop = (dropId: string) => {
    if (issue.drops.length <= MIN_PHOTOS) {
      onToast(COPY.toasts.minCount);
      return;
    }
    playXpClick();
    setSelectedDropId(null);
    onUpdate({ drops: issue.drops.filter((d) => d.id !== dropId) });
  };

  const handleCaptionChange = (dropId: string, caption: string) => {
    onUpdate({
      drops: issue.drops.map((d) =>
        d.id === dropId ? { ...d, caption: caption.slice(0, MAX_CAPTION_LEN) } : d
      ),
    });
  };

  const isSpreadSection = section === 'spread-1' || section === 'spread-2' || section === 'spread-3';
  const activeFields = SECTION_FIELDS[section];
  const activeSlots = SECTION_IMAGE_SLOTS[section];

  const railButtons: { id: RailTool; label: string; icon: string }[] = [
    { id: 'templates', label: 'Templates', icon: '/assets/xp-icons/template.png' },
    { id: 'style', label: 'Colors & Ink', icon: '/assets/xp-icons/palette.png' },
    { id: 'photos', label: 'Photos', icon: '/assets/xp-icons/pictures.png' },
    { id: 'text', label: 'Edit Text', icon: '/assets/xp-icons/font.png' },
    { id: 'pages', label: 'Pages', icon: '/assets/xp-icons/cover-editor.png' },
  ];

  const canvasBg =
    issue.preset === 'minimal_print'
      ? '#F7F4EE'
      : issue.preset === 'cut_and_tape'
        ? '#EFE9DC'
        : '#F4F0E8';

  const classicTextureStyle = (): React.CSSProperties => {
    if (issue.texture === 'wrinkled') {
      return {
        backgroundImage: `url(${ASSETS.textures.wrinkled})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        mixBlendMode: 'soft-light',
        opacity: 0.62,
      };
    }
    if (issue.texture === 'grain') {
      return {
        backgroundImage: `url(${ASSETS.textures.grain})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        mixBlendMode: 'multiply',
        opacity: 0.16,
      };
    }
    return {
      backgroundImage: `url(${ASSETS.textures.matte})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      mixBlendMode: 'multiply',
      opacity: 0.24,
    };
  };

  return (
    <XpWindow
      title={`FANG Zine Studio — ${activeTemplate.name}`}
      icon={<IconZineStudio size={16} />}
      onClose={onCloseWindow}
      onMinimize={onCloseWindow}
      onMaximize={() => {
        playXpClick();
        setIsFocusMode((m) => !m);
      }}
      isMaximized={isFocusMode}
      className="w-full max-w-[1160px] h-[min(740px,calc(100dvh-52px))]"
    >
      <input
        ref={slotUploadRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleUploadSlotPhoto(f);
        }}
      />
      <input
        ref={swapInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleUploadSlotPhoto(f);
        }}
      />

      {/* Classic XP Menu Bar */}
      <div className="xp-menubar">
        <button type="button" onClick={onBackToPhotos} className="xp-menubar-item">
          File
        </button>
        <button type="button" onClick={() => setActiveTool('templates')} className="xp-menubar-item">
          Templates
        </button>
        <button type="button" onClick={handleShuffle} className="xp-menubar-item">
          Remix
        </button>
        <button
          type="button"
          onClick={() => setViewMode(viewMode === 'editor' ? 'grid' : 'editor')}
          className="xp-menubar-item"
        >
          View
        </button>
        <button
          type="button"
          onClick={() => {
            playXpClick();
            setPreviewOpen(true);
          }}
          className="xp-menubar-item"
        >
          Preview
        </button>
        <button type="button" onClick={onOpenExport} className="xp-menubar-item">
          Export
        </button>
      </div>

      {/* Unified XP Toolbar — single row, real MarchMountain XP icons, zero duplicates */}
      <div className="xp-toolbar gap-1 overflow-x-auto whitespace-nowrap" style={{ flexWrap: 'nowrap' }}>
        <button type="button" onClick={onBackToPhotos} className="xp-btn px-2" style={{ minWidth: 0 }}>
          <XpImg src="/assets/xp-icons/back.png" size={14} />
          Photos
        </button>

        <span className="xp-sep shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className="xp-btn px-1.5 disabled:opacity-45"
          style={{ minWidth: 28, padding: '0 6px' }}
        >
          <XpImg src="/assets/xp-icons/undo.png" size={14} />
        </button>
        <button
          type="button"
          onClick={handleRedo}
          disabled={future.length === 0}
          title="Redo (Ctrl+Shift+Z)"
          aria-label="Redo"
          className="xp-btn px-1.5 disabled:opacity-45"
          style={{ minWidth: 28, padding: '0 6px' }}
        >
          <XpImg src="/assets/xp-icons/redo.png" size={14} />
        </button>

        <span className="xp-sep shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={handleShuffle}
          title="Remix photos & colors (Space)"
          className="xp-btn accent px-2.5"
          style={{ minWidth: 0 }}
        >
          <XpImg src="/assets/xp-icons/palette.png" size={14} />
          {isClassic ? 'Shuffle' : 'Remix'}
        </button>

        <span className="xp-sep shrink-0" aria-hidden="true" />

        {!isClassic && (
          <div className="flex shrink-0 items-center gap-0.5" role="tablist" aria-label="View mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'editor'}
              onClick={() => {
                playXpClick();
                setViewMode('editor');
              }}
              className={`xp-btn px-2 ${viewMode === 'editor' ? 'default' : ''}`}
              style={{ minWidth: 0 }}
            >
              <XpImg src="/assets/xp-icons/spread-view.png" size={13} />
              Edit
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'grid'}
              onClick={() => {
                playXpClick();
                setViewMode('grid');
              }}
              className={`xp-btn px-2 ${viewMode === 'grid' ? 'default' : ''}`}
              style={{ minWidth: 0 }}
            >
              <XpImg src="/assets/xp-icons/page.png" size={13} />
              All Pages
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            playXpClick();
            setShowGuides((g) => !g);
          }}
          aria-pressed={showGuides}
          className={`xp-btn px-2 ${showGuides ? 'default' : ''}`}
          style={{ minWidth: 0 }}
        >
          <XpImg src="/assets/xp-icons/viewer.png" size={13} />
          Guides
        </button>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <span className="hidden text-[10.5px] font-bold text-[#5a584f] xl:inline">
            Double-click text to edit · Drag photo to pan
          </span>
          <button
            type="button"
            onClick={() => {
              playXpClick();
              setIsFocusMode((m) => !m);
            }}
            aria-pressed={isFocusMode}
            title="Expand canvas edge-to-edge"
            className={`xp-btn px-2 ${isFocusMode ? 'default' : ''}`}
            style={{ minWidth: 0 }}
          >
            {isFocusMode ? 'Restore' : 'Focus'}
          </button>
          <button
            type="button"
            onClick={() => {
              playXpClick();
              setPreviewOpen(true);
            }}
            title="Open distraction-free preview theater"
            className="xp-btn px-2.5"
            style={{ minWidth: 0 }}
          >
            <XpImg src="/assets/xp-icons/viewer.png" size={13} />
            Preview
          </button>
          <button
            type="button"
            onClick={onOpenExport}
            className="xp-btn default px-2.5"
            style={{ minWidth: 0 }}
          >
            <IconPrinter size={14} />
            {COPY.studio.exportBtn}
          </button>
        </div>
      </div>

      {/* Main Workspace: Left XP Inspector + Dotted-Grid Drafting Canvas + Floating Right XP Tool Rail */}
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        {/* Left XP Task Pane (collapsible via active rail icon!) */}
        {paneOpen && (
        <aside className="xp-sidepane max-h-[210px] w-full shrink-0 sm:max-h-none sm:w-[216px] md:w-[236px]">
          {activeTool === 'templates' && (
            <div className="xp-sidepane-box special">
              <h3>Zine Templates</h3>
              <div className="xp-sidepane-body space-y-1.5">
                {ZINE_TEMPLATES.map((tpl) => {
                  const selected = tpl.id === activeTemplateId;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSelectTemplate(tpl.id)}
                      className={`flex w-full items-center gap-2 rounded-[2px] border p-1.5 text-left transition ${
                        selected
                          ? 'border-[#003c74] bg-[#dce8fc] shadow-inner'
                          : 'border-[#c8c5b8] bg-white hover:border-[#316ac5] hover:bg-[#f5f8ff]'
                      }`}
                    >
                      <span
                        className="relative flex h-9 w-7 shrink-0 flex-col justify-between overflow-hidden border border-[#1a1a1a]/30 p-0.5"
                        style={{ backgroundColor: tpl.palette.primary }}
                      >
                        <span
                          className="block h-[2px] w-full"
                          style={{ backgroundColor: tpl.palette.accent }}
                        />
                        <span
                          className="block h-3 w-full"
                          style={{ backgroundColor: tpl.palette.paper }}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-bold text-[#111]">
                          {tpl.name}
                        </span>
                        <span className="block truncate text-[9.5px] text-[#555]">
                          {tpl.shortName} · {tpl.id === 'classic-collage' ? '1 sheet' : '8 pages'}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTool === 'style' && (
            <>
              <div className="xp-sidepane-box special">
                <h3>Ink Palette</h3>
                <div className="xp-sidepane-body grid grid-cols-2 gap-1.5">
                  {activeTemplate.swatches.map((sw) => {
                    const isActive = pal.primary.toLowerCase() === sw.primary.toLowerCase();
                    return (
                      <button
                        key={sw.label}
                        type="button"
                        onClick={() => {
                          playXpClick();
                          handleUpdateBook(
                            { primaryColor: sw.primary, accentColor: sw.accent, paperColor: sw.paper },
                            true
                          );
                        }}
                        className={`flex items-center gap-1.5 border px-1.5 py-1 text-[10.5px] ${
                          isActive ? 'border-[#003c74] bg-[#dce8fc] font-bold' : 'border-[#c0bcb0] bg-white'
                        }`}
                      >
                        <span
                          className="h-3 w-3 shrink-0 border border-black/30"
                          style={{
                            background: `linear-gradient(135deg, ${sw.primary} 50%, ${sw.accent} 50%)`,
                          }}
                        />
                        <span className="truncate">{sw.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="xp-sidepane-box">
                <h3>Photo Emulsion</h3>
                <div className="xp-sidepane-body flex flex-col gap-1">
                  {EMULSION_OPTIONS.map((opt) => {
                    const cur = issue.emulsion ?? activeTemplate.defaultEmulsion;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playXpClick();
                          commitPatch({ emulsion: opt.id as EmulsionType });
                        }}
                        className={`xp-btn h-[22px] w-full justify-start px-2 text-[11px] ${
                          cur === opt.id ? 'default' : ''
                        }`}
                      >
                        <span
                          className={`inline-block h-2 w-2 border border-[#003c74] ${
                            cur === opt.id ? 'bg-[#ff4d00]' : 'bg-white'
                          }`}
                        />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="xp-sidepane-box">
                <h3>Paper Texture</h3>
                <div className="xp-sidepane-body flex flex-col gap-1">
                  {TEXTURE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playXpClick();
                        commitPatch({ texture: opt.id as TextureType });
                      }}
                      className={`xp-btn h-[22px] w-full justify-start px-2 text-[11px] ${
                        issue.texture === opt.id ? 'default' : ''
                      }`}
                    >
                      <span
                        className={`inline-block h-2 w-2 border border-[#003c74] ${
                          issue.texture === opt.id ? 'bg-[#ff4d00]' : 'bg-white'
                        }`}
                      />
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="xp-sidepane-box">
                <h3>Print Effect</h3>
                <div className="xp-sidepane-body grid grid-cols-2 gap-1">
                  {PRINT_EFFECT_OPTIONS.map((opt) => {
                    const cur: PrintEffectType = issue.printEffect ?? 'none';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        title={opt.hint}
                        onClick={() => {
                          playXpClick();
                          commitPatch({ printEffect: opt.id });
                        }}
                        className={`xp-btn h-[22px] justify-center px-1 text-[10px] ${
                          cur === opt.id ? 'default' : ''
                        }`}
                        style={{ minWidth: 0 }}
                      >
                        {opt.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="xp-sidepane-box">
                <h3>Page Elevation</h3>
                <div className="xp-sidepane-body grid grid-cols-2 gap-1">
                  {PAGE_SHADOW_OPTIONS.map((opt) => {
                    const cur: PageShadowPreset = issue.pageShadow ?? 'cardstock';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playXpClick();
                          commitPatch({ pageShadow: opt.id });
                        }}
                        className={`xp-btn h-[22px] justify-center px-1 text-[10px] ${
                          cur === opt.id ? 'default' : ''
                        }`}
                        style={{ minWidth: 0 }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="xp-sidepane-box">
                <h3>Desk Surface</h3>
                <div className="xp-sidepane-body grid grid-cols-2 gap-1">
                  {(['draft', 'darkroom'] as CanvasSurfaceMode[]).map((mode) => {
                    const cur = issue.canvasMode ?? 'draft';
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          playXpClick();
                          commitPatch({ canvasMode: mode });
                        }}
                        className={`xp-btn h-[22px] justify-center px-1 text-[10px] ${
                          cur === mode ? 'default' : ''
                        }`}
                        style={{ minWidth: 0 }}
                      >
                        {mode === 'draft' ? 'Graph Paper' : 'Darkroom'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isClassic && (
                <>
                  <div className="xp-sidepane-box">
                    <h3>{COPY.studio.styleLabel}</h3>
                    <div className="xp-sidepane-body flex flex-col gap-1">
                      {PRESET_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => commitPatch({ preset: opt.id as PresetType })}
                          className={`xp-btn h-[22px] w-full justify-start px-2 text-[11px] ${
                            issue.preset === opt.id ? 'default' : ''
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="xp-sidepane-box">
                    <h3>{COPY.studio.chaosLabel}</h3>
                    <div className="xp-sidepane-body flex flex-col gap-1">
                      {CHAOS_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => commitPatch({ chaos: opt.id as ChaosLevel })}
                          className={`xp-btn h-[22px] w-full justify-start px-2 text-[11px] ${
                            issue.chaos === opt.id ? 'default' : ''
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {activeTool === 'text' && (
            <div className="xp-sidepane-box special">
              <h3>
                {isClassic
                  ? 'Issue Copy'
                  : `Edit — ${SECTION_TABS.find((t) => t.id === section)?.label}`}
              </h3>
              <div className="xp-sidepane-body space-y-2">
                {isClassic ? (
                  <>
                    <label className="block text-[10px] font-bold text-[#333]">
                      Issue Title
                      <input
                        type="text"
                        value={issue.title}
                        onChange={(e) => onUpdate({ title: e.target.value })}
                        className="xp-input mt-0.5 w-full"
                      />
                    </label>
                    {selectedDrop && (
                      <label className="block text-[10px] font-bold text-[#333]">
                        Selected Frame Caption
                        <input
                          type="text"
                          value={selectedDrop.caption ?? ''}
                          maxLength={MAX_CAPTION_LEN}
                          onChange={(e) => handleCaptionChange(selectedDrop.id, e.target.value)}
                          placeholder={COPY.studio.captionPlaceholder}
                          className="xp-input mt-0.5 w-full"
                        />
                      </label>
                    )}
                  </>
                ) : (
                  activeFields.map((spec) => {
                    const isFocused = selectedField === spec.key;
                    const value = String(book[spec.key] ?? '');
                    return (
                      <label key={spec.key} className="block text-[10px] font-bold text-[#2b2a25]">
                        {spec.label}
                        {spec.multiline ? (
                          <textarea
                            ref={(el) => {
                              fieldInputRefs.current[spec.key] = el;
                            }}
                            rows={3}
                            value={value}
                            onFocus={() => setSelectedField(spec.key)}
                            onChange={(e) => handleUpdateBook({ [spec.key]: e.target.value })}
                            className={`xp-input mt-0.5 min-h-[54px] w-full resize-y font-normal leading-snug ${
                              isFocused ? 'ring-1 ring-[#ff4d00]' : ''
                            }`}
                          />
                        ) : (
                          <input
                            ref={(el) => {
                              fieldInputRefs.current[spec.key] = el;
                            }}
                            type="text"
                            value={value}
                            onFocus={() => setSelectedField(spec.key)}
                            onChange={(e) => handleUpdateBook({ [spec.key]: e.target.value })}
                            className={`xp-input mt-0.5 w-full font-normal ${
                              isFocused ? 'ring-1 ring-[#ff4d00]' : ''
                            }`}
                          />
                        )}
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTool === 'photos' && (
            <>
              {!isClassic && (
                <div className="xp-sidepane-box special">
                  <h3>
                    {selectedSlot
                      ? `Slot: ${activeSlots.find((s) => s.key === selectedSlot)?.label ?? selectedSlot}`
                      : 'Page Photo Slots'}
                  </h3>
                  <div className="xp-sidepane-body space-y-1.5">
                    <div className="flex flex-wrap gap-1">
                      {activeSlots.map((slot) => (
                        <button
                          key={slot.key}
                          type="button"
                          onClick={() => {
                            playXpClick();
                            setSelectedSlot(slot.key);
                          }}
                          className={`xp-btn h-[20px] px-1.5 text-[10px] ${
                            selectedSlot === slot.key ? 'default' : ''
                          }`}
                        >
                          {slot.label.replace(/^Page \d+ /, '')}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={!selectedSlot}
                      onClick={() => slotUploadRef.current?.click()}
                      className="xp-btn w-full justify-center text-[10.5px] disabled:opacity-50"
                    >
                      <XpImg src="/assets/xp-icons/get-pics.png" size={13} />
                      Upload New Photo
                    </button>
                  </div>
                </div>
              )}

              <div className="xp-sidepane-box">
                <h3>Your Roll ({issue.drops.length})</h3>
                <div className="xp-sidepane-body grid grid-cols-2 gap-1.5">
                  {issue.drops.map((drop, i) => (
                    <button
                      key={drop.id}
                      type="button"
                      draggable={!isClassic}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/fang-drop-id', drop.id);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      onClick={() => {
                        if (!isClassic && selectedSlot) {
                          handleAssignDropToSlot(selectedSlot, drop.id);
                        } else if (!isClassic) {
                          const target = activeSlots[0]?.key ?? 'cover-hero';
                          setSelectedSlot(target);
                          handleAssignDropToSlot(target, drop.id);
                        } else {
                          setSelectedDropId(drop.id);
                        }
                      }}
                      className={`group relative overflow-hidden border bg-white p-0.5 ${
                        selectedDropId === drop.id ? 'border-[#ff4d00] ring-1 ring-[#ff4d00]' : 'border-[#b7b3a6] hover:border-[#316ac5]'
                      }`}
                      title={selectedSlot ? 'Click to place in selected slot' : 'Click to select'}
                    >
                      <img src={drop.imageData} alt="" className="aspect-square w-full object-cover" />
                      <span className="absolute bottom-0.5 left-0.5 bg-black/70 px-1 font-mono text-[8.5px] text-white">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {isClassic && selectedDrop && (
                <div className="xp-sidepane-box">
                  <h3>Frame Actions</h3>
                  <div className="xp-sidepane-body flex gap-1">
                    <button
                      type="button"
                      onClick={() => swapInputRef.current?.click()}
                      className="xp-btn h-[22px] flex-1 text-[10px]"
                    >
                      Swap
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveDrop(selectedDrop.id)}
                      className="xp-btn h-[22px] flex-1 text-[10px] text-[#c22b1d]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTool === 'pages' && (
            <div className="xp-sidepane-box special">
              <h3>Booklet Structure</h3>
              <div className="xp-sidepane-body space-y-1.5">
                {SECTION_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playXpClick();
                      setSection(tab.id);
                      setViewMode('editor');
                    }}
                    className={`flex w-full items-center justify-between border px-2 py-1.5 text-[11px] ${
                      section === tab.id
                        ? 'border-[#003c74] bg-[#dce8fc] font-bold'
                        : 'border-[#c4c0b4] bg-white hover:bg-[#f4f8ff]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="text-[9.5px] text-[#666]">{tab.pages}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    playXpClick();
                    setViewMode('grid');
                  }}
                  className="xp-btn mt-1 w-full justify-center text-[10.5px]"
                >
                  View All Pages
                </button>
              </div>
            </div>
          )}

          <div className="xp-sidepane-box">
            <h3>Active Book</h3>
            <div className="xp-sidepane-body space-y-1 text-[10.5px] text-[#333]">
              <p className="font-bold text-[#111]">{activeTemplate.name}</p>
              <p className="text-[10px] text-[#555]">{activeTemplate.sourceNote}</p>
            </div>
          </div>
        </aside>
        )}

        {/* Center Clean Dotted-Grid Drafting Canvas */}
        <div
          className="relative flex min-w-0 flex-1 flex-col overflow-hidden transition-colors duration-200"
          style={
            issue.canvasMode === 'darkroom'
              ? {
                  backgroundColor: '#191716',
                  backgroundImage: 'radial-gradient(rgba(244, 240, 232, 0.11) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }
              : {
                  backgroundColor: '#ece9e1',
                  backgroundImage:
                    'linear-gradient(to right, rgba(49,106,197,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(49,106,197,0.065) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }
          }
        >
          {/* Top Booklet Page Tabs Strip */}
          {!isClassic && (
            <div className="flex shrink-0 flex-wrap items-center justify-center gap-1 border-b border-[#c6c3b8] bg-[#f4f2ea]/95 px-2 py-1.5">
              {SECTION_TABS.map((tab) => {
                const isActive = viewMode === 'editor' && section === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playXpClick();
                      setSection(tab.id);
                      setViewMode('editor');
                    }}
                    className={`xp-btn h-[22px] px-2 text-[10.5px] ${isActive ? 'default' : ''}`}
                    style={{ minWidth: 0 }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}

          <div
            className="xp-scroll flex flex-1 items-center justify-center p-4 pb-16 sm:p-6 sm:pb-20"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedField(null);
                setSelectedSlot(null);
                setSelectedDropId(null);
                setSelectedOverlayId(null);
              }
            }}
          >
            {isClassic ? (
              <div
                style={{
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'center center',
                  boxShadow: getPageShadowCss(issue.pageShadow),
                }}
                className="relative aspect-[4/5] h-[540px] w-auto shrink-0 overflow-visible border border-[#1a1a1a]/30 transition-transform duration-150"
              >
                <div
                  className="relative h-full w-full overflow-hidden"
                  style={{
                    backgroundColor: canvasBg,
                    filter:
                      getPrintEffectFilter(issue.printEffect) !== 'none'
                        ? getPrintEffectFilter(issue.printEffect)
                        : undefined,
                  }}
                >
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]" style={classicTextureStyle()} />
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
                      const isSelected = selectedDropId === drop.id;
                      const isCutTape = issue.preset === 'cut_and_tape';
                      const isMinimal = issue.preset === 'minimal_print';
                      const clipPath = isCutTape ? generateDeckleClipPath(placement.deckleSeed, 1.8) : undefined;
                      return (
                        <motion.div
                          key={drop.id}
                          layout
                          initial={false}
                          animate={{
                            left: `${placement.xPct}%`,
                            top: `${placement.yPct}%`,
                            rotate: placement.rotation,
                            scale: isSelected ? placement.scale * 1.04 : placement.scale,
                          }}
                          transition={SPRING}
                          style={{
                            width: `${placement.widthPct}%`,
                            zIndex: isSelected ? 40 : 10 + placement.zIndex,
                          }}
                          className="absolute -translate-x-1/2 -translate-y-1/2"
                        >
                          {!isMinimal &&
                            placement.tapes.map((tape, tIdx) => (
                              <TapeStrip
                                key={`${drop.id}-t-${tIdx}`}
                                variant={tape.variant}
                                className={`absolute z-30 ${tape.anchor === 'top-left' ? 'left-1 -top-3.5' : tape.anchor === 'top-right' ? 'right-1 -top-3.5' : 'left-1/2 -top-4 -translate-x-1/2'}`}
                                style={{ width: `${tape.widthPct}%`, transform: `rotate(${tape.rotation}deg)` }}
                              />
                            ))}
                          <button
                            type="button"
                            onClick={() => setSelectedDropId(isSelected ? null : drop.id)}
                            style={{ clipPath }}
                            className={`block w-full border border-[#1a1a1a]/20 bg-[#faf7f1] p-1.5 pb-4 text-left shadow-[3px_5px_0_rgba(26,26,26,0.18)] ${isSelected ? 'ring-2 ring-[#316ac5]' : ''}`}
                          >
                            <div className="w-full overflow-hidden bg-[#e8e1d3]" style={{ aspectRatio: String(placement.aspectRatio) }}>
                              <img src={drop.imageData} alt="" className="fang-photo-print h-full w-full object-cover" />
                            </div>
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                  <div className="pointer-events-none absolute bottom-3 left-8 right-8 z-[45] flex justify-between font-mono text-[9px] text-[#1a1a1a]/75">
                    <span>{stampText}</span>
                    <span>FANG</span>
                  </div>
                  <PrintEffectOverlay effect={issue.printEffect} accentColor={pal.accent} />
                </div>
                <ZineOverlayLayer
                    overlays={sectionOverlays}
                    drawingDataUrl={sectionDrawing}
                    interactive={dockMode === 'select'}
                    selectedId={selectedOverlayId}
                    onSelect={(id) => {
                      setSelectedOverlayId(id);
                      if (id) setSelectedDropId(null);
                    }}
                    onUpdateOverlay={handleUpdateOverlay}
                    onDuplicateOverlay={handleDuplicateOverlay}
                    onDeleteOverlay={handleDeleteOverlay}
                  />
                  <DrawingCanvasLayer
                    active={dockMode !== 'select'}
                    tool={dockMode === 'select' ? 'marker' : dockMode}
                    color={drawColor}
                    size={drawSize}
                    existingDataUrl={sectionDrawing}
                    onCommit={handleCommitDrawing}
                  />
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid w-full max-w-[820px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {SECTION_TABS.map((tab) => {
                  const spread = tab.id.startsWith('spread');
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        playXpClick();
                        setSection(tab.id);
                        setViewMode('editor');
                      }}
                      className={`group flex flex-col gap-1.5 rounded-[3px] border bg-white p-2 text-left shadow-md transition hover:-translate-y-0.5 hover:border-[#316ac5] ${
                        section === tab.id ? 'border-[#ff4d00] ring-1 ring-[#ff4d00]' : 'border-[#b9b6ac]'
                      } ${spread ? 'sm:col-span-2' : ''}`}
                    >
                      <div className={`w-full overflow-hidden border border-[#1a1a1a]/15 ${spread ? 'aspect-[8/5]' : 'aspect-[4/5]'}`}>
                        <ZinePageRenderer issue={issue} section={tab.id} interactive={false} compact />
                      </div>
                      <span className="flex items-center justify-between font-mono text-[10px] font-bold text-[#222]">
                        <span>{tab.label}</span>
                        <span className="text-[#666]">{tab.pages}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <motion.div
                key={`${activeTemplateId}-${section}`}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: zoom / 100 }}
                transition={{ duration: 0.18 }}
                style={{
                  transformOrigin: 'center center',
                  boxShadow: getPageShadowCss(issue.pageShadow),
                }}
                className={`relative shrink-0 overflow-visible bg-white ${
                  isSpreadSection
                    ? 'aspect-[8/5] w-[min(740px,96%)]'
                    : 'aspect-[4/5] h-[min(480px,64dvh)] w-auto'
                }`}
              >
                <ZinePageRenderer
                  issue={issue}
                  section={section}
                  showGuides={showGuides}
                  selectedField={selectedField}
                  selectedSlot={selectedSlot}
                  onSelectField={handleSelectFieldOnCanvas}
                  onSelectSlot={handleSelectSlotOnCanvas}
                  onChangeField={handleChangeFieldInline}
                  onUpdateSlotFraming={handleUpdateSlotFraming}
                  onDropToSlot={handleAssignDropToSlot}
                  interactive={dockMode === 'select'}
                  suppressOverlays
                />
                <ZineOverlayLayer
                  overlays={sectionOverlays}
                  drawingDataUrl={sectionDrawing}
                  interactive={dockMode === 'select'}
                  selectedId={selectedOverlayId}
                  onSelect={(id) => {
                    setSelectedOverlayId(id);
                    if (id) {
                      setSelectedField(null);
                      setSelectedSlot(null);
                    }
                  }}
                  onUpdateOverlay={handleUpdateOverlay}
                  onDuplicateOverlay={handleDuplicateOverlay}
                  onDeleteOverlay={handleDeleteOverlay}
                />
                <DrawingCanvasLayer
                  active={dockMode !== 'select'}
                  tool={dockMode === 'select' ? 'marker' : dockMode}
                  color={drawColor}
                  size={drawSize}
                  existingDataUrl={sectionDrawing}
                  onCommit={handleCommitDrawing}
                />
              </motion.div>
            )}
          </div>

          {/* Physical Bottom Craft Dock (hidden in All Pages grid) */}
          {viewMode !== 'grid' && (
            <StudioDock
              activeMode={dockMode}
              onModeChange={(mode) => {
                setDockMode(mode);
                if (mode !== 'select') {
                  setSelectedOverlayId(null);
                  setSelectedField(null);
                  setSelectedSlot(null);
                }
              }}
              drawColor={drawColor}
              onDrawColorChange={setDrawColor}
              drawSize={drawSize}
              onDrawSizeChange={setDrawSize}
              hasDrawing={Boolean(sectionDrawing)}
              onClearDrawing={() => handleCommitDrawing(undefined)}
              onAddItem={handleAddLibraryItem}
            />
          )}

          {/* Bottom-right Floating Compact Zoom Pill (hidden in All Pages grid) */}
          {viewMode !== 'grid' && (
            <div className="pointer-events-auto absolute bottom-3 right-2.5 z-30 hidden items-center gap-0.5 rounded-full border border-[#1A1A1A]/20 bg-[#F6F1E7]/95 px-1.5 py-0.5 shadow-[0_4px_14px_rgba(0,0,0,0.18)] backdrop-blur-md md:flex">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(50, z - 10))}
                className="flex h-6 w-6 items-center justify-center rounded-full font-mono text-[13px] font-bold leading-none text-[#1a1a1a] hover:bg-black/8"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setZoom(100)}
                title="Reset zoom to 100%"
                className="min-w-[38px] text-center font-mono text-[10px] font-bold text-[#1a1a1a] hover:text-[#FF4D00]"
              >
                {zoom}%
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(130, z + 10))}
                className="flex h-6 w-6 items-center justify-center rounded-full font-mono text-[13px] font-bold leading-none text-[#1a1a1a] hover:bg-black/8"
              >
                +
              </button>
            </div>
          )}
        </div>

        {/* Floating Right-Side Quick Tool Rail (click active icon to toggle pane!) */}
        <div
          aria-label="Studio tools"
          className="flex shrink-0 flex-row items-center justify-center gap-1.5 border-t border-[#c4c0b4] bg-[#ece9d8] px-2 py-1.5 sm:w-[50px] sm:flex-col sm:justify-start sm:border-l sm:border-t-0 sm:px-0 sm:py-3"
        >
          {railButtons.map((btn) => {
            const active = paneOpen && activeTool === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                title={active ? `Hide ${btn.label}` : btn.label}
                aria-label={btn.label}
                aria-pressed={active}
                onClick={() => {
                  playXpClick();
                  if (paneOpen && activeTool === btn.id) {
                    setPaneOpen(false);
                  } else {
                    setActiveTool(btn.id);
                    setPaneOpen(true);
                  }
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                  active
                    ? 'border-[#003c74] bg-white shadow-[0_0_0_2px_#a9c4f4,0_3px_8px_rgba(0,0,0,0.2)]'
                    : 'border-[#b9b4a4] bg-[#faf9f4] hover:border-[#316ac5] hover:bg-white'
                }`}
              >
                <XpImg src={btn.icon} size={20} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Classic XP Status Bar */}
      <div className="xp-statusbar">
        <span className="xp-status-cell flex-1">
          {activeTemplate.name} · {isClassic ? 'Single Sheet' : `${SECTION_TABS.find((t) => t.id === section)?.label}`} · {issue.drops.length} photos
        </span>
        <span className="xp-status-cell hidden sm:flex">
          Emulsion: {EMULSION_OPTIONS.find((e) => e.id === (issue.emulsion ?? activeTemplate.defaultEmulsion))?.short}
        </span>
        <span className="xp-status-cell hidden sm:flex">Texture: {issue.texture}</span>
        <span className="xp-status-cell">Zoom: {zoom}%</span>
      </div>

      <PreviewTheater
        issue={issue}
        open={previewOpen}
        initialSection={section}
        onClose={() => setPreviewOpen(false)}
        onOpenExport={onOpenExport}
      />
    </XpWindow>
  );
}
