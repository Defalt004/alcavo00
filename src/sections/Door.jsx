import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from '../components/Header';
import Seta from '../components/Seta';
import { hero } from '../content';
import { contactHref } from '../lib/whatsapp';
import { doorState } from '../lib/door';
import { archTransform } from '../lib/archZoom';
import { forcedTier } from '../lib/useTier';
import { keepScrollOnReload, scrollToImmediate } from '../lib/motion';

// Mudança só de altura até este limite (barra de endereço, teclado do celular) não mexe na porta.
const ALTURA_IGNORADA = 160;

// Caixa do arco em repouso, relativa ao palco. offset* ignora transform: não precisa desfazer o zoom.
function restBox(arch, stage) {
  let x = 0;
  let y = 0;
  for (let el = arch; el && el !== stage; el = el.offsetParent) {
    x += el.offsetLeft;
    y += el.offsetTop;
  }
  return {
    rest: { x, y, w: arch.offsetWidth, h: arch.offsetHeight },
    view: { W: stage.offsetWidth, H: stage.offsetHeight },
  };
}

// Desenha o estado da porta: variáveis CSS na seção e o zoom do arco.
function painter(section, stage, arch) {
  const way = arch.firstElementChild;
  let geo = null;
  const measure = () => {
    geo = restBox(arch, stage);
  };
  const paint = (p) => {
    const st = doorState(p);
    section.style.setProperty('--open', st.open.toFixed(4));
    section.style.setProperty('--radius', st.radius.toFixed(4));
    section.style.setProperty('--hero-text', st.heroText.toFixed(4));
    section.style.setProperty('--inside', st.inside.toFixed(4));
    section.style.setProperty('--rise', st.rise.toFixed(4));
    section.dataset.doorProgress = p.toFixed(4);
    section.toggleAttribute('data-hero-off', st.heroText < 0.05);
    section.toggleAttribute('data-inside-off', st.inside < 0.05);
    if (!geo) measure();
    const t = archTransform(geo.rest, geo.view, st.open);
    arch.style.transform = `translate(${t.tx.toFixed(2)}px, ${t.ty.toFixed(2)}px) scale(${t.sx.toFixed(5)}, ${t.sy.toFixed(5)})`;
    way.style.transform = `scale(${t.wayX.toFixed(5)}, ${t.wayY.toFixed(5)})`;
  };
  const clear = () => {
    ['--open', '--radius', '--hero-text', '--inside', '--rise'].forEach((v) => section.style.removeProperty(v));
    section.removeAttribute('data-hero-off');
    section.removeAttribute('data-inside-off');
    section.dataset.doorProgress = '1';
    arch.style.transform = '';
    way.style.transform = '';
  };
  return { measure, paint, clear };
}

// completo: a seção inteira (palco e, por cima dele, as demonstrações) fica fixa por 240% da altura
// da tela e a rolagem abre a porta. As demonstrações aparecem no lugar, dentro do vão, e a trava
// solta com elas já na tela: a página segue rolando sem vão Creme.
function setupCompleto({ section, stage, arch, inside, progress, hook }) {
  gsap.registerPlugin(ScrollTrigger);
  // O resize é tratado aqui embaixo (para guardar o progresso pelo layout antigo).
  // ATENÇÃO: ScrollTrigger.config é GLOBAL. O refresh automático no resize fica desligado para a
  // página inteira; só o Door refaz as medidas. Um ScrollTrigger futuro não pode contar com ele.
  ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
  const { measure, paint, clear } = painter(section, stage, arch);
  // O ScrollTrigger começa em -0,001 px: no topo o progresso vem como 7e-7. Prende as pontas.
  const draw = (self) => {
    const p = self.progress < 1e-4 ? 0 : self.progress > 1 - 1e-4 ? 1 : self.progress;
    progress.current = p;
    paint(p);
  };
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: '+=240%',
    pin: true,
    scrub: true,
    onUpdate: draw,
    onRefresh: (self) => {
      measure();
      draw(self);
    },
  });
  measure();
  draw(trigger);

  hook.start = () => trigger.start;
  hook.end = () => trigger.end;
  hook.goto = (p) => scrollToImmediate(trigger.start + p * (trigger.end - trigger.start));
  const stopMemory = keepScrollOnReload();

  // Girar a tela ou mudar a largura refaz as medidas; o progresso dentro da porta é guardado pelo
  // layout antigo (o evento chega depois do novo, mas o ScrollTrigger ainda tem as medidas antigas)
  // e reaplicado. Mudança só de altura até ALTURA_IGNORADA não mexe em nada.
  let lastW = window.innerWidth;
  let lastH = window.innerHeight;
  let pending = 0;
  let snapshot = null;
  const onResize = () => {
    if (!pending) {
      const p = progress.current;
      snapshot = p > 0 && p < 1 ? p : null;
    }
    clearTimeout(pending);
    pending = setTimeout(() => {
      pending = 0;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w !== lastW || Math.abs(h - lastH) > ALTURA_IGNORADA) {
        lastW = w;
        lastH = h;
        ScrollTrigger.refresh();
        if (snapshot !== null) hook.goto(snapshot);
      }
      requestAnimationFrame(() => {
        ScrollTrigger.update();
        hook.resizes += 1;
      });
    }, 200);
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  // Teclado: foco no texto do topo com a porta aberta volta ao começo; foco nas demonstrações com a
  // porta fechada abre a porta. Clique de mouse não move nada (só :focus-visible).
  const onFocus = (e) => {
    if (!e.target.matches?.(':focus-visible')) return;
    const p = progress.current;
    if (inside.contains(e.target) && p < 1) hook.goto(1);
    else if (stage.contains(e.target) && p > 0) hook.goto(0);
  };
  section.addEventListener('focusin', onFocus);

  return () => {
    clearTimeout(pending);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onResize);
    section.removeEventListener('focusin', onFocus);
    stopMemory();
    trigger.kill(true);
    clear();
  };
}

