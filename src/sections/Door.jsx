import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from '../components/Header';
import Seta from '../components/Seta';
import { hero } from '../content';
import { contactHref } from '../lib/whatsapp';
import { doorState } from '../lib/door';
import { archTransform, doorway, insideFit } from '../lib/archZoom';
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

// Subida final das demonstrações no 'completo', em fração da altura do palco (ver doorState.rise).
const SUBIDA = 0.22;

// Desenha a porta completa e encaixa as demonstrações no vão, por cima do palco fixo.
function painter(section, stage, arch, inside) {
  const way = arch.firstElementChild;
  const conteudo = inside.querySelector('.demos-inner');
  let geo = null;
  const measure = () => {
    geo = restBox(arch, stage);
    geo.contentW = (conteudo ?? inside).offsetWidth;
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
    const f = insideFit(doorway(geo.rest, t), geo.view, st, geo.contentW, SUBIDA * geo.view.H);
    inside.style.transform = `translate3d(${f.dx.toFixed(2)}px, ${f.dy.toFixed(2)}px, 0) scale(${f.k.toFixed(5)})`;
  };
  const clear = () => {
    ['--open', '--radius', '--hero-text', '--inside', '--rise'].forEach((v) => section.style.removeProperty(v));
    section.removeAttribute('data-hero-off');
    section.removeAttribute('data-inside-off');
    section.dataset.doorProgress = '1';
    arch.style.transform = '';
    way.style.transform = '';
    inside.style.transform = '';
  };
  return { measure, paint, clear };
}

// completo: a seção inteira (palco e, por cima dele, as demonstrações) fica fixa por 220% da altura
// da tela e a rolagem abre a porta. As demonstrações aparecem dentro do vão, encaixadas nele, crescem
// com ele e sobem acelerando até a trava soltar: a página segue rolando sem vão Creme nem tranco.
function setupCompleto({ section, stage, arch, inside, progress, hook }) {
  gsap.registerPlugin(ScrollTrigger);
  // O resize é tratado aqui embaixo (para guardar o progresso pelo layout antigo).
  // ATENÇÃO: ScrollTrigger.config é GLOBAL. O refresh automático no resize fica desligado para a
  // página inteira; só o Door refaz as medidas. Um ScrollTrigger futuro não pode contar com ele.
  ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
  const { measure, paint, clear } = painter(section, stage, arch, inside);
  // O ScrollTrigger começa em -0,001 px: no topo o progresso vem como 7e-7. Prende as pontas.
  const draw = (self) => {
    const p = self.progress < 1e-4 ? 0 : self.progress > 1 - 1e-4 ? 1 : self.progress;
    progress.current = p;
    paint(p);
  };
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: '+=220%',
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

// Os pontos da abertura correspondem aos keyframes em door.css.
const QUADROS_LEVES = [0, 8, 20, 38, 56, 72, 86, 94, 100];

// Leve: prepara a geometria no layout. Onde disponível, o navegador anima junto com a rolagem.
function setupLeve({ section, stage, arch, progress, hook }) {
  const way = arch.firstElementChild;
  const cta = stage.querySelector('.door-cta');
  const hero = cta.parentElement;
  const nativo = CSS.supports('animation-timeline: scroll(root block)') && CSS.supports('animation-range: 0px 100px');
  const diagnostico = Boolean(forcedTier()) || new URLSearchParams(location.search).has('diagnostico');
  if (!diagnostico) section.removeAttribute('data-door-progress');
  section.dataset.doorDriver = nativo ? 'scroll-css' : 'transicao';
  let distancia;
  let quadros;
  let quadroAtual;

  const update = () => {
    const p = Math.max(0, Math.min(window.scrollY / distancia, 1));
    if (p === progress.current) return;
    if ((progress.current >= 0.56) !== (p >= 0.56)) section.toggleAttribute('data-hero-off', p >= 0.56);
    progress.current = p;
    if (diagnostico) section.dataset.doorProgress = String(p);
    if (!nativo) {
      const quadro = quadros.find(item => item.progresso >= p);
      if (quadro === quadroAtual) return;
      quadroAtual = quadro;
      arch.style.transform = quadro.arco;
      way.style.transform = quadro.vao;
      hero.style.setProperty('--hero-text', quadro.texto);
    }
  };

  const measure = () => {
    const { rest, view } = restBox(arch, stage);
    rest.w = Math.max(1, rest.w);
    rest.h = Math.max(1, rest.h);
    distancia = Math.max(1, Math.round(view.H * 0.8));
    const topoBotao = cta.getBoundingClientRect().bottom - stage.getBoundingClientRect().top;
    const alturaSegura = Math.max(1, (rest.y + rest.h - topoBotao - 12) / rest.h);
    quadros = QUADROS_LEVES.map(pct => {
      const p = pct / 100;
      const abertura = 1 - (1 - p) ** 3;
      const t = archTransform(rest, view, abertura);
      const saida = Math.max(0, Math.min((p - 0.2) / 0.36, 1));
      const altura = Math.min(t.sy, alturaSegura + Math.max(0, t.sy - alturaSegura) * saida);
      // As bordas ficam visíveis até os cartões entrarem na janela.
      const aberturaVao = 0.225 * abertura + 0.775 * p ** 4;
      return {
        pct, progresso: p, texto: String(1 - saida),
        arco: `translate3d(${t.tx}px, ${t.ty}px, 0) scale3d(${t.sx}, ${altura}, 1)`,
        vao: `scale3d(${1 + (t.wayX - 1) * aberturaVao}, ${t.wayY}, 1)`,
      };
    });
    if (nativo) {
      section.style.setProperty('--porta-distancia', `${distancia}px`);
      for (const quadro of quadros) {
        arch.style.setProperty(`--porta-${quadro.pct}`, quadro.arco);
        way.style.setProperty(`--porta-${quadro.pct}`, quadro.vao);
      }
    }
    hook.resizes += 1;
    section.removeAttribute('data-hero-off');
    progress.current = -1;
    update();
  };
  measure();
  hook.goto = (p) => scrollToImmediate(Math.round(p * distancia));
  window.addEventListener('scroll', update, { passive: true });
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
  if (observer) {
    observer.observe(stage);
    observer.observe(hero);
    observer.observe(arch);
  } else window.addEventListener('resize', measure);
  return () => {
    observer?.disconnect();
    window.removeEventListener('scroll', update);
    if (!observer) window.removeEventListener('resize', measure);
    section.dataset.doorProgress = '1';
    delete section.dataset.doorDriver;
    section.style.removeProperty('--porta-distancia');
    section.removeAttribute('data-hero-off');
    hero.style.removeProperty('--hero-text');
    arch.style.transform = '';
    way.style.transform = '';
    for (const pct of QUADROS_LEVES) {
      arch.style.removeProperty(`--porta-${pct}`);
      way.style.removeProperty(`--porta-${pct}`);
    }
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
