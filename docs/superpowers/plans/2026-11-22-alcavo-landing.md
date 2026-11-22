# Landing Alcavo (Site05) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Landing page única da Alcavo que recebe tráfego pago, mostra os sites de demonstração e leva ao WhatsApp, com o momento "a porta se abre" no topo.

**Architecture:** Next.js (Pages Router) com exportação estática em `dist/`, igual ao Site04. A porta é uma função pura `doorState(progresso)` testada em Node. O ScrollTrigger só entrega o progresso, e o componente aplica o estado em variáveis CSS. Os textos, links e preços vêm de um único `src/content.js`. Há três níveis de movimento (`completo`, `leve` e `estatico`), com `?tier=` para forçar o nível nos testes.

**Tech Stack:** Node 22, Next 16.4.6, React 19.3.0, gsap 3.15.1, lenis 1.3.27, `node --test`, Playwright em Python (`python -P`).

**Spec:** `docs/superpowers/specs/2026-11-22-alcavo-landing-design.md` (ler antes de qualquer tarefa).

**Referência viva:** `D:\Claude Projetos\ProjetoSite\Site04\`. Copiar e adaptar de lá o que cada tarefa indicar; não importar arquivos de fora da pasta.

## Global Constraints

- Antes de começar a construir, o agente avisa o Nicolas. Ele pediu isso para trocar de agente.
- Nada é publicado (push ou deploy) sem pedido explícito do Nicolas. Commit local pode.
- Idioma da página: PT-BR, `lang="pt-BR"`, com acentuação correta.
- Cores: Tinta `#10262E` · Âmbar `#E3A02F` · Creme `#F7F1E5` · Linho `#ECE3D0` · Cinza-azulado `#4A5E63` · Cinza-claro `#B9C7C6` · borda de card `#D8CCB2`.
- **Âmbar nunca como texto sobre Creme ou Linho.** Como texto, o âmbar só aparece sobre Tinta. Os números de "Como funciona" ficam em Tinta.
- Tipografia:
  - Fraunces 600: H1 56 px com entrelinha 1,05 e -0,02em; H2 36 px com -0,02em. No celular, H1 de 36 a 40 px e H2 28 px.
  - Manrope 400: corpo de 16 a 17 px com entrelinha 1,55, no máximo 65 caracteres por linha; subtítulo 19 px.
  - Manrope 700: botão 16 px; rótulo 13 px em caixa alta com 0,12em.
  - As fontes ficam no próprio site (`public/fonts`, woff2), sem Google Fonts em tempo de execução.
- Componentes:
  - Botão principal: fundo Âmbar, texto Tinta, raio 10 px, negrito.
  - Botão secundário: contorno de 2 px.
  - Card: Linho, raio 12 px, borda `#D8CCB2`.
- Logo: SVG do guia (`path d="M5 38V19C5 10.7 11.7 4 20 4s15 6.7 15 15v19h-9V20a6 6 0 0 0-12 0v18z"` em Âmbar e `circle cx=20 cy=31 r=3.2` em Creme). Ao lado vai "alcavo" em minúsculas, Fraunces 600. Tamanho mínimo de 24 px.
- WhatsApp: `https://wa.me/5531993326939?text=<mensagem codificada>`. Todo botão de contato tem mensagem própria.
- Sem números, clientes ou depoimentos inventados. As demonstrações levam o rótulo "Demonstração".
- Sem redes sociais no rodapé até o Nicolas informar.
- Indexação liberada (sem `noindex`). `og:title`, `og:description`, `og:url` e `og:image` com URL absoluta a partir de `SITE_URL`, imagem de 1200×630, `robots.txt` e `sitemap.xml`.
- Só `transform` e `opacity` animados no DOM. Com `prefers-reduced-motion: reduce` ou sem JavaScript, todo o conteúdo fica visível.
- Testes de navegador: 390 px com toque e 1440 px. Esperar condições (`wait_for_function` com função, nunca string, por causa da CSP), nunca tempo fixo. Rodar com `python -P`.
- Depois de cada build, reiniciar o servidor (`npm run fresh`). Nunca testar contra um servidor antigo.
- Arquivos com muito texto devem ser escritos com a ferramenta de escrita, não com heredoc.

## Review Focus

