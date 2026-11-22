import Titulo from '../components/Titulo';
import { duvidas, faq } from '../content';

// Dúvidas (Creme): <details>/<summary> nativos, funcionam sem JavaScript e pelo teclado.
export default function Duvidas() {
  return (
    <section id="duvidas" className="secao secao-creme duvidas" aria-labelledby="duvidas-titulo">
      <div className="secao-inner duvidas-grid">
        <Titulo id="duvidas-titulo">{duvidas.titulo}</Titulo>
        <div className="faq">
          {faq.map((f) => (
            <details key={f.pergunta} className="faq-item" data-reveal>
              <summary>
                <span>{f.pergunta}</span>
                <span className="faq-sinal" aria-hidden="true" />
              </summary>
              <p>{f.resposta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
