<div align="center">

# Alcavo · Landing "a porta se abre"

**Landing de uma página da Alcavo, que faz sites para negócios locais. Ao rolar, um arco cresce até virar a tela inteira e "abre a porta" para as demonstrações.**

[![Ver o site](https://img.shields.io/badge/ver_o_site-alcav.vercel.app-D98E04?style=for-the-badge)](https://alcav.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=fff)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?logo=greensock&logoColor=000)
![Lenis](https://img.shields.io/badge/Lenis-smooth_scroll-111)
![CSS scroll-driven](https://img.shields.io/badge/CSS-animation--timeline-1572B6?logo=css3&logoColor=fff)
![Docker](https://img.shields.io/badge/Docker-nginx-2496ED?logo=docker&logoColor=fff)
![Testes](https://img.shields.io/badge/testes-Node_+_Playwright-2EAD33?logo=playwright&logoColor=fff)

<img src="public/share.jpg" alt="Capa da landing da Alcavo" width="820">

</div>

## O que é

Página de vendas da Alcavo, pensada para receber tráfego pago e levar a conversa para o WhatsApp. Ela apresenta os sites que a Alcavo já fez, explica como funciona o trabalho e mostra os três tamanhos de site.

**Conceito de animação: "a porta se abre".** O topo mostra um arco, como a porta de uma loja. Ao rolar, o arco cresce até ocupar a tela, a forma se abre em retângulo, o texto do topo sai e, do outro lado da porta, aparecem as demonstrações. É o momento marcante da página e conversa com a proposta: o site é a porta do negócio.

## Seções

`Door` (a porta) · `Demos` (sites prontos em moldura de PC e celular) · `Potencial` · `ComoFunciona` · `Precos` · `QuemFaz` · `Duvidas` · `ChamadaFinal`

## Destaques técnicos

- **Geometria da porta como estado puro:** `src/lib/door.js` calcula a curva de subida e `src/lib/archZoom.js` encaixa os cartões no vão. As duas funções são testadas em Node.
- **Fluidez no celular:** a geometria é medida com `ResizeObserver` e aplicada como quadros CSS. Onde existe, o navegador usa `animation-timeline: scroll()`; nos demais, um caminho de compatibilidade interpola nove posições com transições CSS. O JavaScript não mede nem transforma elementos a cada quadro.
- **Três níveis de animação:** completo no desktop, leve em telas de toque e estático com `prefers-reduced-motion`. Para forçar: `?tier=completo|leve|estatico`.
- **SEO e segurança gerados no build:** `vercel.json`, `robots.txt` e `sitemap.xml` saem de `scripts/`, com CSP e redirecionamento 308 do domínio antigo.

## Como rodar

No Windows, dê dois cliques em `Abrir Site05.cmd`: o arquivo prepara o site e abre a prévia.

Ou, pelo terminal (Node 22):

```bash
npm install
npm run fresh      # compila e sobe em http://127.0.0.1:4180
```

## Como abrir no Windows

Dê dois cliques em `Abrir Site05.cmd`. Na primeira vez ele instala as dependências (precisa de internet); depois compila o site e abre a prévia no navegador, em `http://127.0.0.1:4180`. É preciso ter o Node.js 22 instalado.

## Como encerrar

Feche a janela do prompt que o `Abrir Site05.cmd` abriu, ou clique nela e pressione `Ctrl+C`. O servidor para e a porta 4180 fica livre. Fechar só a aba do navegador não encerra o servidor.

## CI

O workflow `.github/workflows/ci.yml` roda no GitHub Actions a cada push na `main` e em todo pull request: `npm ci`, `npm run build` e `npm test`, com Node 22 e cache do npm. O build vem antes dos testes porque parte deles confere os arquivos gerados pelo prebuild e o `dist/`. As ações estão fixadas por SHA de commit, o workflow só tem permissão de leitura (`contents: read`) e não usa segredos nem faz deploy. Os testes de navegador (Playwright) não rodam no CI; rode-os localmente.

## Testes

```bash
npm test                              # lógica (node:test)
python -P tests-browser/run_all.py    # navegador (Playwright), 1440 px e 390 px
```

## Estrutura

```
src/sections/   seções da página
src/lib/        porta, encaixe do arco, nível de animação, movimento
src/content.js  textos, planos e demonstrações
public/demos/   capturas das demonstrações (PC e celular)
scripts/        geração de vercel.json, robots e sitemap
docs/           documento de design e plano
```

## Projetos relacionados

- [alcavo-apresentacao](https://github.com/Defalt004/alcavo-apresentacao): versão desta landing sem valores, para primeiro contato.
- Demonstrações exibidas: [Véspera](https://github.com/Defalt004/site02-vespera), [Confete](https://github.com/Defalt004/site03-confete), [Ana & Lucas](https://github.com/Defalt004/Site00), [Torra Lenta](https://github.com/Defalt004/Site07), [Fio de Luz](https://github.com/Defalt004/SalaoBeleza) e [LUSTRO](https://github.com/Defalt004/LUSTRO).

## Licença

O código está sob a [licença MIT](LICENSE). A marca Alcavo, os textos e as imagens pertencem ao autor.
