import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doorState } from '../src/lib/door.js';

test('início: arco fechado, texto visível e demonstrações abaixo', () => {
  assert.deepEqual(doorState(0), { open: 0, radius: 1, heroText: 1, inside: 0, rise: 1 });
});
test('fim: porta aberta e demonstrações visíveis no lugar', () => {
  assert.deepEqual(doorState(1), { open: 1, radius: 0, heroText: 0, inside: 1, rise: 0 });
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
    assert.ok(
      s.open >= prev.open && s.inside >= prev.inside && s.heroText <= prev.heroText && s.radius <= prev.radius && s.rise <= prev.rise,
    );
    prev = s;
  }
});
test('texto do topo some antes das demonstrações aparecerem', () => {
  for (let i = 0; i <= 100; i++) {
    const s = doorState(i / 100);
    if (s.inside > 0) assert.equal(s.heroText, 0, `p=${i / 100}`);
  }
  assert.equal(doorState(0.3).inside, 0);
});
test('sem vão Creme: quando o arco já quase não tem moldura, as demonstrações já aparecem', () => {
  for (let i = 0; i <= 1000; i++) {
    const s = doorState(i / 1000);
    if (s.open >= 0.9) assert.ok(s.inside >= 0.3, `p=${i / 1000} open=${s.open} inside=${s.inside}`);
  }
});
test('as demonstrações seguem subindo até a trava soltar (sem parada morta no fim)', () => {
  assert.ok(doorState(0.9).rise > 0);
  assert.ok(doorState(0.99).rise > 0);
});
test('nunca devolve -0', () => {
  for (const p of [0, 1, -3, 9, NaN, 0.03, 0.24, 0.4, 0.52, 0.8]) {
    const s = doorState(p);
    for (const k of Object.keys(s)) assert.ok(!Object.is(s[k], -0), `${k} em p=${p}`);
  }
  assert.ok(Object.is(doorState(0).open, 0));
  assert.ok(Object.is(doorState(1).radius, 0));
  assert.ok(Object.is(doorState(1).heroText, 0));
  assert.ok(Object.is(doorState(1).rise, 0));
});
test('open usa easeInOutSine: meio da faixa vale 0,5', () => {
  assert.ok(Math.abs(doorState(0.415).open - 0.5) < 1e-9);
});
test('sem trecho parado: o arco já cresce enquanto o texto do topo sai', () => {
  assert.ok(doorState(0.2).open > 0.08);
  assert.ok(doorState(0.2).heroText > 0);
});
