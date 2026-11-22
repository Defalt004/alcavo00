// Geometria do arco da porta, nas proporções do logo (viewBox 40: arco de 30 x 34, pernas de 9,
// vão de 12 x 25). DOORWAY é o vão (Creme) em frações da caixa do arco; a base é aberta.
export const DOORWAY = { left: 9 / 30, right: 9 / 30, top: 9 / 34 };

const clamp01 = (v) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));

// Folga para as bordas ficarem fora do palco no fim (sem fio de 1 px na beira).
const FOLGA = 1.02;

// Um eixo: escala geométrica de 1 até `S` (parece zoom de câmera, sem arrancada no fim) e a
// translação que leva a âncora até `d` junto com ela (homotetia com ponto fixo no próprio eixo).
function axis(S, d, t) {
  if (Math.abs(S - 1) < 1e-9) return { s: 1, tr: d * t };
  const s = Math.pow(S, t);
  return { s, tr: (d * (1 - s)) / (1 - S) };
}

// rest: caixa do arco em repouso {x, y, w, h}, nas coordenadas do palco; view: {W, H} do palco.
// Devolve o transform do arco, `translate(tx, ty) scale(sx, sy)` com origem no meio da base, e a
// escala do vão, `scale(wayX, wayY)` com origem no meio da base do vão.
// Aberto 1: a caixa do arco é o palco inteiro (base no chão, centrada) e o vão Creme se alargou
// até cobrir as pernas e a faixa de cima: a tela fica toda Creme.
export function archTransform(rest, view, open) {
  const t = clamp01(open);
  const x = axis((view.W / rest.w) * FOLGA, view.W / 2 - (rest.x + rest.w / 2), t);
  const y = axis((view.H / rest.h) * FOLGA, view.H - (rest.y + rest.h), t);
  const wayX = 1 + ((1 / (1 - DOORWAY.left - DOORWAY.right)) * FOLGA - 1) * t;
  const wayY = 1 + ((1 / (1 - DOORWAY.top)) * FOLGA - 1) * t;
  // `+ 0` troca -0 por 0.
  return { tx: x.tr + 0, ty: y.tr + 0, sx: x.s, sy: y.s, wayX, wayY };
}
