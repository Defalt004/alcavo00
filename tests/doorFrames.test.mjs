import test from 'node:test';
import assert from 'node:assert/strict';
import { doorFrames, framesCss, INTERVALOS, SUBIDA, TRAVA } from '../src/lib/doorFrames.js';

// Celular 390x844: arco de 30:34 embaixo do texto, em repouso.
const rest = { x: 62, y: 540, w: 265, h: 300 };
const view = { W: 390, H: 844 };
const frames = doorFrames({ rest, view, contentW: 350 });

test('uma amostra por intervalo mais a ponta, de 0 a 1', () => {
  assert.equal(frames.length, INTERVALOS + 1);
  assert.equal(frames[0].p, 0);
  assert.equal(frames.at(-1).p, 1);
  assert.equal(frames[0].pct, '0%');
  assert.equal(frames.at(-1).pct, '100%');
  assert.ok(frames.every((f, i) => i === 0 || f.p > frames[i - 1].p));
});

test('a trava é 220% da altura da tela e a subida final, 22%', () => {
  assert.equal(TRAVA, 2.2);
  assert.equal(SUBIDA, 0.22);
});

test('porta fechada no começo: arco em repouso, texto visível, demonstrações apagadas', () => {
  const f = frames[0];
  assert.equal(f.arco.transform, 'translate3d(0px, 0px, 0) scale3d(1, 1, 1)');
  assert.equal(f.vao.transform, 'scale3d(1, 1, 1)');
  assert.equal(f.texto.opacidade, '1');
  assert.equal(f.texto.transform, 'translate3d(0px, 0px, 0)');
  assert.equal(f.dentro.opacidade, '0');
});

test('porta aberta no fim: sem cantos, sem texto, demonstrações no lugar natural', () => {
  const f = frames.at(-1);
  assert.equal(f.arco.raio, '0% 0% 0 0 / 0% 0% 0 0');
  assert.equal(f.vao.raio, '0% 0% 0 0 / 0% 0% 0 0');
  assert.equal(f.texto.opacidade, '0');
  assert.equal(f.dentro.opacidade, '1');
  assert.equal(f.dentro.transform, 'translate3d(0px, 0px, 0) scale3d(1, 1, 1)');
});

test('as demonstrações encaixam no vão: escala menor que 1 enquanto a porta abre', () => {
  const meio = frames.find((f) => f.p >= 0.6);
  const k = Number(/scale3d\(([\d.]+),/.exec(meio.dentro.transform)[1]);
  assert.ok(k > 0 && k < 1, meio.dentro.transform);
  assert.ok(meio.dentro.opacidade > 0.9);
});

test('o raio dos cantos só diminui', () => {
  const raios = frames.map((f) => parseFloat(f.arco.raio));
  assert.ok(raios.every((r, i) => i === 0 || r <= raios[i - 1] + 1e-9), raios.join(' '));
});

test('framesCss gera os cinco @keyframes da porta com as duas pontas', () => {
  const css = framesCss(frames);
  for (const nome of ['porta-arco', 'porta-vao', 'porta-texto', 'porta-cabecalho', 'porta-dentro']) {
    const bloco = new RegExp(`@keyframes ${nome} \\{0% \\{[^}]+\\}`).test(css);
    assert.ok(bloco, nome);
  }
  assert.equal((css.match(/@keyframes/g) || []).length, 5);
  assert.match(css, /100% \{[^}]*border-radius:0% 0% 0 0 \/ 0% 0% 0 0/);
});
