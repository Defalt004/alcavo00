import test from 'node:test';
import assert from 'node:assert/strict';
import { hero, demos, potencial, passos, planos, faq, chamadaFinal } from '../src/content.js';

test('três planos: 1200, 2600 e sob medida a combinar', () => {
  assert.deepEqual(planos.map(p => [p.id, p.preco, p.destaque]),
    [['essencial', 1200, false], ['profissional', 2600, true], ['sob-medida', null, false]]);
  assert.match(planos.find(p => p.id === 'sob-medida').precoTexto, /combinar/);
});
test('demos: quatro no ar e o site01 pendente', () => {
  assert.deepEqual(demos.filter(d => !d.pendente).map(d => d.url), [
    'https://lustro-seven.vercel.app/', 'https://vespera-skin-lab.vercel.app/', 'https://site03-confete.vercel.app/', 'https://dentista-pied.vercel.app/']);
  assert.equal(demos.find(d => d.pendente).url, null);
});
test('exemplos dos planos apontam para ids de demos existentes', () => {
  const ids = demos.map(d => d.id);
  assert.deepEqual(ids, ['lustro', 'vespera', 'confete', 'ana-lucas', 'site01']);
  assert.deepEqual(planos.map(p => p.exemplos), [['vespera', 'site01'], ['confete', 'ana-lucas'], ['lustro']]);
  const profissional = planos.find(p => p.id === 'profissional');
  assert.ok(!profissional.itens.some(i => /agenda/i.test(i)), 'Profissional não cita agenda');
  assert.ok(profissional.itens.includes('Interações próprias, como o orçamento montável'));
  for (const p of planos) for (const e of p.exemplos) assert.ok(ids.includes(e), e);
});
test('FAQ com as respostas do Nicolas', () => {
  assert.equal(faq.length, 5);
  assert.match(faq.find(f => /Quanto tempo/.test(f.pergunta)).resposta, /2 a 4 dias/);
  assert.match(faq.find(f => /fotos/.test(f.pergunta)).resposta, /ilustrativas/);
});
test('três passos', () => { assert.equal(passos.length, 3); });
test('sem jargão proibido no texto', () => {
  const all = JSON.stringify({ hero, demos, potencial, passos, planos, faq, chamadaFinal });
  for (const w of ['funil', 'ROI', 'performance', 'lead']) assert.ok(!new RegExp(`\\b${w}\\b`, 'i').test(all), w);
});

test('FAQ usa a voz de "a gente", sem "eu ajudo"', () => {
  const texto = faq.map(f => f.resposta).join(' ');
  assert.ok(!/eu ajudo/i.test(texto));
  assert.match(faq[0].resposta, /a gente ajuda/);
});
