import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from '../components/Header';
import Seta from '../components/Seta';
import { hero } from '../content';
import { contactHref } from '../lib/whatsapp';
import { doorState } from '../lib/door';
import { archTransform, doorway, insideFit } from '../lib/archZoom';
import { doorFrames, framesCss, INTERVALOS, SUBIDA, TRAVA } from '../lib/doorFrames';
import { forcedTier } from '../lib/useTier';
import { irParaElemento, irParaPosicao, keepScrollOnReload, scrollToImmediate } from '../lib/motion';

// Mudança só de altura até este limite (barra de endereço, teclado do celular) não mexe na porta.
const ALTURA_IGNORADA = 160;

// Caixa do arco em repouso, relativa ao palco. offset* ignora transform: não precisa desfazer o zoom.
// `frame` (a moldura do conteúdo) dá o tamanho da tela da porta quando o palco é mais alto que ela.
function restBox(arch, stage, frame = stage) {
  let x = 0;
  let y = 0;
  for (let el = arch; el && el !== stage; el = el.offsetParent) {
    x += el.offsetLeft;
    y += el.offsetTop;
  }
  return {
    rest: { x, y, w: arch.offsetWidth, h: arch.offsetHeight },
    view: { W: frame.offsetWidth, H: frame.offsetHeight },
  };
}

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

// Leve (toque): a mesma porta do completo, mas a rolagem nativa fica no comando. A seção é fixada por
// CSS (position: sticky, 220% da altura da tela) e, onde o navegador tem `animation-timeline`, ele
// anima arco, vão, texto e demonstrações junto com a rolagem a partir de amostras de doorState
// (lib/doorFrames.js): nenhum JavaScript por quadro. Sem isso, o scroll escolhe a amostra mais
// próxima e o CSS suaviza a troca com uma transição curta.
function setupLeve({ section, stage, arch, inside, progress, hook }) {
  const way = arch.firstElementChild;
  const frame = stage.querySelector('.door-frame');
  const hero = stage.querySelector('.door-hero');
  const header = stage.querySelector('.site-header');
  const conteudo = inside.querySelector('.demos-inner');
  const nativo = CSS.supports('animation-timeline: scroll(root block)') && CSS.supports('animation-range: 0px 100px');
  const diagnostico = Boolean(forcedTier()) || new URLSearchParams(location.search).has('diagnostico');
  if (!diagnostico) section.removeAttribute('data-door-progress');
  section.dataset.doorDriver = nativo ? 'scroll-css' : 'transicao';
  const estilo = document.createElement('style');
  estilo.dataset.portaQuadros = '';
  document.head.appendChild(estilo);
  let distancia = 1;
  let quadros = [];
  let quadroAtual = -1;

  const aplicar = (i) => {
    const q = quadros[i];
    arch.style.transform = q.arco.transform;
    arch.style.borderRadius = q.arco.raio;
    way.style.transform = q.vao.transform;
    way.style.borderRadius = q.vao.raio;
    hero.style.opacity = q.texto.opacidade;
    hero.style.transform = q.texto.transform;
    header.style.opacity = q.texto.opacidade;
    inside.style.opacity = q.dentro.opacidade;
    inside.style.transform = q.dentro.transform;
  };

  const update = () => {
    const p = Math.max(0, Math.min(window.scrollY / distancia, 1));
    if (p === progress.current) return;
    progress.current = p;
    // Porta toda aberta: o palco Tinta sai de cena de vez, para não aparecer entre os cartões em celular.
    stage.style.visibility = p >= 1 ? 'hidden' : '';
    const st = doorState(p);
    section.toggleAttribute('data-hero-off', st.heroText < 0.05);
    section.toggleAttribute('data-inside-off', st.inside < 0.05);
    if (diagnostico) section.dataset.doorProgress = String(p);
    if (!nativo) {
      const i = Math.round(p * INTERVALOS);
      if (i !== quadroAtual) {
        quadroAtual = i;
        aplicar(i);
      }
    }
  };

  const measure = () => {
    const { rest, view } = restBox(arch, stage, frame);
    rest.w = Math.max(1, rest.w);
    rest.h = Math.max(1, rest.h);
    distancia = Math.max(1, Math.round(view.H * TRAVA));
    quadros = doorFrames({ rest, view, contentW: (conteudo ?? inside).offsetWidth });
    section.style.setProperty('--porta-distancia', `${distancia}px`);
    estilo.textContent = framesCss(quadros);
    hook.resizes += 1;
    progress.current = -1;
    quadroAtual = -1;
    update();
  };
  measure();
  hook.start = () => 0;
  hook.end = () => distancia;
  hook.goto = (p) => scrollToImmediate(Math.round(p * distancia));
  const stopMemory = keepScrollOnReload();
  window.addEventListener('scroll', update, { passive: true });
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
  if (observer) [stage, frame, hero, arch].forEach((el) => observer.observe(el));
  else window.addEventListener('resize', measure);

  // Teclado (ou leitor de tela): foco no topo com a porta aberta volta ao começo; foco nas
  // demonstrações com a porta fechada abre a porta.
  const onFocus = (e) => {
    if (!e.target.matches?.(':focus-visible')) return;
    const p = progress.current;
    if (inside.contains(e.target) && p < 1) hook.goto(1);
    else if (stage.contains(e.target) && p > 0) hook.goto(0);
  };
  section.addEventListener('focusin', onFocus);

  return () => {
    observer?.disconnect();
    window.removeEventListener('scroll', update);
    if (!observer) window.removeEventListener('resize', measure);
    section.removeEventListener('focusin', onFocus);
    stopMemory();
    estilo.remove();
    stage.style.visibility = '';
    section.dataset.doorProgress = '1';
    delete section.dataset.doorDriver;
    section.style.removeProperty('--porta-distancia');
    section.removeAttribute('data-hero-off');
    section.removeAttribute('data-inside-off');
    [arch, way].forEach((el) => {
      el.style.transform = '';
      el.style.borderRadius = '';
    });
    [hero, header, inside].forEach((el) => {
      el.style.opacity = '';
      el.style.transform = '';
    });
  };
}

