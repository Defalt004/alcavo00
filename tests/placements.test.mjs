import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLACEMENTS, contactHref } from '../src/lib/whatsapp.js';

const raiz = fileURLToPath(new URL('..', import.meta.url));

function arquivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : [p];
  });
}

test('fonte: todo placement literal em src/ e pages/ está em PLACEMENTS', () => {
  const usados = new Set();
  for (const f of [...arquivos(join(raiz, 'src')), ...arquivos(join(raiz, 'pages'))].filter((f) => /\.(jsx?|mjs)$/.test(f))) {
    const txt = readFileSync(f, 'utf8');
    for (const m of txt.matchAll(/(?:contactHref\(|data-contact=|placement:\s*)\s*\{?['"]([a-z-]+)['"]/g)) usados.add(m[1]);
  }
  assert.ok(usados.size > 0, 'nenhum placement encontrado no código-fonte');
  for (const u of usados) assert.ok(PLACEMENTS.includes(u), `placement fora de PLACEMENTS: ${u}`);
});

test('dist/index.html: cada a[data-contact] está em PLACEMENTS e o href bate com contactHref', (t) => {
  const dist = join(raiz, 'dist', 'index.html');
  if (!existsSync(dist)) return t.skip('dist/ não existe: rode npm run build antes');
  const html = readFileSync(dist, 'utf8');
  const links = [...html.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]).filter((a) => /data-contact="/.test(a));
  assert.ok(links.length >= 8, `poucos links de contato: ${links.length}`);
  for (const a of links) {
    const placement = /data-contact="([^"]+)"/.exec(a)[1];
    assert.ok(PLACEMENTS.includes(placement), `placement fora de PLACEMENTS: ${placement}`);
    const href = /href="([^"]+)"/.exec(a)[1].replaceAll('&amp;', '&');
    assert.equal(href, contactHref(placement), `href diferente de contactHref para ${placement}`);
  }
});
