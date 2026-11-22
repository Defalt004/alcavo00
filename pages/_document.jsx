import { Html, Head, Main, NextScript } from 'next/document';
import { tracking } from '../src/config/tracking.js';
import { trackingEnabled } from '../src/lib/track.js';

// Avaliado na compilação (exportação estática). Sem IDs, nada é inserido no HTML.
const on = trackingEnabled(tracking);

const metaPixel = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(tracking.metaPixelId)});fbq('track','PageView');`;

const googleTag = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(tracking.googleTagId)});`;

export default function Document() {
  return (
    <Html lang="pt-BR">
      <Head>
        <meta name="theme-color" content="#10262E" />
        <link rel="preload" href="/fonts/Fraunces-600.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Manrope-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {on.meta && <script dangerouslySetInnerHTML={{ __html: metaPixel }} />}
        {on.google && (
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tracking.googleTagId)}`} />
        )}
        {on.google && <script dangerouslySetInnerHTML={{ __html: googleTag }} />}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
