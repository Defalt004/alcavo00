import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SITE_URL } from '../src/config/site.js';

export function buildRobots(siteUrl) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

// Sem lastmod de propósito: o arquivo fica igual a cada build e o teste de desvio é estável.
export function buildSitemap(siteUrl) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n  </url>\n</urlset>\n`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  writeFileSync(new URL('../public/robots.txt', import.meta.url), buildRobots(SITE_URL));
  writeFileSync(new URL('../public/sitemap.xml', import.meta.url), buildSitemap(SITE_URL));
  console.log('robots.txt e sitemap.xml gravados');
}