1. **Salto de rolagem** (tecla End, recarregar no meio da página, voltar do WhatsApp): a porta precisa aparecer no estado certo, com as demonstrações visíveis e sem texto do topo por cima. Teste na Task 4.
2. **Mudança só de altura durante a porta** (barra de endereço ou teclado do celular, giro de tela): a rolagem não pode pular para o topo nem para o fim da porta. Teste na Task 4.
3. **Botão flutuante do WhatsApp em 390 px** cobrindo o botão "Quero este" ou o rodapé: ele precisa sumir ou desviar. Teste na Task 6.
4. **Título longo em tela estreita (360 a 390 px)**: sem rolagem horizontal na página. Teste na Task 3.
5. **Nível `estatico` ou sem JavaScript**: nenhuma seção pode ficar invisível (`opacity: 0` preso), e os links de WhatsApp precisam funcionar. Teste na Task 7.

---

### Task 1: Esqueleto e kit de verificação

**Files:**
- Create: `package.json`, `next.config.mjs`, `jsconfig.json`, `.gitignore`, `pages/_app.jsx`, `pages/_document.jsx`, `pages/index.jsx`, `src/Alcavo.jsx`, `src/styles/base.css`, `public/fonts/{Fraunces-600.woff2,Manrope-400.woff2,Manrope-700.woff2,OFL-Fraunces.txt,OFL-Manrope.txt}`
- Create: `scripts/serve.mjs` (adaptado do Site04), `scripts/fresh.ps1`, `tests-browser/helpers.py`, `tests-browser/run_all.py`, `tests-browser/shot.py`, `tests-browser/test_smoke.py`, `tests/smoke.test.mjs`

**Interfaces:**
- Produces:
  - `npm run build` gera `dist/`.
  - `npm run fresh` mata o processo da porta 4180, faz o build e sobe `scripts/serve.mjs` em segundo plano.
  - `npm test` roda `node --test tests/`.
  - `page_at(browser, width: int, query: str = "", **context_options) -> (context, page, errors)` em `tests-browser/helpers.py` abre `http://127.0.0.1:4180/` + query, com `has_touch`/`is_mobile` quando a largura for menor que 700; `context_options` (por exemplo `reduced_motion="reduce"` ou `java_script_enabled=False`) vai para `browser.new_context`. `errors` junta os `pageerror`. O mesmo arquivo exporta `check(nome, ok, detalhe="")` (imprime PASS/FAIL e acumula falhas) e `finish()` (sai com código 1 se houve falha).
  - Os testes de navegador são scripts Python simples, no padrão do Site04 (`tests-browser/test_motion.py`): rodam com `python -P tests-browser/test_X.py`, sem pytest (não instalado e não deve ser instalado). `python -P tests-browser/run_all.py` roda todos os `test_*.py` e sai com 1 se algum falhar. Onde o plano diz `pytest ...`, leia isso.
  - Tokens CSS em `:root` (`--tinta`, `--ambar`, `--creme`, `--linho`, `--cinza-azulado`, `--cinza-claro`, `--borda-card`, `--font-titulo`, `--font-texto`).

- [ ] **Step 1:** O repositório Git já existe (o controlador fez `git init`, o `.gitignore` e o commit dos docs; trabalhar na branch `construcao`). Só conferir que o `.gitignore` tem `node_modules/`, `dist/`, `.superpowers/` e `__pycache__/`.
- [ ] **Step 2:** `package.json` com `"private": true`, `engines.node "22.x"`, as dependências exatas `next 16.4.6`, `react 19.3.0`, `react-dom 19.3.0`, `gsap 3.15.1` e `lenis 1.3.27`, e os scripts `dev` (`next dev --webpack --hostname 127.0.0.1`), `build` (`next build --webpack`), `start` (`node scripts/serve.mjs`), `test` e `fresh` (`powershell -File scripts/fresh.ps1`). Depois, `npm install`.
- [ ] **Step 3:** `next.config.mjs` igual ao do Site04 (`output: 'export'`, `distDir: 'dist'`, `poweredByHeader: false`). `serve.mjs` copiado do Site04, com a porta padrão `4180`, a variável `ALCAVO_PORT` e a mensagem "Alcavo disponível em ...".
- [ ] **Step 4:** Fontes:
  - Baixar Fraunces 600 e Manrope 400/700 (OFL) em woff2 para `public/fonts/`, com o texto das licenças.
  - Declarar `@font-face` com `font-display: swap` em `base.css`.
  - Colocar `preload` da Fraunces 600 no `_document.jsx`.
  - Se a rede bloquear o download, parar e avisar. Não trocar de fonte.
