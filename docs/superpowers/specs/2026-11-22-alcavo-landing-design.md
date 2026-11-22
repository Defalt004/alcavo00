# Site05: landing da Alcavo (design)

Data: 22/11/2026 · Dono: Nicolas · Estado: aguardando aprovação final
Pasta: `D:\Claude Projetos\ProjetoSite\Site05\`
Fonte da marca: Guia de Marca "Alcavo — Guia de Marca" (Claude Docs, https://claude.ai/artifact/5XS3EBgZpfPgbstqH4KWeQ)
Mockups do brainstorming: `.superpowers/brainstorm/593-1795372433/content/` (`conceito-animacao-v2.html`, `estrutura-pagina.html`)

## 1. Intenção e porquê

A Alcavo é a empresa de Nicolas (nome provisório). Ela cria sites para negócios locais, como padarias, clínicas, oficinas e lojas de bairro. Depois do site no ar, vai oferecer tráfego pago como continuação. Ainda não há clientes.

Esta página é a **landing que recebe o tráfego pago e leva a pessoa ao WhatsApp**. Ela precisa mostrar **até onde o site do cliente pode chegar**. A prova são os sites que Nicolas já fez na pasta `ProjetoSite`, apresentados abertamente como **demonstrações**.

Sucesso significa: quem chega pelo anúncio entende em poucos segundos o que a Alcavo faz, vê demonstrações que impressionam, encontra uma faixa de preço que cabe no orçamento e chama no WhatsApp com a mensagem já escrita.

## 2. Metas, não metas e antimetas

**Metas**
- Uma página única, PT-BR, que converte em conversa no WhatsApp.
- Um momento marcante no topo, ligado à marca: **a porta se abre** (seção 5).
- Nível de acabamento igual ou acima do Site04 (padrão definido por Nicolas em 21/11/2026).
- Pronta para medir anúncios: espaço para o Pixel da Meta e a tag do Google, com o clique no WhatsApp registrado como conversão.

**Não metas**
- Não vender tráfego pago com preço. Ele aparece só como "quando quiser, trazemos clientes com anúncios".
- Não mostrar manutenção nem ajustes mensais. Nicolas explica isso na conversa.
- Sem formulário, login, blog ou várias páginas. Sem servidor.
- Sem 3D.

**Antimetas (falha mesmo que funcione)**
- Parecer serviço barato ou template genérico.
- Apresentar os sites fictícios como clientes reais, ou publicar números e depoimentos inventados.
- Jargão de agência ("funil", "ROI", "performance") no texto.
- Animação travando no celular, que é onde o anúncio chega.

## 3. Restrições

- **Marca (Guia de Marca):**
  - Cores: Tinta `#10262E`, Âmbar `#E3A02F`, Creme `#F7F1E5`, Linho `#ECE3D0`, Cinza-azulado `#4A5E63` (texto secundário sobre claro) e Cinza-claro `#B9C7C6` (texto secundário sobre Tinta). Borda de card `#D8CCB2`.
  - **Âmbar nunca como texto sobre Creme ou Linho** (contraste 2,0 e 1,8). Como texto, o âmbar só aparece sobre Tinta. Os números de "Como funciona" ficam em Tinta.
  - Fontes: Fraunces 600 nos títulos (H1 56 px, entrelinha 1,05, -0,02em; H2 36 px; no celular H1 36–40 px e H2 28 px). Manrope 400 no texto (16–17 px, entrelinha 1,55, máximo 65 caracteres por linha), 700 nos botões (16 px) e no rótulo (13 px, caixa alta, 0,12em).
  - Logo: o arco com o ponto, em SVG no próprio guia, e o nome "alcavo" em minúsculas, Fraunces 600. O guia registra que o desenho é rascunho de direção.
  - Componentes: botão principal com fundo Âmbar, texto Tinta, raio 10 px e negrito. Botão secundário com contorno de 2 px. Card com fundo Linho, raio 12 px e borda `#D8CCB2`. Prints em moldura de navegador.
  - Tom: frases curtas, fala com o dono do negócio, "tráfego pago" explicado como "anunciar para quem procura", sem promessa que não possa ser comprovada.
- **Regras do ProjetoSite** (`D:\Claude Projetos\ProjetoSite\CLAUDE.md` e `AGENTS.md`): repositório Git próprio da subpasta, publicação só com pedido explícito, `og:*` com URL absoluta e imagem de cerca de 1200×630, `robots.txt`, `sitemap.xml`, CSP e cabeçalhos de segurança, teste em 390 px com toque e em 1440 px, teste com `prefers-reduced-motion`, versão estática.
- **WhatsApp:** `https://wa.me/5531993326939?text=...`, com mensagem pronta para cada botão.
- **Nicolas pediu para ser avisado antes de começar a construção**, porque vai trocar de agente.

