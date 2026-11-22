import { useEffect } from 'react';
import 'lenis/dist/lenis.css';
import '../src/styles/base.css';
import '../src/styles/door.css';
import '../src/styles/sections.css';
import '../src/styles/conteudo.css';
import '../src/styles/motion.css';
import { motionAllowed, startLenis } from '../src/lib/motion';

export default function App({ Component, pageProps }) {
  // Rolagem suave só quando o movimento é permitido. As revelações dependem do nível (Alcavo.jsx).
  useEffect(() => {
    if (!motionAllowed()) return undefined;
    const lenis = startLenis();
    return () => lenis.destroy();
  }, []);

  return <Component {...pageProps} />;
}
