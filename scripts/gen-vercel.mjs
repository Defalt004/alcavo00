import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildCsp } from '../src/lib/csp.js';
import { tracking } from '../src/config/tracking.js';
import { SITE_URL } from '../src/config/site.js';

const imutavel = 'public, max-age=31536000, immutable';
const dominioAnterior = [{ type: 'host', value: 'alcavo00\\.vercel\\.app' }];

export function buildVercelConfig(cfg) {
  return {
    framework: null,
    buildCommand: 'npm run build',
    outputDirectory: 'dist',
    redirects: [
      {
        source: '/',
        has: dominioAnterior,
        destination: `${SITE_URL}/`,
        permanent: true,
      },
      {
        source: '/:path*',
        has: dominioAnterior,
        destination: `${SITE_URL}/:path*`,
        permanent: true,
      },
    ],
    headers: [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: buildCsp(cfg) },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      { source: '/_next/static/(.*)', headers: [{ key: 'Cache-Control', value: imutavel }] },
      { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: imutavel }] },
      { source: '/demos/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] },
    ],
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const alvo = new URL('../vercel.json', import.meta.url);
  writeFileSync(alvo, JSON.stringify(buildVercelConfig(tracking), null, 2) + '\n');
  console.log('vercel.json gravado');
}
