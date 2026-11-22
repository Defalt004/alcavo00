# Continuidade: Site05 (landing da Alcavo)

Última atualização: 22/11/2026.

## Estado atual

Construída e revisada localmente na branch `construcao`. **Não publicada.** Não publicar enquanto o card "Essencial" mostrar o espaço reservado "Em breve" (depende da reforma do site01, ver Pendências). O Essencial já tem um exemplo real no ar (Véspera Skin Lab), mas o espaço reservado do site01 continua e a reforma segue pendente.

Verificação final (22/11/2026, depois da correção da transição): `node --test tests/` 64 de 64; `python -P tests-browser/run_all.py` todos passaram (395 verificações nos 9 arquivos), em 1440 e 390 px.

Comandos: `npm run fresh` (compila e reinicia), `npm test`, `python -P tests-browser/run_all.py`, `npm run build`. Detalhes em `CLAUDE.md`.

## O que foi construído

- **Porta (hero):** palco fixo em Tinta com o arco âmbar do logo; ao rolar, o arco cresce e abre, revelando as demonstrações. Três níveis (completo, leve, estático) e estado puro do progresso em `src/lib/door.js`.
  - Transição corrigida em 22/11/2026 (relato do Nicolas: faixa Creme vazia antes das demos, abertura rápida demais). No `completo` a trava passou de 150% para **240%** da altura da tela e fixa a **seção inteira** (palco + demonstrações por cima dele): as demos aparecem no lugar, dentro do vão, quando o arco ainda tem um fio de moldura (`inside` 0,59 a 0,75), sobem os últimos 12vh (`--rise`) até a trava soltar e a página segue rolando sem vão. `tests-browser/test_door_flow.py` varre a porta e 1,5 tela depois (1920x920, 1440x900, 1280x600, 390x844; completo e estático) e falha se houver faixa vazia maior que 35% da janela.
- **Demonstrações:** LUSTRO, Véspera Skin Lab e Confete, mais um espaço "Em breve" (negócio local). Todas com o rótulo "Demonstração".
- **O que um site bem feito muda:** quatro benefícios.
- **Como funciona:** três passos (WhatsApp, criação e publicação, clientes quando quiser).
- **Preços:** três faixas, Essencial, Profissional (selo "Recomendado") e Sob medida. Exemplos por faixa (decisão do Nicolas, 22/11/2026): Essencial = Véspera Skin Lab (demo no ar) e o espaço reservado do site01 (sem link); Profissional = Confete; Sob medida = LUSTRO. O item do Profissional passou a "Interações próprias, como o orçamento montável" (a agenda da Véspera agora pertence a um exemplo do Essencial). Os itens do Essencial seguem como estavam: o Nicolas decide o texto, pois a Véspera tem agenda simulada.
- **Dúvidas comuns:** FAQ de cinco perguntas, funciona sem JavaScript.
- **Chamada final e rodapé:** botão de WhatsApp, logo e telefone; sem redes sociais.
- **Botão flutuante do WhatsApp:** aparece quando o botão do topo sai de cena e some em preços, chamada final e rodapé.
- **Medição:** preparada e desligada (`src/config/tracking.js`).
- **SEO:** indexação liberada, og:* com URL absoluta, imagem 1200x630, `robots.txt`, `sitemap.xml`, 404 com `noindex`.

## Decisões e o porquê

