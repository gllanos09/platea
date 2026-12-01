import { getPublishedEvents } from '@/lib/events';

export const revalidate = 300;

export default async function sitemap() {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const events = await getPublishedEvents();
  return [
    { url: `${site}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${site}/eventos`, changeFrequency: 'hourly', priority: 0.9 },
    ...events.map((e) => ({ url: `${site}/eventos/${e.slug}`, lastModified: new Date(), changeFrequency: 'hourly', priority: 0.8 })),
  ];
}
