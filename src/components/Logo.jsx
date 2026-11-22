// Logo do guia de marca: arco Âmbar com o ponto Creme e o nome "alcavo" em Fraunces 600.
// `size` é a altura do símbolo em px (mínimo 24).
export default function Logo({ size = 32, name = true }) {
  const s = Math.max(24, size);
  return (
    <span className="logo" style={{ '--logo-size': `${s}px` }}>
      <svg className="logo-mark" width={s} height={s} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <path d="M5 38V19C5 10.7 11.7 4 20 4s15 6.7 15 15v19h-9V20a6 6 0 0 0-12 0v18z" fill="#E3A02F" />
        <circle cx="20" cy="31" r="3.2" fill="#F7F1E5" />
      </svg>
      {name && <span className="logo-name">alcavo</span>}
    </span>
  );
}
