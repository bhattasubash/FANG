'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import { motion } from 'framer-motion';
import { Coffee, Copy, Mail, Printer, Share2 } from 'lucide-react';
import { COPY, formatIssueStamp } from '@/lib/constants';
import { buildFeedbackMailto } from '@/lib/support';
import {
  buildCarouselSlideFiles,
  buildFoldySheetPdfBlob,
  buildStoryCardBlob,
  copyStoryCardToClipboard,
  exportCarouselZip,
  exportDoubleSpreadsZip,
  exportFoldySheetPdf,
  exportFoldySheetPng,
  exportStoryCard,
  FOLDY_PAPER_SIZES,
  printFoldySheetPdf,
} from '@/lib/exporter';
import { playStampThud, playXpClick } from '@/lib/foley';
import { getTemplate } from '@/lib/zine-templates';
import type { ExportFormat, FoldyPaperSize, ZineIssue } from '@/types/zine';
import { PrintedStamp } from './PrintIcons';
import ZinePageRenderer from './ZinePageRenderer';
import { IconPrinter } from './XpIcons';

interface ExportModalProps {
  issue: ZineIssue | null;
  open: boolean;
  onClose: () => void;
  onStartNew: () => void;
  onOpenCoffee: () => void;
  onToast: (message: string) => void;
}

const FORMAT_OPTIONS: {
  id: ExportFormat;
  group: 'screens' | 'printing';
  title: string;
  sub: string;
  cta: string;
  icon: string;
}[] = [
  {
    id: 'carousel',
    group: 'screens',
    title: '4:5 Carousel (ZIP)',
    sub: 'Cover + 01–06 + Back (IG)',
    cta: 'Download Pages (ZIP)',
    icon: '/assets/xp-icons/zip.png',
  },
  {
    id: 'story',
    group: 'screens',
    title: '9:16 Story Card',
    sub: 'IG & WhatsApp vertical PNG',
    cta: 'Download Story PNG',
    icon: '/assets/xp-icons/pictures.png',
  },
  {
    id: 'foldy',
    group: 'printing',
    title: '8-Page Foldy Sheet',
    sub: 'True-scale PDF or PNG (A4 / Letter)',
    cta: 'Download PDF',
    icon: '/assets/xp-icons/print-file.png',
  },
  {
    id: 'spreads',
    group: 'printing',
    title: 'Double Spreads (ZIP)',
    sub: 'Paired spreads (portfolio & print)',
    cta: 'Download Spreads (ZIP)',
    icon: '/assets/xp-icons/spread-view.png',
  },
];

