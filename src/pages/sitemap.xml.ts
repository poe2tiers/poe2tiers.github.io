import type { APIRoute } from 'astro';
import {
  CATEGORIES,
  LOCALES,
  SITE_URL,
  getHreflangLinks,
  localizedPath,
} from '../i18n/ui';
import { filterTiers } from '../lib/filter-data';

const SUB_PATHS = [
  '/',
  '/lookup/',
  '/patcher/',
  '/diff/',
  '/changelog/',
  ...CATEGORIES.map((cat) => `/tier/${cat}/`),
];

export const GET: APIRoute = () => {
  const lastmod = filterTiers.syncedAt.slice(0, 10);
  const urls: string[] = [];

  for (const subPath of SUB_PATHS) {
    const alternates = getHreflangLinks(subPath)
      .map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`
      )
      .join('\n');

    for (const locale of LOCALES) {
      const loc = `${SITE_URL}${localizedPath(locale, subPath)}`;
      const priority = subPath === '/' ? '1.0' : subPath.startsWith('/tier/') ? '0.8' : '0.9';
      urls.push(
        `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${priority}</priority>\n${alternates}\n  </url>`
      );
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
