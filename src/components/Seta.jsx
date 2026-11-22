// Seta "→" dos botões principais (desenhada: não depende do glifo da fonte). Anda 4 px no hover.
export default function Seta() {
  return (
    <svg className="btn-seta" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path
        d="M3 9h11.5M10 4.5 14.5 9 10 13.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
