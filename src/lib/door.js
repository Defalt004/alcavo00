const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Rampa linear de a até b, presa em [0, 1].
const ramp = (p, a, b) => clamp01((p - a) / (b - a));

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// `+ 0` troca -0 por 0 (assert.deepEqual estrito distingue os dois).
const clean = (v) => v + 0;

// Progresso 0..1 da rolagem na seção da porta -> estado de cada elemento.
export function doorState(p) {
  const t = Number.isFinite(p) ? clamp01(p) : 0;
  return {
    open: clean(easeInOutCubic(ramp(t, 0.15, 0.75))),
    radius: clean(1 - ramp(t, 0.45, 0.75)),
    heroText: clean(1 - ramp(t, 0.05, 0.3)),
    inside: clean(ramp(t, 0.55, 0.85)),
  };
}
