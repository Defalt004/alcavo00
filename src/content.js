export const hero = {
  rotulo: 'SITES PARA NEGÓCIOS LOCAIS',
  titulo: 'Seu negócio no ar, com cara de quem sabe o que faz.',
  subtitulo:
    'Criamos o site da sua padaria, clínica, oficina ou loja com cuidado de verdade. Quando você quiser, também colocamos tráfego pago para os clientes chegarem.',
  botao: 'Quero meu site',
  placement: 'topo',
};

export const demos = [
  {
    id: 'lustro',
    nome: 'LUSTRO',
    segmento: 'Estética automotiva',
    destaque: 'Uma cena em 3D que acompanha a rolagem da página.',
    url: 'https://lustro-seven.vercel.app/',
    imagem: '/demos/lustro.webp',
    pendente: false,
  },
  {
    id: 'vespera',
    nome: 'Véspera Skin Lab',
    segmento: 'Clínica de estética',
    destaque: 'Agenda para o cliente escolher o horário.',
    url: 'https://vespera-skin-lab.vercel.app/',
    imagem: '/demos/vespera.webp',
    pendente: false,
  },
  {
    id: 'confete',
    nome: 'Confete',
    segmento: 'Festas e buffet',
    destaque: 'Orçamento que o cliente monta sozinho.',
    url: 'https://site03-confete.vercel.app/',
    imagem: '/demos/confete.webp',
    pendente: false,
  },
  {
    id: 'ana-lucas',
    nome: 'Ana & Lucas Odontologia',
    segmento: 'Clínica odontológica',
    destaque: 'Antes e depois do clareamento, com divisor arrastável.',
    url: 'https://dentista-pied.vercel.app/',
    imagem: '/demos/ana-lucas.webp',
    pendente: false,
  },
  {
    id: 'site01',
    nome: 'Negócio local (em breve)',
    segmento: 'Página única',
    destaque: 'Uma página só, com fotos e animação leve.',
    url: null,
    imagem: '/demos/site01-pendente.webp',
    pendente: true,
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
    preco: 1200,
    itens: ['Página única', 'Fotos do seu negócio', 'Animação leve', 'Botão de WhatsApp'],
    exemplos: ['vespera', 'site01'],
    destaque: false,
    placement: 'preco-essencial',
  },
  {
    id: 'profissional',
    nome: 'Profissional',
    preco: 2600,
    itens: [
      'Tudo do Essencial',
      'Interações próprias, como o orçamento montável',
      'Visual pensado para o seu tipo de negócio',
    ],
    exemplos: ['confete', 'ana-lucas'],
    destaque: true,
    placement: 'preco-profissional',
  },
  {
    id: 'sob-medida',
    nome: 'Sob medida',
    preco: null,
    precoTexto: 'A combinar, conforme o projeto',
    itens: [
      'Tudo do Profissional',
      'Cena animada pela rolagem',
      'Elementos em 3D',
      'Um momento marcante que o cliente lembra',
    ],
    exemplos: ['lustro'],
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
];

export const comoFunciona = {
  titulo: 'Como funciona',
};

export const precos = {
  titulo: 'Escolha o site do tamanho do seu negócio',
  texto: 'Três faixas, da página simples à cena animada. Cada uma com exemplos para você ver.',
};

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