## 4. Abordagens consideradas

| | Abordagem | Troca | Decisão |
|---|---|---|---|
| A | Next.js com exportação estática, GSAP/ScrollTrigger e Lenis, como no Site04. A porta é estado puro da rolagem. | Reaproveita a arquitetura, os níveis de aparelho e o kit de verificação do Site04. Tem build. | **Escolhida por Nicolas** |
| B | HTML, CSS e JS sem build, como o Véspera | Mais leve, mas refaz à mão a rolagem fluida e a organização do Site04, e o acabamento tende a ficar abaixo | Não |
| C | Porta em 3D (three.js) | Pesa no celular e não acrescenta à história | Descartada |

Também foram considerados três conceitos de animação: A, a porta se abre; B, o site se monta; C, do anúncio ao WhatsApp. **Nicolas escolheu A.**

## 5. O conceito: a porta se abre

O símbolo da marca é um arco com um ponto: uma porta aberta, um abrigo. Ele conta a história da página.

- **Topo (Tinta, tela cheia):** rótulo "SITES PARA NEGÓCIOS LOCAIS", H1 "Seu negócio no ar, com cara de quem sabe o que faz.", subtítulo do guia, botão "Quero meu site" (WhatsApp) e o arco âmbar à direita no desktop ou embaixo no celular.
- **Ao rolar:** o arco cresce até virar a tela inteira, a forma do arco se abre em retângulo, o texto do topo sai e, do outro lado da porta, aparece a seção de demonstrações sobre Creme. É o momento marcante da página.
- O movimento acompanha a rolagem e **volta se a pessoa subir**.
- Ponto de partida aprovado no mockup `conceito-animacao-v2.html` (card A).

**Arquitetura (do Site04):**
- Uma função pura `doorState(progresso 0..1)` devolve o tamanho, o raio do arco, a opacidade do texto e a entrada das demonstrações.
- O ScrollTrigger só entrega o progresso. O componente só desenha o estado.
- Testes da função com `node --test`.
- A rolagem é movida pelo Lenis (`scrollToImmediate`), nunca por `window.scrollTo` solto.

**Níveis:**
- `completo`: porta animada com a rolagem.
- `leve`: transição curta, sem acompanhar a rolagem.
- `estatico`: porta já aberta, sem animação.
- O nível é escolhido pelo aparelho, e `?tier=completo|leve|estatico` força em testes. `prefers-reduced-motion: reduce` cai no estático.
- Sem JavaScript, todo o conteúdo fica visível.

## 6. A página, de cima a baixo

1. **Topo e porta** (Tinta). O cabeçalho tem o logo e "Falar no WhatsApp".
2. **Demonstrações** (Creme): "Veja o que dá para fazer no seu negócio". São quatro demonstrações em moldura de navegador. Cada uma tem segmento, o que ela tem de especial, rótulo "demonstração" e o link "ver demonstração ↗", que abre em nova aba.
   - Site04 (LUSTRO), estética automotiva: cena 3D guiada pela rolagem. No ar em https://lustro-seven.vercel.app/ (HTTP 200 conferido em 22/11/2026).
   - Véspera Skin Lab, clínica de estética: agenda. https://vespera-skin-lab.vercel.app/
   - Confete, festas e buffet: orçamento montável. https://site03-confete.vercel.app/
   - site01 renomeado como um negócio local fictício: página única com fotos e animação. Ver seção 11 (dependência).
3. **O que um site bem feito muda** (Creme ou Linho): o potencial em linguagem de dono de negócio. Aparece no Google, o cliente chama no WhatsApp com um toque, abre rápido no celular e passa confiança antes da visita. Sem números.
4. **Como funciona** (Creme): 3 passos com números em Tinta.
   1. Conversamos no WhatsApp.
   2. Criamos e colocamos no ar na sua hospedagem. O domínio e a hospedagem ficam no nome do cliente, e a Alcavo publica.
   3. Quando quiser, trazemos clientes com anúncios.
5. **Preços** (Creme): três cartões com "a partir de", cada um com a demonstração que se encaixa e o botão "Quero este", que abre o WhatsApp com a faixa na mensagem.
   - **Essencial**, R$ 1.490: página única, fotos, animação leve, WhatsApp. Exemplo: site01 renomeado.
   - **Profissional ★**, R$ 2.990, destaque: interações próprias, como agenda e orçamento montável. Exemplos: Véspera e Confete.
   - **Sob medida**, R$ 6.990: cena animada pela rolagem, 3D, momento marcante. Exemplo: Site04.
   - Valores propostos com base em pesquisa de mercado (landing de freelancer de R$ 800 a R$ 5.000, agências bem acima). Nicolas pode ajustar antes da publicação.
