const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Rampa linear de a até b, presa em [0, 1].
const ramp = (p, a, b) => clamp01((p - a) / (b - a));

// Suave nas duas pontas, sem o trecho parado do cúbico no começo: o arco já cresce enquanto o texto sai.
const easeInOutSine = (t) => (1 - Math.cos(Math.PI * t)) / 2;

// `+ 0` troca -0 por 0 (assert.deepEqual estrito distingue os dois).
const clean = (v) => v + 0;

// Progresso 0..1 da rolagem na seção da porta -> estado de cada elemento.
// A porta abre por quase toda a trava. As demonstrações aparecem dentro do vão (encaixadas nele pelo
// Door.jsx, com archZoom.insideFit) assim que ele fica grande: a tela nunca fica só Creme. `rise`
// (1 a 0) é quanto falta para elas subirem até o lugar; acelera (easeIn) até a trava soltar, para a
// rolagem seguir sem parada no fim nem tranco na soltura.
export function doorState(p) {
  const n = Number(p);
  const t = Number.isNaN(n) ? 0 : clamp01(n);
  const subida = ramp(t, 0.63, 1);
  return {
    open: clean(easeInOutSine(ramp(t, 0.03, 0.96))),
    radius: clean(1 - ramp(t, 0.4, 0.96)),
    heroText: clean(1 - ramp(t, 0.03, 0.24)),
    inside: clean(ramp(t, 0.46, 0.58)),
    rise: clean(1 - subida * subida),
  };
}
