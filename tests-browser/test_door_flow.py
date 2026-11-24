"""Porta sem vão vazio: da abertura até as demonstrações a tela nunca fica só com Creme.
Requer `npm run fresh`. Rodar: python -P tests-browser/test_door_flow.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # -P não inclui a pasta do script
from playwright.sync_api import sync_playwright
from helpers import ARGS, check, finish, page_at

MOVIMENTO = {"reduced_motion": "no-preference"}  # o headless do Windows vem com animações desligadas
TAMANHOS = ((1920, 920), (1440, 900), (1280, 600), (390, 844))
VAO_MAXIMO = 0.35  # maior faixa vazia aceita, em fração da altura da janela
PASSO = 0.1  # passo da varredura, em fração da altura da janela
DEPOIS = 1.5  # quanto a varredura segue depois da porta, em alturas da janela
# Até este --open a cena da porta (palco Tinta com o arco Âmbar crescendo) ainda está na tela e conta
# como conteúdo; daí em diante o arco já quase não tem moldura, a tela é Creme e só o conteúdo das
# demonstrações conta. É aí que estava o vão do relato (p 0,6 a 0,8 com 150%: Creme vazio em cima).
ARCO_CONTA_ATE = 0.9

# Maior faixa vertical vazia dentro da janela. Conteúdo: texto, botões, imagens e cards com
# opacidade efetiva de pelo menos 0,3, cortados pela janela. Entradas [data-reveal] contam como
# visíveis (elas aparecem ao entrar na tela; a varredura salta direto para cada posição). No
# estático o arco conta como imagem. No leve o palco conta enquanto o vão não vira uma tela Creme.
VAO = """(arcoLimite) => {
  const vh = innerHeight;
  const vw = innerWidth;
  const sel = '#topo .site-header-logo, #topo .site-header .btn, main h1, main h2, main h3, main p, main img, '
    + 'main .btn, main .demo, main li, main summary';
  const opacidade = (el) => {
    let o = 1;
    for (; el; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden') return 0;
      if (!el.hasAttribute('data-reveal')) o *= parseFloat(s.opacity);
    }
    return o;
  };
  const caixas = [];
  const somar = (r) => {
    const t = Math.max(0, r.top);
    const b = Math.min(vh, r.bottom);
    if (b - t > 1 && r.width > 1 && r.right > 0 && r.left < vw) caixas.push([t, b]);
  };
  for (const el of document.querySelectorAll(sel)) {
    if (el.closest('.sr-only') || opacidade(el) < 0.3) continue;
    somar(el.getBoundingClientRect());
  }
  const topo = document.querySelector('#topo');
  const tier = topo.dataset.tier;
  const aberto = parseFloat(getComputedStyle(topo).getPropertyValue('--open'));
  const stage = document.querySelector('.door-stage').getBoundingClientRect();
  const way = document.querySelector('.door-way').getBoundingClientRect();
  if (tier === 'estatico') somar(document.querySelector('.door-arch').getBoundingClientRect());
  else if ((tier === 'completo' && aberto < arcoLimite) || (tier === 'leve' && way.width < 0.9 * vw)) somar(stage);
  if (!caixas.length) return { vao: vh, fracao: 1, onde: 0 };
  caixas.sort((a, b) => a[0] - b[0]);
  let fim = 0;
  let vao = 0;
  let onde = 0;
  for (const [t, b] of caixas) {
    if (t - fim > vao) { vao = t - fim; onde = fim; }
    fim = Math.max(fim, b);
  }
  if (vh - fim > vao) { vao = vh - fim; onde = fim; }
  return { vao: Math.round(vao), fracao: vao / vh, onde: Math.round(onde) };
}"""

TITULO_NA_TELA = """() => {
  const h = document.querySelector('#demonstracoes h2');
  const r = h.getBoundingClientRect();
  let o = 1;
  for (let el = h; el; el = el.parentElement) o *= parseFloat(getComputedStyle(el).opacity);
  const card = document.querySelector('#demonstracoes .demo').getBoundingClientRect();
  return { ok: r.top >= 0 && r.bottom <= innerHeight && o > 0.9 && card.top < innerHeight - 80,
           topo: Math.round(r.top), card: Math.round(card.top), opacidade: o };
}"""

QUADRO = "() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))"

ABERTURA_COM_CONTEUDO = """() => {
  const topo = document.querySelector('#topo');
  const open = parseFloat(getComputedStyle(topo).getPropertyValue('--open'));
  if (open < 0.6 || open >= 0.9) return true;
  const inside = document.querySelector('.door-inside');
  if (Number(getComputedStyle(inside).opacity) < 0.45) return false;
  const way = document.querySelector('.door-way').getBoundingClientRect();
  const title = inside.querySelector('h2').getBoundingClientRect();
  return title.left >= way.left - 1 && title.right <= way.right + 1
    && title.top >= Math.max(0, way.top) && title.bottom <= Math.min(innerHeight, way.bottom);
}"""


def abrir(browser, largura, altura, query):
    context, page, errors = page_at(browser, largura, query, viewport={"width": largura, "height": altura}, **MOVIMENTO)
    page.set_default_timeout(15000)
    page.wait_for_function("() => document.querySelector('#topo').dataset.tier !== undefined")
    page.evaluate("() => document.fonts.ready.then(() => true)")
    return context, page, errors


def varrer_completo(browser, largura, altura):
    nome = f"completo {largura}x{altura}"
    context, page, errors = abrir(browser, largura, altura, "?tier=completo")
    page.wait_for_function("() => window.__door && document.querySelector('.pin-spacer') !== null")
    inicio, fim = page.evaluate("() => [window.__door.start, window.__door.end]")
    piores = []
    sem_conteudo = []
    s = inicio
    while s <= fim + DEPOIS * altura + 0.5:
        p = (s - inicio) / (fim - inicio)
        page.evaluate("(p) => window.__door.goto(p)", p)
        page.wait_for_function(
            "([y, p]) => (Math.abs(scrollY - y) < 2 || scrollY + innerHeight >= document.documentElement.scrollHeight - 2)"
            " && Math.abs(window.__door.progress - Math.min(1, p)) < 0.01",
            arg=[s, p],
        )
        page.wait_for_function(QUADRO)
        r = page.evaluate(VAO, ARCO_CONTA_ATE)
        if r["fracao"] > VAO_MAXIMO:
            piores.append(f"p={p:.2f} vão={r['vao']}px em y={r['onde']}")
        if not page.evaluate(ABERTURA_COM_CONTEUDO):
            sem_conteudo.append(f"p={p:.2f}")
        s += PASSO * altura
    check(f"{nome}: nenhuma faixa vazia maior que 35% da janela", not piores, "; ".join(piores))
    check(f"{nome}: título visível e dentro do arco enquanto o vão se alarga", not sem_conteudo, "; ".join(sem_conteudo))
    page.evaluate("() => window.__door.goto(1)")
    page.wait_for_function("() => window.__door.progress === 1")
    page.wait_for_function(QUADRO)
    t = page.evaluate(TITULO_NA_TELA)
    check(f"{nome}: no fim da porta o título das demonstrações e o primeiro card estão na tela", t["ok"], str(t))
    check(f"{nome}: sem pageerror", not errors, str(errors))
    context.close()


def varrer_sem_trava(browser, largura, altura, tier):
    nome = f"{tier} {largura}x{altura}"
    context, page, errors = abrir(browser, largura, altura, f"?tier={tier}")
    palco = page.evaluate("() => document.querySelector('.door-stage').offsetHeight")
    piores = []
    s = 0.0
    while s <= palco + DEPOIS * altura + 0.5:
        page.evaluate("(y) => window.scrollTo(0, y)", s)
        page.wait_for_function(
            "(y) => Math.abs(scrollY - y) < 2 || scrollY + innerHeight >= document.documentElement.scrollHeight - 2", arg=s
        )
        page.wait_for_function(QUADRO)
        r = page.evaluate(VAO, ARCO_CONTA_ATE)
        if r["fracao"] > VAO_MAXIMO:
            piores.append(f"y={s:.0f} vão={r['vao']}px em y={r['onde']}")
        s += PASSO * altura
    check(f"{nome}: nenhuma faixa vazia maior que 35% da janela", not piores, "; ".join(piores))
    check(f"{nome}: sem .pin-spacer", page.locator(".pin-spacer").count() == 0)
    check(f"{nome}: sem pageerror", not errors, str(errors))
    context.close()


# Leve com a seção fixa: enquanto o vão ainda é mais estreito que a tela e as demonstrações já
# aparecem, o título precisa estar dentro do vão (como no completo).
TITULO_NO_VAO = """() => {
  const inside = document.querySelector('.door-inside');
  if (Number(getComputedStyle(inside).opacity) < 0.45) return true;
  const way = document.querySelector('.door-way').getBoundingClientRect();
  if (way.width >= innerWidth * 0.98) return true;
  const title = inside.querySelector('h2').getBoundingClientRect();
  return title.left >= way.left - 1 && title.right <= way.right + 1
    && title.top >= Math.max(0, way.top) && title.bottom <= Math.min(innerHeight, way.bottom);
}"""


def varrer_leve_com_trava(browser, largura, altura):
    nome = f"leve {largura}x{altura}"
    context, page, errors = abrir(browser, largura, altura, "?tier=leve")
    page.wait_for_function("() => window.__door && window.__door.end > 0")
    fim = page.evaluate("() => window.__door.end")
    check(f"{nome}: palco fixo (sticky) durante toda a trava",
          page.evaluate("() => getComputedStyle(document.querySelector('.door-unit')).position") == "sticky")
    piores = []
    sem_conteudo = []
    s = 0.0
    while s <= fim + DEPOIS * altura + 0.5:
        page.evaluate("(y) => window.__door.goto(y)", min(1.0, s / fim))
        page.evaluate("(y) => window.scrollTo(0, y)", s)
        page.wait_for_function("(y) => Math.abs(scrollY - y) < 2 || scrollY + innerHeight >= document.documentElement.scrollHeight - 2", arg=s)
        page.wait_for_function(QUADRO)
        r = page.evaluate(VAO, ARCO_CONTA_ATE)
        if r["fracao"] > VAO_MAXIMO:
            piores.append(f"y={s:.0f} vão={r['vao']}px em y={r['onde']}")
        if not page.evaluate(TITULO_NO_VAO):
            sem_conteudo.append(f"y={s:.0f}")
        s += PASSO * altura
    check(f"{nome}: nenhuma faixa vazia maior que 35% da janela (com trava)", not piores, "; ".join(piores))
    check(f"{nome}: título dentro do vão enquanto ele se alarga", not sem_conteudo, "; ".join(sem_conteudo))
    page.evaluate("() => window.__door.goto(1)")
    page.wait_for_function("() => window.__door.progress === 1")
    page.wait_for_function(QUADRO)
    t = page.evaluate(TITULO_NA_TELA)
    check(f"{nome}: no fim da porta o título das demonstrações e o primeiro card estão na tela", t["ok"], str(t))
    check(f"{nome}: sem pageerror", not errors, str(errors))
    context.close()


def medir_saida_da_trava(browser, largura, altura):
    nome = f"completo {largura}x{altura}"
    context, page, _ = abrir(browser, largura, altura, "?tier=completo")
    page.wait_for_function("() => window.__door && document.querySelector('.pin-spacer') !== null")
    inicio, fim = page.evaluate("() => [window.__door.start, window.__door.end]")
    pontos = sorted(set([round(fim + i * 0.025 * altura) for i in range(-36, 13)] + [round(fim)]))
    amostras = []
    for s in pontos:
        page.evaluate("(p) => window.__door.goto(p)", (s - inicio) / (fim - inicio))
        page.wait_for_function("(y) => Math.abs(scrollY - y) < 1.5", arg=s)
        page.wait_for_function(QUADRO)
        amostras.append(page.evaluate("""() => [scrollY,
            document.querySelector('#demonstracoes h2').getBoundingClientRect().top,
            Number(document.querySelector('#topo').style.getPropertyValue('--open'))]"""))

    def velocidade(a, b):
        return (a[1] - b[1]) / (b[0] - a[0])

    antes, soltura, depois = [min(amostras, key=lambda a: abs(a[0] - y)) for y in (fim - 0.05 * altura, fim, fim + 0.05 * altura)]
    v_antes, v_depois = velocidade(antes, soltura), velocidade(soltura, depois)
    check(f"{nome}: velocidade na soltura muda no máximo 2x ({v_antes:.2f} → {v_depois:.2f})",
          0 < 0.5 * v_depois <= v_antes <= 2 * v_depois)
    trechos = [(amostras[i], amostras[i + 10]) for i in range(len(amostras) - 10)
               if amostras[i][2] >= 0.9 and amostras[i + 10][0] <= fim + 1]
    velocidades = [velocidade(a, b) for a, b in trechos]
    menor = min(velocidades, default=0)
    check(f"{nome}: demonstrações seguem avançando enquanto a porta termina de abrir (mínimo {menor:.2f})",
          menor >= 0.25, str([round(v, 3) for v in velocidades]))
    context.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)
        for largura, altura in TAMANHOS:
            for teste, args in ((varrer_completo, ()), (varrer_sem_trava, ("estatico",)),
                                (varrer_leve_com_trava, ()), (medir_saida_da_trava, ())):
                try:
                    teste(browser, largura, altura, *args)
                except Exception as erro:  # um teste que estoura conta como falha e não derruba os outros
                    check(f"{teste.__name__} {largura}x{altura} terminou sem exceção", False, str(erro).splitlines()[0])
        browser.close()
    finish()
