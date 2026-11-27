import Titulo from '../components/Titulo';
import { quemFaz } from '../content';

// Quem faz o seu site (Tinta): sem foto. Nome e cargo à esquerda; texto e itens à direita.
export default function QuemFaz() {
  return (
    <section id="quem-faz" className="secao secao-tinta quem-faz" aria-labelledby="quem-faz-titulo">
      <div className="secao-inner quem-faz-inner">
        <div className="quem-faz-nome">
          <p className="secao-rotulo" data-reveal>
            {quemFaz.rotulo}
          </p>
          <Titulo id="quem-faz-titulo">{quemFaz.nome}</Titulo>
          <p className="quem-faz-cargo" data-reveal>
            {quemFaz.cargo}
          </p>
        </div>
        <div className="quem-faz-corpo">
          <p className="quem-faz-texto" data-reveal>
            {quemFaz.texto}
          </p>
          <ul className="quem-faz-itens">
            {quemFaz.itens.map((item) => (
              <li key={item} data-reveal>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
