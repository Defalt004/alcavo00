/*
 * Movimento global da Alcavo (adaptado do Site04). Só `transform` e `opacity` são animados no DOM.
 * Com movimento reduzido nada disto roda e tudo fica visível.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Movimento só roda sem prefers-reduced-motion e com IntersectionObserver disponível.
export const motionAllowed = () =>
  typeof window !== 'undefined' && !reduceMotion() && 'IntersectionObserver' in window;

let activeLenis = null;

// Move a rolagem na hora. Com Lenis ativo precisa passar por ele: ele guarda a posição própria e
// reaplicaria a antiga por cima de um window.scrollTo nativo. O resize() atualiza o limite de
// rolagem do Lenis (ele mede com atraso, e a trava da porta muda a altura da página).
export function scrollToImmediate(y) {
  if (activeLenis) {
    activeLenis.resize();
    activeLenis.scrollTo(y, { immediate: true, force: true });
  }
  else window.scrollTo(0, y);
}

// Sobe (ou desce) até um elemento, suave, passando pelo Lenis quando ele existe. Com movimento reduzido
// (ou sem Lenis) o salto é direto. Usado pelos links que levam às demonstrações.
export function irParaElemento(el) {
  const suave = motionAllowed();
  if (activeLenis) {
    activeLenis.resize();
    activeLenis.scrollTo(el, { offset: -24, duration: 1.2, immediate: !suave, force: true });
  } else {
    el.scrollIntoView({ block: 'start', behavior: suave ? 'smooth' : 'auto' });
  }
}

// Rola suave até uma posição da página (ex.: o fim da porta). Mesmo cuidado do irParaElemento.
export function irParaPosicao(y) {
  const suave = motionAllowed();
  if (activeLenis) {
    activeLenis.resize();
    activeLenis.scrollTo(y, { duration: 1.6, immediate: !suave, force: true });
  } else {
    window.scrollTo({ top: y, behavior: suave ? 'smooth' : 'auto' });
  }
}

// A trava da porta só existe depois do JavaScript, então o navegador não consegue devolver a
// rolagem ao recarregar ou voltar (a página ainda é curta). Guarda a posição ao sair e a devolve
// aqui, depois que a trava existe. Retorna a limpeza.
const SCROLL_KEY = 'alcavo:rolagem';
export function keepScrollOnReload() {
  const anterior = history.scrollRestoration;
  history.scrollRestoration = 'manual';
  const salvar = () => {
    try {
      sessionStorage.setItem(SCROLL_KEY, `${location.pathname}|${Math.round(window.scrollY)}`);
    } catch (e) {
      /* sem sessionStorage: começa do topo */
    }
  };
  window.addEventListener('pagehide', salvar);
  const nav = performance.getEntriesByType?.('navigation')[0];
  if (nav && (nav.type === 'reload' || nav.type === 'back_forward')) {
    let salvo = null;
    try {
      salvo = sessionStorage.getItem(SCROLL_KEY);
    } catch (e) {
      salvo = null;
    }
    const [caminho, y] = (salvo || '').split('|');
    if (caminho === location.pathname && Number(y) > 0) {
      ScrollTrigger.refresh();
      scrollToImmediate(Number(y));
    }
  }
  return () => {
    window.removeEventListener('pagehide', salvar);
    history.scrollRestoration = anterior;
  };
}

// Rolagem suave ligada ao ScrollTrigger. Com movimento reduzido não faz nada.
export function startLenis() {
  gsap.registerPlugin(ScrollTrigger);
  if (reduceMotion()) return { destroy() {} };
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  activeLenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  // A trava da porta muda a altura da página: o Lenis precisa do novo limite de rolagem.
  const resize = () => lenis.resize();
  ScrollTrigger.addEventListener('refresh', resize);
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return {
    destroy() {
      gsap.ticker.remove(tick);
      ScrollTrigger.removeEventListener('refresh', resize);
      if (activeLenis === lenis) activeLenis = null;
      lenis.destroy();
    },
  };
}

const noop = () => {};

// Revelação: o atraso da cascata (40 ms por passo, no máximo 7) vem da posição entre os irmãos que
// também têm data-reveal. Títulos (data-reveal="linhas") não entram: neles quem sobe são as palavras.
function setStagger(el) {
  const irmaos = el.parentElement
    ? [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal') && c.dataset.reveal !== 'linhas')
    : [el];
  el.style.setProperty('--rv-d', `${Math.min(Math.max(irmaos.indexOf(el), 0), 7) * 40}ms`);
}

// Títulos: numera a linha visual de cada palavra (--rv-l, até 4) na hora de revelar, com o layout
// final. Só mexe no style das máscaras; o texto e os filhos são do React (components/Titulo.jsx).
function numberLines(h) {
  let linha = -1;
  let topo = null;
  h.querySelectorAll('.rv-w').forEach((w) => {
    if (topo === null || Math.abs(w.offsetTop - topo) > 2) {
      linha += 1;
      topo = w.offsetTop;
    }
    w.style.setProperty('--rv-l', String(Math.min(linha, 4)));
  });
}

// Liga o movimento global da página (motion.css). Só com movimento permitido e fora do 'estatico';
// sem isso nem o <html data-motion> existe e tudo fica visível. Cada [data-reveal] entra uma vez.
// - O que já está na tela ou acima dela ao ligar aparece na hora, sem animar (sem piscar ao
//   recarregar no meio da página). Chamar depois que a porta devolveu a rolagem.
// - O IntersectionObserver revela o que entra na tela; um salto de rolagem (End, âncora) pode levar
//   um elemento de baixo para cima da tela sem nunca cruzá-la, então, quando a rolagem para, tudo o
//   que ficou acima ou dentro da tela é revelado.
// Retorna a limpeza (desfaz tudo; seguro para a montagem dupla do StrictMode).
export function initMotion(tier) {
  if (!tier || tier === 'estatico' || !motionAllowed()) return noop;
  const html = document.documentElement;
  const els = [...document.querySelectorAll('[data-reveal]')];
  const pendentes = new Set(els);
  let io = null;

  const mostrar = (el, instantaneo) => {
    if (!pendentes.delete(el)) return;
    io?.unobserve(el);
    if (el.dataset.reveal === 'linhas') numberLines(el);
    if (instantaneo) el.classList.add('rv-instant');
    el.classList.add('is-revealed');
  };

  els.forEach((el) => {
    if (el.dataset.reveal !== 'linhas') setStagger(el);
    if (el.getBoundingClientRect().top < window.innerHeight) mostrar(el, true);
  });
  html.setAttribute('data-motion', '');

  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) mostrar(en.target, false);
        else if (en.boundingClientRect.bottom < 0) mostrar(en.target, true);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  pendentes.forEach((el) => io.observe(el));

  let parado = 0;
  const assentar = () => {
    parado = 0;
    pendentes.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0) mostrar(el, true);
      else if (r.top < window.innerHeight) mostrar(el, false);
    });
  };
  const onScroll = () => {
    clearTimeout(parado);
    parado = setTimeout(assentar, 150);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  return () => {
    clearTimeout(parado);
    window.removeEventListener('scroll', onScroll);
    io.disconnect();
    html.removeAttribute('data-motion');
    els.forEach((el) => {
      el.classList.remove('is-revealed', 'rv-instant');
      el.style.removeProperty('--rv-d');
      el.querySelectorAll('.rv-w').forEach((w) => w.style.removeProperty('--rv-l'));
    });
  };
}
