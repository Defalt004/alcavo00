import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTier } from '../src/lib/tier.js';

test('movimento reduzido -> estatico', () => {
  assert.equal(pickTier({ reduceMotion: true, cores: 8, memory: 8 }), 'estatico');
});
test('sinais de hardware limitados -> completo quando o movimento é permitido', () => {
  assert.equal(pickTier({ reduceMotion: false, cores: 4, memory: 4 }), 'completo');
});
test('campos ausentes -> completo', () => {
  assert.equal(pickTier({ reduceMotion: false }), 'completo');
  assert.equal(pickTier(), 'completo');
});
test('toque como ponteiro principal -> leve, com preferência por estático quando solicitada', () => {
  assert.equal(pickTier({ touch: true }), 'leve');
  assert.equal(pickTier({ touch: true, reduceMotion: true }), 'estatico');
});
