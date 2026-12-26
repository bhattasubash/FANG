export interface CoffeeTier {
  id: 'espresso' | 'latte' | 'bag';
  name: string;
  price: string;
  tagline: string;
  checkoutUrl: string;
  featured?: boolean;
}

export const FEEDBACK_EMAIL =
  process.env.NEXT_PUBLIC_FEEDBACK_EMAIL?.trim() || 'bhattasubash970@gmail.com';

export const WHOP_STORE_URL = 'https://whop.com/fang-xp/buy-me-a-coffee-fc/';

export const COFFEE_TIERS: CoffeeTier[] = [
  {
    id: 'espresso',
    name: 'Espresso',
    price: '$3',
    tagline: 'One quick shot to keep the press running.',
    checkoutUrl: 'https://whop.com/checkout/plan_5z0gBb44j3jBq',
  },
  {
    id: 'latte',
    name: 'Latte',
    price: '$5',
    tagline: 'Most picked — fuels late-night layout tweaks.',
    checkoutUrl: 'https://whop.com/checkout/plan_a1ljUHYQClm3D',
    featured: true,
  },
  {
    id: 'bag',
    name: 'Whole Bag',
    price: '$10',
    tagline: 'Big thanks — keeps FANG XP free & no-login.',
    checkoutUrl: 'https://whop.com/checkout/plan_qd9VrcPGBRHGL',
  },
];

export function buildFeedbackMailto(
  subject = 'FANG XP Feedback',
  body = 'Hey Subash,\n\nQuick note about FANG XP:\n'
): string {
  const params = new URLSearchParams({ subject, body });
  // URLSearchParams encodes spaces as '+'; mailto clients expect '%20'.
  return `mailto:${FEEDBACK_EMAIL}?${params.toString().replace(/\+/g, '%20')}`;
}
