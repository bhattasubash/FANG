'use client';

import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { COPY, MAX_CAPTION_LEN, MAX_PHOTOS, MIN_PHOTOS } from '@/lib/constants';
import { createDropFromFile, isSupportedImageFile, loadSampleRoll } from '@/lib/image-utils';
import { playShutterSnap, playXpClick } from '@/lib/foley';
import type { Drop } from '@/types/zine';
import XpWindow from './XpWindow';
import { IconCameraRoll, IconFilmStrip } from './XpIcons';

interface DropZoneProps {
  drops: Drop[];
  title: string;
  dateLabel: string;
  onDropsChange: (next: Drop[]) => void;
  onTitleChange: (title: string) => void;
  onDateChange: (dateLabel: string) => void;
  onBack: () => void;
  onCompose: () => void;
  onToast: (message: string) => void;
}

export default function DropZone({
  drops,
  title,
  dateLabel,
  onDropsChange,
  onTitleChange,
  onDateChange,
  onBack,
  onCompose,
  onToast,
}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const valid = incoming.filter(isSupportedImageFile);
    if (valid.length < incoming.length) {
      onToast(COPY.toasts.badType);
    }
    if (valid.length === 0) return;

    const remainingSlots = MAX_PHOTOS - drops.length;
    if (remainingSlots <= 0) {
      onToast(COPY.toasts.maxCount);
      return;
    }

    const toProcess = valid.slice(0, remainingSlots);
    if (valid.length > remainingSlots) {
      onToast(COPY.toasts.maxCount);
    }

    setIsProcessing(true);
    setProgress(10);
    try {
      const created: Drop[] = [];
      for (let i = 0; i < toProcess.length; i += 1) {
        const drop = await createDropFromFile(toProcess[i]);
        created.push(drop);
        setProgress(Math.round(((i + 1) / toProcess.length) * 100));
      }
      playShutterSnap();
      onDropsChange([...drops, ...created]);
    } catch {
      onToast(COPY.toasts.badType);
    } finally {
      setTimeout(() => {
        setIsProcessing(false);
        setProgress(0);
      }, 220);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleLoadSamples = async () => {
    playXpClick();
    setIsProcessing(true);
    setProgress(28);
    try {
      const samples = await loadSampleRoll(6);
      setProgress(100);
      playShutterSnap();
      onDropsChange(samples);
      if (!title.trim()) {
        onTitleChange('Sunday dump');
      }
    } catch {
      onToast(COPY.toasts.exportFail);
    } finally {
      setTimeout(() => {
        setIsProcessing(false);
        setProgress(0);
      }, 220);
    }
  };

  const updateCaption = (id: string, caption: string) => {
    onDropsChange(
      drops.map((d) => (d.id === id ? { ...d, caption: caption.slice(0, MAX_CAPTION_LEN) } : d))
    );
  };

  const removeDrop = (id: string) => {
    playXpClick();
    onDropsChange(drops.filter((d) => d.id !== id));
  };

  const canCompose = drops.length >= MIN_PHOTOS;

  return (
    <XpWindow
      title={COPY.drop.header}
      icon={<IconCameraRoll size={16} />}
      onClose={onBack}
      onMinimize={onBack}
      className="w-full max-w-[820px] h-[min(600px,calc(100dvh-70px))]"
    >
      <div className="xp-addressbar">
        <span className="px-1">Address</span>
        <div className="xp-addr-field">
          <IconCameraRoll size={14} />
          <span>Desktop &gt; Drop Zone ({drops.length}/{MAX_PHOTOS} photos)</span>
        </div>
        <button
          type="button"
          onClick={() => void handleLoadSamples()}
          className="xp-btn h-[22px] px-2.5 text-[11px]"
        >
          Sample Roll
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        {/* Left XP Task Pane */}
        <aside className="xp-sidepane w-full shrink-0 sm:w-[196px]">
          <div className="xp-sidepane-box special">
            <h3>Roll Tasks</h3>
            <div className="xp-sidepane-body flex flex-col gap-1">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="xp-link"
              >
                <IconCameraRoll size={15} />
                Add photos…
              </button>
              <button
                type="button"
                onClick={() => void handleLoadSamples()}
                className="xp-link"
              >
                <IconFilmStrip size={15} />
                {COPY.drop.sampleTrigger}
              </button>
            </div>
          </div>

          <div className="xp-sidepane-box hidden sm:block">
            <h3>Instructions</h3>
            <div className="xp-sidepane-body space-y-1.5 text-[11px] leading-snug">
              <p className="font-bold">{COPY.drop.subhead}</p>
              <p className="text-[#333]">JPG, PNG, or WebP. Compressed silently inside your browser.</p>
              <p className="text-[#555]">Nothing leaves your device.</p>
            </div>
          </div>
        </aside>

        {/* Right Main Form + Contact Sheet */}
        <div className="xp-scroll flex-1 bg-white p-4">
          <h2 className="sr-only">{COPY.drop.header}</h2>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) void handleFiles(e.target.files);
            }}
          />

          {/* Drop Well */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files) void handleFiles(e.dataTransfer.files);
            }}
            className={`flex min-h-[126px] flex-col items-center justify-center border-2 border-dashed px-4 py-6 text-center transition-colors ${
              isDragging
                ? 'border-[#316ac5] bg-[#e6f0ff]'
                : 'border-[#7f9db9] bg-[#f8f7f2] hover:border-[#316ac5] hover:bg-[#f2f6fd]'
            }`}
          >
            {isProcessing ? (
              <div className="w-full max-w-xs space-y-2">
                <p className="text-[12px] font-bold text-[#111]">{COPY.drop.processing}</p>
                <div className="xp-progress-track">
                  <div className="xp-progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            ) : (
              <>
                <Upload className="mb-2 h-5 w-5 text-[#215dc6]" />
                <p className="text-[12px] font-bold text-[#111]">{COPY.drop.idleLine1}</p>
                <p className="mt-1 text-[11px] text-[#6d6c62]">{COPY.drop.idleLine2}</p>
              </>
            )}
          </div>

          {/* Metadata Groupbox */}
          <fieldset className="xp-groupbox mt-4">
            <legend>Issue Details</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="sm:col-span-2">
                <span className="block text-[11px] text-[#333]">{COPY.drop.titleLabel}:</span>
                <input
                  type="text"
                  value={title}
                  maxLength={60}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder={COPY.drop.titlePlaceholder}
                  className="xp-input mt-1 w-full"
                />
              </label>
              <label>
                <span className="block text-[11px] text-[#333]">{COPY.drop.dateLabel}:</span>
                <input
                  type="text"
                  value={dateLabel}
                  maxLength={12}
                  onChange={(e) => onDateChange(e.target.value)}
                  placeholder="25.12.26"
                  className="xp-input mt-1 w-full font-mono"
                />
              </label>
            </div>
          </fieldset>

          {/* Contact Sheet Photo List */}
          {drops.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="border-b border-[#b9d0f2] pb-1 text-[11px] font-bold text-[#215dc6]">
                Loaded Frames ({drops.length}/{MAX_PHOTOS})
              </div>
              {drops.map((drop, index) => (
                <div
                  key={drop.id}
                  className="flex items-center gap-3 border border-[#d6d2c2] bg-[#faf9f4] p-2"
                >
                  <div className="relative h-14 w-16 shrink-0 border border-[#1a1a1a] bg-[#1a1a1a] p-0.5">
                    <img
                      src={drop.imageData}
                      alt={`Frame ${index + 1}`}
                      className="fang-photo-print h-full w-full object-cover"
                    />
                    <span className="absolute -left-1.5 -top-1.5 border border-[#1a1a1a] bg-[#ffffe1] px-1 font-mono text-[9px] font-bold text-[#000]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      value={drop.caption ?? ''}
                      maxLength={MAX_CAPTION_LEN}
                      onChange={(e) => updateCaption(drop.id, e.target.value)}
                      placeholder={COPY.drop.captionPlaceholder}
                      className="xp-input w-full"
                    />
                    <div className="mt-1 flex justify-between font-mono text-[9.5px] text-[#6d6c62]">
                      <span>{drop.width && drop.height ? `${drop.width}×${drop.height}` : 'WEBP'}</span>
                      <span>{(drop.caption ?? '').length}/{MAX_CAPTION_LEN}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={() => removeDrop(drop.id)}
                    className="xp-btn h-[22px] min-w-[24px] px-1"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action + Status Bar */}
      <div className="flex items-center justify-between border-t border-[#c2bfae] bg-[#ece9d8] px-3 py-2">
        <button type="button" onClick={onBack} className="xp-btn">
          ← Back
        </button>
        <div className="flex items-center gap-3">
          <span className="hidden text-[11px] text-[#555] sm:inline">
            {drops.length < MIN_PHOTOS
              ? `${MIN_PHOTOS - drops.length} more needed`
              : `${drops.length} frames ready`}
          </span>
          <button
            type="button"
            disabled={!canCompose || isProcessing}
            onClick={() => {
              if (!canCompose) {
                onToast(COPY.toasts.minCount);
                return;
              }
              playXpClick();
              onCompose();
            }}
            className={`xp-btn ${canCompose ? 'default' : ''}`}
          >
            {canCompose ? COPY.drop.ctaActive : COPY.drop.ctaDisabled}
          </button>
        </div>
      </div>
    </XpWindow>
  );
}
