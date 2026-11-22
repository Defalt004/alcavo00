import { comoFunciona, passos } from '../content';

// Como funciona (Creme): três passos, números em Tinta.
export default function ComoFunciona() {
  return (
    <section id="como-funciona" className="secao secao-creme como" aria-labelledby="como-funciona-titulo">
      <div className="secao-inner">
        <h2 id="como-funciona-titulo">{comoFunciona.titulo}</h2>
        <ol className="passos">
          {passos.map((p) => (
            <li key={p.numero} className="passo">
              <span className="passo-numero" aria-hidden="true">
                {p.numero}
              </span>
              <h3>
                <span className="sr-only">Passo {p.numero}: </span>
                {p.titulo}
              </h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
