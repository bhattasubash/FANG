'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Coffee, Download, FolderOpen, Mail, MoreHorizontal, Trash2, Upload } from 'lucide-react';
import { track } from '@vercel/analytics';
import { downloadBackupFile, parseAndValidateBackup } from '@/lib/backup';
import { ASSETS, COPY, formatShelfDate } from '@/lib/constants';
import { buildFeedbackMailto } from '@/lib/support';
import { playXpClick, playXpError } from '@/lib/foley';
import type { ZineIssue } from '@/types/zine';
import XpWindow from './XpWindow';
import {
  IconCameraRoll,
  IconFilmStrip,
  IconFolder,
  IconNotepad,
  IconWarnBadge,
  IconZineStudio,
} from './XpIcons';

interface ZineDeskProps {
  mode: 'welcome' | 'shelf' | 'readme';
  issues: ZineIssue[];
  nextIssueNumber: number;
  onStartNew: (presetTitle?: string) => void;
  onQuickSample: () => void;
  onOpenShelf: () => void;
  onOpenReadme: () => void;
  onCloseWindow: () => void;
  onOpenIssue: (issue: ZineIssue) => void;
  onExportIssue: (issue: ZineIssue) => void;
  onDeleteIssue: (id: string) => void;
  onImportIssues: (issues: ZineIssue[]) => Promise<void>;
  onOpenCoffee: () => void;
  onToast: (message: string) => void;
}