- [ ] **Step 5:** Escrever `tests/smoke.test.mjs` (`import` de `src/content.js` falha até a Task 2, então por enquanto ele só afirma que `package.json` tem `next` em `16.4.6`). Escrever `tests-browser/test_smoke.py::test_pagina_abre`: status 200, `html[lang="pt-BR"]` e nenhum `pageerror`.
- [ ] **Step 6:** `npm run fresh`, depois `python -P tests-browser/test_smoke.py`. Esperado: PASS.
- [ ] **Step 7:** Commit `chore: esqueleto do Site05 e kit de verificação`.

### Task 2: Conteúdo, WhatsApp e endereço (lógica pura)

**Files:**
- Create: `src/config/site.js`, `src/lib/whatsapp.js`, `src/content.js`
- Test: `tests/whatsapp.test.mjs`, `tests/content.test.mjs`

**Interfaces:**
- Produces:
  - `SITE_URL` (string sem barra final; valor inicial `https://alcavo-site05.vercel.app`, marcado `// trocar ao publicar`) e `WHATSAPP_NUMBER = '5531993326939'` em `src/config/site.js`.
  - `whatsappUrl(number: string, text: string) -> string` em `src/lib/whatsapp.js`.
  - `contactHref(placement: Placement) -> string`. Lança `Error` com placement desconhecido.
  - `PLACEMENTS = ['cabecalho','topo','preco-essencial','preco-profissional','preco-sob-medida','final','flutuante','rodape']`.
  - Em `src/content.js`: `hero`, `demos`, `potencial`, `passos`, `planos`, `faq` e `chamadaFinal`, com as formas abaixo.
    - `demos: Array<{id, nome, segmento, destaque, url: string|null, imagem, pendente: boolean}>`
    - `planos: Array<{id:'essencial'|'profissional'|'sob-medida', nome, preco: number, itens: string[], exemplos: string[] /* ids de demos: 'site01' | 'vespera' | 'confete' | 'lustro' */, destaque: boolean, placement}>`
    - `faq: Array<{pergunta, resposta}>`

- [ ] **Step 1: Testes que falham**

```js
// tests/whatsapp.test.mjs
test('monta wa.me só com dígitos e texto codificado', () => {
  assert.equal(whatsappUrl('(31) 99332-6939', 'Olá, tudo bem?'),
    'https://wa.me/31993326939?text=Ol%C3%A1%2C%20tudo%20bem%3F');
});
test('todo placement tem mensagem e usa o número da Alcavo', () => {
  for (const p of PLACEMENTS) assert.match(contactHref(p), /^https:\/\/wa\.me\/5531993326939\?text=.+/);
});
test('mensagens de preço citam a faixa', () => {
  assert.match(decodeURIComponent(contactHref('preco-essencial')), /Essencial/);
  assert.match(decodeURIComponent(contactHref('preco-profissional')), /Profissional/);
  assert.match(decodeURIComponent(contactHref('preco-sob-medida')), /Sob medida/);
});
test('placement desconhecido lança erro', () => { assert.throws(() => contactHref('x')); });
```

```js
// tests/content.test.mjs
test('três planos com os valores do spec', () => {
  assert.deepEqual(planos.map(p => [p.id, p.preco, p.destaque]),
    [['essencial',1490,false],['profissional',2990,true],['sob-medida',6990,false]]);
});
test('demos: três no ar e o site01 pendente', () => {
  assert.deepEqual(demos.filter(d => !d.pendente).map(d => d.url), [
    'https://lustro-seven.vercel.app/','https://vespera-skin-lab.vercel.app/','https://site03-confete.vercel.app/']);
  assert.equal(demos.find(d => d.pendente).url, null);
});
test('FAQ com as respostas do Nicolas', () => {
  assert.match(faq.find(f => /Quanto tempo/.test(f.pergunta)).resposta, /2 a 4 dias/);
  assert.match(faq.find(f => /fotos/.test(f.pergunta)).resposta, /ilustrativas/);
});
test('sem jargão proibido no texto', () => {
  const all = JSON.stringify({hero, demos, potencial, passos, planos, faq, chamadaFinal});
  for (const w of ['funil','ROI','performance','lead']) assert.ok(!new RegExp(`\\b${w}\\b`,'i').test(all), w);
});
```

