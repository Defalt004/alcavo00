import Logo from './Logo';
import { contactHref, formatPhoneBR } from '../lib/whatsapp';
import { WHATSAPP_NUMBER } from '../config/site';

// Rodapé (Tinta): logo, WhatsApp e o ano. Sem redes sociais até o Nicolas informar.
export default function Footer() {
  const ano = new Date().getFullYear();
  return (
    <footer className="rodape">
      <div className="rodape-inner">
        <a className="rodape-logo" href="#topo" aria-label="Alcavo, voltar ao início">
          <Logo size={28} />
        </a>
        <a className="rodape-whats" href={contactHref('rodape')} data-contact="rodape" target="_blank" rel="noopener noreferrer">
          WhatsApp {formatPhoneBR(WHATSAPP_NUMBER)}
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
        <p className="rodape-ano">
          © <span suppressHydrationWarning>{ano}</span> Alcavo · Belo Horizonte, MG
        </p>
      </div>
    </footer>
  );
}
