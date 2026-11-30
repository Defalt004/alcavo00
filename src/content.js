export const hero = {
  rotulo: 'SITES EM BELO HORIZONTE E REGIÃO',
  titulo: 'Seu negócio no ar, com cara de quem sabe o que faz.',
  subtitulo:
    'Criamos o site da sua padaria, clínica, oficina ou loja com cuidado de verdade. Quando você quiser, também colocamos tráfego pago para os clientes chegarem.',
  // O botão diz o que acontece ao tocar (abre o WhatsApp); o link desce até as demonstrações.
  botao: 'Pedir orçamento no WhatsApp',
  verExemplos: 'Ver exemplos',
  placement: 'topo',
};

export const demos = [
  {
    id: 'vespera',
    nome: 'Véspera Skin Lab',
    segmento: 'Clínica de estética',
    destaque: 'Agenda para o cliente escolher o horário.',
    url: 'https://vespera-skin-lab.vercel.app/',
    imagemPc: '/demos/vespera-pc.webp',
    alturaPc: 2539,
    imagemCel: '/demos/vespera-cel.webp',
    alturaCel: 3400,
    pendente: false,
  },
  {
    id: 'confete',
    nome: 'Confete',
    segmento: 'Festas e buffet',
    destaque: 'Orçamento que o cliente monta sozinho.',
    url: 'https://site03-confete.vercel.app/',
    imagemPc: '/demos/confete-pc.webp',
    alturaPc: 3152,
    imagemCel: '/demos/confete-cel.webp',
    alturaCel: 3400,
    pendente: false,
  },
  {
    id: 'ana-lucas',
    nome: 'Ana & Lucas Odontologia',
    segmento: 'Clínica odontológica',
    destaque: 'Antes e depois do clareamento, com divisor arrastável.',
    url: 'https://dentista-pied.vercel.app/',
    imagemPc: '/demos/ana-lucas-pc.webp',
    alturaPc: 4500,
    imagemCel: '/demos/ana-lucas-cel.webp',
    alturaCel: 3400,
    pendente: false,
  },
  {
    id: 'fio-de-luz',
    nome: 'Fio de Luz',
    segmento: 'Salão de beleza',
    destaque: 'Uma luz que revela o cabelo e costura a página até o WhatsApp.',
    url: 'https://site08-fio-de-luz.vercel.app/',
    imagemPc: '/demos/fio-de-luz-pc.webp',
    alturaPc: 4500,
    imagemCel: '/demos/fio-de-luz-cel.webp',
    alturaCel: 3400,
    pendente: false,
  },
  {
    id: 'torra-lenta',
    nome: 'Torra Lenta',
    segmento: 'Torrefação de cafés',
    destaque: 'A rolagem da página acompanha a torra do café.',
    url: 'https://site07-torra-lenta.vercel.app/',
    imagemPc: '/demos/torra-lenta-pc.webp',
    alturaPc: 4500,
    imagemCel: '/demos/torra-lenta-cel.webp',
    alturaCel: 3400,
    pendente: false,
  },
];

export const potencial = {
  titulo: 'O que um site bem feito muda',
  itens: [
    {
      titulo: 'Seu negócio aparece no Google',
      texto: 'Quem procura o que você vende na sua cidade encontra você.',
    },
    {
      titulo: 'O cliente chama com um toque',
      texto: 'Um botão leva direto para o seu WhatsApp. Sem ligar e sem copiar número.',
    },
    {
      titulo: 'Abre rápido no celular',
      texto: 'Muita gente procura pelo celular. O site abre depressa e é fácil de usar.',
    },
    {
      titulo: 'Passa confiança antes da visita',
      texto: 'Fotos, serviços e endereço no lugar certo. O cliente chega já sabendo onde está entrando.',
    },
  ],
};

export const passos = [
  {
    numero: 1,
    titulo: 'Conversamos no WhatsApp',
    texto: 'Você conta sobre o seu negócio e a gente combina o que o site precisa ter.',
  },
  {
    numero: 2,
    titulo: 'Criamos e colocamos no ar',
    texto: 'O domínio e a hospedagem ficam no seu nome, e a Alcavo publica.',
  },
  {
    numero: 3,
    titulo: 'Trazemos clientes, quando você quiser',
    texto: 'Com o site no ar, podemos fazer anúncios para mais gente chegar até você.',
  },
];

export const planos = [
  {
    id: 'essencial',
    nome: 'Essencial',
    preco: 1400,
    parcela: 'ou em até 5x sem juros',
    itens: ['Página única', 'Fotos do seu negócio', 'Animação leve', 'Botão de WhatsApp'],
    exemplos: ['vespera', 'torra-lenta'],
    destaque: false,
    placement: 'preco-essencial',
  },
  {
    id: 'profissional',
    nome: 'Profissional',
    preco: 2600,
    parcela: 'ou em até 10x sem juros',
    itens: [
      'Tudo do Essencial',
      'Interações próprias, como o orçamento montável',
      'Visual pensado para o seu tipo de negócio',
    ],
    exemplos: ['confete', 'ana-lucas', 'fio-de-luz'],
    destaque: true,
    placement: 'preco-profissional',
  },
  {
    id: 'sob-medida',
    nome: 'Sob medida',
    preco: 4000, // decisão de Nicolas em 27/11/2026 (antes "A combinar, conforme o projeto")
    parcela: 'Parcelamento a consultar',
    itens: [
      'Tudo do Profissional',
      'Cena animada pela rolagem',
      'Elementos em 3D',
      'Um momento marcante que o cliente lembra',
    ],
    exemplos: [],
    destaque: false,
    placement: 'preco-sob-medida',
  },
];

