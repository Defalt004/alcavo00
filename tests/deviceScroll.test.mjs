import test from 'node:test';
import assert from 'node:assert/strict';
import { scrollDistance, scrollDuration, scrollMode } from '../src/lib/deviceScroll.js';

test('distância nunca negativa e arredondada', () => {
  assert.equal(scrollDistance(3400, 446), 2954);
  assert.equal(scrollDistance(0, 446), 0); // imagem ainda sem altura
  assert.equal(scrollDistance(300, 446), 0);
  assert.equal(scrollDistance(1000.6, 400.2), 600);
});

test('duração devagar: cerca de 120 px/s, entre 8 s e 30 s', () => {
  assert.equal(scrollDuration(0), 8000);
  assert.equal(scrollDuration(900), 8000);
  assert.equal(scrollDuration(2400), 20000);
  assert.equal(scrollDuration(20000), 30000);
});

test('modo por nível e movimento', () => {
  const pc = { reduceMotion: false, touch: false };
  const cel = { reduceMotion: false, touch: true };
  assert.equal(scrollMode('completo', pc), 'entrada');
  assert.equal(scrollMode('completo', cel), 'entrada');
  assert.equal(scrollMode('leve', cel), 'entrada');
  assert.equal(scrollMode('estatico', pc), 'parado');
  assert.equal(scrollMode(null, pc), 'parado');
  assert.equal(scrollMode('completo', { reduceMotion: true, touch: false }), 'parado');
});
