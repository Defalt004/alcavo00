// Pontos da abertura da porta para o nível 'leve' (toque). O desktop calcula o estado a cada
// quadro em JavaScript; no toque o navegador anima junto com a rolagem (CSS), então aqui se amostra
// as mesmas funções (doorState, archTransform, doorway, insideFit) em INTERVALOS passos e o
// navegador interpola entre eles. Puro: sem DOM, testado em tests/doorFrames.test.mjs.
import { doorState } from './door.js';
import { archTransform, doorway, insideFit } from './archZoom.js';

// Subida final das demonstrações, em fração da altura do palco (ver doorState.rise).
export const SUBIDA = 0.22;
// Quanto a seção fica fixa, em alturas da tela (o completo usa 220%).
export const TRAVA = 2.2;
// Intervalos entre as amostras: 2,5% da trava (cerca de 46 px de rolagem em 844 px de altura).
export const INTERVALOS = 40;

// Número curto para o CSS: até 4 casas, sem zeros sobrando e sem -0.
const n = (v) => String(Number((v + 0).toFixed(4)) + 0);
const px = (v) => `${n(v)}px`;
const pct = (v) => `${n(v)}%`;

// Cantos do arco (50% x 44,12%) e do vão (50% x 24%) para o raio `r` de 0 a 1, como no completo.
const cantos = (h, v, r) => `${pct(h * r)} ${pct(h * r)} 0 0 / ${pct(v * r)} ${pct(v * r)} 0 0`;

// rest: caixa do arco em repouso {x, y, w, h}; view: {W, H} do palco; contentW: largura do
// conteúdo das demonstrações. Devolve `intervalos + 1` amostras com os valores prontos para o CSS.
export function doorFrames({ rest, view, contentW, intervalos = INTERVALOS }) {
  const frames = [];
  for (let i = 0; i <= intervalos; i += 1) {
    const p = i / intervalos;
    const st = doorState(p);
    const t = archTransform(rest, view, st.open);
    const f = insideFit(doorway(rest, t), view, st, contentW, SUBIDA * view.H);
    frames.push({
      p,
      pct: `${n(p * 100)}%`,
      arco: {
        transform: `translate3d(${px(t.tx)}, ${px(t.ty)}, 0) scale3d(${n(t.sx)}, ${n(t.sy)}, 1)`,
        raio: cantos(50, 44.12, st.radius),
      },
      vao: {
        transform: `scale3d(${n(t.wayX)}, ${n(t.wayY)}, 1)`,
        raio: cantos(50, 24, st.radius),
      },
      texto: {
        opacidade: n(st.heroText),
        transform: `translate3d(0px, ${px((1 - st.heroText) * -32)}, 0)`,
      },
      dentro: {
        opacidade: n(st.inside),
        transform: `translate3d(${px(f.dx)}, ${px(f.dy)}, 0) scale3d(${n(f.k)}, ${n(f.k)}, 1)`,
      },
    });
  }
  return frames;
}

// @keyframes de cada peça animada pela rolagem (door.css liga cada um ao seu elemento).
export function framesCss(frames) {
  const bloco = (nome, valores) => `@keyframes ${nome} {${frames.map((f) => `${f.pct} {${valores(f)}}`).join(' ')}}`;
  return [
    bloco('porta-arco', (f) => `transform:${f.arco.transform};border-radius:${f.arco.raio}`),
    bloco('porta-vao', (f) => `transform:${f.vao.transform};border-radius:${f.vao.raio}`),
    bloco('porta-texto', (f) => `opacity:${f.texto.opacidade};transform:${f.texto.transform}`),
    bloco('porta-cabecalho', (f) => `opacity:${f.texto.opacidade}`),
    bloco('porta-dentro', (f) => `opacity:${f.dentro.opacidade};transform:${f.dentro.transform}`),
  ].join('\n');
}
