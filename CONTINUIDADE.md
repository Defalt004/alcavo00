# Continuidade: Site05 (landing da Alcavo)

Última atualização: 22/11/2026.

## Estado atual

Construída e revisada na branch `construcao`. A rodada final da transição da porta foi concluída em 22/11/2026. A URL de produção é [alcav.vercel.app](https://alcav.vercel.app/). O endereço antigo redireciona para ela. Em 23/11/2026 Nicolas removeu o espaço "Em breve" do site01: a seção de demonstrações mostra só os sites prontos, e o Essencial lista só a Véspera Skin Lab. A reforma do site01 segue como trabalho separado e volta à landing quando tiver URL própria.

**Acompanhamento.** O vault `D:\Cerebro Nicolas\Projetos\Site05` é a referência para o estado, as decisões, os resultados e as pendências. Este arquivo fica com o repasse técnico para quem abre o repositório. Use a skill `ler-cerebro` para atualizar o vault no projeto certo.

## Repasse do Codex para o Claude

| Trabalho concluído | Referência | O que foi entregue |
| --- | --- | --- |
| Transição da porta e abertura local | `2ab06d9` | Corrige a desaceleração no fim da trava, o encaixe das demonstrações no arco e a faixa vazia do modo leve. Inclui `Abrir Site05.cmd` e os testes de regressão. |
| GitHub e Vercel | `d1bdffd` na primeira publicação, `0bf49cc` na correção do modo completo, `94e0ade` no domínio curto | [Repositório privado `Defalt004/alcavo00`](https://github.com/Defalt004/alcavo00), branch remota `main`. `SITE_URL` aponta para `https://alcav.vercel.app`. `scripts/gen-vercel.mjs` redireciona só o host `alcavo00.vercel.app` com HTTP 308. |

**De onde retomar.** Use `construcao` nesta pasta e confira `git status --short --branch` e `git log -5 --oneline --decorate`. Consulte `origin/main` e os deploys da Vercel para identificar o código publicado. O `main` local ainda contém o planejamento inicial. Preserve alterações já existentes no índice, inclusive o `AGENTS.md` preparado separadamente. As etapas acima estão encerradas. Reabra uma delas diante de um pedido novo ou de uma regressão reproduzida.

**Por que a porta mudou.** A posição do título das demonstrações desacelerava antes de a seção voltar à rolagem normal. No modo leve, o arco cobria o palco antes de os cartões entrarem na janela. `src/lib/door.js` calcula a curva de subida, `src/lib/archZoom.js` encaixa os cartões no vão e `src/sections/Door.jsx` aplica o movimento. O modo leve mantém os cartões no fluxo normal.

**Qual modo abre na URL normal.** O desktop usa o modo completo. Com ponteiro principal de toque (`pointer: coarse`), o modo leve acompanha a rolagem nativa, em pé ou deitado. `prefers-reduced-motion` escolhe o modo estático. `src/lib/useTier.js` lê as preferências e `src/lib/tier.js` escolhe o nível. `?tier=completo|leve|estatico` continua disponível para verificação.

**Passagem ampliada no Safari do iPhone.** A versão `8588d3f` abria em até 190 px e parecia quase parada no aparelho do Nicolas. A abertura agora dura até 80% da altura do topo, reaproveita `archTransform`, mantém a rolagem nativa e segura a borda âmbar até as demonstrações entrarem. O teste em `tests-browser/test_motion.py` confere que a abertura ainda progride após o primeiro gesto. Nicolas validou a fluidez no Safari do iPhone pela prévia limpa do Docker Desktop e autorizou a publicação. Veja `2026-11-22 Fluidez da porta no iPhone` no vault.

**Fluidez da passagem no toque.** A geometria é calculada em `ResizeObserver` de elementos do topo e aplicada como quadros CSS. O navegador usa `animation-timeline: scroll()` quando disponível. O caminho de compatibilidade atualiza os alvos em nove posições, interpoladas por transições CSS. Em ambos, o topo rola no fluxo, e o JavaScript deixa de medir e transformar elementos por quadro. `data-door-driver` identifica o caminho. O progresso em `data-door-progress` no modo leve é exposto com `?tier=leve` ou na prévia local de diagnóstico. Compare a fluidez na prévia limpa, pois leituras de geometria da sonda podem interferir durante o gesto.

**Próxima pendência de portfólio.** Quando o site01 reformado tiver uma URL própria, faça a captura da nova demonstração e atualize o item `id: 'site01'` em `src/content.js` e sua imagem em `public/demos/`. O Essencial inclui Véspera e o espaço do site01, o Profissional inclui Confete e o Sob medida inclui LUSTRO. Revise `tests-browser/test_demos.py` e `tests-browser/test_sections.py` conforme a mudança, pois hoje esses testes verificam o espaço reservado. A decisão de publicar a versão atual está registrada abaixo e é posterior ao bloqueio descrito na seção 11 do spec original.

**Verificações já feitas.** A correção teve 72 testes de lógica e 430 verificações Playwright. Depois do ajuste de URL, os 72 testes locais passaram de novo com Node 22.23.5. Em produção, a validação em 1440×900 e 390×844 emulados conferiu HTTP 200, porta, demonstrações, WhatsApp, SEO e CSP. Veja os registros datados ao fim deste arquivo.

**Em alterações futuras.** Use `npm run fresh` antes dos testes de navegador, porque ele recompila e reinicia a prévia. Para mexer na porta, rode primeiro `python -P tests-browser/test_door_flow.py`, depois a suíte completa. Na Vercel, mantenha Node 22.x, Framework Preset **Other** (`framework: null`), `npm run build` e saída `dist`. O preset Next.js espera arquivos de uma implantação com servidor. Gere `vercel.json`, `robots.txt` e `sitemap.xml` pelo build. Push e deploy exigem pedido explícito do Nicolas.

Abertura no Windows: dois cliques em `Abrir Site05.cmd`. Ele recompila e abre a prévia local. Feche a janela do inicializador para encerrar. Para desenvolvimento, use `npm run fresh`, `npm test`, `python -P tests-browser/run_all.py` e `npm run build`.

Ao rodar `fresh` com o Node 22 pelo `npx`, mantenha a resolução por `node -p process.execPath` em `scripts/fresh.ps1`. Ela entrega o executável real ao `Start-Process`. O nome solto `node` podia selecionar `node.ps1`, abrir o editor associado e deixar a porta 4180 sem servidor.

Antes de publicar uma versão do Site05, sirva o `dist/` gerado pelo build de produção no Docker Desktop e teste a URL local em desktop e celular. Defina `ALCAVO_TEST_URL` com o endereço do contêiner para que `python -P tests-browser/run_all.py` teste essa prévia. Registre o resultado no vault. O checklist `Conhecimento/Sites - Checklist de publicação e verificação.md` detalha a etapa.

## O que foi construído

- **Porta (hero):** palco fixo em Tinta com o arco âmbar do logo; ao rolar, o arco cresce e abre, revelando as demonstrações. Três níveis (completo, leve, estático) e estado puro do progresso em `src/lib/door.js`.
  - No `completo`, a seção inteira fica fixa por **220%** da altura da tela. As demonstrações aparecem dentro do vão (progresso de 0,46 a 0,58), crescem com ele e aceleram na subida final. No `leve`, o vão do arco se alarga uma vez com CSS e as demonstrações seguem visíveis na rolagem nativa. A varredura de `tests-browser/test_door_flow.py` cobre os três níveis em 1920×920, 1440×900, 1280×600 e 390×844.
- **Demonstrações:** LUSTRO, Véspera Skin Lab, Confete e Ana & Lucas Odontologia. Todas com o rótulo "Demonstração". Sem espaço "Em breve" (decisão de Nicolas, 23/11/2026).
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
- **Faixas "a partir de" R$ 1.200 (Essencial) e R$ 2.600 (Profissional); Sob medida com "A combinar, conforme o projeto".** Decisão do Nicolas em 23/11/2026, que substituiu as propostas anteriores (R$ 1.490, R$ 2.990 e R$ 6.990). Não há mais valor fixo no Sob medida, pois cada projeto grande é combinado.
- **Manutenção e ajustes mensais deliberadamente fora da página.** Decisão de não prometer o que ainda não foi definido.
- **Prazo de 2 a 4 dias** (a confirmar se mantém).
- **Indexação liberada (sem `noindex`, exceto na 404).** O objetivo é aparecer no Google; o cadastro no Search Console só o Nicolas pode fazer.
- **Medição desligada até haver IDs.** Pixel da Meta e tag do Google só ligam quando o Nicolas informar os IDs em `src/config/tracking.js`. Ao ligar o Google, a CSP gerada em `src/lib/csp.js` precisa liberar também `googleadservices.com`, `www.google.com` e `doubleclick.net` (conversão do Google Ads).
- **`border-radius` do arco animado.** Exceção registrada a "só transform e opacity": é um único elemento e o arco precisa virar retângulo. O nível estático atende à preferência de movimento reduzido e o leve pode ser forçado em testes. Medir em celular físico se houver queixa de desempenho.
- **Selo "Recomendado" em vez de "Mais escolhido".** Ainda não há clientes que tenham escolhido.
- **Cabeçalho sólido depois da porta NÃO implementado.** O cabeçalho vive no palco fixo da porta; criar um cabeçalho fixo mudaria a porta. O botão flutuante do WhatsApp cobre a necessidade de "WhatsApp sempre à mão". Avisar o Nicolas.
- Leve + recarregar no meio da página: entradas de 400 ms em vez de instantâneas; nada fica oculto.

## Pendências

1. **Reforma do site01 como negócio local fictício** (projeto separado): quando tiver URL própria, incluir a demonstração na seção e no Essencial (conteúdo, imagem em `public/demos/` e testes).
2. Link do Instagram no rodapé, quando existir.
3. IDs do Pixel da Meta e da tag do Google (e a nota de CSP acima).
4. Cadastro no Google Search Console (somente o Nicolas).
5. Confirmar preços e prazo.

## Itens abertos conhecidos (menores, não corrigidos)

Publicação e medição
- Ao ligar a tag do Google, revisar as origens de conversão na CSP de `src/lib/csp.js` e testar com a configuração ativa. `tests/track.test.mjs` já cobre a ausência de rótulo de conversão e a execução de `gtag` quando `fbq` lança erro.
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

## 22/11/2026 · Conclusão da transição da porta

- A retomada partiu dos ajustes de geometria e testes que o Claude deixou no índice do Git. O `completo` ganhou origem de escala no topo e subida de 22% da altura do palco, acelerada a partir de 63% do progresso. O `leve` abre o vão após 15% da altura do palco com uma transição CSS de 400 ms. Topo e demonstrações seguem visíveis no fluxo normal.
- A varredura passou a medir trechos vazios nos três níveis, o encaixe do título dentro do arco e a velocidade do título antes e depois da liberação da trava. O teste de estado agora consulta `src/lib/door.js` diretamente e inclui `rise`. O comando `npm test` usa um padrão de arquivos compatível com o Node 22 fixado pelo projeto.
- Código e testes em `src/lib/{archZoom,door}.js`, `src/sections/Door.jsx`, `src/styles/door.css`, `tests/` e `tests-browser/`. Inicializador em `Abrir Site05.cmd`, `scripts/fresh.ps1` e `scripts/serve.mjs`.
- No Node 22.23.5, o inicializador executou `npm run fresh`, gerou a exportação e a prévia respondeu HTTP 200 em `127.0.0.1:4180`. `npm test` passou com 72 testes. A suíte Playwright passou com 430 verificações em 9 arquivos, incluindo movimento reduzido e navegação sem JavaScript. Nas quatro dimensões medidas, a velocidade do título na soltura passou de cerca de 0,52 para 1 px por pixel de rolagem. Nos trechos de ¼ de tela com o arco quase aberto, a média mínima foi de 0,26. Capturas conferidas em 1440×900 e 390×844. Medição em celular físico segue a confirmar.
- A revisão de segurança da exportação estática seguiu o procedimento local e as referências de [Mayk Brito](https://maykbrito.dev/blog/seguran-a-para-vibe-code-apps-guia-completo/), [OWASP ASVS](https://owasp.org/projects/asvs/) e [Next.js Pages Router](https://nextjs.org/docs/pages/guides/static-exports). O teste de produção da CSP passou com a medição desligada. O `npm audit --omit=dev` retornou zero alertas e a inspeção do `dist/` não encontrou arquivos internos ou padrões de credenciais pesquisados.
- Registro no vault em `Projetos/Site05/Conversas/2026-11-22 Conclusão da transição da porta.md`. Ao concluir a rodada da porta, a reforma do site01 ainda condicionava a publicação. Nicolas autorizou o lançamento da versão atual na etapa seguinte.

## 22/11/2026 · Publicação em alcavo00

- Nicolas autorizou publicar a versão completa do Site05 e deixar a reforma do site01 em separado. O código foi para o repositório privado [Defalt004/alcavo00](https://github.com/Defalt004/alcavo00) antes do deploy no projeto `alcavo00` da Vercel.
- Alteração de `SITE_URL` e regeneração de `robots.txt` e `sitemap.xml` pelo build. Validado localmente com `npm run fresh` e 72 testes de lógica no Node 22.23.5.
- A branch `main` do GitHub recebeu `d1bdffd`. A Vercel implantou esse commit em produção com Node 22.x e exportação estática para `dist`. HTTP 200 e Playwright em 1440×900 e 390×844 confirmaram a porta, as quatro demonstrações, links do WhatsApp, canonical, Open Graph, imagem de compartilhamento, sitemap, robots e cabeçalhos de segurança. A página carregou sem violações de CSP e `/.git/config` respondeu 404. Registro no vault em `Projetos/Site05/Conversas/2026-11-22 Publicação do alcavo00.md`.

## 22/11/2026 · Modo completo por padrão em desktop e celular

- A primeira validação em produção usou a URL de teste com o modo completo forçado. No endereço normal, o seletor anterior podia escolher o modo leve quando o navegador informava até 4 núcleos ou 4 GB. O Brave retornou valores diferentes em contextos independentes de teste, e a seleção antiga foi reproduzida com os sinais de 4 núcleos e 4 GB.
- Nicolas pediu a correção global após ver o comportamento também no celular. A geometria e o ritmo da animação completa continuam iguais ao teste anterior. `tests-browser/test_motion.py` agora abre o endereço normal, força apenas os sinais de hardware e verifica a animação durante a rolagem em desktop e celular, além do modo estático quando a preferência de movimento reduzido está ativa.
- GitHub e Vercel confirmaram o commit `0bf49cc` em produção. Passaram 70 testes de lógica e 436 verificações de navegador. A URL pública sem `?tier=` respondeu HTTP 200 e, no Brave, a abertura avançou com a rolagem em 1440 e 390 px emulados. Com movimento reduzido, as duas dimensões usaram o modo estático. Registro no vault em `Projetos/Site05/Conversas/2026-11-22 Animação completa na URL pública.md`.
