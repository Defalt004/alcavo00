import { demos, planos, precos } from '../content';
import { contactHref } from '../lib/whatsapp';
import Seta from '../components/Seta';
import Titulo from '../components/Titulo';

const porId = Object.fromEntries(demos.map((d) => [d.id, d]));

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
                <ul className="plano-itens">
                  {p.itens.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="plano-exemplos">
                  <p className="secao-rotulo">{exemplos.length > 1 ? 'Exemplos' : 'Exemplo'}</p>
                  <ul>
                    {exemplos.map((d) => (
                      <Exemplo key={d.id} demo={d} />
                    ))}
                  </ul>
                </div>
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
      </div>
    </section>
  );
}
