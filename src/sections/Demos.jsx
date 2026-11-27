import { useRef } from 'react';
import BrowserFrame from '../components/BrowserFrame';
import PhoneFrame from '../components/PhoneFrame';
import { demos } from '../content';
import useDeviceScroll from '../lib/useDeviceScroll';

function enderecoCurto(url) {
  return url.replace(/^https:\/\//, '').replace(/\/$/, '');
}

// Cada demonstração: o site no PC (moldura de navegador) com o celular sobreposto; no celular, só o
// aparelho. As capturas descem dentro das molduras (useDeviceScroll).
//
// As capturas são longas (até 280 KB cada) e ficam logo abaixo do topo, perto o bastante para o
// navegador buscá-las mesmo com loading="lazy". Para não disputarem a rede com o JavaScript (que liga
// a porta e os botões), elas só ganham `src` depois que a página está pronta (`tier` definido). Antes
// disso, e sem JavaScript, vale a cópia em <noscript>. Decisão de 27/11/2026.
function Captura({ pronto, src, ...props }) {
  if (pronto) return <img className="device-rola" src={src} loading="lazy" fetchPriority="low" decoding="async" {...props} />;
  return (
    <noscript>
      <img className="device-rola" src={src} loading="lazy" decoding="async" {...props} />
    </noscript>
  );
}

export default function Demos({ tier = null }) {
  const pronto = tier !== null;
  const grade = useRef(null);
  useDeviceScroll(grade, tier);

  return (
    <section id="demonstracoes" className="demos" aria-labelledby="demonstracoes-titulo">
      <div className="demos-inner">
        <h2 id="demonstracoes-titulo">Veja o que dá para fazer no seu negócio</h2>
        <div className="demos-grid" ref={grade}>
          {demos.map((d, i) => (
            <article key={d.id} id={`demo-${d.id}`} className="demo">
              <div className="demo-aparelhos">
                <BrowserFrame endereco={enderecoCurto(d.url)} className="demo-pc">
                  <div className="device-janela">
                    <Captura
                      pronto={pronto}
                      src={d.imagemPc}
                      width="1200"
                      height={d.alturaPc}
                      alt={`Site de demonstração ${d.nome} no computador, ${d.segmento.toLowerCase()}`}
                    />
                  </div>
                </BrowserFrame>
                <PhoneFrame>
                  <Captura
                    pronto={pronto}
                    src={d.imagemCel}
                    width="390"
                    height={d.alturaCel}
                    alt={`Site de demonstração ${d.nome} no celular`}
                  />
                </PhoneFrame>
              </div>
              <div className="demo-corpo">
                <p className="demo-rotulo">Demonstração</p>
                <h3>{d.nome}</h3>
                <p className="demo-segmento">{d.segmento}</p>
                <p className="demo-destaque">{d.destaque}</p>
                <a className="demo-link" href={d.url} target="_blank" rel="noopener noreferrer">
                  Ver demonstração <span aria-hidden="true">↗</span>
                  <span className="sr-only"> de {d.nome} (abre em nova aba)</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
