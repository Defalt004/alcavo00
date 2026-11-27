import { useEffect } from 'react';
import { scrollDistance, scrollDuration, scrollMode } from './deviceScroll';
import { detectEnv } from './useTier';

// Faz as capturas das demonstrações descerem dentro das molduras (só transform), devagar.
// Desce quando o aparelho aparece quase inteiro na tela e volta ao topo quando sai dela: rolar para cima
// recoloca tudo no começo. Nada desce sozinho ao carregar, porque o aparelho começa fora da tela.
const VOLTA_MS = 900;
const ENTRA = 0.6; // fração visível para começar a descer
const SAI = 0.1; // abaixo disso a captura volta ao topo

function imagens(card) {
  return card.querySelectorAll('img.device-rola');
}

function descer(card) {
  imagens(card).forEach((img) => {
    // Medido na hora: se a imagem ainda não carregou, a distância é 0 e nada se move.
    const d = scrollDistance(img.offsetHeight, img.parentElement.clientHeight);
    img.style.transitionDuration = `${scrollDuration(d)}ms`;
    img.style.transform = d > 0 ? `translate3d(0, ${-d}px, 0)` : '';
  });
}

function subir(card, imediato) {
  imagens(card).forEach((img) => {
    img.style.transitionDuration = imediato ? '0ms' : `${VOLTA_MS}ms`;
    img.style.transform = '';
  });
}

export default function useDeviceScroll(ref, tier) {
  useEffect(() => {
    const grade = ref.current;
    if (!grade) return undefined;
    const cards = [...grade.querySelectorAll('article.demo')];
    if (scrollMode(tier, detectEnv()) === 'parado') {
      cards.forEach((c) => subir(c, true));
      return undefined;
    }

    const aparelho = (card) => card.querySelector('.demo-aparelhos');
    const estado = new Map(cards.map((c) => [c, { razao: 0, descido: false }]));
    // Dentro da porta (leve) o aparelho entra encolhido e transparente enquanto ela abre: só conta com ele
    // em tamanho real.
    const pronto = (el) =>
      !el.closest('[data-inside-off]') && el.getBoundingClientRect().width >= 0.95 * el.offsetWidth;

    // Nada desce antes de a pessoa rolar a página com um gesto. A rolagem que o próprio site faz (abrir a
    // porta, restaurar a posição ao recarregar) não conta: ela também dispara o evento de rolagem.
    let rolou = false;
    let quadro = 0;
    const conferir = () => {
      quadro = 0;
      cards.forEach((card) => {
        const e = estado.get(card);
        if (!e.descido && rolou && e.razao >= ENTRA && pronto(aparelho(card))) {
          descer(card);
          e.descido = true;
        } else if (e.descido && e.razao < SAI) {
          subir(card, false);
          e.descido = false;
        }
      });
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(conferir);
    };

    const io = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((en) => {
          estado.get(en.target.closest('article.demo')).razao = en.intersectionRatio;
        });
        conferir();
      },
      { threshold: [0, SAI, ENTRA, 1] },
    );
    cards.forEach((c) => io.observe(aparelho(c)));
    const aoGesto = () => {
      rolou = true;
      agendar();
    };
    const GESTOS = ['wheel', 'touchmove', 'keydown', 'pointerdown'];
    GESTOS.forEach((g) => window.addEventListener(g, aoGesto, { passive: true }));
    window.addEventListener('scroll', agendar, { passive: true });

    // Largura muda (girar o aparelho, redimensionar): as molduras mudam de tamanho. Volta ao topo e, se o
    // aparelho ainda estiver na tela, desce de novo com o tamanho novo.
    let largura = window.innerWidth;
    const aoRedimensionar = () => {
      if (window.innerWidth === largura) return;
      largura = window.innerWidth;
      cards.forEach((c) => {
        estado.get(c).descido = false;
        subir(c, true);
      });
      agendar();
    };
    window.addEventListener('resize', aoRedimensionar);

    return () => {
      io.disconnect();
      GESTOS.forEach((g) => window.removeEventListener(g, aoGesto));
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', aoRedimensionar);
      cancelAnimationFrame(quadro);
      cards.forEach((c) => subir(c, true));
    };
  }, [ref, tier]);
}
