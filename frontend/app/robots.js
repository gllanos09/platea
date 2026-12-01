export default function robots() {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/panel', '/admin', '/checkout', '/mis-entradas', '/api/'] }],
    sitemap: `${site}/sitemap.xml`,
  };
}
