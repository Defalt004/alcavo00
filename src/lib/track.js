import { tracking } from '../config/tracking.js';

export function trackingEnabled(cfg = tracking) {
  return {
    meta: Boolean(cfg && cfg.metaPixelId),
    google: Boolean(cfg && cfg.googleTagId),
  };
}

// Nunca lança: um script bloqueado não pode quebrar a navegação para o WhatsApp.
export function trackContact(placement, cfg = tracking) {
  try {
    if (typeof window === 'undefined') return;
    const on = trackingEnabled(cfg);
    if (on.meta && typeof window.fbq === 'function') {
      try {
        window.fbq('track', 'Contact', { placement });
      } catch {}
    }
    if (on.google && cfg.googleConversionLabel && typeof window.gtag === 'function') {
      try {
        window.gtag('event', 'conversion', {
          send_to: `${cfg.googleTagId}/${cfg.googleConversionLabel}`,
          placement,
        });
      } catch {}
    }
  } catch {}
}
