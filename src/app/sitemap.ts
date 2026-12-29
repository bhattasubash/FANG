import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date('2026-12-29');
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: updated,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/templates`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/foldy-zine-maker`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/instagram-carousel-maker`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/photo-dump-maker`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/electric-zine-maker-alternative`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: updated,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/how-to-make-a-zine`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/blog/2026-year-in-review-photo-dump`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/compare`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/what-is-a-zine`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];
}
