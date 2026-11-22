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

test('configuração padrão está desligada', () => {
  assert.deepEqual(tracking, vazio);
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

test('trackContact não lança se fbq ou gtag lançarem', () => {
  const boom = () => { throw new Error('bloqueado'); };
  globalThis.window = { fbq: boom, gtag: boom };
  assert.doesNotThrow(() => trackContact('topo', cheio));
});