6. **Dúvidas** (acordeão):
   - Preciso ter domínio e hospedagem? Sim, ficam no seu nome e eu ajudo a contratar.
   - Quanto tempo leva? Em média de 2 a 4 dias, a depender do plano e da estrutura do site (resposta de Nicolas).
   - Preciso ter fotos e textos? O principal é a empresa fornecer as fotos. Também podemos usar algumas imagens ilustrativas, combinadas com o cliente (resposta de Nicolas).
   - E se eu quiser mudar algo depois? Dá sim, e combinamos o melhor jeito pelo WhatsApp.
   - Vocês fazem anúncios também?
7. **Chamada final** (Tinta): "Vamos colocar seu negócio na tela de quem procura?" e o botão do WhatsApp.
8. **Rodapé** (Tinta): logo e WhatsApp. A Alcavo ainda não tem Instagram nem outra rede. Nicolas avisa quando tiver, e o link entra depois. Não deixar ícone de rede vazio.

Há também um **botão do WhatsApp sempre visível**, que aparece depois do topo, sem cobrir conteúdo no celular.

## 7. Medição para os anúncios

- Um ponto único de configuração (`src/config/tracking.js`) recebe o ID do Pixel da Meta e o ID da tag do Google. Se os IDs estiverem vazios, nada é carregado.
- Todo clique em link do WhatsApp dispara o evento `Contact` no Pixel e um evento de conversão no Google, com o nome do botão (topo, preço-essencial, preço-profissional etc.).
- A CSP libera os domínios do Pixel e do Google só quando os IDs existirem.
- Os parâmetros `utm_*` não entram no texto da mensagem do WhatsApp. A mensagem fica limpa, e a origem é medida pelo Pixel.

## 8. Decidido por Nicolas

- Landing para tráfego pago, com o WhatsApp como único destino.
- Prova feita pelos sites da pasta `ProjetoSite`, como demonstrações.
- O site01 pode ser renomeado como outra empresa fictícia.
- Conceito A, a porta se abre.
- Três faixas de preço, da que tem menos tecnologia à que tem mais, cada uma com os sites de exemplo que se encaixam.
- Manutenção e ajustes fora da página.
- Número de WhatsApp: 31 99332-6939.
- Abordagem técnica A.
- Aviso antes de começar a construção.
- Hospedagem na Vercel, por enquanto sem domínio próprio.
- O site01 vira um negócio local fictício, em projeto separado (proposta do agente aceita: "pode seguir com a sua ideia").
- Prazo médio de 2 a 4 dias. Fotos fornecidas pela empresa, com imagens ilustrativas combinadas.
- Sem redes sociais por enquanto.

## 9. Decisões do agente (corrigíveis)

- Os valores R$ 1.490, R$ 2.990 e R$ 6.990 e o "a partir de".
- Os nomes das faixas: Essencial, Profissional e Sob medida.
- O texto das perguntas frequentes e da seção 3.
- Os espaços do Pixel e da tag ficam prontos, mas desligados.
- O botão de WhatsApp sempre visível.
- **Indexação liberada** (sem `noindex`). Motivo: é a página da marca, e a seção 3 fala em "aparecer no Google". Registrar no `CONTINUIDADE.md`.
- **Endereço:** projeto novo na Vercel. A meta é a landing assumir `alcavo.vercel.app` quando o site01 sair dele. Até lá, fica na URL do projeto novo, e `og:url`, `canonical` e `sitemap.xml` usam uma constante única (`SITE_URL`) para trocar em um só lugar.

## 10. Fica para o construtor

- Copiar ou adaptar do Site04: `scripts/serve.mjs`, `src/lib/{tier,useTier,motion}.js`, o padrão de `acts.js` e `tests-browser/shot.py`.
- Primeira tarefa do plano: o kit de verificação (servidor que reinicia, captura em 1440 e 390, `?tier=`).
- As curvas exatas da animação da porta e os detalhes das microinterações.
- As imagens das demonstrações são capturas reais de cada site, feitas por script, em WebP.
- A imagem de compartilhamento (`og:image`, 1200×630) é feita com a marca.
- Os textos das mensagens do WhatsApp de cada botão.

## 11. Dependência: reforma do site01 (projeto separado)

O cartão Essencial e a quarta demonstração dependem do site01 renomeado. Essa reforma **não entra no plano desta landing**. Ela precisa de um brainstorming próprio, curto, para definir o nome, o ramo de negócio local fictício e o conteúdo sem os planos mensais de agência. Também precisa de um endereço próprio fora de `alcavo.vercel.app`.

Até a reforma ficar pronta, a landing pode ser construída e testada com o cartão do site01 marcado como pendente: espaço reservado com uma imagem provisória e o link desligado. **Não publicar a landing com esse espaço reservado.** Ou a reforma termina antes, ou Nicolas decide publicar o Essencial sem demonstração.
