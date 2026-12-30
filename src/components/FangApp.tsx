'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { track } from '@vercel/analytics';
import { Monitor, Moon, Sun, Sunset, Volume2, VolumeX } from 'lucide-react';
import { ASSETS, formatIssueDate } from '@/lib/constants';
import { buildFeedbackMailto } from '@/lib/support';
import {
  isFoleyEnabled,
  playXpBalloon,
  playXpClick,
  playXpClose,
  playXpOpen,
  setFoleyEnabled,
} from '@/lib/foley';
import { loadSampleRoll } from '@/lib/image-utils';
import {
  deleteIssue,
  getNextIssueNumber,
  listIssues,
  saveIssue,
  saveIssuesBulk,
} from '@/lib/storage';
import { installXpCursors } from '@/lib/xp-cursors';
import type { Drop, ZineIssue } from '@/types/zine';
import ZineDesk from './ZineDesk';
import DropZone from './DropZone';
import ComposeStudio from './ComposeStudio';
import ExportModal from './ExportModal';
import CoffeeModal from './CoffeeModal';

const RoomIntro = dynamic(() => import('./RoomIntro'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-[100] bg-[#140c07]">
      <img
        src="/assets/room/poster.jpg"
        alt="Cozy dusk bedroom desk"
        fetchPriority="high"
        className="h-full w-full object-cover"
      />
    </div>
  ),
});
import {
  IconCameraRoll,
  IconCoffee,
  IconDisplay,
  IconEmail,
  IconFilmStrip,
  IconFolder,
  IconInfoBadge,
  IconNotepad,
  IconRecycleBin,
  IconVolume,
  IconZineStudio,
} from './XpIcons';

type OpenWindow = 'none' | 'welcome' | 'shelf' | 'readme' | 'drop' | 'studio';
type TimeOfDay = 'day' | 'sunset' | 'night';

interface ToastItem {
  id: number;
  message: string;
}

