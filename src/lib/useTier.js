export const TIERS = ['completo', 'leve', 'estatico'];

function matchesMedia(query) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(query).matches;
}

// Preferência de movimento e entrada principal, sem sinais de hardware ou largura da janela.
export function detectEnv() {
  return {
    reduceMotion: matchesMedia('(prefers-reduced-motion: reduce)'),
    touch: matchesMedia('(pointer: coarse)'),
  };
}

// `?tier=completo|leve|estatico` força o nível (QA e testes).
export function forcedTier() {
  if (typeof window === 'undefined') return null;
  const value = new URLSearchParams(window.location.search).get('tier');
  return TIERS.includes(value) ? value : null;
}