export default function ExportModal({
  issue,
  open,
  onClose,
  onStartNew,
  onOpenCoffee,
  onToast,
}: ExportModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [format, setFormat] = useState<ExportFormat>('carousel');
  const [paperSize, setPaperSize] = useState<FoldyPaperSize>('a4');
  const [foldyFileType, setFoldyFileType] = useState<'pdf' | 'png'>('pdf');
  const [isPrinting, setIsPrinting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [didPrint, setDidPrint] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
      try {
        const probe = new File([new Uint8Array([0])], 'probe.png', { type: 'image/png' });
        setCanShareFiles(navigator.canShare({ files: [probe] }));
      } catch {
        setCanShareFiles(false);
      }
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setDidPrint(false);
      setProgress(0);
      setIsPrinting(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback for closedby="any" light dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const handleClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', handleClick);
    return () => dialog.removeEventListener('click', handleClick);
  }, []);

  const handleDownload = async () => {
    if (!issue || isPrinting) return;
    playXpClick();
    setIsPrinting(true);
    setDidPrint(false);
    setProgress(10);

    try {
      if (format === 'carousel') {
        await exportCarouselZip(issue, setProgress);
      } else if (format === 'spreads') {
        await exportDoubleSpreadsZip(issue, setProgress);
      } else if (format === 'foldy') {
        if (foldyFileType === 'pdf') {
          await exportFoldySheetPdf(issue, setProgress, paperSize);
        } else {
          await exportFoldySheetPng(issue, setProgress, paperSize);
        }
      } else {
        await exportStoryCard(issue, setProgress);
      }
      track(
        'export_completed',
        format === 'foldy' ? { format, paperSize, fileType: foldyFileType } : { format }
      );
      playStampThud();
      setDidPrint(true);
    } catch (err) {
      console.error('Export error:', err);
      onToast(COPY.toasts.exportFail);
    } finally {
      setIsPrinting(false);
    }
  };

  const handlePrintNow = async () => {
    if (!issue || isPrinting) return;
    playXpClick();
    setIsPrinting(true);
    setProgress(10);
    try {
      const result = await printFoldySheetPdf(issue, setProgress, paperSize);
      track('print_clicked', { paperSize, result });
      if (result === 'blocked') {
        onToast('Popup blocked — PDF downloaded so you can print directly.');
      }
      playStampThud();
      setDidPrint(true);
    } catch (err) {
      console.error('Print error:', err);
      onToast(COPY.toasts.exportFail);
    } finally {
      setIsPrinting(false);
    }
  };

  const handleShare = async () => {
    if (!issue || isPrinting) return;
    playXpClick();
    setIsPrinting(true);
    setProgress(12);
    const title = issue.title || `FANG Issue #${String(issue.issueNumber).padStart(2, '0')}`;

    try {
      if (canShareFiles) {
        let files: File[] = [];
        if (format === 'carousel') {
          files = await buildCarouselSlideFiles(issue, setProgress);
        } else if (format === 'foldy') {
          const { blob, filename } = await buildFoldySheetPdfBlob(issue, setProgress, paperSize);
          files = [new File([blob], filename, { type: 'application/pdf' })];
        } else {
          const blob = await buildStoryCardBlob(issue, setProgress);
          files = [
            new File(
              [blob],
              `fang-issue-${String(issue.issueNumber).padStart(2, '0')}-story.png`,
              { type: 'image/png' }
            ),
          ];
        }

        if (navigator.canShare?.({ files })) {
          await navigator.share({
            title,
            text: `${title} — made with FANG XP`,
            files,
          });
          track('export_shared', { format });
          onToast('Shared straight from your browser.');
          return;
        }
      }

      // Desktop fallback: copy 9:16 Story PNG straight to clipboard
      const copied = await copyStoryCardToClipboard(issue);
      if (copied) {
        track('export_copied_clipboard', { format });
        onToast('Story card copied — paste straight into WhatsApp, Slack, or Discord.');
      } else {
        onToast('Direct share is not available in this browser — use Download instead.');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      console.error('Share error:', err);
      onToast('Could not share right now — use Download instead.');
    } finally {
      setIsPrinting(false);
      setProgress(0);
    }
  };

  if (!issue) return null;
  const stampText = formatIssueStamp(issue.issueNumber, issue.dateLabel);
  const tpl = getTemplate(issue.templateId);
  const isClassic = (issue.templateId ?? 'color-block') === 'classic-collage';
  const activeOption = FORMAT_OPTIONS.find((f) => f.id === format) ?? FORMAT_OPTIONS[0];

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="export-modal-title"
      onClose={onClose}
      className="xp-dialog"
      style={{ maxWidth: 'min(96vw, 620px)' }}
    >
      <div className="xpwin">
        <div className="xp-titlebar">
          <IconPrinter size={16} />
          <span id="export-modal-title" className="xp-titlebar-text">
            {COPY.export.header} — {tpl.name} · {stampText}
          </span>
          <div className="xp-caps">
            <button
              type="button"
              aria-label="Close export modal"
              onClick={onClose}
              className="xp-cap close"
            />
          </div>
        </div>

        <div className="xp-win-body p-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {([
              { key: 'screens', label: 'For screens' },
              { key: 'printing', label: 'For printing' },
            ] as const).map((group) => (
              <fieldset key={group.key} className="xp-groupbox">
                <legend>{group.label}</legend>
                <div className="flex flex-col gap-1.5">
                  {FORMAT_OPTIONS.filter((opt) => opt.group === group.key).map((opt) => {
                    const disabled = isClassic && (opt.id === 'spreads' || opt.id === 'foldy');
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-2 rounded-[2px] border p-1.5 text-[11.5px] ${
                          disabled
                            ? 'cursor-not-allowed border-[#d0ccc0] opacity-45'
                            : format === opt.id
                              ? 'cursor-pointer border-[#003c74] bg-[#dce8fc]'
                              : 'cursor-pointer border-[#c4c0b4] bg-white hover:bg-[#f4f8ff]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="export-format"
                          disabled={disabled}
                          checked={format === opt.id}
                          onChange={() => {
                            playXpClick();
                            setFormat(opt.id);
                            setDidPrint(false);
                          }}
                          className="mt-1"
                        />
                        <img
                          src={opt.icon}
                          alt=""
                          width={18}
                          height={18}
                          className="mt-0.5 h-[18px] w-[18px] shrink-0 object-contain"
                        />
                        <span>
                          <span className="block font-bold leading-tight">{opt.title}</span>
                          <span className="block text-[10px] text-[#5b5a52]">{opt.sub}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          {/* Live Proof Preview Box */}
          <div
            className="relative mt-3 flex flex-col items-center justify-center border border-[#7f9db9] p-4 shadow-inner"
            style={{
              backgroundColor: '#e9e7ee',
              backgroundImage: 'radial-gradient(rgba(82,78,98,0.22) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          >
            {isClassic ? (
              <div className="flex aspect-[4/5] w-44 flex-col justify-between border border-[#1a1a1a] bg-[#f4f0e8] p-3 shadow-md">
                <span className="font-serif text-lg leading-none">{issue.title}</span>
                <div className="grid grid-cols-2 gap-1">
                  {issue.drops.slice(0, 4).map((d) => (
                    <img key={d.id} src={d.imageData} alt="" className="aspect-square w-full object-cover" />
                  ))}
                </div>
                <span className="font-mono text-[8px] text-[#666]">{stampText}</span>
              </div>
            ) : format === 'foldy' ? (
              <div
                className={`relative grid w-full max-w-[384px] grid-cols-4 grid-rows-2 border border-[#1a1a1a] bg-white shadow-md ${
                  paperSize === 'letter' ? 'aspect-[11/8.5]' : 'aspect-[297/210]'
                }`}
              >
                {[
                  { s: 'spread-2' as const, side: 'right' as const }, // 04
                  { s: 'spread-2' as const, side: 'left' as const },  // 03
                  { s: 'spread-1' as const, side: 'right' as const }, // 02
                  { s: 'spread-1' as const, side: 'left' as const },  // 01
                ].map((item, idx) => (
                  <div
                    key={`top-${idx}`}
                    className="relative h-full w-full rotate-180 overflow-hidden border border-black/10"
                  >
                    <div
                      className="pointer-events-none origin-top-left"
                      style={{ width: 240, height: 300, transform: 'scale(0.42)' }}
                    >
                      <ZinePageRenderer
                        issue={issue}
                        section={item.s}
                        pageSide={item.side}
                        interactive={false}
                      />
                    </div>
                  </div>
                ))}
                {[
                  { s: 'spread-3' as const, side: 'left' as const },  // 05
                  { s: 'spread-3' as const, side: 'right' as const }, // 06
                  { s: 'back' as const, side: 'both' as const },      // Back
                  { s: 'cover' as const, side: 'both' as const },     // Cover
                ].map((item, idx) => (
                  <div
                    key={`bot-${idx}`}
                    className="relative h-full w-full overflow-hidden border border-black/10"
                  >
                    <div
                      className="pointer-events-none origin-top-left"
                      style={{ width: 240, height: 300, transform: 'scale(0.42)' }}
                    >
                      <ZinePageRenderer
                        issue={issue}
                        section={item.s}
                        pageSide={item.side}
                        interactive={false}
                      />
                    </div>
                  </div>
                ))}
                {/* Fold & Cut guide overlay matching the exported printable PNG */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
                  <div className="absolute inset-y-0 left-1/4 border-l border-dashed border-black/55" />
                  <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-black/55" />
                  <div className="absolute inset-y-0 left-3/4 border-l border-dashed border-black/55" />
                  <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-black/55" />
                  <div className="absolute left-1/4 right-1/4 top-1/2 border-t-2 border-dashed border-[#D93829]" />
                </div>
              </div>
            ) : format === 'spreads' ? (
              <div className="aspect-[8/5] w-full max-w-[360px] overflow-hidden border border-[#1a1a1a] bg-white shadow-lg">
                <ZinePageRenderer issue={issue} section="spread-3" interactive={false} compact />
              </div>
            ) : (
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                className={`overflow-hidden border border-[#1a1a1a] bg-white shadow-lg ${
                  format === 'story' ? 'aspect-[9/16] w-32 bg-[#f4f0e8] p-2' : 'aspect-[4/5] w-44'
                }`}
              >
                <ZinePageRenderer issue={issue} section="cover" interactive={false} compact />
              </motion.div>
            )}

            {format === 'foldy' && (
              <div className="mt-2.5 flex flex-col items-center gap-1.5">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <div
                    role="radiogroup"
                    aria-label="Paper size"
                    className="inline-flex border border-[#7f9db9] bg-white"
                  >
                    {(['a4', 'letter'] as const).map((size) => {
                      const spec = FOLDY_PAPER_SIZES[size];
                      const active = paperSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            playXpClick();
                            setPaperSize(size);
                            setDidPrint(false);
                          }}
                          className={`px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                            size === 'letter' ? 'border-l border-[#7f9db9]' : ''
                          } ${
                            active
                              ? 'bg-[#003c74] text-white'
                              : 'bg-white text-[#1a1a1a] hover:bg-[#dce8fc]'
                          }`}
                        >
                          {spec.label} ({spec.dims})
                        </button>
                      );
                    })}
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Print file type"
                    className="inline-flex border border-[#7f9db9] bg-white"
                  >
                    {(['pdf', 'png'] as const).map((ft) => {
                      const active = foldyFileType === ft;
                      return (
                        <button
                          key={ft}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            playXpClick();
                            setFoldyFileType(ft);
                            setDidPrint(false);
                          }}
                          className={`px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition-colors ${
                            ft === 'png' ? 'border-l border-[#7f9db9]' : ''
                          } ${
                            active
                              ? 'bg-[#003c74] text-white'
                              : 'bg-white text-[#1a1a1a] hover:bg-[#dce8fc]'
                          }`}
                        >
                          {ft}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="font-mono text-[9.5px] font-bold text-[#c22b1d]">
                  {FOLDY_PAPER_SIZES[paperSize].label} Landscape · Print 1 sheet at 100%, fold dotted lines, cut center slit
                </p>
              </div>
            )}

            {didPrint && (
              <motion.div
                initial={{ scale: 1.6, rotate: -18, opacity: 0 }}
                animate={{ scale: 1, rotate: -8, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                className="absolute right-6 top-5"
              >
                <PrintedStamp />
              </motion.div>
            )}
          </div>

          {isPrinting && (
            <div className="mt-3 space-y-1">
              <p className="text-[11px] font-bold text-[#111]">{COPY.export.rendering}</p>
              <div className="xp-progress-track">
                <div className="xp-progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {didPrint && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#c8c6b4] bg-[#ffffe1] px-2.5 py-1.5 text-[11.5px] text-[#111]">
              <span className="font-bold">{COPY.export.success}</span>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={buildFeedbackMailto()}
                  onClick={() => track('feedback_clicked', { source: 'export_success' })}
                  className="xp-link text-[11px]"
                >
                  <Mail className="h-3 w-3" aria-hidden="true" />
                  Feedback
                </a>
                <button
                  type="button"
                  onClick={() => {
                    playXpClick();
                    track('coffee_modal_opened', { source: 'export_success' });
                    onOpenCoffee();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#8a5400] bg-[#ffe07d] px-2 py-0.5 text-[11px] font-bold text-[#3a1f04] hover:bg-[#ffd24d]"
                >
                  <Coffee className="h-3 w-3" aria-hidden="true" />
                  Buy me a coffee
                </button>
              </div>
            </div>
          )}

          {/* Classic XP dialog buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#d0ccc0] pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={onClose} className="xp-btn">
                {COPY.export.keepShuffling}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartNew();
                }}
                className="xp-btn"
              >
                {COPY.export.newIssue}
              </button>
              {!didPrint && (
                <>
                  <a
                    href={buildFeedbackMailto()}
                    onClick={() => track('feedback_clicked', { source: 'export_footer' })}
                    className="xp-link ml-1 text-[11px]"
                  >
                    <Mail className="h-3 w-3" aria-hidden="true" />
                    Feedback
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      playXpClick();
                      track('coffee_modal_opened', { source: 'export_footer' });
                      onOpenCoffee();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#8a4300] underline underline-offset-2 hover:text-[#111]"
                  >
                    <Coffee className="h-3 w-3" aria-hidden="true" />
                    Buy coffee
                  </button>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {format === 'foldy' && !isClassic && (
                <button
                  type="button"
                  disabled={isPrinting}
                  onClick={() => void handlePrintNow()}
                  className="xp-btn px-2.5"
                  style={{ minWidth: 0 }}
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print
                </button>
              )}
              <button
                type="button"
                disabled={isPrinting}
                onClick={() => void handleShare()}
                className="xp-btn px-2.5"
                style={{ minWidth: 0 }}
                title={canShareFiles ? 'Share directly via your device share sheet' : 'Copy Story PNG to clipboard'}
              >
                {canShareFiles ? (
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {canShareFiles ? 'Share' : 'Copy'}
              </button>
              <button
                type="button"
                disabled={isPrinting}
                onClick={() => void handleDownload()}
                className="xp-btn accent px-3.5"
                style={{ minWidth: 0 }}
              >
                {format === 'foldy'
                  ? foldyFileType === 'pdf'
                    ? 'Download PDF'
                    : 'Download PNG'
                  : activeOption.cta}
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
