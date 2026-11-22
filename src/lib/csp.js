import { trackingEnabled } from './track.js';

// Política de produção. Domínios de medição só entram com o ID preenchido.
export function buildCsp(cfg) {
  const on = trackingEnabled(cfg);
  // Os scripts inline executáveis só existem quando a medição está ligada (_document); sem ela, só 'self'.
  const script = ["'self'"];
  if (on.meta || on.google) script.push("'unsafe-inline'");
  const img = ["'self'", 'data:'];
  const connect = ["'self'"];

  if (on.meta) {
    script.push('https://connect.facebook.net');
    img.push('https://www.facebook.com');
    connect.push('https://www.facebook.com');
  }
  // Atenção: o fluxo de conversão do Google Ads também precisa de googleadservices.com,
  // www.google.com e doubleclick.net (script/img/connect) quando a tag do Google for ligada.
  // Não foram adicionados agora porque a tag está desligada.
  if (on.google) {
    script.push('https://www.googletagmanager.com');
    img.push('https://www.googletagmanager.com', 'https://www.google-analytics.com');
    connect.push('https://www.googletagmanager.com', 'https://www.google-analytics.com');
  }

  return [
    "default-src 'self'",
    `script-src ${script.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${img.join(' ')}`,
    "font-src 'self'",
    `connect-src ${connect.join(' ')}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; ');
}