export default function FangApp() {
  const [showRoom, setShowRoom] = useState(true);
  const [activeWindow, setActiveWindow] = useState<OpenWindow>('welcome');
  const [issues, setIssues] = useState<ZineIssue[]>([]);
  const [nextIssueNumber, setNextIssueNumber] = useState(1);
  const [deletedCount, setDeletedCount] = useState(0);

  // Active draft (Drop Zone)
  const [draftDrops, setDraftDrops] = useState<Drop[]>([]);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDate, setDraftDate] = useState(() => formatIssueDate());

  // Active composed issue (Studio)
  const [activeIssue, setActiveIssue] = useState<ZineIssue | null>(null);
  const [exportIssue, setExportIssue] = useState<ZineIssue | null>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isCoffeeOpen, setIsCoffeeOpen] = useState(false);

  // XP Shell chrome state
  const [startOpen, setStartOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [crtOn, setCrtOn] = useState(true);
  const [tod, setTod] = useState<TimeOfDay>('day');
  const [showBalloon, setShowBalloon] = useState(true);
  const [clockText, setClockText] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeqRef = useRef(0);
  const storageWarnedRef = useRef(false);

  const pushToast = useCallback((message: string) => {
    toastSeqRef.current += 1;
    const id = toastSeqRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const warnStorageFailure = useCallback(() => {
    if (storageWarnedRef.current) return;
    storageWarnedRef.current = true;
    pushToast("Couldn't save locally — export your issue or download a .fang backup.");
  }, [pushToast]);

  const refreshShelf = useCallback(async () => {
    const [stored, nextNum] = await Promise.all([listIssues(), getNextIssueNumber()]);
    setIssues(stored);
    setNextIssueNumber(nextNum);
  }, []);

  useEffect(() => {
    installXpCursors();
    void refreshShelf();
  }, [refreshShelf]);

  useEffect(() => {
    document.documentElement.setAttribute('data-tod', tod);
  }, [tod]);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      );
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  const openWindow = (win: OpenWindow) => {
    setStartOpen(false);
    setShowBalloon(false);
    playXpOpen();
    setActiveWindow(win);
  };

  const closeWindow = () => {
    playXpClose();
    setActiveWindow('none');
  };

  const handleToggleSound = () => {
    const next = !isFoleyEnabled();
    setFoleyEnabled(next);
    setSoundOn(next);
    if (next) playXpBalloon();
  };

  const handleCycleTod = () => {
    playXpClick();
    setTod((prev) => (prev === 'day' ? 'sunset' : prev === 'sunset' ? 'night' : 'day'));
  };

  const handleStartNew = (presetTitle = '') => {
    setDraftDrops([]);
    setDraftTitle(presetTitle);
    setDraftDate(formatIssueDate());
    setActiveIssue(null);
    openWindow('drop');
  };

  const handleQuickSampleRoll = async () => {
    setStartOpen(false);
    setShowBalloon(false);
    pushToast('Loading 6 sample 35mm frames…');
    try {
      const samples = await loadSampleRoll(6);
      const issue: ZineIssue = {
        id: crypto.randomUUID(),
        issueNumber: nextIssueNumber,
        title: draftTitle.trim() || 'Sunday dump',
        dateLabel: formatIssueDate(),
        preset: 'cut_and_tape',
        texture: 'wrinkled',
        chaos: 'scattered',
        layoutSeed: (Date.now() ^ Math.floor(Math.random() * 999999)) >>> 0,
        createdAt: Date.now(),
        drops: samples,
      };
      setDraftDrops(samples);
      setDraftTitle(issue.title);
      setDraftDate(issue.dateLabel);
      setActiveIssue(issue);
      openWindow('studio');
      await saveIssue(issue);
      await refreshShelf();
    } catch {
      pushToast('Print jammed. Give it one more tap.');
    }
  };

  const handleComposeFromDrop = async () => {
    const issue: ZineIssue = activeIssue
      ? {
          ...activeIssue,
          title: draftTitle.trim(),
          dateLabel: draftDate.trim() || formatIssueDate(),
          drops: draftDrops,
        }
      : {
          id: crypto.randomUUID(),
          issueNumber: nextIssueNumber,
          title: draftTitle.trim(),
          dateLabel: draftDate.trim() || formatIssueDate(),
          preset: 'paper_archive',
          texture: 'matte',
          chaos: 'scattered',
          layoutSeed: (Date.now() ^ Math.floor(Math.random() * 999999)) >>> 0,
          createdAt: Date.now(),
          drops: draftDrops,
        };

    setActiveIssue(issue);
    openWindow('studio');
    try {
      await saveIssue(issue);
      await refreshShelf();
    } catch {
      warnStorageFailure();
    }
  };

  const handleUpdateActiveIssue = async (patch: Partial<ZineIssue>) => {
    if (!activeIssue) return;
    const updated: ZineIssue = { ...activeIssue, ...patch };
    setActiveIssue(updated);
    setDraftDrops(updated.drops);
    setDraftTitle(updated.title);
    setDraftDate(updated.dateLabel);
    try {
      await saveIssue(updated);
      setIssues((prev) => {
        const exists = prev.some((i) => i.id === updated.id);
        return exists ? prev.map((i) => (i.id === updated.id ? updated : i)) : [updated, ...prev];
      });
    } catch {
      warnStorageFailure();
    }
  };

  const handleImportIssues = async (imported: ZineIssue[]) => {
    try {
      await saveIssuesBulk(imported);
      await refreshShelf();
    } catch {
      warnStorageFailure();
    }
  };

  const handleOpenIssue = (issue: ZineIssue) => {
    setActiveIssue(issue);
    setDraftDrops(issue.drops);
    setDraftTitle(issue.title);
    setDraftDate(issue.dateLabel);
    openWindow('studio');
  };

  const handleExportIssue = (issue: ZineIssue) => {
    setExportIssue(issue);
    setIsExportOpen(true);
  };

  const handleDeleteIssue = async (id: string) => {
    try {
      await deleteIssue(id);
      setDeletedCount((c) => c + 1);
      if (activeIssue?.id === id) setActiveIssue(null);
      await refreshShelf();
    } catch {
      // Ignore storage error
    }
  };

  const currentWindowLabel =
    activeWindow === 'welcome'
      ? 'Welcome to FANG XP'
      : activeWindow === 'shelf'
        ? 'Your Shelf'
        : activeWindow === 'readme'
          ? 'README.txt - Notepad'
          : activeWindow === 'drop'
            ? 'Drop your roll'
            : activeWindow === 'studio'
              ? 'FANG Zine Studio'
              : null;

  return (
    <MotionConfig reducedMotion="user">
      {/* Scroll-driven Cycles Bedroom → CRT Zoom Intro */}
      <AnimatePresence>
        {showRoom && (
          <motion.div
            key="room-intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[100]"
          >
            <RoomIntro
              nextIssueNumber={nextIssueNumber}
              onEnterDesktop={() => setShowRoom(false)}
              onJumpToDrop={() => {
                setShowRoom(false);
                handleStartNew();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Real Animated Windows XP Wallpaper Video (user-provided asset) */}
      <div
        className="fang-wallpaper"
        onClick={() => {
          setSelectedIcon(null);
          setStartOpen(false);
        }}
      >
        <video
          src="/assets/windows%20xp%20animated%20wallpaper.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload={showRoom ? 'none' : 'auto'}
          aria-hidden="true"
          className="h-full w-full object-cover transition-[filter] duration-500"
          style={{
            filter:
              tod === 'sunset'
                ? 'sepia(0.35) hue-rotate(-18deg) saturate(1.18) brightness(0.84)'
                : tod === 'night'
                  ? 'brightness(0.42) contrast(1.15) saturate(0.75) hue-rotate(14deg)'
                  : 'none',
          }}
        />
      </div>

      {/* Subtle CRT Scanlines + Film Grain (toggleable from tray) */}
      <div className="fang-grain-overlay" aria-hidden="true" />
      {crtOn && <div className="fang-crt-overlay" aria-hidden="true" />}

      {/* Desktop Icon Shortcuts (left edge column, classic kayzee-xp style) */}
      <nav
        aria-label="Desktop shortcuts"
        className="fixed left-3 top-3 z-10 flex max-h-[calc(100dvh-56px)] flex-col flex-wrap gap-1.5"
      >
        {[
          {
            id: 'new',
            label: 'New Issue',
            icon: <IconCameraRoll size={38} />,
            action: () => handleStartNew(),
          },
          {
            id: 'shelf',
            label: `Your Shelf${issues.length ? ` (${issues.length})` : ''}`,
            icon: <IconFolder size={38} />,
            action: () => openWindow('shelf'),
          },
          {
            id: 'sample',
            label: 'Sample Roll',
            icon: <IconFilmStrip size={38} />,
            action: () => void handleQuickSampleRoll(),
          },
          {
            id: 'studio',
            label: 'FANG Studio',
            icon: <IconZineStudio size={38} />,
            action: () => {
              if (activeIssue) openWindow('studio');
              else if (issues[0]) handleOpenIssue(issues[0]);
              else void handleQuickSampleRoll();
            },
          },
          {
            id: 'readme',
            label: 'README.txt',
            icon: <IconNotepad size={38} />,
            action: () => openWindow('readme'),
          },
          {
            id: 'bin',
            label: deletedCount > 0 ? `Recycle (${deletedCount})` : 'Recycle Bin',
            icon: <IconRecycleBin size={38} full={deletedCount > 0} />,
            action: () =>
              pushToast(
                deletedCount > 0
                  ? `${deletedCount} deleted issue(s) cleared from this browser.`
                  : 'Recycle Bin is empty.'
              ),
          },
          {
            id: 'coffee',
            label: 'Buy Coffee',
            icon: <IconCoffee size={38} />,
            action: () => {
              track('coffee_modal_opened', { source: 'desktop_icon' });
              setIsCoffeeOpen(true);
            },
          },
          {
            id: 'feedback',
            label: 'Feedback',
            icon: <IconEmail size={38} />,
            action: () => {
              track('feedback_clicked', { source: 'desktop_icon' });
              window.location.href = buildFeedbackMailto();
            },
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            data-selected={selectedIcon === item.id}
            onClick={() => {
              setSelectedIcon(item.id);
              playXpClick();
              item.action();
            }}
            className="xp-desktop-icon"
          >
            {item.icon}
            <span className="xp-icon-label">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* NxGn Tools verification badge (top-right desktop sky) */}
      <aside aria-label="Featured listing" className="fixed right-4 top-4 z-10 hidden sm:block">
        <a
          href="https://www.nxgntools.com/tools/fang-xp?utm_source=fang-xp"
          target="_blank"
          rel="noopener"
          style={{ display: 'inline-block', width: 'auto' }}
        >
          <img
            src="https://www.nxgntools.com/api/embed/fang-xp?type=LAUNCHING_SOON_ON"
            alt="Launching soon on NxGn Tools"
            style={{ height: '48px', width: 'auto' }}
          />
        </a>
      </aside>

      {/* Active Centered Window Stage */}
      <main
        className="pointer-events-none fixed inset-0 bottom-10 z-20 flex items-center justify-center p-3 sm:p-6 md:pl-[104px]"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setStartOpen(false);
          }
        }}
      >
        <div className="pointer-events-auto flex w-full items-center justify-center">
          <AnimatePresence mode="wait">
            {(activeWindow === 'welcome' ||
              activeWindow === 'shelf' ||
              activeWindow === 'readme') && (
              <ZineDesk
                key={`desk-${activeWindow}`}
                mode={activeWindow}
                issues={issues}
                nextIssueNumber={nextIssueNumber}
                onStartNew={handleStartNew}
                onQuickSample={() => void handleQuickSampleRoll()}
                onOpenShelf={() => openWindow('shelf')}
                onOpenReadme={() => openWindow('readme')}
                onCloseWindow={closeWindow}
                onOpenIssue={handleOpenIssue}
                onExportIssue={handleExportIssue}
                onDeleteIssue={(id) => void handleDeleteIssue(id)}
                onImportIssues={handleImportIssues}
                onOpenCoffee={() => setIsCoffeeOpen(true)}
                onToast={pushToast}
              />
            )}

            {activeWindow === 'drop' && (
              <DropZone
                key="drop-win"
                drops={draftDrops}
                title={draftTitle}
                dateLabel={draftDate}
                onDropsChange={setDraftDrops}
                onTitleChange={setDraftTitle}
                onDateChange={setDraftDate}
                onBack={() => {
                  openWindow(activeIssue ? 'studio' : 'welcome');
                  void refreshShelf();
                }}
                onCompose={() => void handleComposeFromDrop()}
                onToast={pushToast}
              />
            )}

            {activeWindow === 'studio' && activeIssue && (
              <ComposeStudio
                key="studio-win"
                issue={activeIssue}
                onUpdate={(patch) => void handleUpdateActiveIssue(patch)}
                onBackToPhotos={() => {
                  setDraftDrops(activeIssue.drops);
                  setDraftTitle(activeIssue.title);
                  setDraftDate(activeIssue.dateLabel);
                  openWindow('drop');
                }}
                onOpenExport={() => handleExportIssue(activeIssue)}
                onCloseWindow={closeWindow}
                onToast={pushToast}
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Yellow XP Balloon Tip above System Tray */}
      <AnimatePresence>
        {showBalloon && activeWindow === 'welcome' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="xp-balloon hidden sm:block"
          >
            <div className="flex items-center gap-1.5 font-bold">
              <IconInfoBadge size={15} />
              <span>Welcome to FANG XP</span>
              <button
                type="button"
                aria-label="Dismiss tip"
                onClick={() => setShowBalloon(false)}
                className="ml-auto flex h-4 w-4 items-center justify-center border border-[#b7b39a] bg-white text-[10px] leading-none hover:bg-[#dc5428] hover:text-white"
              >
                ×
              </button>
            </div>
            <p className="mt-1 pl-5 text-[11px] text-[#222]">
              Drop 3–8 photos or click <strong>Sample Roll</strong> on the desktop to press
              your first zine.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Two-Column XP Start Menu */}
      <AnimatePresence>
        {startOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.14 }}
            className="xp-start-menu"
            role="menu"
            aria-label="Start menu"
          >
            <div className="xp-sm-head">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[4px] border-2 border-white bg-[#f4f0e8] shadow-sm">
                <img
                  src={ASSETS.logos.snake}
                  alt="FANG"
                  className="fang-ink-mark h-9 w-auto object-contain"
                />
              </div>
              <div>
                <div className="font-[Trebuchet_MS,Tahoma,sans-serif] text-[15px] font-bold text-white drop-shadow">
                  FANG XP
                </div>
                <div className="text-[10.5px] text-[#dce8ff]">DIY Digital Zine Press</div>
              </div>
            </div>

            <div className="xp-sm-cols">
              <div className="w-[54%] bg-white py-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleStartNew()}
                  className="xp-sm-item font-bold"
                >
                  <IconCameraRoll size={24} />
                  <span>
                    Drop Your Roll
                    <span className="xp-sm-sub">3–8 photos</span>
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleQuickSampleRoll()}
                  className="xp-sm-item font-bold"
                >
                  <IconFilmStrip size={24} />
                  <span>
                    Sample Roll
                    <span className="xp-sm-sub">Instant 6-photo demo</span>
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    if (activeIssue) openWindow('studio');
                    else if (issues[0]) handleOpenIssue(issues[0]);
                    else void handleQuickSampleRoll();
                  }}
                  className="xp-sm-item"
                >
                  <IconZineStudio size={24} />
                  <span>FANG Studio</span>
                </button>
                <div className="my-1.5 mx-2 h-[1px] bg-[#d6dff7]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => openWindow('readme')}
                  className="xp-sm-item"
                >
                  <IconNotepad size={22} />
                  <span>What is a zine?</span>
                </button>
                <Link
                  href="/templates"
                  role="menuitem"
                  onClick={() => setStartOpen(false)}
                  className="xp-sm-item no-underline"
                >
                  <IconZineStudio size={20} />
                  <span>7 Zine Templates</span>
                </Link>
                <Link
                  href="/foldy-zine-maker"
                  role="menuitem"
                  onClick={() => setStartOpen(false)}
                  className="xp-sm-item no-underline"
                >
                  <IconNotepad size={20} />
                  <span>A4 Foldy Guide</span>
                </Link>
              </div>

              <div className="w-[46%] border-l border-[#95bdee] bg-[#d3e5fa] py-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => openWindow('shelf')}
                  className="xp-sm-item font-bold text-[#00136b]"
                >
                  <IconFolder size={20} />
                  <span>Your Shelf ({issues.length})</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setStartOpen(false);
                    handleCycleTod();
                  }}
                  className="xp-sm-item text-[#00136b]"
                >
                  {tod === 'day' ? (
                    <Sun className="h-4 w-4 text-[#e09300]" />
                  ) : tod === 'sunset' ? (
                    <Sunset className="h-4 w-4 text-[#d95d1e]" />
                  ) : (
                    <Moon className="h-4 w-4 text-[#1e3a8a]" />
                  )}
                  <span>Sky: {tod}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setStartOpen(false);
                    setCrtOn((v) => !v);
                  }}
                  className="xp-sm-item text-[#00136b]"
                >
                  <Monitor className="h-4 w-4" />
                  <span>CRT: {crtOn ? 'On' : 'Off'}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setStartOpen(false);
                    handleToggleSound();
                  }}
                  className="xp-sm-item text-[#00136b]"
                >
                  {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  <span>Sound: {soundOn ? 'On' : 'Off'}</span>
                </button>
                <div className="my-1.5 mx-2 h-[1px] bg-[#b4cef0]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setStartOpen(false);
                    playXpClick();
                    track('coffee_modal_opened', { source: 'start_menu' });
                    setIsCoffeeOpen(true);
                  }}
                  className="xp-sm-item font-bold text-[#7c3b00]"
                >
                  <IconCoffee size={18} />
                  <span>Buy Coffee</span>
                </button>
                <a
                  href={buildFeedbackMailto()}
                  role="menuitem"
                  onClick={() => {
                    setStartOpen(false);
                    playXpClick();
                    track('feedback_clicked', { source: 'start_menu' });
                  }}
                  className="xp-sm-item text-[#00136b] no-underline"
                >
                  <IconEmail size={18} />
                  <span>Send Feedback</span>
                </a>
              </div>
            </div>

            <div className="flex justify-between bg-gradient-to-b from-[#4282d6] to-[#1c5bd0] px-2 py-1.5">
              <button
                type="button"
                onClick={() => {
                  setStartOpen(false);
                  setShowRoom(true);
                }}
                className="rounded-[3px] px-2.5 py-1 text-[11px] text-white hover:bg-white/15"
              >
                ‹ Back to Room
              </button>
              <button
                type="button"
                onClick={() => openWindow('welcome')}
                className="rounded-[3px] px-2.5 py-1 text-[11px] text-white hover:bg-white/15"
              >
                Welcome Screen
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Iconic Glossy XP Taskbar */}
      <footer className="xp-taskbar">
        <button
          type="button"
          aria-expanded={startOpen}
          onClick={() => {
            playXpClick();
            setStartOpen((v) => !v);
          }}
          className="xp-start-btn"
        >
          <img
            src={ASSETS.logos.snake}
            alt=""
            aria-hidden="true"
            className="h-5 w-auto invert drop-shadow"
          />
          <span>start</span>
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden px-2">
          {currentWindowLabel && (
            <button
              type="button"
              data-active="true"
              onClick={() => playXpClick()}
              className="xp-task-btn"
            >
              <IconZineStudio size={16} />
              <span className="truncate">{currentWindowLabel}</span>
            </button>
          )}
        </div>

        {/* System Tray */}
        <div className="xp-tray">
          <button
            type="button"
            aria-pressed={crtOn}
            title={`CRT scanlines: ${crtOn ? 'On' : 'Off'}`}
            onClick={() => {
              playXpClick();
              setCrtOn((v) => !v);
            }}
            className="xp-tray-btn"
          >
            <IconDisplay size={15} />
          </button>
          <button
            type="button"
            title={`Time of day: ${tod}`}
            onClick={handleCycleTod}
            className="xp-tray-btn"
          >
            {tod === 'day' ? (
              <Sun className="h-3.5 w-3.5 text-[#ffdf6e]" />
            ) : tod === 'sunset' ? (
              <Sunset className="h-3.5 w-3.5 text-[#ffb38a]" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#d4e2ff]" />
            )}
          </button>
          <button
            type="button"
            aria-pressed={soundOn}
            title={`Sound: ${soundOn ? 'On' : 'Muted'}`}
            onClick={handleToggleSound}
            className="xp-tray-btn"
          >
            <IconVolume size={15} muted={!soundOn} />
          </button>
          <span className="ml-1 whitespace-nowrap font-normal">{clockText || '12:00 AM'}</span>
        </div>
      </footer>

      {/* Screen 4: Export Modal (<dialog>) */}
      <ExportModal
        issue={exportIssue}
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onStartNew={() => handleStartNew()}
        onOpenCoffee={() => setIsCoffeeOpen(true)}
        onToast={pushToast}
      />

      {/* Support: Buy Me a Coffee 3-Tier Whop Picker (<dialog>) */}
      <CoffeeModal open={isCoffeeOpen} onClose={() => setIsCoffeeOpen(false)} />

      {/* XP Yellow Tooltip Toasts (anchored above System Tray — never covers window caps) */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-12 right-3 z-[95] flex flex-col gap-2"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="border border-[#000] bg-[#ffffe1] px-3 py-1.5 text-[11.5px] text-[#000] shadow-[2px_2px_4px_rgba(0,0,0,0.3)]"
            >
              {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