// `tier` nulo (ainda decidindo, ou sem JavaScript) e 'estatico': porta aberta pelo CSS, sem fixar.
export default function Door({ tier = null, children }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const archRef = useRef(null);
  const insideRef = useRef(null);
  const progress = useRef(1);
  const hookRef = useRef(null);

  // "Ver exemplos": com a porta animada, rola suave até ela abrir de todo (a porta abre no caminho);
  // sem ela (estático ou sem JavaScript), vai direto à seção pelo próprio link.
  const verExemplos = (e) => {
    const h = hookRef.current;
    if (h && (tier === 'completo' || tier === 'leve')) {
      e.preventDefault();
      if (progress.current < 1) irParaPosicao(h.end());
      else irParaElemento(document.getElementById('demonstracoes'));
      return;
    }
    const alvo = document.getElementById('demonstracoes');
    if (alvo) {
      e.preventDefault();
      irParaElemento(alvo);
    }
  };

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
    hookRef.current = hook;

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
      if (hookRef.current === hook) hookRef.current = null;
    };
  }, [tier]);

  return (
    <section ref={sectionRef} id="topo" className="door" data-tier={tier ?? undefined} data-door-progress="1">
      <div className="door-unit">
      <div className="door-pin">
        <div ref={stageRef} className="door-stage">
          <div className="door-frame">
            <Header />
            <div className="door-main">
              <div className="door-hero">
                <p className="door-rotulo">{hero.rotulo}</p>
                <h1>{hero.titulo}</h1>
                <p className="door-sub">{hero.subtitulo}</p>
                <div className="door-acoes">
                  <a className="btn btn-primario door-cta" href={contactHref(hero.placement)} data-contact={hero.placement} target="_blank" rel="noopener noreferrer">
                    {hero.botao}
                    <Seta />
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                  <a className="door-ver" href="#demonstracoes" onClick={verExemplos}>
                    {hero.verExemplos} <span aria-hidden="true">↓</span>
                  </a>
                </div>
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
      </div>
    </section>
  );
}