export const faq = [
  {
    pergunta: 'Preciso ter domínio e hospedagem?',
    resposta: 'Sim. Eles ficam no seu nome, e a gente ajuda você a contratar.',
  },
  {
    pergunta: 'Quanto tempo leva?',
    resposta:
      'Em média de 2 a 4 dias, a depender do plano e da estrutura do site.',
  },
  {
    pergunta: 'Preciso ter fotos e textos?',
    resposta:
      'O principal é a empresa fornecer as fotos. Também podemos usar algumas imagens ilustrativas, combinadas com você.',
  },
  {
    pergunta: 'E se eu quiser mudar algo depois?',
    resposta: 'Dá sim. Combinamos o melhor jeito pelo WhatsApp.',
  },
  {
    pergunta: 'Vocês fazem anúncios também?',
    resposta:
      'Fazemos, quando você quiser. Primeiro o site fica pronto, depois vemos se faz sentido trazer clientes com anúncios.',
  },
  {
    pergunta: 'Já tenho Instagram. Preciso de site?',
    resposta:
      'O Instagram mostra o seu trabalho, mas o site é o lugar que o Google encontra e onde o cliente vê endereço, serviços e o botão de WhatsApp de uma vez. Os dois podem andar juntos.',
  },
  {
    pergunta: 'E se eu não gostar do resultado?',
    resposta:
      'Antes de publicar, você vê o site e pede os ajustes pelo WhatsApp. Nada vai ao ar sem a sua aprovação.',
  },
];

// Tabela "O que cada tamanho inclui": `tem` na ordem de `planos` (Essencial, Profissional, Sob medida).
export const comparativo = {
  titulo: 'O que cada tamanho inclui',
  linhas: [
    { recurso: 'Página bem feita para o seu negócio', tem: [true, true, true] },
    { recurso: 'Fotos do seu negócio', tem: [true, true, true] },
    { recurso: 'Botão de WhatsApp', tem: [true, true, true] },
    { recurso: 'Animação leve', tem: [true, true, true] },
    { recurso: 'Interações próprias, como o orçamento montável', tem: [false, true, true] },
    { recurso: 'Visual pensado para o seu tipo de negócio', tem: [false, true, true] },
    { recurso: 'Cena animada pela rolagem', tem: [false, false, true] },
    { recurso: 'Elementos em 3D', tem: [false, false, true] },
  ],
};

// Texto aprovado por Nicolas em 26/11/2026 (sem foto).
export const quemFaz = {
  rotulo: 'Quem faz o seu site',
  nome: 'Nicolas',
  cargo: 'Alcavo, Belo Horizonte',
  texto: 'Sou eu quem conversa com você no WhatsApp e quem cria o seu site. Você não fala com atendente nem com robô.',
  itens: ['Você aprova tudo antes de ir ao ar', 'Domínio e hospedagem ficam no seu nome', 'Tudo combinado direto comigo, pelo WhatsApp'],
};

export const comoFunciona = {
  titulo: 'Como funciona',
};

export const precos = {
  titulo: 'Escolha o site do tamanho do seu negócio',
  texto: 'Três faixas, da página simples à cena animada. Cada uma com exemplos para você ver.',
};

// Selos de confiança: só afirmações que valem hoje (sem garantia nem prazo de devolução inventados).
export const confianca = [
  {
    icone: 'escudo',
    titulo: 'Site blindado',
    texto: 'HTTPS ativo e cabeçalhos de segurança configurados, com as proteções básicas do navegador.',
  },
  {
    icone: 'chave',
    titulo: 'Tudo no seu nome',
    texto: 'Domínio e hospedagem ficam com você. O site é seu.',
  },
  {
    icone: 'parcelas',
    titulo: 'Parcelado sem juros',
    texto: 'Essencial em até 5x e Profissional em até 10x, sem juros.',
  },
  {
    icone: 'conversa',
    titulo: 'Conversa direta',
    texto: 'Você combina tudo pelo WhatsApp, com quem vai fazer o seu site.',
  },
];

export const duvidas = {
  titulo: 'Dúvidas comuns',
};

export const chamadaFinal = {
  rotulo: 'A porta está aberta',
  titulo: 'Vamos colocar seu negócio na tela de quem procura?',
  texto: 'Conte um pouco sobre o seu negócio. A conversa começa no WhatsApp.',
  botao: 'Falar no WhatsApp',
  placement: 'final',
};