- **WhatsApp como único destino.** O público é de negócio local e o tráfego pago leva a conversa; cada botão tem mensagem própria.
- **Demos como "demonstração" de negócios fictícios.** Ainda não há clientes; sem depoimentos nem números inventados.
- **Faixas "a partir de" R$ 1.490, R$ 2.990 e R$ 6.990.** Proposta do agente; o Nicolas pode ajustar (a confirmar).
- **Manutenção e ajustes mensais deliberadamente fora da página.** Decisão de não prometer o que ainda não foi definido.
- **Prazo de 2 a 4 dias** (a confirmar se mantém).
- **Indexação liberada (sem `noindex`, exceto na 404).** O objetivo é aparecer no Google; o cadastro no Search Console só o Nicolas pode fazer.
- **Medição desligada até haver IDs.** Pixel da Meta e tag do Google só ligam quando o Nicolas informar os IDs em `src/config/tracking.js`. Ao ligar o Google, a CSP gerada em `src/lib/csp.js` precisa liberar também `googleadservices.com`, `www.google.com` e `doubleclick.net` (conversão do Google Ads).
- **`border-radius` do arco animado.** Exceção registrada a "só transform e opacity": é um único elemento e o arco precisa virar retângulo; o nível `leve` e o estático cobrem aparelho fraco. Medir em celular fraco se houver queixa.
- **Selo "Recomendado" em vez de "Mais escolhido".** Ainda não há clientes que tenham escolhido.
- **Cabeçalho sólido depois da porta NÃO implementado.** O cabeçalho vive no palco fixo da porta; criar um cabeçalho fixo mudaria a porta. O botão flutuante do WhatsApp cobre a necessidade de "WhatsApp sempre à mão". Avisar o Nicolas.
- Leve + recarregar no meio da página: entradas de 400 ms em vez de instantâneas; nada fica oculto.

## Pendências

1. **Reforma do site01 como negócio local fictício** (projeto separado, obrigatório antes de publicar): o card Essencial mostra "Em breve" e não pode ir ao ar assim.
2. **Passos para publicar:** decidir a URL final; trocar `SITE_URL` em `src/config/site.js`; `npm run build`; push só quando o Nicolas pedir; depois abrir a URL pública e conferir cabeçalhos, og:* e a prévia de compartilhamento.
3. Link do Instagram no rodapé, quando existir.
4. IDs do Pixel da Meta e da tag do Google (e a nota de CSP acima).
5. Cadastro no Google Search Console (somente o Nicolas).
6. Confirmar preços e prazo.

## Itens abertos conhecidos (menores, não corrigidos)

Publicação e medição
- Ao ligar a tag do Google, liberar `googleadservices.com`, `www.google.com` e `doubleclick.net` na CSP (`src/lib/csp.js`) e acrescentar testes: ID da tag sem rótulo de conversão não chama `gtag`; `fbq` que lança erro não impede o `gtag`.
- `SITE_URL` (`src/config/site.js`) é um palpite: confirmar com o nome real do projeto na Vercel antes de publicar.
- O card Essencial ainda mostra o espaço reservado "Em breve" (spec, seção 11): bloqueia a publicação.
- A CSP de produção (`vercel.json`, gerada por `src/lib/csp.js`; hoje `script-src 'self'`, sem `unsafe-inline` com a medição desligada) difere da CSP do servidor local (`scripts/serve.mjs`, que usa hashes e `wasm-unsafe-eval`). `tests-browser/test_csp.py` carrega a página com a política real de produção e confere que não há violações; ao ligar a medição, rodar de novo.
- Clique do meio (`auxclick`) nos links de WhatsApp não é medido (decisão de produto).

Porta e movimento
- O arco da porta anima `border-radius` (exceção registrada a "só transform e opacity").
- Nível `leve` recarregado no meio da página: entradas de 400 ms em vez de instantâneas.
- O cabeçalho não fica sólido depois da porta; o botão flutuante do WhatsApp cobre a necessidade.

Conteúdo e imagens
- O botão flutuante cobre o canto direito das capturas das demonstrações em 390 px (só a imagem).
- "Tráfego pago" não é explicado no subtítulo do topo nem na description; o spec pede "anunciar para quem procura". O texto do topo veio do Guia de Marca: o Nicolas decide.

Testes
- `tests/seo.test.mjs`: a checagem do favicon é fraca (só cores) e a 404 não confere `lang`.
- `tests-browser/test_tracking.py`: rota e requisições registradas na página, não no contexto (popup de `target=_blank` não é observado); o caminho "ligado" do `_document` não tem teste.
- `tests-browser/test_smoke.py`: o status 200 vem de uma requisição separada.
- `PLACEMENTS` continua duplicado em `test_tracking.py` (Python não importa JS); `tests/placements.test.mjs` confere os placements do código e do `dist/` contra a lista oficial.