export default function ZineDesk({
  mode,
  issues,
  nextIssueNumber,
  onStartNew,
  onQuickSample,
  onOpenShelf,
  onOpenReadme,
  onCloseWindow,
  onOpenIssue,
  onExportIssue,
  onDeleteIssue,
  onImportIssues,
  onOpenCoffee,
  onToast,
}: ZineDeskProps) {
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(issues[0]?.id ?? null);
  const [menuIssueId, setMenuIssueId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ZineIssue | null>(null);
  const [quickTitle, setQuickTitle] = useState('');
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const handleImportBackupFile = async (file: File) => {
    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.ok) {
        onToast(result.error);
        return;
      }
      await onImportIssues(result.issues);
      track('backup_imported', { count: result.issues.length });
      onToast(
        `Restored ${result.issues.length} ${result.issues.length === 1 ? 'issue' : 'issues'} to Your Shelf.`
      );
    } catch {
      onToast('Could not read that backup file.');
    } finally {
      if (backupInputRef.current) backupInputRef.current.value = '';
    }
  };

  const selectedIssue = issues.find((i) => i.id === selectedIssueId) ?? issues[0] ?? null;
  const issueBadge = `#${String(nextIssueNumber).padStart(2, '0')}`;

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    if (pendingDelete && !dialog.open) {
      playXpError();
      dialog.showModal();
    } else if (!pendingDelete && dialog.open) {
      dialog.close();
    }
  }, [pendingDelete]);

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const onClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', onClick);
    return () => dialog.removeEventListener('click', onClick);
  }, []);

  if (mode === 'welcome') {
    return (
      <XpWindow
        title="Welcome to FANG XP"
        icon={<IconZineStudio size={16} />}
        onClose={onCloseWindow}
        onMinimize={onCloseWindow}
        className="w-full max-w-[500px]"
      >
        <div className="p-5 pb-4">
          <div className="flex items-start gap-4">
            <div className="shrink-0">
              <img
                src={ASSETS.logos.snake}
                alt="FANG XP digital zine maker emblem"
                className="fang-ink-mark h-14 w-auto object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-serif text-[2rem] leading-[0.98] text-[#111]">
                {COPY.desk.headline}
              </h1>
              <p className="mt-2 text-[12px] leading-snug text-[#222]">
                {COPY.desk.subhead}
              </p>
              <p className="mt-2 font-mono text-[10.5px] text-[#5b5a52]">
                Free digital zine maker · Runs in your browser · Under 60 seconds
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              playXpClick();
              onStartNew(quickTitle.trim());
            }}
            className="mt-4 flex items-center gap-2 border-t border-[#d0ccc0] pt-3"
          >
            <label htmlFor="welcome-issue-name" className="shrink-0 text-[11px] text-[#333]">
              Issue name:
            </label>
            <input
              id="welcome-issue-name"
              type="text"
              value={quickTitle}
              maxLength={60}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder={COPY.drop.titlePlaceholder}
              className="xp-input min-w-0 flex-1"
            />
          </form>

          {/* Classic XP dialog footer actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                playXpClick();
                onOpenReadme();
              }}
              className="xp-link text-[11px]"
            >
              <IconNotepad size={15} />
              What is a zine?
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playXpClick();
                  onOpenShelf();
                }}
                className="xp-btn"
              >
                Your Shelf ({issues.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  playXpClick();
                  onQuickSample();
                }}
                className="xp-btn"
              >
                Sample Roll
              </button>
              <button
                type="button"
                onClick={() => {
                  playXpClick();
                  onStartNew(quickTitle.trim());
                }}
                className="xp-btn default"
              >
                {COPY.desk.cta(nextIssueNumber)}
              </button>
            </div>
          </div>

          <nav
            aria-label="Zine guides and templates"
            className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#d8d4c8] pt-2.5 font-mono text-[10.5px] text-[#4a4942]"
          >
            <Link href="/templates" className="underline underline-offset-2 hover:text-[#111]">
              Templates
            </Link>
            <Link
              href="/photo-dump-maker"
              className="underline underline-offset-2 hover:text-[#111]"
            >
              Photo Dump
            </Link>
            <Link
              href="/instagram-carousel-maker"
              className="underline underline-offset-2 hover:text-[#111]"
            >
              IG Carousel
            </Link>
            <Link href="/foldy-zine-maker" className="underline underline-offset-2 hover:text-[#111]">
              Foldy Guide
            </Link>
            <Link href="/compare" className="underline underline-offset-2 hover:text-[#111]">
              Compare
            </Link>
            <Link href="/blog" className="underline underline-offset-2 hover:text-[#111]">
              Guides &amp; Blog
            </Link>
            <Link href="/what-is-a-zine" className="underline underline-offset-2 hover:text-[#111]">
              FAQ &amp; History
            </Link>
            <span className="ml-auto flex items-center gap-2">
              <a
                href={buildFeedbackMailto()}
                onClick={() => {
                  playXpClick();
                  track('feedback_clicked', { source: 'welcome_window' });
                }}
                className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-[#111]"
              >
                <Mail className="h-3 w-3" aria-hidden="true" />
                Feedback
              </a>
              <button
                type="button"
                onClick={() => {
                  playXpClick();
                  track('coffee_modal_opened', { source: 'welcome_window' });
                  onOpenCoffee();
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#8a4300] underline underline-offset-2 hover:text-[#111]"
              >
                <Coffee className="h-3 w-3" aria-hidden="true" />
                Buy Coffee
              </button>
            </span>
          </nav>
        </div>
      </XpWindow>
    );
  }

  if (mode === 'readme') {
    return (
      <XpWindow
        title="README.txt - Notepad"
        icon={<IconNotepad size={16} />}
        onClose={onCloseWindow}
        onMinimize={onCloseWindow}
        className="w-full max-w-[580px] max-h-[calc(100dvh-76px)]"
      >
        <div className="xp-menubar">
          <span className="xp-menubar-item">File</span>
          <span className="xp-menubar-item">Edit</span>
          <span className="xp-menubar-item">Format</span>
          <span className="xp-menubar-item">Help</span>
        </div>
        <div className="xp-scroll max-h-[420px] bg-white p-5 font-mono text-[12px] leading-relaxed text-[#1a1a1a]">
          <h2 className="font-bold">FANG XP — DIY DIGITAL ZINE MAKER (V1)</h2>
          <p className="mt-1 text-[#6d6c62]">========================================</p>
          <p className="mt-3">
            A zine is a self-published, small-circulation booklet made outside commercial
            rules — photocopied, stapled, taped, and handed straight to friends.
          </p>
          <p className="mt-3">
            From 1930s sci-fi bulletins, to carbon-paper copies of Vice Versa passed by
            hand, to 1970s punk fanzines (Sniffin&apos; Glue), to 1990s riot grrrl Xeroxed
            booklets (Slant):
          </p>
          <p className="mt-3 border-l-4 border-[#ff4d00] bg-[#f4f0e8] px-3 py-2 italic">
            &quot;Zine-making isn&apos;t about rules or knowledge; it&apos;s about freedom
            and (guess what?) POWER.&quot;
          </p>
          <h3 className="mt-3 font-bold">How it works</h3>
          <p className="mt-1">
            FANG puts that cut-and-tape magic inside a nostalgic desktop window:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Drop 3 to 8 raw camera-roll photos (messy works best).</li>
            <li>Hit Shuffle until the spread feels right.</li>
            <li>Swap Style (Paper Archive, Cut &amp; Tape, Minimal Print).</li>
            <li>Swap Texture (Matte, Grain, Wrinkled) and Chaos.</li>
            <li>Print 4:5 Carousel ZIPs or 9:16 Story cards right in your browser.</li>
          </ul>
          <p className="mt-3 text-[#6d6c62]">
            No login. No cloud uploads. Everything stays on your device.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-[#d8d4c8] pt-3 text-[11px]">
            <Link href="/templates" className="underline hover:text-[#ff4d00]">
              Browse 7 templates
            </Link>
            <Link href="/foldy-zine-maker" className="underline hover:text-[#ff4d00]">
              A4 foldy guide
            </Link>
            <Link href="/instagram-carousel-maker" className="underline hover:text-[#ff4d00]">
              IG carousel guide
            </Link>
            <Link href="/compare" className="underline hover:text-[#ff4d00]">
              Compare zine makers
            </Link>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <a
                href={buildFeedbackMailto()}
                onClick={() => track('feedback_clicked', { source: 'readme' })}
                className="inline-flex items-center gap-1 underline hover:text-[#ff4d00]"
              >
                <Mail className="h-3 w-3" aria-hidden="true" />
                Send feedback
              </a>
              <button
                type="button"
                onClick={() => {
                  playXpClick();
                  track('coffee_modal_opened', { source: 'readme' });
                  onOpenCoffee();
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#8a4300] underline hover:text-[#ff4d00]"
              >
                <Coffee className="h-3 w-3" aria-hidden="true" />
                Buy Me a Coffee
              </button>
            </div>
            <button
              type="button"
              onClick={() => onStartNew()}
              className="xp-btn default"
            >
              {COPY.desk.cta(nextIssueNumber)}
            </button>
          </div>
        </div>
        <div className="xp-statusbar">
          <span className="xp-status-cell flex-1">Ln 1, Col 1</span>
          <span className="xp-status-cell">UTF-8</span>
        </div>
      </XpWindow>
    );
  }

  // mode === 'shelf' — Authentic kayzee-xp "My Projects" Explorer window
  return (
    <>
      <XpWindow
        title={COPY.desk.shelfHeading}
        icon={<IconFolder size={16} />}
        onClose={onCloseWindow}
        onMinimize={onCloseWindow}
        className="w-full max-w-[780px] h-[min(540px,calc(100dvh-76px))]"
      >
        <div className="xp-menubar">
          <button type="button" onClick={() => onStartNew()} className="xp-menubar-item">
            File
          </button>
          <button type="button" onClick={() => onQuickSample()} className="xp-menubar-item">
            Samples
          </button>
          <button type="button" onClick={onOpenReadme} className="xp-menubar-item">
            Help
          </button>
        </div>

        <div className="xp-addressbar">
          <span className="px-1">Address</span>
          <div className="xp-addr-field">
            <IconFolder size={14} />
            <span>Desktop &gt; {COPY.desk.shelfHeading}</span>
          </div>
          <button
            type="button"
            onClick={() => onStartNew()}
            className="xp-btn h-[22px] min-w-[64px] px-2 text-[11px]"
          >
            + New
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          {/* Iconic XP Blue Left Task Pane */}
          <aside className="xp-sidepane w-full shrink-0 sm:w-[190px]">
            <div className="xp-sidepane-box special">
              <h3>Zine Tasks</h3>
              <div className="xp-sidepane-body flex flex-col gap-1">
                <button type="button" onClick={() => onStartNew()} className="xp-link">
                  <IconCameraRoll size={15} />
                  Start Issue {issueBadge}
                </button>
                <button type="button" onClick={() => onQuickSample()} className="xp-link">
                  <IconFilmStrip size={15} />
                  Load sample roll
                </button>
                {selectedIssue && (
                  <button
                    type="button"
                    onClick={() => onOpenIssue(selectedIssue)}
                    className="xp-link"
                  >
                    <IconZineStudio size={15} />
                    Open in Studio
                  </button>
                )}
              </div>
            </div>

            <div className="xp-sidepane-box">
              <h3>Backup (.fang)</h3>
              <div className="xp-sidepane-body flex flex-col gap-1">
                <input
                  ref={backupInputRef}
                  type="file"
                  accept=".json,.fang,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleImportBackupFile(f);
                  }}
                />
                <button
                  type="button"
                  disabled={issues.length === 0}
                  onClick={() => {
                    playXpClick();
                    downloadBackupFile(issues);
                    track('backup_exported', { count: issues.length });
                    onToast(`Saved ${issues.length} ${issues.length === 1 ? 'issue' : 'issues'} to .fang.json backup.`);
                  }}
                  className="xp-link disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Export shelf backup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playXpClick();
                    backupInputRef.current?.click();
                  }}
                  className="xp-link"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Restore backup…
                </button>
              </div>
            </div>

            <div className="xp-sidepane-box">
              <h3>Other Places</h3>
              <div className="xp-sidepane-body flex flex-col gap-1">
                <button type="button" onClick={onOpenReadme} className="xp-link">
                  <IconNotepad size={15} />
                  README.txt
                </button>
              </div>
            </div>

            <div className="xp-sidepane-box hidden sm:block">
              <h3>Details</h3>
              <div className="xp-sidepane-body text-[11px] leading-snug">
                {selectedIssue ? (
                  <>
                    <p className="font-bold">
                      {selectedIssue.title || `Issue #${String(selectedIssue.issueNumber).padStart(2, '0')}`}
                    </p>
                    <p className="mt-1 text-[#333]">
                      {COPY.desk.issueMeta(
                        selectedIssue.issueNumber,
                        formatShelfDate(selectedIssue.dateLabel),
                        selectedIssue.drops.length
                      )}
                    </p>
                    <p className="mt-1 text-[#555]">
                      Preset: {selectedIssue.preset.replace(/_/g, ' ')}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold">{COPY.desk.shelfHeading}</p>
                    <p className="mt-1 text-[#333]">{COPY.desk.shelfSubtext}</p>
                  </>
                )}
              </div>
            </div>
          </aside>

          {/* Right Explorer Content Pane */}
          <div className="xp-scroll flex-1 bg-white p-4">
            <h2 className="mb-3 border-b border-[#b9d0f2] pb-1 font-bold text-[#215dc6]">
              Saved Zines ({issues.length})
            </h2>

            {issues.length === 0 ? (
              <div className="flex h-[240px] flex-col items-center justify-center gap-3 text-center">
                <img
                  src={ASSETS.logos.snake}
                  alt=""
                  className="fang-ink-mark h-14 w-auto opacity-30"
                />
                <p className="max-w-xs text-[12px] text-[#555]">{COPY.desk.emptyState}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => onQuickSample()} className="xp-btn">
                    Load sample roll
                  </button>
                  <button type="button" onClick={() => onStartNew()} className="xp-btn default">
                    {COPY.desk.cta(nextIssueNumber)}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {issues.map((issue) => {
                  const isSelected = selectedIssue?.id === issue.id;
                  const coverImg = issue.drops[0]?.imageData;
                  const isMenuOpen = menuIssueId === issue.id;

                  return (
                    <div
                      key={issue.id}
                      onClick={() => setSelectedIssueId(issue.id)}
                      onDoubleClick={() => onOpenIssue(issue)}
                      className={`relative flex items-center gap-3 border p-2 transition-colors ${
                        isSelected
                          ? 'border-[#316ac5] bg-[#e8f0fc]'
                          : 'border-transparent hover:border-[#b9d0f2] hover:bg-[#f4f8fe]'
                      }`}
                    >
                      <div className="h-[68px] w-[86px] shrink-0 overflow-hidden border border-[#7f9db9] bg-[#f4f0e8] p-0.5 shadow-sm">
                        {coverImg ? (
                          <img
                            src={coverImg}
                            alt={issue.title || `Issue ${issue.issueNumber}`}
                            className="fang-photo-print h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[10px] text-[#777]">
                            EMPTY
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 pr-6">
                        <div className="truncate font-bold text-[#111]">
                          {issue.title || `Issue #${String(issue.issueNumber).padStart(2, '0')}`}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#555]">
                          {COPY.desk.issueMeta(
                            issue.issueNumber,
                            formatShelfDate(issue.dateLabel),
                            issue.drops.length
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenIssue(issue);
                          }}
                          className="xp-link mt-1 text-[11px]"
                        >
                          Open in Studio →
                        </button>
                      </div>

                      <div className="absolute right-1.5 top-1.5">
                        <button
                          type="button"
                          aria-label={`Manage issue ${issue.issueNumber}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuIssueId(isMenuOpen ? null : issue.id);
                          }}
                          className="xp-btn h-[20px] min-w-[24px] px-1"
                        >
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </button>

                        {isMenuOpen && (
                          <div
                            className="absolute right-0 top-6 z-40 w-40 border border-[#aca899] bg-white p-0.5 shadow-[2px_2px_4px_rgba(0,0,0,0.3)]"
                            role="menu"
                          >
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setMenuIssueId(null);
                                onOpenIssue(issue);
                              }}
                              className="flex w-full items-center gap-2 px-2 py-1 text-left text-[11px] hover:bg-[#316ac5] hover:text-white"
                            >
                              <FolderOpen className="h-3 w-3" />
                              {COPY.shelf.open}
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setMenuIssueId(null);
                                onExportIssue(issue);
                              }}
                              className="flex w-full items-center gap-2 px-2 py-1 text-left text-[11px] hover:bg-[#316ac5] hover:text-white"
                            >
                              <Download className="h-3 w-3" />
                              {COPY.shelf.exportAgain}
                            </button>
                            <div className="my-0.5 h-[1px] bg-[#aca899]" />
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setMenuIssueId(null);
                                setPendingDelete(issue);
                              }}
                              className="flex w-full items-center gap-2 px-2 py-1 text-left text-[11px] text-[#c22b1d] hover:bg-[#316ac5] hover:text-white"
                            >
                              <Trash2 className="h-3 w-3" />
                              {COPY.shelf.deleteItem}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="xp-statusbar">
          <span className="xp-status-cell flex-1">
            {issues.length} {issues.length === 1 ? 'object' : 'objects'}
          </span>
          <span className="xp-status-cell">{COPY.desk.shelfSubtext}</span>
        </div>
      </XpWindow>

      {/* Authentic XP Warning Delete Confirmation <dialog> */}
      <dialog
        ref={deleteDialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="delete-dialog-title"
        onClose={() => setPendingDelete(null)}
        className="xp-dialog max-w-[390px]"
      >
        <div className="xpwin">
          <div className="xp-titlebar">
            <span className="xp-titlebar-text">Confirm Delete</span>
            <div className="xp-caps">
              <button
                type="button"
                aria-label="Close"
                onClick={() => setPendingDelete(null)}
                className="xp-cap close"
              />
            </div>
          </div>
          <div className="xp-win-body p-4">
            <div className="flex items-start gap-3">
              <IconWarnBadge size={32} />
              <div>
                <p id="delete-dialog-title" className="text-[12px] font-bold text-[#000]">
                  {COPY.deleteDialog.title}
                </p>
                <p className="mt-1 text-[11px] text-[#444]">{COPY.deleteDialog.body}</p>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  if (pendingDelete) onDeleteIssue(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="xp-btn"
              >
                {COPY.deleteDialog.confirm}
              </button>
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="xp-btn default"
              >
                {COPY.deleteDialog.cancel}
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
