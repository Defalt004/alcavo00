# Continuidade: Site05 (landing da Alcavo)

Última atualização: 22/11/2026.

## Estado atual

Construída e revisada localmente na branch `construcao`. **Não publicada.** Não publicar enquanto o card "Essencial" mostrar o espaço reservado "Em breve" (depende da reforma do site01, ver Pendências).

Verificação final (22/11/2026): `node --test tests/` 56 de 56; `python -P tests-browser/run_all.py` todos passaram (342 verificações nos 7 arquivos), em 1440 e 390 px.

Comandos: `npm run fresh` (compila e reinicia), `npm test`, `python -P tests-browser/run_all.py`, `npm run build`. Detalhes em `CLAUDE.md`.

## O que foi construído

- **Porta (hero):** palco fixo em Tinta com o arco âmbar do logo; ao rolar, o arco cresce e abre, revelando as demonstrações. Três níveis (completo, leve, estático) e estado puro do progresso em `src/lib/door.js`.
- **Demonstrações:** LUSTRO, Véspera Skin Lab e Confete, mais um espaço "Em breve" (negócio local). Todas com o rótulo "Demonstração".
- **O que um site bem feito muda:** quatro benefícios.
- **Como funciona:** três passos (WhatsApp, criação e publicação, clientes quando quiser).
- **Preços:** três faixas, Essencial, Profissional (selo "Recomendado") e Sob medida.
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

Lógica e conteúdo
- `src/lib/whatsapp.js`: `whatsappUrl(n, undefined)` gera `?text=undefined`.
- `src/content.js:112`: "A maioria das pessoas procura pelo celular" era afirmação sem fonte (hoje "Muita gente procura pelo celular"; conferir).
- `src/content.js:132`: repete "hospedagem". FAQ usa "eu ajudo" (voz do spec) e o resto "a gente".
- `src/lib/door.js`: `doorState(+Infinity)` fecha a porta em vez de prender em 1.
- `pages/index.jsx:89`: conferir se a description (padarias, clínicas, oficinas, lojas; tráfego pago) bate com o texto da página.

Porta e movimento
- `src/sections/Door.jsx:413`: `ScrollTrigger.config` global sem desfazer. `:451,462`: snapshot nulo com progresso 0/1 muda o fim da trava ao girar a tela. `:495-528`: nível leve sem tratador de `focusin`.
- Arco com piso de 120 px pode passar da borda em celular deitado (altura menor que 550 px).
- `src/lib/motion.js:275-304`: `splitLines` reescreve `textContent` de nós do React. `:183-188`: cascata por índice fixo; listener de scroll sobra após esvaziar os pendentes.
- `src/styles/motion.css:750-760`: máscara `.rv-w` com `overflow: hidden` sem folga lateral (glifos f, j, ? podem perder 1 px).
- `src/styles/base.css:660-667`: hover dos botões sem regra de movimento reduzido.
- `src/components/Titulo.jsx:130`: `String(children)` frágil.

Demos, preços e estilos
- `src/sections/Demos.jsx`: as 2 primeiras imagens são `eager` (deviam ser lazy); `data-pendente` sem uso.
- Telefone, "Quero este" e "ver demonstração" fixos no JSX em vez de `content.js`; `WhatsFloat` fora de landmark (`src/Alcavo.jsx:89`); sublinhado âmbar decorativo em `.plano-demo` sobre Linho.
- `src/styles/conteudo.css:598`: seletor órfão `.whats-float[data-visivel]:hover`; transições do `.whats-float` e do FAQ estão em `conteudo.css`.
- `scripts/capture-demos.py`: URLs duplicadas com `content.js`; sem `finally` no browser.

Testes
- `tests-browser/test_smoke.py:13`: status 200 vem de requisição separada; goto sem timeout explícito.
- `tests-browser/test_demos.py`: "4 imagens carregadas" é asserção vazia; falta largura 360 no teste de overflow.
- `tests-browser/test_tracking.py`: `PLACEMENTS` duplicado e rotas registradas na page (usar context; popup `target=_blank` não observado); caminho "ligado" do `_document` sem teste; clique do meio (`auxclick`) não rastreado (decisão de produto).
- Faltam testes de: `placement` fora de `PLACEMENTS`; `constructor`/`__proto__` em `contactHref`; ±Infinity e strings em `doorState`; `cores:5` em `pickTier`; `useTier` com window simulado; nível leve do flutuante; tag sem label não dispara `gtag`; fbq que lança com gtag gravador; sem JS fora do FAQ; "texto intacto" mais forte.
- `tests/seo.test.mjs`: favicon só checa cores; sitemap sem asserção de namespace; 404 sem checar lang/ausência de og. `pages/404.jsx` usa `<a>` simples.
- `scripts/gen-vercel.mjs`: compara `import.meta.url` com `argv[1]` (frágil com symlink). Adicionar `.gitattributes` com `vercel.json text eol=lf` (CRLF do autocrlf quebra a comparação byte a byte).
- `JSON.stringify` do `_document` não escapa `</script>` (IDs são constante de build; não explorável).
- Ambiente: Node local é v26 e `engines` pede 22.x (só avisa).
