// A URL de teste pode forçar os três níveis. A escolha automática respeita o movimento reduzido.
export function pickTier(env) {
  return env?.reduceMotion ? 'estatico' : 'completo';
}
