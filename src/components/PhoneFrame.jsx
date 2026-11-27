// Moldura de celular em Tinta, com entalhe desenhado por CSS (::before). A tela recorta o conteúdo.
export default function PhoneFrame({ children }) {
  return (
    <div className="phone-frame">
      <div className="phone-tela">{children}</div>
    </div>
  );
}
