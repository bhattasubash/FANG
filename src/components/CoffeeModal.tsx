'use client';

import { useEffect, useId, useRef } from 'react';
import { Coffee, ExternalLink, Mail } from 'lucide-react';
import { track } from '@vercel/analytics';
import { playXpClick } from '@/lib/foley';
import { buildFeedbackMailto, COFFEE_TIERS, WHOP_STORE_URL } from '@/lib/support';

interface CoffeeModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CoffeeModal({ open, onClose }: CoffeeModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const feedbackHref = buildFeedbackMailto();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback for closedby="any": require both press and release outside dialog rect.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={handleClose}
      className="xp-dialog max-w-[440px]"
    >
      <div className="xpwin">
        <div className="xp-titlebar">
          <Coffee className="h-3.5 w-3.5 shrink-0 text-[#ffdf6e]" aria-hidden="true" />
          <span className="xp-titlebar-text">Buy Me a Coffee — FANG XP</span>
          <div className="xp-caps">
            <button
              type="button"
              aria-label="Close Buy Me a Coffee dialog"
              onClick={() => {
                playXpClick();
                onClose();
              }}
              className="xp-cap close"
            />
          </div>
        </div>

        <div className="xp-win-body p-4">
          <h1 id={titleId} className="font-serif text-[1.6rem] leading-tight text-[#111]">
            Keep the zine press running.
          </h1>
          <p className="mt-1 text-[11.5px] leading-snug text-[#333]">
            FANG XP is free, local-first, and no-login. Pick a one-time coffee below — you can
            also adjust quantity at checkout on Whop.
          </p>

          <div className="mt-3 flex flex-col gap-2">
            {COFFEE_TIERS.map((tier) => (
              <a
                key={tier.id}
                href={tier.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                autoFocus={tier.featured}
                onClick={() => {
                  playXpClick();
                  track('coffee_tier_clicked', { tier: tier.id, price: tier.price });
                }}
                className={`group flex items-center justify-between gap-3 rounded-[3px] border px-3 py-2.5 no-underline transition-colors ${
                  tier.featured
                    ? 'border-[#003c74] bg-[#e8f0fc] hover:bg-[#dce8fc]'
                    : 'border-[#7f9db9] bg-white hover:bg-[#f4f8ff]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[12px] font-bold text-[#111]">
                    <Coffee className="h-3.5 w-3.5 shrink-0 text-[#b8501a]" aria-hidden="true" />
                    <span>{tier.name}</span>
                    {tier.featured && (
                      <span className="rounded-[2px] bg-[#245edc] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wide text-white">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-[#555]">{tier.tagline}</p>
                </div>

                <span className="flex shrink-0 items-center gap-1.5 font-mono text-[12.5px] font-bold text-[#003c74]">
                  {tier.price}
                  <ExternalLink className="h-3 w-3 opacity-70 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#d0ccc0] pt-3">
            <a
              href={feedbackHref}
              onClick={() => {
                playXpClick();
                track('feedback_clicked', { source: 'coffee_modal' });
              }}
              className="xp-link text-[11px]"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Send feedback instead
            </a>

            <div className="flex items-center gap-2">
              <a
                href={WHOP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="xp-link text-[11px]"
              >
                View on Whop
              </a>
              <button
                type="button"
                onClick={() => {
                  playXpClick();
                  onClose();
                }}
                className="xp-btn"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