- [ ] **Step 2:** `npm test`. Esperado: FAIL (módulos inexistentes).
- [ ] **Step 3:** Implementar. Os textos fixos vêm do spec:
  - **Topo:** rótulo "SITES PARA NEGÓCIOS LOCAIS". H1 "Seu negócio no ar, com cara de quem sabe o que faz." Subtítulo "Criamos o site da sua padaria, clínica, oficina ou loja com cuidado de verdade. Quando você quiser, também colocamos tráfego pago para os clientes chegarem." Botão "Quero meu site".
  - **Chamada final:** "Vamos colocar seu negócio na tela de quem procura?"
  - **Passos:** os 3 da seção 6.4 do spec.
  - **FAQ:** as 5 perguntas da seção 6.6 do spec.
  - **Nomes das faixas e itens:** da seção 6.5 do spec.
  - Textos livres (a seção "potencial" e as mensagens do WhatsApp) escritos em frases curtas, sem promessa numérica.
- [ ] **Step 4:** `npm test`. Esperado: PASS.
- [ ] **Step 5:** Commit `feat: conteúdo, links de WhatsApp e endereço do site`.

### Task 3: Estado da porta e níveis de movimento (lógica pura)

**Files:**
- Create: `src/lib/door.js`, `src/lib/tier.js`, `src/lib/useTier.js`
- Test: `tests/door.test.mjs`, `tests/tier.test.mjs`

**Interfaces:**
- Produces:
  - `doorState(p: number) -> { open: number, radius: number, heroText: number, inside: number }`, todos de 0 a 1.
    - `open`: abertura do arco. 0 é o arco pequeno, 1 é a tela inteira.
    - `radius`: fração do raio do topo do arco. 1 é o arco completo, 0 é o retângulo.
    - `heroText`: opacidade do texto do topo.
    - `inside`: opacidade das demonstrações dentro da porta.
  - `pickTier({ reduceMotion, cores, memory }) -> 'completo'|'leve'|'estatico'`
  - `TIERS`, `detectEnv()`, `forcedTier()` em `useTier.js`, adaptados do Site04 sem WebGL.

- [ ] **Step 1: Testes que falham.** Fases fixas:
  - `heroText` vai de 1 a 0 entre p=0,05 e p=0,30.
  - `open` vai de 0 a 1 entre 0,15 e 0,75, com suavização `easeInOutCubic`.
  - `radius` vai de 1 a 0 entre 0,45 e 0,75.
  - `inside` vai de 0 a 1 entre 0,55 e 0,85.

```js
test('início: arco fechado e texto visível', () => {
  assert.deepEqual(doorState(0), { open: 0, radius: 1, heroText: 1, inside: 0 });
});
test('fim: porta aberta e demonstrações visíveis', () => {
  assert.deepEqual(doorState(1), { open: 1, radius: 0, heroText: 0, inside: 1 });
});
test('fora da faixa e NaN são presos', () => {
  assert.deepEqual(doorState(-3), doorState(0));
  assert.deepEqual(doorState(9), doorState(1));
  assert.deepEqual(doorState(NaN), doorState(0));
});
test('monótono: nada volta enquanto o progresso sobe', () => {
  let prev = doorState(0);
  for (let i = 1; i <= 100; i++) { const s = doorState(i / 100);
    assert.ok(s.open >= prev.open && s.inside >= prev.inside && s.heroText <= prev.heroText && s.radius <= prev.radius);
    prev = s; }
});
test('texto do topo some antes das demonstrações aparecerem', () => {
  assert.equal(doorState(0.55).heroText, 0); assert.equal(doorState(0.30).inside, 0);
});
```

  Em `tier.test.mjs`:
  - `reduceMotion` resulta em `estatico`.
  - `cores <= 4` ou `memory <= 4` resultam em `leve`.
  - O resto resulta em `completo`.
  - Campos ausentes resultam em `completo`.
- [ ] **Step 2:** `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Implementar as duas funções puras e o `useTier.js`, adaptado do Site04 (sem `hasWebgl`).
- [ ] **Step 4:** `npm test`. Esperado: PASS.
- [ ] **Step 5:** Commit `feat: estado puro da porta e níveis de movimento`.

### Task 4: Topo e porta

**Files:**
- Create: `src/components/Logo.jsx`, `src/components/Header.jsx`, `src/sections/Door.jsx`, `src/styles/door.css`, `src/lib/motion.js` (copiar do Site04 só `reduceMotion`, `motionAllowed`, `scrollToImmediate`, `startLenis` e `reveal`)
- Modify: `src/Alcavo.jsx`, `pages/_app.jsx`, `pages/_document.jsx`
- Test: `tests-browser/test_door.py`

**Interfaces:**
- Consumes: `doorState`, `forcedTier`, `detectEnv`, `pickTier`, `hero`, `contactHref('cabecalho'|'topo')`, `demos` (a seção de dentro da porta é a Task 5; aqui `Door` recebe `children`).
- Produces:
  - `<Door tier>{children}</Door>`: seção `#topo` com `data-door-progress` atualizado a cada quadro, e as variáveis CSS `--open`, `--radius`, `--hero-text` e `--inside`.
  - `window.__door = { progress }`, exposto só quando `?tier=` está presente, para os testes.
  - `<Logo size>` e `<Header>`.

