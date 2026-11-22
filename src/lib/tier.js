// Nível de movimento: 'completo' | 'leve' | 'estatico'. Sem WebGL na Alcavo.
export function pickTier(env) {
  const { reduceMotion, cores, memory } = env || {};
  if (reduceMotion) return 'estatico';
  const fraco =
    (typeof cores === 'number' && cores <= 4) ||
    (typeof memory === 'number' && memory <= 4);
  return fraco ? 'leve' : 'completo';
}
