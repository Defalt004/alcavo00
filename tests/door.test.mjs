import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doorState } from '../src/lib/door.js';

test('início: arco fechado e texto visível', () => {
  assert.deepEqual(doorState(0), { open: 0, radius: 1, heroText: 1, inside: 0 });
});
test('fim: porta aberta e demonstrações visíveis', () => {
  assert.deepEqual(doorState(1), { open: 1, radius: 0, heroText: 0, inside: 1 });
});
test('fora da faixa e NaN são presos', () => {
  assert.deepEqual(doorState(-3), doorState(0));
  assert.deepEqual(doorState(9), doorState(1));
  assert.deepEqual(doorState(NaN), doorState(0));
});
test('monótono: nada volta enquanto o progresso sobe', () => {
  let prev = doorState(0);
  for (let i = 1; i <= 100; i++) {
    const s = doorState(i / 100);
    assert.ok(s.open >= prev.open && s.inside >= prev.inside && s.heroText <= prev.heroText && s.radius <= prev.radius);
    prev = s;
  }
});
test('texto do topo some antes das demonstrações aparecerem', () => {
  assert.equal(doorState(0.55).heroText, 0);
  assert.equal(doorState(0.30).inside, 0);
});
test('nunca devolve -0', () => {
  for (const p of [0, 1, -3, 9, NaN, 0.05, 0.3, 0.15, 0.75, 0.45, 0.85]) {
    const s = doorState(p);
    for (const k of Object.keys(s)) assert.ok(!Object.is(s[k], -0), `${k} em p=${p}`);
  }
  assert.ok(Object.is(doorState(0).open, 0));
  assert.ok(Object.is(doorState(1).radius, 0));
  assert.ok(Object.is(doorState(1).heroText, 0));
});
test('open usa easeInOutCubic: meio da faixa vale 0,5', () => {
  assert.ok(Math.abs(doorState(0.45).open - 0.5) < 1e-9);
});
