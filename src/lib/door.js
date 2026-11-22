const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Rampa linear de a até b, presa em [0, 1].
const ramp = (p, a, b) => clamp01((p - a) / (b - a));

// Suave nas duas pontas, sem o trecho parado do cúbico no começo: o arco já cresce enquanto o texto sai.
const easeInOutSine = (t) => (1 - Math.cos(Math.PI * t)) / 2;

// `+ 0` troca -0 por 0 (assert.deepEqual estrito distingue os dois).
const clean = (v) => v + 0;

// Progresso 0..1 da rolagem na seção da porta -> estado de cada elemento.
// As demonstrações aparecem no lugar (dentro do vão) antes de o arco perder a moldura: a tela nunca
// fica só Creme. `rise` (1 a 0) é quanto falta para elas subirem até o lugar; chega a 0 só no fim
// da trava, então a página segue se movendo até soltar.
export function doorState(p) {
  const t = Number.isFinite(p) ? clamp01(p) : 0;
  return {
    open: clean(easeInOutSine(ramp(t, 0.03, 0.8))),
    radius: clean(1 - ramp(t, 0.4, 0.8)),
    heroText: clean(1 - ramp(t, 0.03, 0.24)),
    inside: clean(ramp(t, 0.59, 0.75)),
    rise: clean(1 - ramp(t, 0.59, 1)),
  };
}
