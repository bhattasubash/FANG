import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FANG XP — Free Digital Zine Maker',
    short_name: 'FANG XP',
    description:
      'Turn 3 to 8 camera-roll photos into editorial zines, 4:5 Instagram carousels, 9:16 stories, and printable A4 8-page foldy sheets. Free, local-first, no login.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f0e8',
    theme_color: '#245edc',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
