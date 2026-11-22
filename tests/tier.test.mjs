import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTier } from '../src/lib/tier.js';

test('movimento reduzido -> estatico', () => {
  assert.equal(pickTier({ reduceMotion: true, cores: 8, memory: 8 }), 'estatico');
});
test('cores 4 -> leve', () => {
  assert.equal(pickTier({ reduceMotion: false, cores: 4, memory: 8 }), 'leve');
});
test('memory 4 -> leve', () => {
  assert.equal(pickTier({ reduceMotion: false, cores: 8, memory: 4 }), 'leve');
});
test('computador comum -> completo', () => {
  assert.equal(pickTier({ reduceMotion: false, cores: 8, memory: 8 }), 'completo');
});
test('campos ausentes -> completo', () => {
  assert.equal(pickTier({ reduceMotion: false }), 'completo');
  assert.equal(pickTier(), 'completo');
});
