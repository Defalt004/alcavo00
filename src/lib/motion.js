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

// Divide o texto do título em palavras dentro de máscaras e numera as linhas visuais.
function splitLines(el) {
  const original = el.textContent;
  const words = original.trim().split(/\s+/);
  el.textContent = '';
  const nodes = words.map((word, i) => {
    const mask = document.createElement('span');
    mask.className = 'rv-w';
    const inner = document.createElement('span');
    inner.className = 'rv-wi';
    inner.textContent = word;
    mask.appendChild(inner);
    el.appendChild(mask);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    return mask;
  });
  let line = -1;
  let lastTop = null;
  nodes.forEach((n) => {
    if (lastTop === null || Math.abs(n.offsetTop - lastTop) > 2) {
      line += 1;
      lastTop = n.offsetTop;
    }
    n.style.setProperty('--rv-l', String(Math.min(line, 4)));
  });
  el.setAttribute('data-split', '');
  return () => {
    el.removeAttribute('data-split');
    el.textContent = original;
  };
}

// Revelação: títulos h2 sobem por linhas atrás de máscara; os demais entram em cascata escalonada
// pelo índice no grupo. Só na primeira vez. Retorna a limpeza.
export function reveal(root = document) {
  if (!motionAllowed()) return noop;
  const els = [...root.querySelectorAll('[data-reveal]')];
  const undo = [];
  els.forEach((el) => {
    if (el.tagName === 'H2') {
      undo.push(splitLines(el));
      return;
    }
    const group = el.parentElement
      ? [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal'))
      : [el];
    const i = Math.min(group.indexOf(el), 7);
    el.style.setProperty('--rv-d', `${i * 40}ms`);
    undo.push(() => el.style.removeProperty('--rv-d'));
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        // acima da tela (recarregou no meio da página) também conta como já visto
        if (en.isIntersecting || en.boundingClientRect.top < 0) {
          en.target.classList.add('is-revealed');
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  els.forEach((el) => io.observe(el));
  return () => {
    io.disconnect();
    els.forEach((el) => el.classList.remove('is-revealed'));
    undo.forEach((fn) => fn());
  };
}
