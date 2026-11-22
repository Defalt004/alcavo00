import Titulo from '../components/Titulo';
import { potencial } from '../content';

// O que um site bem feito muda (Linho). Cada item leva o arco da marca como marcador.
export default function Potencial() {
  return (
    <section id="potencial" className="secao secao-linho potencial" aria-labelledby="potencial-titulo">
      <div className="secao-inner potencial-grid">
        <Titulo id="potencial-titulo">{potencial.titulo}</Titulo>
        <ul className="potencial-lista">
          {potencial.itens.map((item) => (
            <li key={item.titulo} className="potencial-item" data-reveal>
              <span className="marca-arco" aria-hidden="true" />
              <h3>{item.titulo}</h3>
              <p>{item.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
