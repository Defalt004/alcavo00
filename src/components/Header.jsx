import Logo from './Logo';
import { contactHref } from '../lib/whatsapp';

// Cabeçalho do topo (sobre Tinta): logo e o botão do WhatsApp.
export default function Header() {
  return (
    <header className="site-header">
      <a className="site-header-logo" href="#topo" aria-label="Alcavo, voltar ao início">
        <Logo size={32} />
      </a>
      <a className="btn btn-contorno" href={contactHref('cabecalho')} data-contact="cabecalho" target="_blank" rel="noopener noreferrer">
        Falar no WhatsApp
      </a>
    </header>
  );
}
