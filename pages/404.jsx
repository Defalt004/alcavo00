import Head from 'next/head';
import Logo from '../src/components/Logo';

// Único lugar com noindex: a página de erro não deve aparecer no Google.
export default function NaoEncontrada() {
  return (
    <>
      <Head>
        <title>Página não encontrada · Alcavo</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </Head>
      <main className="erro404">
        <Logo size={32} />
        <h1>Essa página não existe.</h1>
        <p>O endereço pode ter mudado ou estar escrito diferente. Volte para o início e continue de lá.</p>
        <a className="btn btn-primario" href="/">
          Voltar para o início
        </a>
      </main>
    </>
  );
}
