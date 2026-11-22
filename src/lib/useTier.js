export const TIERS = ['completo', 'leve', 'estatico'];

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Preferência de movimento do navegador.
export function detectEnv() {
  return { reduceMotion: prefersReducedMotion() };
}

// `?tier=completo|leve|estatico` força o nível (QA e testes).
export function forcedTier() {
  if (typeof window === 'undefined') return null;
  const value = new URLSearchParams(window.location.search).get('tier');
  return TIERS.includes(value) ? value : null;
}
