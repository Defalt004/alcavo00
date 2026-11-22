import { useEffect, useState } from 'react';
import Door from './sections/Door';
import Demos from './sections/Demos';
import Potencial from './sections/Potencial';
import ComoFunciona from './sections/ComoFunciona';
import Precos from './sections/Precos';
import Duvidas from './sections/Duvidas';
import ChamadaFinal from './sections/ChamadaFinal';
import Footer from './components/Footer';
import WhatsFloat from './components/WhatsFloat';
import { pickTier } from './lib/tier';
import { detectEnv, forcedTier } from './lib/useTier';

export default function Alcavo() {
  // null até o navegador decidir (e no HTML sem JavaScript): a porta fica aberta, sem animação.
  const [tier, setTier] = useState(null);

  useEffect(() => {
    setTier(forcedTier() ?? pickTier(detectEnv()));
  }, []);

  return (
    <>
      <main>
        <Door tier={tier}>
          <Demos />
        </Door>
        <Potencial />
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
