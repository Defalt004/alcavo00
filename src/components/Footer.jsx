import Logo from './Logo';
import { contactHref } from '../lib/whatsapp';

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
          WhatsApp (31) 99332-6939
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
        <p className="rodape-ano">
          © <span suppressHydrationWarning>{ano}</span> Alcavo
        </p>
      </div>
    </footer>
  );
}
