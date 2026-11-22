// Para toque, a porta abre com CSS e a página segue a rolagem nativa.
export function pickTier(env) {
  if (env?.reduceMotion) return 'estatico';
  return env?.touch ? 'leve' : 'completo';
}
