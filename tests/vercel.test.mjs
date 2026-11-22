import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildVercelConfig } from '../scripts/gen-vercel.mjs';
import { buildCsp } from '../src/lib/csp.js';
import { tracking } from '../src/config/tracking.js';

const raw = readFileSync(new URL('../vercel.json', import.meta.url), 'utf8');
const cfg = JSON.parse(raw);

test('vercel.json é igual à saída do gerador', () => {
  assert.equal(raw, JSON.stringify(buildVercelConfig(tracking), null, 2) + '\n');
});

test('vercel.json não tem noindex', () => {
  assert.ok(!/noindex/i.test(raw));
});

test('vercel.json tem os 4 cabeçalhos de segurança e a CSP gerada', () => {
  const geral = cfg.headers.find((h) => h.source === '/(.*)').headers;
  const mapa = Object.fromEntries(geral.map((h) => [h.key, h.value]));
  assert.equal(mapa['X-Content-Type-Options'], 'nosniff');
  assert.equal(mapa['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(mapa['X-Frame-Options'], 'DENY');
  assert.equal(mapa['Permissions-Policy'], 'camera=(), microphone=(), geolocation=()');
  assert.equal(mapa['Content-Security-Policy'], buildCsp(tracking));
});

test('cache imutável em /_next/static e /fonts, 1 dia em /demos', () => {
  const cache = (src) => cfg.headers.find((h) => h.source === src).headers[0].value;
  assert.equal(cache('/_next/static/(.*)'), 'public, max-age=31536000, immutable');
  assert.equal(cache('/fonts/(.*)'), 'public, max-age=31536000, immutable');
  assert.equal(cache('/demos/(.*)'), 'public, max-age=86400');
  assert.equal(cfg.framework, null);
  assert.equal(cfg.outputDirectory, 'dist');
});
