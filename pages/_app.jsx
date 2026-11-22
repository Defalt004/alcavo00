import { useEffect } from 'react';
import 'lenis/dist/lenis.css';
import '../src/styles/base.css';
import '../src/styles/door.css';
import '../src/styles/sections.css';
import '../src/styles/conteudo.css';
import '../src/styles/motion.css';
import { motionAllowed, startLenis } from '../src/lib/motion';
import { attachContactTracking } from '../src/lib/track';

export default function App({ Component, pageProps }) {
  // Rolagem suave só quando o movimento é permitido. As revelações dependem do nível (Alcavo.jsx).
  useEffect(() => {
    if (!motionAllowed()) return undefined;
    const lenis = startLenis();
    return () => lenis.destroy();
  }, []);

  // Medição dos cliques no WhatsApp (não faz nada sem IDs em src/config/tracking.js).
  useEffect(() => attachContactTracking(document), []);

  return <Component {...pageProps} />;
}
