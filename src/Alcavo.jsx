import { useEffect, useState } from 'react';
import Door from './sections/Door';
import { pickTier } from './lib/tier';
import { detectEnv, forcedTier } from './lib/useTier';

export default function Alcavo() {
  // null até o navegador decidir (e no HTML sem JavaScript): a porta fica aberta, sem animação.
  const [tier, setTier] = useState(null);

  useEffect(() => {
    setTier(forcedTier() ?? pickTier(detectEnv()));
  }, []);

  return (
    <main>
      <Door tier={tier}>
        {/* Provisório: a Task 5 troca pelo componente Demos, mantendo o id. */}
        <section id="demonstracoes" className="secao-provisoria" aria-labelledby="demonstracoes-titulo">
          <h2 id="demonstracoes-titulo">Demonstrações</h2>
        </section>
      </Door>
    </main>
  );
}
