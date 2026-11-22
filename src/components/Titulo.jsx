import { Fragment } from 'react';

// Título que sobe por linha (motion.css): cada palavra vai numa máscara já no HTML, renderizada pelo
// React. O JavaScript nunca reescreve o texto; só numera as linhas (--rv-l) na hora de revelar.
// O texto continua selecionável e o nome acessível é o mesmo (os espaços ficam entre as máscaras).
export default function Titulo({ as: Tag = 'h2', children, ...props }) {
  const palavras = String(children).trim().split(/\s+/);
  return (
    <Tag data-reveal="linhas" {...props}>
      {palavras.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="rv-w">
            <span className="rv-wi">{p}</span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
