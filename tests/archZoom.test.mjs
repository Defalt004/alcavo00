import { test } from 'node:test';
import assert from 'node:assert/strict';
import { archTransform, DOORWAY } from '../src/lib/archZoom.js';

const close = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

// Caixa do arco depois do transform (origem no meio da base).
function archBox(rest, t) {
  const ox = rest.x + rest.w / 2;
  const oy = rest.y + rest.h;
  const w = rest.w * t.sx;
  const h = rest.h * t.sy;
  return { l: ox + t.tx - w / 2, r: ox + t.tx + w / 2, top: oy + t.ty - h, bottom: oy + t.ty };
}

// Caixa do vão (Creme): escala própria a partir do meio da base, dentro do arco já transformado.
function wayBox(rest, t) {
  const a = archBox(rest, t);
  const cx = (a.l + a.r) / 2;
  const w = rest.w * (1 - DOORWAY.left - DOORWAY.right) * t.sx * t.wayX;
  const h = rest.h * (1 - DOORWAY.top) * t.sy * t.wayY;
  return { l: cx - w / 2, r: cx + w / 2, top: a.bottom - h, bottom: a.bottom };
}

const covers = (b, view) => b.l <= 0 && b.top <= 0 && b.r >= view.W && b.bottom >= view.H;

const casos = [
  { nome: 'desktop', rest: { x: 860, y: 288, w: 540, h: 612 }, view: { W: 1440, H: 900 } },
  { nome: 'celular', rest: { x: 62, y: 544, w: 265, h: 300 }, view: { W: 390, H: 844 } },
];

for (const { nome, rest, view } of casos) {
  test(`${nome}: aberto 0 é o arco em repouso`, () => {
    const t = archTransform(rest, view, 0);
    assert.deepEqual(t, { tx: 0, ty: 0, sx: 1, sy: 1, wayX: 1, wayY: 1 });
  });

  test(`${nome}: aberto 1, o arco e o vão Creme cobrem a tela inteira`, () => {
    const t = archTransform(rest, view, 1);
    assert.ok(covers(archBox(rest, t), view), JSON.stringify(archBox(rest, t)));
    assert.ok(covers(wayBox(rest, t), view), JSON.stringify(wayBox(rest, t)));
  });

  test(`${nome}: no meio, o topo do arco ainda aparece (o canto se abre à vista)`, () => {
    const t = archTransform(rest, view, 0.5);
    const a = archBox(rest, t);
    assert.ok(a.top > 0 && a.bottom <= view.H + 1e-6, JSON.stringify(a));
  });

  test(`${nome}: escalas só crescem com a abertura`, () => {
    let prev = archTransform(rest, view, 0);
    for (let i = 1; i <= 20; i++) {
      const t = archTransform(rest, view, i / 20);
      assert.ok(t.sx >= prev.sx && t.sy >= prev.sy && t.wayX >= prev.wayX && t.wayY >= prev.wayY);
      prev = t;
    }
  });
}

test('valores fora de 0..1 são presos', () => {
  const { rest, view } = casos[0];
  assert.deepEqual(archTransform(rest, view, -1), archTransform(rest, view, 0));
  assert.deepEqual(archTransform(rest, view, 2), archTransform(rest, view, 1));
  assert.ok(close(archTransform(rest, view, NaN).sx, 1));
});