Comportamento:
- **`completo`:** a seção fica fixa (`ScrollTrigger` com `pin`, `scrub: true`, extensão de 150% da altura da tela). O progresso passa por `doorState`, e o resultado vira as variáveis CSS. O arco é um elemento com `clip-path` ou `border-radius` em cima de `transform: scale` (não animar `width`/`height`).
- **`leve`:** não fixa a seção. Quando o topo sai 40% da tela, a porta abre com uma transição CSS de 600 ms.
- **`estatico`** (também usado sem JavaScript): sem fixar. O estado é `doorState(1)`, aplicado no CSS por padrão, e o JavaScript só "fecha" a porta no `completo`.
- **Celular:** o arco fica embaixo do texto. No desktop, fica à direita. Nunca pode ser cortado em 390 px.
- **Resize:** ignorar mudança que seja só de altura (até 160 px) e preservar o progresso pelo layout antigo, como o Site04 corrigiu na revisão. Mover a rolagem só com `scrollToImmediate`.

- [ ] **Step 0:** A seção de dentro da porta ainda não existe (Task 5). Nesta task, `Alcavo.jsx` passa a `<Door>` um marcador provisório `<section id="demonstracoes">` com um `<h2>` "Demonstrações" e uma altura mínima de 60vh. A Task 5 substitui esse marcador pelo componente `Demos`, mantendo o `id`.
- [ ] **Step 1: Testes de navegador que falham** (`test_door.py`, usando `page_at` de `helpers.py`):
  - `test_completo_abre_e_volta` (1440, `?tier=completo`): rola até o fim da porta e espera `__door.progress >= 0.99` e `#demonstracoes` visível. Volta ao topo e espera `progress <= 0.01` e o H1 com opacidade maior que 0,9.
  - `test_estatico_sem_pin` (390, `?tier=estatico`): o H1 e `#demonstracoes` ficam visíveis sem rolar a porta, e não há `.pin-spacer`.
  - `test_reduced_motion_vira_estatico` (1440, `reduced_motion='reduce'`, sem `?tier`): mesmo resultado do estático.
  - `test_salto_end_e_recarregar` (Review Focus 1, 1440, completo): aperta `End`, depois `Home`, depois rola 40% dentro da porta e recarrega. Nos três casos, o estado precisa ser consistente com `doorState(progress)`: com o H1 visível, `inside < 0.05`; com `inside > 0.95`, o H1 tem opacidade menor que 0,05.
  - `test_resize_so_altura_nao_pula` (Review Focus 2, 390, completo): rola até `progress≈0.5`, muda a altura da janela de 844 para 700 e de volta, e `progress` continua entre 0,4 e 0,6.
  - `test_sem_rolagem_horizontal` (Review Focus 4): em 360 e 390, `document.documentElement.scrollWidth <= innerWidth`.
  - `test_arco_inteiro_no_celular` (390): o retângulo do arco fica dentro da tela no estado inicial.
- [ ] **Step 2:** `npm run fresh`, depois `python -P tests-browser/test_door.py`. Esperado: FAIL.
- [ ] **Step 3:** Implementar o Logo (SVG do guia), o Header (logo e o botão "Falar no WhatsApp" com `contactHref('cabecalho')`), o Door e o door.css. Em `_app.jsx`, ligar `startLenis` e `reveal` só quando o movimento estiver permitido.
- [ ] **Step 4:** `npm run fresh`, rodar os testes. Esperado: PASS. Capturar `shot.py` em 1440 e 390 nos progressos 0, 0,5 e 1 e **olhar as imagens** antes de commitar.
- [ ] **Step 5:** Commit `feat: topo com a porta que se abre`.

### Task 5: Demonstrações

**Files:**
- Create: `scripts/capture-demos.py`, `public/demos/{lustro,vespera,confete,site01-pendente}.webp`, `src/sections/Demos.jsx`, `src/components/BrowserFrame.jsx`, `src/styles/sections.css`
- Test: `tests-browser/test_demos.py`

