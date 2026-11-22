import Logo from '../components/Logo';
import Seta from '../components/Seta';
import Titulo from '../components/Titulo';
import { chamadaFinal } from '../content';
import { contactHref } from '../lib/whatsapp';

// Chamada final (Tinta): o arco da marca volta pequeno, a porta aberta, e o botão do WhatsApp.
export default function ChamadaFinal() {
  return (
    <section id="contato" className="secao secao-tinta final" aria-labelledby="contato-titulo">
      <div className="secao-inner final-inner">
        <Logo size={56} name={false} />
        <p className="secao-rotulo final-rotulo" data-reveal>{chamadaFinal.rotulo}</p>
        <Titulo id="contato-titulo">{chamadaFinal.titulo}</Titulo>
        <p className="final-texto" data-reveal>{chamadaFinal.texto}</p>
        <a className="btn btn-primario" href={contactHref(chamadaFinal.placement)} data-contact={chamadaFinal.placement} target="_blank" rel="noopener noreferrer">
          {chamadaFinal.botao}
          <Seta />
        </a>
      </div>
    </section>
  );
}
