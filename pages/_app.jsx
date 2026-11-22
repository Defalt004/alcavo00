import { useEffect } from 'react';
import 'lenis/dist/lenis.css';
import '../src/styles/base.css';
import '../src/styles/door.css';
import '../src/styles/sections.css';
import '../src/styles/conteudo.css';
import { motionAllowed, reveal, startLenis } from '../src/lib/motion';

export default function App({ Component, pageProps }) {
  // Rolagem suave e revelações só quando o movimento é permitido.
  useEffect(() => {
    if (!motionAllowed()) return undefined;
    const lenis = startLenis();
    const stopReveal = reveal();
    return () => {
      stopReveal();
      lenis.destroy();
    };
  }, []);

  return <Component {...pageProps} />;
}
