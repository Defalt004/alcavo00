import test from 'node:test';
import assert from 'node:assert/strict';
import { whatsappUrl, contactHref, PLACEMENTS } from '../src/lib/whatsapp.js';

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

import { formatPhoneBR } from '../src/lib/whatsapp.js';
test('formatPhoneBR formata celular brasileiro com DDI', () => {
  assert.equal(formatPhoneBR('5531993326939'), '(31) 99332-6939');
  assert.equal(formatPhoneBR('+55 (31) 99332-6939'), '(31) 99332-6939');
});
