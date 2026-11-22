import { useEffect } from 'react';
import 'lenis/dist/lenis.css';
import '../src/styles/base.css';
import '../src/styles/door.css';
import '../src/styles/sections.css';
import '../src/styles/conteudo.css';
import '../src/styles/motion.css';
import { attachContactTracking } from '../src/lib/track';

export default function App({ Component, pageProps }) {
  // Medição dos cliques no WhatsApp (não faz nada sem IDs em src/config/tracking.js).
  useEffect(() => attachContactTracking(document), []);

  return <Component {...pageProps} />;
}
