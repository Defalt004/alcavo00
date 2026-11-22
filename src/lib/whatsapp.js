import { WHATSAPP_NUMBER } from '../config/site.js';

export const PLACEMENTS = [
  'cabecalho',
  'topo',
  'preco-essencial',
  'preco-profissional',
  'preco-sob-medida',
  'final',
  'flutuante',
  'rodape',
];

const MENSAGENS = {
  cabecalho: 'Olá! Vi o site da Alcavo e quero conversar sobre o site do meu negócio.',
  topo: 'Olá! Quero um site para o meu negócio. Pode me explicar como funciona?',
  'preco-essencial': 'Olá! Tenho interesse no plano Essencial. Pode me passar mais detalhes?',
  'preco-profissional': 'Olá! Tenho interesse no plano Profissional. Pode me passar mais detalhes?',
  'preco-sob-medida': 'Olá! Tenho interesse no plano Sob medida. Pode me passar mais detalhes?',
  final: 'Olá! Quero colocar meu negócio na tela de quem procura. Vamos conversar?',
  flutuante: 'Olá! Vim pelo site da Alcavo e tenho uma dúvida.',
  rodape: 'Olá! Quero saber mais sobre os sites da Alcavo.',
};

export function whatsappUrl(number, text) {
  const digits = String(number).replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function contactHref(placement) {
  if (!Object.hasOwn(MENSAGENS, placement)) {
    throw new Error(`Placement desconhecido: ${placement}`);
  }
  return whatsappUrl(WHATSAPP_NUMBER, MENSAGENS[placement]);
}