**Interfaces:**
- Consumes: `demos` da Task 2. A seção é renderizada como `children` do `<Door>`.
- Produces: `section#demonstracoes` com um `article.demo` por item.

- [ ] **Step 1:** `scripts/capture-demos.py`:
  - Abre cada `url` não pendente em 1440×900.
  - Espera `networkidle` e mais uma condição de página pronta (o `h1` visível). No LUSTRO, usa `?tier=estatico` para evitar a tela de WebGL por software.
  - Salva WebP em qualidade 80 com largura de 1200.
  - Para `site01-pendente`, gera um quadro Linho com o texto "Em breve".
  - Rodar o script e **olhar as 4 imagens**.
- [ ] **Step 2: Testes que falham:**
  - `test_quatro_cards_com_rotulo`: 4 `article.demo`, cada um com o texto "Demonstração", e cada `img` com `alt` não vazio.
  - `test_links_abrem_em_nova_aba`: 3 `a[href^="https://"]` com `target="_blank"` e `rel` contendo `noopener`, nos endereços da Task 2.
  - `test_pendente_sem_link`: o card pendente não tem `a[href]` e mostra "Em breve".
- [ ] **Step 3:** Implementar o `BrowserFrame` (barra com 3 pontos e o endereço em Cinza-azulado sobre Linho) e o `Demos` (título "Veja o que dá para fazer no seu negócio"; grade de 2 colunas no desktop e 1 no celular).
- [ ] **Step 4:** `npm run fresh` e testes. Esperado: PASS. Capturas em 1440 e 390.
- [ ] **Step 5:** Commit `feat: seção de demonstrações`.

### Task 6: Potencial, Como funciona, Preços, Dúvidas, Chamada final, Rodapé e botão flutuante

**Files:**
- Create: `src/sections/{Potencial,ComoFunciona,Precos,Duvidas,ChamadaFinal}.jsx`, `src/components/{Footer,WhatsFloat}.jsx`
- Modify: `src/Alcavo.jsx`, `src/styles/sections.css`
- Test: `tests-browser/test_sections.py`

**Interfaces:**
- Consumes: `potencial`, `passos`, `planos`, `faq`, `chamadaFinal`, `demos` e `contactHref`.
- Produces: as âncoras `#potencial`, `#como-funciona`, `#precos`, `#duvidas` e `#contato`, e o elemento `a.whats-float`.

Detalhes:
- **Preços:**
  - Formato "a partir de R$ 1.490" (`toLocaleString('pt-BR')`).
  - O cartão Profissional leva o selo "Recomendado" (R12: sem afirmar nada sobre clientes) e borda Âmbar de 2 px.
  - Cada cartão lista os exemplos e um link "ver demonstração" para a URL do demo correspondente. Para o site01 pendente, o link não aparece.
  - Botão "Quero este" com `contactHref(plano.placement)`.
- **Dúvidas:** `<details>`/`<summary>` nativos, para funcionar sem JavaScript.
- **Rodapé:** logo, WhatsApp (`rodape`) e o ano. Nenhum ícone de rede.
- **Botão flutuante:**
  - Aparece depois que `#topo` sai da tela.
  - Some quando `#contato`, o rodapé ou o botão "Quero este" estão na tela, para não cobrir.
  - Usa `contactHref('flutuante')`.

- [ ] **Step 1: Testes que falham:**
  - `test_precos`: três textos "a partir de R$ 1.490", "R$ 2.990" e "R$ 6.990". Só o Profissional tem `[data-destaque]`. Os hrefs têm o texto da faixa.
  - `test_numeros_em_tinta`: a cor calculada dos números de `#como-funciona` é `rgb(16, 38, 46)`.
  - `test_ambar_nunca_texto_no_claro`: para todo elemento com texto e cor `rgb(227, 160, 47)`, o fundo efetivo (o primeiro ancestral com fundo não transparente) é `rgb(16, 38, 46)`.
  - `test_faq_sem_js`: com `java_script_enabled=False`, abrir um `<summary>` mostra a resposta "2 a 4 dias".
  - `test_rodape_sem_redes`: nenhum link para instagram, facebook, tiktok ou linkedin.
  - `test_flutuante_nao_cobre` (Review Focus 3, 390): rola até cada botão "Quero este" e até o rodapé. Nos dois casos, o retângulo de `a.whats-float` não intersecta o botão, ou o flutuante está oculto (`opacity < 0.05` ou `visibility hidden`).
