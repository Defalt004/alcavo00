import Head from 'next/head';
import Alcavo from '../src/Alcavo';

export default function Home() {
  return (
    <>
      <Head>
        <title>Alcavo</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Alcavo />
    </>
  );
}
