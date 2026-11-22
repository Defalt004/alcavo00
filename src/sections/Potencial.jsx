import { potencial } from '../content';

// O que um site bem feito muda (Linho). Cada item leva o arco da marca como marcador.
export default function Potencial() {
  return (
    <section id="potencial" className="secao secao-linho potencial" aria-labelledby="potencial-titulo">
      <div className="secao-inner potencial-grid">
        <h2 id="potencial-titulo">{potencial.titulo}</h2>
        <ul className="potencial-lista">
          {potencial.itens.map((item) => (
            <li key={item.titulo} className="potencial-item">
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