// leve: sem fixar. Quando o topo sai 40% da tela, a porta abre com transição CSS (door.css).
function setupLeve({ section, stage, arch, progress, hook }) {
  const { measure, paint, clear } = painter(section, stage, arch);
  let raf = 0;
  const update = () => {
    raf = 0;
    const p = stage.getBoundingClientRect().top < -0.4 * window.innerHeight ? 1 : 0;
    if (p !== progress.current) {
      progress.current = p;
      paint(p);
    }
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  const onResize = () => {
    measure();
    paint(progress.current);
    hook.resizes += 1;
    onScroll();
  };
  progress.current = 0;
  measure();
  paint(0);
  update();
  hook.goto = (p) => scrollToImmediate(p >= 1 ? stage.offsetHeight * 0.5 : 0);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    clear();
  };
}

// `tier` nulo (ainda decidindo, ou sem JavaScript) e 'estatico': porta aberta pelo CSS, sem fixar.
export default function Door({ tier = null, children }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const archRef = useRef(null);
  const insideRef = useRef(null);
  const progress = useRef(1);

  useLayoutEffect(() => {
    if (!tier) return undefined;
    const hook = {
      get progress() {
        return progress.current;
      },
      resizes: 0,
      start: () => 0,
      end: () => 0,
      goto: () => {},
    };
    const exposed = {
      get progress() {
        return hook.progress;
      },
      get start() {
        return hook.start();
      },
      get end() {
        return hook.end();
      },
      get resizes() {
        return hook.resizes;
      },
      goto: (p) => hook.goto(p),
    };
    if (forcedTier()) window.__door = exposed;

    const ctx = {
      section: sectionRef.current,
      stage: stageRef.current,
      arch: archRef.current,
      inside: insideRef.current,
      progress,
      hook,
    };
    let stop = () => {};
    if (tier === 'completo') stop = setupCompleto(ctx);
    else if (tier === 'leve') stop = setupLeve(ctx);
    else progress.current = 1;

    return () => {
      stop();
      progress.current = 1;
      if (window.__door === exposed) delete window.__door;
    };
  }, [tier]);

  return (
    <section ref={sectionRef} id="topo" className="door" data-tier={tier ?? undefined} data-door-progress="1">
      <div className="door-pin">
        <div ref={stageRef} className="door-stage">
          <div className="door-frame">
            <Header />
            <div className="door-main">
              <div className="door-hero">
                <p className="door-rotulo">{hero.rotulo}</p>
                <h1>{hero.titulo}</h1>
                <p className="door-sub">{hero.subtitulo}</p>
                <a className="btn btn-primario door-cta" href={contactHref(hero.placement)} data-contact={hero.placement} target="_blank" rel="noopener noreferrer">
                  {hero.botao}
                  <Seta />
                </a>
              </div>
              <div className="door-slot">
                <div ref={archRef} className="door-arch" aria-hidden="true">
                  <div className="door-way" />
                </div>
              </div>
            </div>
            <p className="door-hint" aria-hidden="true">
              <span className="door-hint-line" />
              Role para abrir a porta
            </p>
          </div>
        </div>
      </div>
      <div ref={insideRef} className="door-inside">
        {children}
      </div>
    </section>
  );
}
