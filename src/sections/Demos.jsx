import BrowserFrame from '../components/BrowserFrame';
import { demos } from '../content';

function enderecoCurto(url) {
  return url ? url.replace(/^https:\/\//, '').replace(/\/$/, '') : 'em breve';
}

export default function Demos() {
  return (
    <section id="demonstracoes" className="demos" aria-labelledby="demonstracoes-titulo">
      <div className="demos-inner">
        <h2 id="demonstracoes-titulo">Veja o que dá para fazer no seu negócio</h2>
        <div className="demos-grid">
          {demos.map((d, i) => (
            <article key={d.id} className="demo" data-pendente={d.pendente ? '' : undefined}>
              <BrowserFrame endereco={enderecoCurto(d.url)}>
                <img
                  src={d.imagem}
                  width="1200"
                  height={d.alturaImagem ?? 750}
                  loading={i < 2 ? undefined : 'lazy'}
                  decoding="async"
                  alt={
                    d.pendente
                      ? 'Espaço reservado para a próxima demonstração, que ainda está em preparação'
                      : `Página inicial do site de demonstração ${d.nome}, ${d.segmento.toLowerCase()}`
                  }
                />
              </BrowserFrame>
              <div className="demo-corpo">
                <p className="demo-rotulo">Demonstração</p>
                <h3>{d.nome}</h3>
                <p className="demo-segmento">{d.segmento}</p>
                <p className="demo-destaque">{d.destaque}</p>
                {d.pendente ? (
                  <p className="demo-embreve">Em breve</p>
                ) : (
                  <a className="demo-link" href={d.url} target="_blank" rel="noopener noreferrer">
                    Ver demonstração <span aria-hidden="true">↗</span>
                    <span className="sr-only"> de {d.nome} (abre em nova aba)</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
