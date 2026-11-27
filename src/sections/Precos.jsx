import { confianca, demos, planos, precos } from '../content';
import { contactHref } from '../lib/whatsapp';
import Comparativo from '../components/Comparativo';
import Seta from '../components/Seta';
import Titulo from '../components/Titulo';

const porId = Object.fromEntries(demos.map((d) => [d.id, d]));

// Ícones de traço em Tinta (decorativos; o texto ao lado carrega o sentido).
const ICONES = {
  escudo: (
    <>
      <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  chave: (
    <>
      <circle cx="8" cy="12" r="3.5" />
      <path d="M11.5 12H21M17 12v3M20 12v2" />
    </>
  ),
  parcelas: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18M7 15h4" />
    </>
  ),
  conversa: <path d="M4 5h16v11H9l-5 4V5z" />,
};

function Icone({ nome }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {ICONES[nome]}
    </svg>
  );
}

function Exemplo({ demo }) {
  return (
    <li className="plano-exemplo">
      <span className="plano-exemplo-nome">{demo.nome}</span>
      <span className="plano-exemplo-seg">{demo.segmento}</span>
      {!demo.pendente && (
        <a className="plano-demo" href={demo.url} target="_blank" rel="noopener noreferrer">
          ver demonstração <span aria-hidden="true">↗</span>
          <span className="sr-only"> de {demo.nome} (abre em nova aba)</span>
        </a>
      )}
    </li>
  );
}

// Cartões dos três tamanhos (com valor, exemplos e botões), seguidos da tabela "O que cada tamanho
// inclui". No Site06 (sem valores) ficam desligados; aqui ficam ligados (decisão de Nicolas, 27/11/2026).
const MOSTRAR_CARTOES = true;

// Preços (Creme): três cartões; só o Profissional leva o destaque (borda Âmbar e selo).
export default function Precos() {
  return (
    <section id="precos" className="secao secao-creme precos" aria-labelledby="precos-titulo">
      <div className="secao-inner">
        <div className="secao-cabeca">
          <Titulo id="precos-titulo">{precos.titulo}</Titulo>
          <p className="secao-texto" data-reveal>
            {precos.texto}
          </p>
        </div>
        {MOSTRAR_CARTOES && (
        <div className="planos">
          {planos.map((p) => {
            const exemplos = p.exemplos.map((id) => porId[id]);
            return (
              <article
                key={p.id}
                className="plano"
                data-reveal
                data-destaque={p.destaque ? '' : undefined}
                aria-labelledby={`plano-${p.id}`}
              >
                {p.destaque && <p className="plano-selo">Recomendado</p>}
                <h3 id={`plano-${p.id}`}>{p.nome}</h3>
                <p className="plano-preco">
                  {p.preco == null ? (
                    <span className="plano-valor plano-valor-texto">{p.precoTexto}</span>
                  ) : (
                    <>
                      <span className="plano-de">a partir de</span>{' '}
                      <span className="plano-valor">R$ {p.preco.toLocaleString('pt-BR')}</span>
                    </>
                  )}
                </p>
                <p className="plano-parcela">{p.parcela}</p>
                <ul className="plano-itens">
                  {p.itens.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                {exemplos.length > 0 && (
                  <div className="plano-exemplos">
                    <p className="secao-rotulo">{exemplos.length > 1 ? 'Exemplos' : 'Exemplo'}</p>
                    <ul>
                      {exemplos.map((d) => (
                        <Exemplo key={d.id} demo={d} />
                      ))}
                    </ul>
                  </div>
                )}
                <a
                  className={`btn plano-cta ${p.destaque ? 'btn-primario' : 'btn-tinta'}`}
                  href={contactHref(p.placement)}
                  data-contact={p.placement}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Quero este
                  <Seta />
                  <span className="sr-only"> (plano {p.nome}, abre o WhatsApp)</span>
                </a>
              </article>
            );
          })}
        </div>
        )}
        <Comparativo />
        <ul className="confianca" aria-label="Por que confiar na Alcavo">
          {confianca.map((c) => (
            <li key={c.icone} className="confianca-item" data-reveal>
              <span className="confianca-icone" aria-hidden="true">
                <Icone nome={c.icone} />
              </span>
              <div>
                <p className="confianca-titulo">{c.titulo}</p>
                <p className="confianca-texto">{c.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
