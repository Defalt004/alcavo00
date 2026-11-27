import { comparativo, demos, planos } from '../content';
import { irParaElemento } from '../lib/motion';
import { contactHref } from '../lib/whatsapp';
import Seta from './Seta';

const nomeDemo = Object.fromEntries(demos.map((d) => [d.id, d.nome]));

function Marca({ tem }) {
  return tem ? (
    <>
      <span className="comparativo-sim" aria-hidden="true">
        ✓
      </span>
      <span className="sr-only">Inclui</span>
    </>
  ) : (
    <>
      <span className="comparativo-nao" aria-hidden="true">
        –
      </span>
      <span className="sr-only">Não inclui</span>
    </>
  );
}

// Cada exemplo leva à demonstração correspondente na seção acima (sem JavaScript, o link ainda funciona).
function irParaDemo(e, id) {
  const alvo = document.getElementById(`demo-${id}`);
  if (!alvo) return;
  e.preventDefault();
  irParaElemento(alvo);
}

function Exemplos({ p }) {
  if (!p.exemplos.length) return '–';
  return p.exemplos.map((id, i) => (
    <span key={id}>
      {i > 0 && ', '}
      <a className="comparativo-exemplo" href={`#demo-${id}`} onClick={(e) => irParaDemo(e, id)}>
        {nomeDemo[id]}
      </a>
    </span>
  ));
}

// "a partir de R$ 1.400" (ou o texto livre do plano). Nulo quando o plano não tem valor.
function valorTexto(p) {
  if (typeof p.preco === 'number') return `a partir de R$ ${p.preco.toLocaleString('pt-BR')}`;
  return typeof p.precoTexto === 'string' ? p.precoTexto : null;
}

// Tabela "O que cada tamanho inclui", com os mesmos dados dos cartões. No computador é uma tabela; no
// celular vira um bloco por tamanho, para todos os itens aparecerem sem arrastar. A linha de valor só
// aparece se todo plano tiver valor (no Site06, a apresentação sem valores, ela não aparece).
export default function Comparativo() {
  const comValor = planos.every((p) => valorTexto(p) !== null);
  return (
    <div className="comparativo" data-reveal>
      <h3 id="comparativo-titulo">{comparativo.titulo}</h3>
      <div className="comparativo-rolagem" role="region" aria-labelledby="comparativo-titulo" tabIndex={0}>
        <table className="comparativo-tabela">
          <thead>
            <tr>
              <td />
              {planos.map((p) => (
                <th key={p.id} scope="col" className={p.destaque ? 'comparativo-destaque' : undefined}>
                  {p.destaque && <span className="comparativo-selo">Recomendado</span>}
                  {p.nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparativo.linhas.map((l) => (
              <tr key={l.recurso}>
                <th scope="row">{l.recurso}</th>
                {l.tem.map((tem, i) => (
                  <td key={planos[i].id} className={planos[i].destaque ? 'comparativo-destaque' : undefined}>
                    <Marca tem={tem} />
                  </td>
                ))}
              </tr>
            ))}
            <tr className="comparativo-exemplos">
              <th scope="row">Exemplos para ver</th>
              {planos.map((p) => (
                <td key={p.id} className={p.destaque ? 'comparativo-destaque' : undefined}>
                  <Exemplos p={p} />
                </td>
              ))}
            </tr>
            {comValor && (
              <tr className="comparativo-valor">
                <th scope="row">Investimento</th>
                {planos.map((p) => (
                  <td key={p.id} className={p.destaque ? 'comparativo-destaque' : undefined}>
                    <strong className="comparativo-preco">{valorTexto(p)}</strong>
                    {p.parcela && <span className="comparativo-parcela">{p.parcela}</span>}
                  </td>
                ))}
              </tr>
            )}
            <tr className="comparativo-botoes">
              <td />
              {planos.map((p) => (
                <td key={p.id} className={p.destaque ? 'comparativo-destaque' : undefined}>
                  <a
                    className={`btn comparativo-cta ${p.destaque ? 'btn-primario' : 'btn-tinta'}`}
                    href={contactHref(p.placement)}
                    data-contact={p.placement}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Conversar
                    <Seta />
                    <span className="sr-only"> sobre o tamanho {p.nome} (abre o WhatsApp)</span>
                  </a>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="comparativo-cel">
        {planos.map((p, i) => (
          <article
            key={p.id}
            className={`comparativo-cel-tamanho${p.destaque ? ' comparativo-destaque' : ''}`}
            aria-labelledby={`comparativo-cel-${p.id}`}
          >
            <h4 id={`comparativo-cel-${p.id}`} className="comparativo-cel-nome">
              {p.destaque && <span className="comparativo-selo">Recomendado</span>}
              {p.nome}
            </h4>
            <ul className="comparativo-cel-lista">
              {comparativo.linhas.map((l) => (
                <li key={l.recurso}>
                  <span>{l.recurso}</span>
                  <Marca tem={l.tem[i]} />
                </li>
              ))}
            </ul>
            <p className="comparativo-cel-exemplo">
              <span>Exemplo para ver:</span> <Exemplos p={p} />
            </p>
            {comValor && (
              <p className="comparativo-cel-valor">
                <strong className="comparativo-preco">{valorTexto(p)}</strong>
                {p.parcela && <span className="comparativo-parcela">{p.parcela}</span>}
              </p>
            )}
            <a
              className={`btn comparativo-cel-cta ${p.destaque ? 'btn-primario' : 'btn-tinta'}`}
              href={contactHref(p.placement)}
              data-contact={p.placement}
              target="_blank"
              rel="noopener noreferrer"
            >
              Conversar sobre este
              <Seta />
              <span className="sr-only"> (tamanho {p.nome}, abre o WhatsApp)</span>
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
