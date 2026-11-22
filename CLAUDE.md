# Site05: landing da Alcavo

Responda em português do Brasil. Use o estado atual em `CONTINUIDADE.md` para retomar o projeto. O spec, o plano e os relatórios de `.superpowers/` registram etapas anteriores.

Use a skill `ler-cerebro` para ler e atualizar o acompanhamento em `D:\Cerebro Nicolas\Projetos\Site05`. Comece pelo hub `Site05.md` e pelas notas de decisões e pendências. Os registros antigos do Notion são históricos.

## Ponto de retomada

- A correção da porta foi concluída em `2ab06d9`. A produção usa [alcav.vercel.app](https://alcav.vercel.app/) desde `94e0ade`. Consulte `origin/main` e a Vercel para identificar a versão publicada mais recente.
- A URL normal usa o modo completo em desktop e celular quando o movimento está permitido. `prefers-reduced-motion` seleciona o modo estático. Os níveis forçados com `?tier=` servem para teste.
- Nesta pasta, a linha de trabalho é `construcao`. Confira `git status --short --branch` e `git log -5 --oneline --decorate` antes de editar. O `main` local ainda aponta para o planejamento inicial.
- A publicação incluiu o espaço **Em breve** do site01 por decisão do Nicolas. A próxima mudança nessa demonstração começa quando houver uma URL própria para o site01 reformado. Trate a reforma como projeto separado.
- Para testar no Windows, abra `Abrir Site05.cmd`. Qualquer novo push ou deploy exige um pedido do Nicolas para essa publicação.

@CONTINUIDADE.md

## O que é

Landing de uma página que vende sites para negócios locais (tráfego pago leva ao WhatsApp). Conceito de animação: "a porta se abre" (o arco do logo vira a porta que revela as demonstrações). Spec e plano em `docs/superpowers/`.

## Stack e comandos

Next.js 16 (Pages Router, exportação estática), React 19, GSAP 3.15 e Lenis 1.3. Fontes Fraunces e Manrope em `public/fonts` (woff2, sem Google Fonts em execução).

- `npm run fresh`: compila e reinicia o servidor em `http://127.0.0.1:4180` (use sempre depois de alterar código).
- `npm test`: testes de lógica (Node, `node --test "tests/*.test.mjs"`).
- `python -P tests-browser/run_all.py`: testes de navegador (Playwright), em 1440 e 390 px.
- `npm run build`: gera `vercel.json`, `public/robots.txt` e `public/sitemap.xml` (via `prebuild`) e exporta para `dist/`.
- `?tier=completo|leve|estatico` na URL força o nível de animação (para testes e capturas). `window.__door` é o gancho de teste da porta.
- Captura: `python -P tests-browser/shot.py <saida.png> [largura] [altura] [rolagem] [query] [porta] [--full]`.

## Mapa de arquivos

- Porta: `src/sections/Door.jsx`, `src/lib/door.js` (estado puro do progresso), `src/lib/archZoom.js`, `src/styles/door.css`.
- Movimento: `src/lib/motion.js` (Lenis, revelações), `src/lib/tier.js` e `useTier.js` (três níveis), `src/styles/motion.css`.
- Conteúdo: `src/content.js` (textos, demos, planos, FAQ), `src/sections/*.jsx`, `src/components/*`, `src/styles/{base,sections,conteudo}.css`.
- WhatsApp e medição: `src/lib/whatsapp.js`, `src/lib/track.js`, `src/lib/csp.js`, `src/config/tracking.js` (IDs do Pixel e da tag; desligado).
- SEO e deploy: `scripts/gen-seo.mjs`, `scripts/gen-vercel.mjs`, `scripts/gen-share.py` + `scripts/share.html` (imagem de compartilhamento), `pages/index.jsx` (metadados), `pages/404.jsx`.
- Servidor local: `scripts/serve.mjs`, `scripts/fresh.ps1`. Capturas das demos: `scripts/capture-demos.py`.

## Regras

- Cores: Tinta `#10262E`, Âmbar `#E3A02F`, Creme `#F7F1E5`, Linho `#ECE3D0`. Âmbar nunca como texto sobre Creme ou Linho (só sobre Tinta).
- Não altere de JavaScript o texto de nós do DOM que o React controla (já causou conflito em `motion.js`).
- Animar só `transform` e `opacity` (única exceção registrada: `border-radius` do arco da porta). Com `prefers-reduced-motion` ou sem JS, todo o conteúdo precisa ficar visível.
- Testes de navegador: esperar condições com `wait_for_function(() => ...)` em forma de função (a CSP bloqueia texto com eval), nunca tempo fixo. Rode com `python -P`; por isso cada teste tem `sys.path.insert` no topo antes de `from helpers import ...`.
- Nunca reutilize um servidor antigo depois de um build: rode `npm run fresh`.
- `vercel.json`, `public/robots.txt` e `public/sitemap.xml` são gerados por `npm run build`: não edite à mão.
- `SITE_URL` fica em `src/config/site.js` e alimenta og:url, canonical e sitemap.
- Sem números, clientes ou depoimentos inventados; demonstrações levam o rótulo "Demonstração".
- Publicar (push, deploy) só a pedido explícito do Nicolas. Nunca dê push sem isso. Commit local pode.
- Arquivos longos: escreva com a ferramenta de escrita, não com heredoc.
