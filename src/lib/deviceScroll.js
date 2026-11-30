// Descida das telas das demonstrações (PC e celular). Funções puras: o hook useDeviceScroll só mede e aplica.

// Quanto subir a imagem para mostrar o fim da página dentro da janela do aparelho (nunca negativo).
export function scrollDistance(imgHeight, windowHeight) {
  return Math.max(0, Math.round(imgHeight - windowHeight));
}

// Tempo da descida em ms: cerca de 120 px/s (devagar, para dar para ler), entre 8 s e 30 s.
export function scrollDuration(distance) {
  return Math.min(30000, Math.max(8000, Math.round(distance / 0.12)));
}

// 'entrada': desce quando o aparelho aparece na tela e volta ao topo quando sai (PC e celular).
// 'parado': nada (estático, movimento reduzido ou antes do JS).
export function scrollMode(tier, env) {
  if (tier === null || tier === 'estatico' || env.reduceMotion) return 'parado';
  return 'entrada';
}
