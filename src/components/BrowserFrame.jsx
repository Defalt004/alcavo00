// Moldura de navegador: barra com 3 pontos e o endereço em Cinza-azulado sobre Linho.
export default function BrowserFrame({ endereco, className = '', children }) {
  return (
    <div className={`browser-frame ${className}`.trim()}>
      <div className="browser-bar" aria-hidden="true">
        <span className="browser-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="browser-url">{endereco}</span>
      </div>
      {children}
    </div>
  );
}
