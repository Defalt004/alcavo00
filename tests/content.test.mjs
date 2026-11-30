import test from 'node:test';
import assert from 'node:assert/strict';
import { hero, demos, potencial, passos, planos, faq, chamadaFinal, comparativo, quemFaz } from '../src/content.js';

test('três planos: a partir de 1.400, 2.600 e 4.000 (Sob medida, 27/11/2026)', () => {
  assert.deepEqual(planos.map(p => [p.id, p.preco, p.destaque]),
    [['essencial', 1400, false], ['profissional', 2600, true], ['sob-medida', 4000, false]]);
  assert.equal(planos.find(p => p.id === 'sob-medida').parcela, 'Parcelamento a consultar');
});
test('topo: cidade e botão que diz que abre o WhatsApp', () => {
  assert.match(hero.rotulo, /BELO HORIZONTE/);
  assert.equal(hero.botao, 'Pedir orçamento no WhatsApp');
  assert.equal(hero.verExemplos, 'Ver exemplos');
});
test('demos: cinco sites prontos, sem LUSTRO (em reformulação, 30/11/2026), sem espaço em breve', () => {
  assert.deepEqual(demos.map(d => d.url), [
    'https://vespera-skin-lab.vercel.app/', 'https://site03-confete.vercel.app/', 'https://dentista-pied.vercel.app/',
    'https://site08-fio-de-luz.vercel.app/', 'https://site07-torra-lenta.vercel.app/']);
  assert.ok(demos.every(d => !d.pendente));
});
test('exemplos dos planos apontam para ids de demos existentes', () => {
  const ids = demos.map(d => d.id);
  assert.deepEqual(ids, ['vespera', 'confete', 'ana-lucas', 'fio-de-luz', 'torra-lenta']);
  assert.deepEqual(planos.map(p => p.exemplos), [['vespera', 'torra-lenta'], ['confete', 'ana-lucas', 'fio-de-luz'], []]);
  const profissional = planos.find(p => p.id === 'profissional');
  assert.ok(!profissional.itens.some(i => /agenda/i.test(i)), 'Profissional não cita agenda');
  assert.ok(profissional.itens.includes('Interações próprias, como o orçamento montável'));
  for (const p of planos) for (const e of p.exemplos) assert.ok(ids.includes(e), e);
});
test('FAQ com as respostas do Nicolas', () => {
  assert.equal(faq.length, 7);
  assert.match(faq.find(f => /Quanto tempo/.test(f.pergunta)).resposta, /2 a 4 dias/);
  assert.match(faq.find(f => /fotos/.test(f.pergunta)).resposta, /ilustrativas/);
});
test('três passos', () => { assert.equal(passos.length, 3); });
test('sem jargão proibido no texto', () => {
  const all = JSON.stringify({ hero, demos, potencial, passos, planos, faq, chamadaFinal, comparativo, quemFaz });
  for (const w of ['funil', 'ROI', 'performance', 'lead']) assert.ok(!new RegExp(`\\b${w}\\b`, 'i').test(all), w);
});

test('FAQ usa a voz de "a gente", sem "eu ajudo"', () => {
  const texto = faq.map(f => f.resposta).join(' ');
  assert.ok(!/eu ajudo/i.test(texto));
  assert.match(faq[0].resposta, /a gente ajuda/);
});

test('demos: imagens de PC e celular com altura', () => {
  for (const d of demos) {
    assert.equal(d.imagemPc, `/demos/${d.id}-pc.webp`);
    assert.equal(d.imagemCel, `/demos/${d.id}-cel.webp`);
    assert.ok(d.alturaPc > 0 && d.alturaCel > 0, d.id);
    assert.ok(!('imagem' in d), `${d.id} ainda tem imagem antiga`);
  }
});

test('comparativo: 8 linhas com 3 booleanos', () => {
  assert.equal(comparativo.titulo, 'O que cada tamanho inclui');
  assert.equal(comparativo.linhas.length, 8);
  assert.ok(comparativo.linhas.every(l => l.tem.length === 3 && l.tem.every(v => typeof v === 'boolean')));
  assert.deepEqual(comparativo.linhas.find(l => l.recurso === 'Elementos em 3D').tem, [false, false, true]);
});

test('quemFaz com o texto aprovado e a cidade', () => {
  assert.deepEqual(quemFaz, {
    rotulo: 'Quem faz o seu site',
    nome: 'Nicolas',
    cargo: 'Alcavo, Belo Horizonte',
    texto: 'Sou eu quem conversa com você no WhatsApp e quem cria o seu site. Você não fala com atendente nem com robô.',
    itens: ['Você aprova tudo antes de ir ao ar', 'Domínio e hospedagem ficam no seu nome', 'Tudo combinado direto comigo, pelo WhatsApp'],
  });
});
