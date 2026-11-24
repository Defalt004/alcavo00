import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { trackingEnabled, trackContact } from '../src/lib/track.js';
import { buildCsp } from '../src/lib/csp.js';
import { tracking } from '../src/config/tracking.js';

const vazio = { metaPixelId: '', googleTagId: '', googleConversionLabel: '' };
const cheio = { metaPixelId: '123', googleTagId: 'G-ABC', googleConversionLabel: 'LBL' };

afterEach(() => {
  delete globalThis.window;
});

test('configuração padrão: Pixel da Meta ligado, tag do Google desligada', () => {
  assert.deepEqual(tracking, { metaPixelId: '1019266007192098', googleTagId: '', googleConversionLabel: '' });
});

test('buildCsp sem IDs não cita facebook nem google', () => {
  const csp = buildCsp(vazio);
  assert.ok(!csp.includes('facebook'));
  assert.ok(!csp.includes('google'));
});

test('buildCsp só com Meta', () => {
  const csp = buildCsp({ ...vazio, metaPixelId: '123' });
  assert.ok(csp.includes('connect.facebook.net'));
  assert.ok(csp.includes('https://www.facebook.com'));
  assert.ok(!csp.includes('googletagmanager'));
});

test('buildCsp só com Google', () => {
  const csp = buildCsp({ ...vazio, googleTagId: 'G-ABC' });
  assert.ok(csp.includes('googletagmanager.com'));
  assert.ok(csp.includes('google-analytics.com'));
  assert.ok(!csp.includes('facebook'));
});

const scriptSrc = (csp) => /script-src ([^;]*)/.exec(csp)[1];

test("buildCsp: 'unsafe-inline' em script-src só com medição ligada", () => {
  assert.ok(!scriptSrc(buildCsp(vazio)).includes('unsafe-inline'));
  assert.ok(scriptSrc(buildCsp({ ...vazio, metaPixelId: '1' })).includes("'unsafe-inline'"));
  assert.ok(scriptSrc(buildCsp({ ...vazio, googleTagId: 'G-A' })).includes("'unsafe-inline'"));
  assert.ok(buildCsp(vazio).includes("style-src 'self' 'unsafe-inline'"));
});

test('buildCsp nunca tem unsafe-eval e sempre bloqueia frames', () => {
  for (const cfg of [vazio, cheio]) {
    const csp = buildCsp(cfg);
    assert.ok(!csp.includes('unsafe-eval'));
    assert.ok(csp.includes("frame-ancestors 'none'"));
  }
  assert.equal(buildCsp(cheio), buildCsp({ ...cheio }));
});

test('trackingEnabled', () => {
  assert.deepEqual(trackingEnabled(vazio), { meta: false, google: false });
  assert.deepEqual(trackingEnabled({ ...vazio, metaPixelId: '1' }), { meta: true, google: false });
  assert.deepEqual(trackingEnabled({ ...vazio, googleTagId: 'G-A' }), { meta: false, google: true });
  assert.deepEqual(trackingEnabled(cheio), { meta: true, google: true });
});

test('trackContact sem IDs e sem window não lança', () => {
  assert.doesNotThrow(() => trackContact('topo', vazio));
  assert.doesNotThrow(() => trackContact('topo'));
});

test('trackContact chama fbq e gtag quando habilitados', () => {
  const fbq = [];
  const gtag = [];
  globalThis.window = { fbq: (...a) => fbq.push(a), gtag: (...a) => gtag.push(a) };
  trackContact('topo', cheio);
  assert.deepEqual(fbq, [['track', 'Contact', { placement: 'topo' }]]);
  assert.deepEqual(gtag, [['event', 'conversion', { send_to: 'G-ABC/LBL', placement: 'topo' }]]);
});

test('trackContact com IDs vazios não chama fbq nem gtag', () => {
  let n = 0;
  globalThis.window = { fbq: () => n++, gtag: () => n++ };
  trackContact('topo', vazio);
  assert.equal(n, 0);
});

test('trackContact: fbq lançando não impede o gtag', () => {
  const gtag = [];
  globalThis.window = {
    fbq: () => { throw new Error('bloqueado'); },
    gtag: (...a) => gtag.push(a),
  };
  assert.doesNotThrow(() => trackContact('topo', cheio));
  assert.equal(gtag.length, 1);
});

test('trackContact: gtag lançando não lança', () => {
  globalThis.window = { fbq: () => {}, gtag: () => { throw new Error('bloqueado'); } };
  assert.doesNotThrow(() => trackContact('topo', cheio));
});

test('tag do Google sem rótulo de conversão: gtag não é chamado, sem erro', () => {
  let n = 0;
  globalThis.window = { gtag: () => n++ };
  assert.doesNotThrow(() => trackContact('topo', { ...vazio, googleTagId: 'G-ABC' }));
  assert.equal(n, 0);
});

test('attachContactTracking: clique em âncora com data-contact chama trackContact', async () => {
  const { attachContactTracking } = await import('../src/lib/track.js');
  const fbq = [];
  globalThis.window = { fbq: (...a) => fbq.push(a) };
  let handler;
  const doc = { addEventListener: (t, f) => { handler = f; }, removeEventListener: () => {} };
  const off = attachContactTracking(doc, { ...vazio, metaPixelId: '1' });
  const a = { getAttribute: (k) => (k === 'data-contact' ? 'rodape' : null) };
  handler({ target: { closest: () => a }, defaultPrevented: false });
  handler({ target: { closest: () => null } });
  assert.deepEqual(fbq, [['track', 'Contact', { placement: 'rodape' }]]);
  assert.equal(typeof off, 'function');
});
