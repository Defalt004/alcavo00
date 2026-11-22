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

// Caixa do vão (Creme) desenhada, nas coordenadas do palco, para um transform de archTransform.
export function doorway(rest, t) {
  const cx = rest.x + rest.w / 2 + t.tx;
  const bottom = rest.y + rest.h + t.ty;
  const w = rest.w * (1 - DOORWAY.left - DOORWAY.right) * t.sx * t.wayX;
  const h = rest.h * (1 - DOORWAY.top) * t.sy * t.wayY;
  return { l: cx - w / 2, r: cx + w / 2, top: bottom - h, bottom, cx, w, h };
}

// Folga entre as demonstrações e as pernas do arco, e altura do canto arredondado do vão (fração
// da altura do vão; door.css usa 24% de raio vertical).
const MARGEM = 12;
const CANTO = 0.24;

// Encaixe das demonstrações (centradas, largura `contentW`) no vão durante a trava do 'completo':
// escala `k` (origem no meio do topo da seção) para caberem entre as pernas, `dx` para seguirem o
// centro do vão e `dy` para ficarem abaixo do canto arredondado, ou `lift * rise` (a subida final),
// o que for mais baixo. No fim (open 1, rise 0) é { dx: 0, dy: 0, k: 1 }.
export function insideFit(d, view, st, contentW, lift) {
  const k = contentW > 0 ? Math.min(1, Math.max(0, (d.w - 2 * MARGEM) / contentW)) : 1;
  const dx = Math.abs(d.cx - view.W / 2) < 1e-6 ? 0 : d.cx - view.W / 2;
  const dy = Math.max(d.top + CANTO * d.h * st.radius, lift * st.rise);
  return { dx, dy: dy + 0, k };
}