- [ ] **Step 2:** `npm run fresh` e testes. Esperado: FAIL.
- [ ] **Step 3:** Implementar as seções na ordem do spec (seção 6). Fundos: Potencial em Linho; Como funciona, Preços e Dúvidas em Creme; Chamada final e Rodapé em Tinta.
- [ ] **Step 4:** `npm run fresh` e testes. Esperado: PASS. Folha de contato da página inteira em 1440 e 390, **olhada** antes de commitar.
- [ ] **Step 5:** Commit `feat: seções de conteúdo, preços e WhatsApp flutuante`.

### Task 7: Movimento global e acabamento

**Files:**
- Create: `src/styles/motion.css`
- Modify: `src/lib/motion.js`, `src/Alcavo.jsx`, os componentes que recebem `data-reveal`
- Test: `tests-browser/test_motion.py`

**Interfaces:**
- Consumes: `reveal()` e `motionAllowed()` da Task 4.
- Produces: o atributo `data-reveal` nos títulos H2 e cards. O `<html data-motion>` só é aplicado via JavaScript quando o movimento é permitido.

Movimento (tokens do Site04: 400 ms na entrada, `cubic-bezier(0.22, 1, 0.36, 1)`, 12 px de distância, 40 ms de cascata):
- Os títulos H2 sobem por linha.
- Os cards entram em cascata.
- Os botões principais sobem 2 px no hover, e a seta "→" anda 4 px.
- O cabeçalho ganha fundo Tinta sólido depois da porta.

- [ ] **Step 1: Testes que falham:**
  - `test_sem_js_tudo_visivel` (Review Focus 5, 390, `java_script_enabled=False`): todo `section` tem opacidade calculada igual a 1, e todo `a[href*="wa.me"]` tem `href` válido.
  - `test_estatico_tudo_visivel` (Review Focus 5, `?tier=estatico`): rola a página inteira, e nenhum `[data-reveal]` termina com `opacity < 0.99`.
  - `test_reduced_motion_sem_data_motion`: `html` sem `data-motion`.
  - `test_reveal_completo` (1440, completo): depois de rolar até `#precos`, os cards têm `is-revealed`.
- [ ] **Step 2:** `npm run fresh` e testes. Esperado: FAIL.
- [ ] **Step 3:** Implementar o motion.css e aplicar o `data-reveal`.
- [ ] **Step 4:** `npm run fresh` e testes de todas as áreas (`python -P tests-browser/run_all.py`). Esperado: PASS.
- [ ] **Step 5:** Commit `feat: movimento global e microinterações`.

### Task 8: Medição (Pixel e tag do Google)

**Files:**
- Create: `src/config/tracking.js`, `src/lib/track.js`, `scripts/gen-vercel.mjs`, `vercel.json` (gerado)
- Modify: `pages/_document.jsx`, `src/lib/whatsapp.js` (nenhuma mudança na API), os componentes com links do WhatsApp (via um `onClick` comum)
- Test: `tests/track.test.mjs`, `tests/vercel.test.mjs`, `tests-browser/test_tracking.py`

**Interfaces:**
- Produces:
  - `tracking = { metaPixelId: '', googleTagId: '', googleConversionLabel: '' }`.
  - `trackingEnabled(cfg) -> { meta: boolean, google: boolean }`.
  - `trackContact(placement: string) -> void`: chama `fbq('track','Contact',{placement})` e `gtag('event','conversion',{send_to: `${googleTagId}/${googleConversionLabel}`, placement})` só quando habilitados. Sem IDs, não faz nada e não lança erro.
  - `buildCsp(cfg) -> string`: inclui `https://connect.facebook.net` e `https://www.facebook.com` só com o Meta habilitado, e `https://www.googletagmanager.com` e `https://www.google-analytics.com` só com o Google habilitado.
  - `npm run vercel-config` grava o `vercel.json` a partir de `buildCsp(tracking)`, com os demais cabeçalhos do Site04 (`nosniff`, `Referrer-Policy`, `X-Frame-Options DENY`, `Permissions-Policy`) e o cache imutável de `/_next/static` e `/fonts`.

