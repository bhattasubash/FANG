'use client';

import type { TapeVariant } from '@/types/zine';
import { ASSETS } from '@/lib/constants';

/** Crisp inline SVG + registration mark for print-lab corners. */
export function CropMark({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 0V16M0 8H16" stroke="#1A1A1A" strokeWidth="1.2" strokeOpacity="0.6" />
    </svg>
  );
}

/** Minimal dashed scissor-cut horizontal divider line. */
export function ScissorDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-full py-4 ${className}`} aria-hidden="true">
      <div className="h-[2px] w-full border-t-2 border-dashed border-ink/30" />
      <span className="absolute right-2 top-1/2 -translate-y-1/2 bg-paper px-2 font-mono text-[11px] tracking-widest text-muted">
        ✂ CUT
      </span>
    </div>
  );
}

/** Deterministic SVG torn-paper divider silhouette (zero raster artifacts). */
export function TornEdgeDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 28"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`block h-6 w-full ${className}`}
    >
      <path
        d="M0 14 L24 9 L46 16 L72 7 L98 15 L128 11 L156 19 L188 8 L220 14 L250 10 L278 18 L312 11 L344 16 L378 7 L410 13 L442 18 L475 10 L512 16 L546 9 L580 15 L616 11 L652 19 L688 8 L724 14 L758 9 L792 17 L828 11 L864 15 L898 8 L932 16 L968 10 L1004 18 L1040 12 L1076 15 L1110 8 L1148 16 L1178 10 L1200 14 L1200 28 L0 28 Z"
        fill="#E8E1D3"
      />
      <path
        d="M0 14 L24 9 L46 16 L72 7 L98 15 L128 11 L156 19 L188 8 L220 14 L250 10 L278 18 L312 11 L344 16 L378 7 L410 13 L442 18 L475 10 L512 16 L546 9 L580 15 L616 11 L652 19 L688 8 L724 14 L758 9 L792 17 L828 11 L864 15 L898 8 L932 16 L968 10 L1004 18 L1040 12 L1076 15 L1110 8 L1148 16 L1178 10 L1200 14"
        fill="none"
        stroke="rgba(26,26,26,0.22)"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * Renders one of our sourced Pinterest tape strips cleanly,
 * automatically choosing blend mode based on the source background.
 */
export function TapeStrip({
  variant,
  className = '',
  style,
}: {
  variant: TapeVariant;
  className?: string;
  style?: React.CSSProperties;
}) {
  const src = ASSETS.tape[variant];

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      style={style}
      className={`pointer-events-none select-none object-contain opacity-92 ${className}`}
    />
  );
}

/** Live distressed "PRINTED ✓" ink stamp SVG/CSS element for Export success state. */
export function PrintedStamp({ className = '' }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none select-none border-[3px] border-crimson px-3.5 py-1.5 font-display text-2xl tracking-[0.14em] text-crimson uppercase ${className}`}
      style={{
        boxShadow: 'inset 0 0 0 1.5px rgba(217, 56, 41, 0.55)',
        backgroundColor: 'rgba(244, 240, 232, 0.65)',
        mixBlendMode: 'multiply',
      }}
      aria-hidden="true"
    >
      PRINTED ✓
    </div>
  );
}

/** Subtle drafting margin ruler ticks along print proofs and studio edges. */
export function RulerTicks({ orientation = 'horizontal', className = '' }: { orientation?: 'horizontal' | 'vertical'; className?: string }) {
  if (orientation === 'vertical') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none flex flex-col justify-between py-6 opacity-30 ${className}`}
      >
        {Array.from({ length: 13 }).map((_, i) => (
          <span
            key={i}
            className="block h-[1px] bg-ink"
            style={{ width: i % 4 === 0 ? 9 : 4 }}
          />
        ))}
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex justify-between px-6 opacity-30 ${className}`}
    >
      {Array.from({ length: 17 }).map((_, i) => (
        <span
          key={i}
          className="block w-[1px] bg-ink"
          style={{ height: i % 4 === 0 ? 8 : 4 }}
        />
      ))}
    </div>
  );
}

/** Minimal 35mm film sprocket hole row for contact sheet frames. */
export function SprocketStrip({ count = 6 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="flex w-full items-center justify-between px-1 py-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="block h-1.5 w-2 bg-stock/85" />
      ))}
    </div>
  );
}
