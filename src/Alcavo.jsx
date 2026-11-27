import { useEffect, useState } from 'react';
import Door from './sections/Door';
import Demos from './sections/Demos';
import Potencial from './sections/Potencial';
import QuemFaz from './sections/QuemFaz';
import ComoFunciona from './sections/ComoFunciona';
import Precos from './sections/Precos';
import Duvidas from './sections/Duvidas';
import ChamadaFinal from './sections/ChamadaFinal';
import Footer from './components/Footer';
import WhatsFloat from './components/WhatsFloat';
import { pickTier } from './lib/tier';
import { detectEnv, forcedTier } from './lib/useTier';
import { initMotion, motionAllowed, startLenis } from './lib/motion';

export default function Alcavo() {
  // null até o navegador decidir (e no HTML sem JavaScript): a porta fica aberta, sem animação.
  const [tier, setTier] = useState(null);

  useEffect(() => {
    setTier(forcedTier() ?? pickTier(detectEnv()));
  }, []);

  useEffect(() => {
    if (tier !== 'completo' || detectEnv().touch || !motionAllowed()) return undefined;
    const lenis = startLenis();
    return () => lenis.destroy();
  }, [tier]);

  // Revelações na rolagem. Efeito comum: roda depois do useLayoutEffect da porta, que já devolveu a
  // rolagem ao recarregar; o que estiver na tela nessa hora aparece sem animar.
  useEffect(() => initMotion(tier), [tier]);

  return (
    <>
      <main>
        <Door tier={tier}>
          <Demos tier={tier} />
        </Door>
        <Potencial />
        <QuemFaz />
        <ComoFunciona />
        <Precos />
        <Duvidas />
        <ChamadaFinal />
      </main>
      <Footer />
      <WhatsFloat />
    </>
  );
}
