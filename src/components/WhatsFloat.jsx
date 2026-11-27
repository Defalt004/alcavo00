import { useEffect, useRef } from 'react';
import { contactHref } from '../lib/whatsapp';

// Elementos que o botão não pode cobrir: enquanto um deles está na tela, o botão some.
const EVITAR = '#precos .plano, #precos .comparativo-botoes, #precos .comparativo-cel, #contato, footer.rodape';
// A faixa de baixo da tela onde o botão fica: o elemento some o botão antes de chegar nela.
const FAIXA = '0px 0px 120px 0px';

// WhatsApp sempre à mão. Aparece quando o botão do topo sai de cena (rolou para fora ou a porta
// apagou o texto do topo). Sem JavaScript ele não aparece; os outros links continuam funcionando.
export default function WhatsFloat() {
  const ref = useRef(null);

  useEffect(() => {
    const botao = ref.current;
    const topo = document.getElementById('topo');
    const cta = topo?.querySelector('.door-cta');
    if (!botao || !cta || !('IntersectionObserver' in window)) return undefined;

    let ctaNaTela = true;
    const naTela = new Set();
    const atualizar = () => {
      const topoAtivo = ctaNaTela && !topo.hasAttribute('data-hero-off');
      botao.toggleAttribute('data-visivel', !topoAtivo && naTela.size === 0);
    };

    const ioTopo = new IntersectionObserver(([e]) => {
      ctaNaTela = e.isIntersecting;
      atualizar();
    });
    ioTopo.observe(cta);

    const ioEvitar = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target)));
        atualizar();
      },
      { rootMargin: FAIXA },
    );
    document.querySelectorAll(EVITAR).forEach((el) => ioEvitar.observe(el));

    // Na porta fixa (completo) o botão do topo nunca sai da tela: ele some pelo data-hero-off.
    const mo = new MutationObserver(atualizar);
    mo.observe(topo, { attributes: true, attributeFilter: ['data-hero-off'] });

    return () => {
      ioTopo.disconnect();
      ioEvitar.disconnect();
      mo.disconnect();
      botao.removeAttribute('data-visivel');
    };
  }, []);

  return (
    <a
      ref={ref}
      className="whats-float"
      href={contactHref('flutuante')}
      data-contact="flutuante"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V16h0.5A2.5 2.5 0 0 1 5 13.5z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="10" r="1.1" fill="currentColor" />
        <circle cx="12" cy="10" r="1.1" fill="currentColor" />
        <circle cx="15" cy="10" r="1.1" fill="currentColor" />
      </svg>
      <span className="whats-float-texto" aria-hidden="true">
        WhatsApp
      </span>
    </a>
  );
}
