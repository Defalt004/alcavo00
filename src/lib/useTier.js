export const TIERS = ['completo', 'leve', 'estatico'];

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Capacidades do aparelho (só no navegador).
export function detectEnv() {
  return {
    reduceMotion: prefersReducedMotion(),
    cores: typeof navigator === 'undefined' ? undefined : navigator.hardwareConcurrency,
    memory: typeof navigator === 'undefined' ? undefined : navigator.deviceMemory,
  };
}

// `?tier=completo|leve|estatico` força o nível (QA e testes).
export function forcedTier() {
  if (typeof window === 'undefined') return null;
  const value = new URLSearchParams(window.location.search).get('tier');
  return TIERS.includes(value) ? value : null;
}
