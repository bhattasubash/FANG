'use client';

import { useState } from 'react';
import { Coffee, Mail } from 'lucide-react';
import { track } from '@vercel/analytics';
import { buildFeedbackMailto } from '@/lib/support';
import CoffeeModal from './CoffeeModal';

export default function SupportActions() {
  const [coffeeOpen, setCoffeeOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={buildFeedbackMailto()}
          onClick={() => track('feedback_clicked', { source: 'seo_footer' })}
          className="inline-flex items-center gap-1.5 border border-[#111111] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111] no-underline hover:bg-[#f4f0e8]"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          Feedback
        </a>
        <button
          type="button"
          onClick={() => {
            track('coffee_modal_opened', { source: 'seo_footer' });
            setCoffeeOpen(true);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 border border-[#111111] bg-[#ffcf4d] px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111] hover:bg-[#f7be24]"
        >
          <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
          Buy Me a Coffee
        </button>
      </div>

      <CoffeeModal open={coffeeOpen} onClose={() => setCoffeeOpen(false)} />
    </>
  );
}