- [ ] **Step 1: Testes que falham:**
  - `buildCsp` sem IDs não contém `facebook` nem `google`. Com `metaPixelId:'123'`, contém `connect.facebook.net`, mas não `googletagmanager`.
  - `trackContact('topo')` sem IDs e sem `window` não lança erro.
  - `tests/vercel.test.mjs`: o `vercel.json` commitado é igual à saída de `gen-vercel.mjs` (proteção contra edição manual).
  - Em `test_tracking.py`: com os IDs vazios, clicar em qualquer link do WhatsApp (com a navegação bloqueada por `page.route`) não gera requisição para fora de `127.0.0.1`.
- [ ] **Step 2:** Rodar. Esperado: FAIL.
- [ ] **Step 3:** Implementar. Os scripts do Pixel e da tag só são inseridos no `_document.jsx` quando o ID existir. O `onClick` chama `trackContact` sem impedir a navegação.
- [ ] **Step 4:** `npm test`, `npm run fresh` e testes de navegador. Esperado: PASS.
- [ ] **Step 5:** Commit `feat: espaço para Pixel da Meta e tag do Google, desligado`.

### Task 9: SEO, compartilhamento e segurança

**Files:**
- Create: `public/robots.txt`, `public/sitemap.xml` (gerados por `scripts/gen-seo.mjs` a partir de `SITE_URL`), `public/share.jpg` (1200×630), `public/favicon.svg` (o símbolo), `pages/404.jsx`
- Modify: `pages/index.jsx` (meta tags), `package.json` (`prebuild` roda `gen-seo` e `vercel-config`)
- Test: `tests/seo.test.mjs`, `tests-browser/test_seo.py`

- [ ] **Step 1: Testes que falham:**
  - O `dist/index.html` depois do build tem `og:url`, `og:image` e `link[rel=canonical]` começando por `SITE_URL`, e `og:image` termina em `/share.jpg`.
  - Não há `noindex` em nenhum HTML nem no `vercel.json`.
  - O `robots.txt` contém `Sitemap: ${SITE_URL}/sitemap.xml`.
  - O `share.jpg` tem 1200×630, lido pelo cabeçalho JPEG em Node.
  - Em `test_seo.py`: `/nao-existe` responde 404 com a página própria, que tem link para o início.
- [ ] **Step 2:** Rodar. Esperado: FAIL.
- [ ] **Step 3:** Implementar:
  - Título "Alcavo · Sites para negócios locais".
  - Description de no máximo 155 caracteres.
  - A `share.jpg` tem fundo Tinta, o símbolo, o H1 em Fraunces e o rodapé "alcavo". Gerar com `scripts/gen-share.py`: o Playwright captura 1200×630 de um HTML local em `scripts/share.html` (fora de `pages/` e de `public/`, para não virar página indexável) e salva em `public/share.jpg` (Pillow está disponível). **Olhar a imagem.**
- [ ] **Step 4:** Rodar tudo. Esperado: PASS.
- [ ] **Step 5:** Commit `feat: SEO, prévia de compartilhamento e página 404`.

### Task 10: Verificação final, documentação e revisão independente

**Files:**
- Create: `CLAUDE.md`, `CONTINUIDADE.md`, `README.md`
- Modify: `D:\Claude Projetos\ProjetoSite\CLAUDE.md` (a linha do Site05 e a do Site04 já foram atualizadas pelo controlador em 22/11/2026; aqui só trocar o estado do Site05 de "construção não iniciada" para o estado real ao terminar)

- [ ] **Step 1:** `npm test` e `python -P tests-browser/run_all.py`, em 1440 e 390. Esperado: tudo PASS.
- [ ] **Step 2:** Folha de contato final, em 1440 e 390, nos níveis completo e estatico e com movimento reduzido. Olhar as imagens e corrigir o que destoar do Guia de Marca.
- [ ] **Step 3:** Documentação:
  - `CONTINUIDADE.md`: estado; pendências (a reforma do site01 e o espaço reservado do Essencial; os IDs do Pixel e da tag; a troca de `SITE_URL` ao publicar; o Instagram); indexação liberada e o porquê; comandos.
  - `CLAUDE.md` do site: stack, comandos e armadilhas.
- [ ] **Step 4:** Revisão independente: um revisor do modelo mais capaz, sem permissão de edição, lê o spec, o plano e o código, com atenção ao Review Focus e aos tratadores de evento (resize, rolagem, flutuante). Corrigir os achados com um teste que falhe primeiro.
- [ ] **Step 5:** Commit `docs: continuidade e instruções do Site05`. **Não publicar.** Avisar o Nicolas do que ficou aberto. A publicação depende da reforma do site01 (spec, seção 11) e do pedido dele.
