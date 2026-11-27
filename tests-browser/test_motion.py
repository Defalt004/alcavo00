"""Movimento global: revelação na rolagem, títulos por linha, microinterações e o que fica visível sem
movimento. Requer `npm run fresh`. Rodar: python -P tests-browser/test_motion.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # -P não inclui a pasta do script
from playwright.sync_api import sync_playwright
from helpers import ARGS, BASE, check, finish, page_at
CARTOES = True  # espelha MOSTRAR_CARTOES em src/sections/Precos.jsx

MOVIMENTO = {"reduced_motion": "no-preference"}  # o headless do Windows vem com animações desligadas
WA = r"^https://wa\.me/5531993326939\?text=.+"
TITULOS = {
    "potencial": "O que um site bem feito muda",
    "como-funciona": "Como funciona",
    "precos": "Escolha o site do tamanho do seu negócio",
    "duvidas": "Dúvidas comuns",
    "contato": "Vamos colocar seu negócio na tela de quem procura?",
}

# Opacidade efetiva: produto da opacidade do elemento e de todos os ancestrais.
OPACIDADE_JS = """(el) => { let o = 1; for (let n = el; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o; }"""

# Varredura: toda seção, título e link de WhatsApp com opacidade efetiva 1; os links com href válido.
VARRER_JS = (
    """(wa) => {
  const op = """
    + OPACIDADE_JS
    + """;
  const re = new RegExp(wa);
  const ruins = [];
  // A porta animada apaga o topo de propósito, e o WhatsApp flutuante some perto dos botões: fora.
  const portaAnimada = /completo|leve/.test(document.querySelector('#topo').dataset.tier || '');
  for (const el of document.querySelectorAll('section, h1, h2, h3, a[href*="wa.me"], [data-reveal]')) {
    if (el.matches('.whats-float') || (portaAnimada && el.closest('.door-stage'))) continue;
    const o = op(el);
    if (o < 0.99) ruins.push(el.tagName + '#' + (el.id || el.className) + ' op=' + o.toFixed(2));
  }
  const links = [...document.querySelectorAll('a[href*="wa.me"]')];
  for (const a of links) if (!re.test(a.getAttribute('href'))) ruins.push('href ' + a.getAttribute('href'));
  return { ruins, secoes: document.querySelectorAll('section').length, links: links.length,
           reveal: document.querySelectorAll('[data-reveal]').length };
}"""
)

# Todo [data-reveal] acima da tela ou dentro dela já foi revelado.
PENDENTES_NA_TELA_JS = """() => [...document.querySelectorAll('[data-reveal]')]
  .filter((el) => el.getBoundingClientRect().top < innerHeight && !el.classList.contains('is-revealed'))
  .map((el) => el.tagName + '.' + el.className)"""

# Os mesmos, com opacidade efetiva abaixo de 0,99 (pego antes de qualquer animação começar).
APAGADOS_NA_TELA_JS = (
    """() => { const op = """
    + OPACIDADE_JS
    + """; return [...document.querySelectorAll('[data-reveal]')]
  .filter((el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && op(el) < 0.99; })
  .map((el) => el.tagName + '.' + el.className); }"""
)

DOIS_QUADROS = "() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))"


def abrir(browser, largura, query="", **opcoes):
    context, page, errors = page_at(browser, largura, query, **opcoes)
    page.set_default_timeout(15000)
    return context, page, errors


def esperar_tier(page, tier):
    page.wait_for_function("(t) => document.querySelector('#topo').dataset.tier === t", arg=tier)
    page.wait_for_function("() => document.fonts.ready.then(() => true)")


def abrir_porta(page):
    page.wait_for_function("() => !!window.__door")
    page.evaluate("() => window.__door.goto(1)")
    page.wait_for_function("() => window.__door.progress > 0.999")


def rolar_ate(page, seletor, bloco="center"):
    page.evaluate("([s, b]) => document.querySelector(s).scrollIntoView({ block: b, behavior: 'instant' })", [seletor, bloco])
    page.wait_for_function(
        "(s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }",
        arg=seletor,
    )
    page.wait_for_function(DOIS_QUADROS)


def varrer_pagina(page):
    """Desce a página inteira em passos de meia tela, esperando dois quadros em cada um."""
    altura = page.evaluate("() => document.documentElement.scrollHeight")
    passo = page.evaluate("() => Math.round(innerHeight / 2)")
    for y in range(0, altura + passo, passo):
        page.evaluate("(y) => window.scrollTo(0, y)", y)
        page.wait_for_function(DOIS_QUADROS)


def conferir_varredura(page, nome):
    r = page.evaluate(VARRER_JS, WA)
    check(f"{nome}: 7 seções", r["secoes"] >= 7, str(r["secoes"]))
    check(f"{nome}: links de WhatsApp presentes", r["links"] >= 6, str(r["links"]))
    check(f"{nome}: tudo visível e hrefs válidos", not r["ruins"], str(r["ruins"][:6]))
    return r


def test_sem_js_tudo_visivel(browser):
    context = browser.new_context(viewport={"width": 390, "height": 844}, java_script_enabled=False, has_touch=True, is_mobile=True)
    page = context.new_page()
    page.goto(BASE, wait_until="load")
    r = conferir_varredura(page, "sem JS 390")
    check("sem JS: há elementos [data-reveal] (o teste vale)", r["reveal"] >= 10, str(r["reveal"]))
    check("sem JS: html sem data-motion", page.evaluate("() => !document.documentElement.hasAttribute('data-motion')"))
    context.close()


def test_estatico_tudo_visivel(browser):
    for largura in (390, 1440):
        context, page, errors = abrir(browser, largura, "?tier=estatico", **MOVIMENTO)
        esperar_tier(page, "estatico")
        check(f"estático {largura}: html sem data-motion", page.evaluate("() => !document.documentElement.hasAttribute('data-motion')"))
        varrer_pagina(page)
        r = conferir_varredura(page, f"estático {largura}")
        check(f"estático {largura}: há [data-reveal]", r["reveal"] >= 10, str(r["reveal"]))
        baixos = page.evaluate(
            "() => [...document.querySelectorAll('[data-reveal]')].filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.99).length"
        )
        check(f"estático {largura}: nenhum [data-reveal] com opacidade < 0,99", baixos == 0, str(baixos))
        check(f"estático {largura}: sem pageerror", not errors, str(errors))
        context.close()


def test_reduced_motion_sem_data_motion(browser):
    for query in ("", "?tier=completo"):
        context, page, errors = abrir(browser, 1440, query, reduced_motion="reduce")
        page.wait_for_function("() => !!document.querySelector('#topo').dataset.tier")
        page.wait_for_function(DOIS_QUADROS)
        nome = f"reduce {query or '(automático)'}"
        check(f"{nome}: html sem data-motion", page.evaluate("() => !document.documentElement.hasAttribute('data-motion')"))
        if query:
            abrir_porta(page)
        varrer_pagina(page)
        conferir_varredura(page, nome)
        # Botões sem deslocamento no hover com movimento reduzido.
        botao = page.locator("#contato .btn-primario")
        botao.scroll_into_view_if_needed()
        botao.hover()
        page.wait_for_function(DOIS_QUADROS)
        t = botao.evaluate("(b) => getComputedStyle(b).transform")
        check(f"{nome}: hover do botão sem transform", t == "none", t)
        context.close()


def test_reveal_completo(browser):
    context, page, errors = abrir(browser, 1440, "?tier=completo", **MOVIMENTO)
    esperar_tier(page, "completo")
    page.wait_for_function("() => document.documentElement.hasAttribute('data-motion')")
    abrir_porta(page)
    if CARTOES:
        cards = page.locator("#precos article.plano")
        check("completo: 3 cartões com data-reveal", page.locator("#precos article.plano[data-reveal]").count() == 3)
        antes = cards.evaluate_all("(cs) => cs.map((c) => [c.classList.contains('is-revealed'), getComputedStyle(c).opacity])")
        check("completo: cartões escondidos antes de chegar", all(not a[0] and float(a[1]) < 0.05 for a in antes), str(antes))
        rolar_ate(page, "#precos .planos", "center")
        page.wait_for_function("() => [...document.querySelectorAll('#precos article.plano')].every((c) => c.classList.contains('is-revealed'))")
        check("completo: cartões com is-revealed", True)
        atrasos = cards.evaluate_all("(cs) => cs.map((c) => getComputedStyle(c).animationDelay)")
        check("completo: cascata de 40 ms", atrasos == ["0s", "0.04s", "0.08s"], str(atrasos))
        page.wait_for_function("() => [...document.querySelectorAll('#precos article.plano')].every((c) => getComputedStyle(c).opacity === '1')")
        check("completo: cartões assentam opacos", True)
    # Título por linha: as palavras sobem atrás da máscara e assentam sem transform.
    rolar_ate(page, "#precos h2", "center")
    page.wait_for_function(
        "() => [...document.querySelectorAll('#precos h2 .rv-wi')].every((w) => getComputedStyle(w).transform === 'none' || getComputedStyle(w).transform === 'matrix(1, 0, 0, 1, 0, 0)')"
    )
    check("completo: palavras do título assentadas", True)
    check("completo: sem pageerror", not errors, str(errors))
    context.close()


def test_titulos_intactos(browser):
    """O título dividido continua texto selecionável, com o mesmo nome acessível, e o data-motion não mexe no layout."""
    context, page, errors = abrir(browser, 1440, "?tier=completo", **MOVIMENTO)
    esperar_tier(page, "completo")
    page.wait_for_function("() => document.documentElement.hasAttribute('data-motion')")
    for sid, titulo in TITULOS.items():
        h2 = page.locator(f"#{sid} h2")
        check(f"#{sid}: h2 com data-reveal", h2.get_attribute("data-reveal") is not None)
        check(f"#{sid}: texto intacto", " ".join(h2.text_content().split()) == titulo, h2.text_content())
        check(f"#{sid}: nome acessível igual", page.get_by_role("heading", name=titulo, exact=True).count() == 1)
        check(f"#{sid}: aria-labelledby aponta o título", page.locator(f"#{sid}").get_attribute("aria-labelledby") == h2.get_attribute("id"))
    sel = page.evaluate("() => getComputedStyle(document.querySelector('#precos h2 .rv-wi')).userSelect")
    check("título selecionável", sel != "none", sel)
    medir = """() => [...document.querySelectorAll('h2[data-reveal]')].map((h) => {
      const r = h.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height),
      ...[...h.querySelectorAll('.rv-w')].map((w) => Math.round(w.offsetTop))]; })"""
    com = page.evaluate(medir)
    page.evaluate("() => document.documentElement.removeAttribute('data-motion')")
    sem = page.evaluate(medir)
    page.evaluate("() => document.documentElement.setAttribute('data-motion', '')")
    check("data-motion não muda o layout dos títulos", com == sem, f"{com} != {sem}")
    folga = page.evaluate(
        """() => [...document.querySelectorAll('h2 .rv-w')].map((w) => {
          const c = getComputedStyle(w); return [parseFloat(c.paddingLeft), parseFloat(c.paddingRight)]; })"""
    )
    check("máscara .rv-w tem folga lateral (não corta a última letra)", len(folga) > 0 and all(l > 0 and r > 0 for l, r in folga), str(folga[:2]))
    check("títulos: sem pageerror", not errors, str(errors))
    context.close()


def test_salto_de_rolagem(browser):
    context, page, errors = abrir(browser, 1440, "?tier=completo", **MOVIMENTO)
    esperar_tier(page, "completo")
    page.wait_for_function("() => document.documentElement.hasAttribute('data-motion')")
    page.wait_for_function("() => !!window.__door")
    page.keyboard.press("End")
    page.wait_for_function("() => window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2")
    try:
        page.wait_for_function(f"() => ({PENDENTES_NA_TELA_JS})().length === 0", timeout=5000)
    except Exception:
        pass
    pend = page.evaluate(PENDENTES_NA_TELA_JS)
    check("End: tudo acima ou dentro da tela revelado", not pend, str(pend))
    acima = page.evaluate("() => [...document.querySelectorAll('[data-reveal]')].filter((el) => el.getBoundingClientRect().bottom < 0).length")
    check("End: há elementos acima da tela (o teste vale)", acima > 5, str(acima))

    # Recarregar no meio da página: o que já está na tela aparece sem piscar (opaco já no início).
    rolar_ate(page, "#como-funciona .passos", "center")
    page.wait_for_function(f"() => ({PENDENTES_NA_TELA_JS})().length === 0")
    page.reload(wait_until="load")
    page.wait_for_function("() => document.documentElement.hasAttribute('data-motion')")
    na_tela = page.evaluate("() => [...document.querySelectorAll('[data-reveal]')].filter((el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).length")
    apagados = page.evaluate(APAGADOS_NA_TELA_JS)
    check("recarregar: há [data-reveal] na tela (o teste vale)", na_tela > 0, str(na_tela))
    check("recarregar: nada na tela some ao ligar o movimento", not apagados, str(apagados))
    pend = page.evaluate(PENDENTES_NA_TELA_JS)
    check("recarregar: tudo acima ou dentro da tela revelado", not pend, str(pend))
    check("salto: sem pageerror", not errors, str(errors))
    context.close()


def test_selecao_automatica_com_sinais_limitados(browser):
    for nome, largura, toque, movimento, esperado in (
        ('desktop', 1440, False, 'no-preference', 'completo'),
        ('celular', 390, True, 'no-preference', 'leve'),
        ('celular deitado', 844, True, 'no-preference', 'leve'),
        ('desktop com movimento reduzido', 1440, False, 'reduce', 'estatico'),
        ('celular com movimento reduzido', 390, True, 'reduce', 'estatico'),
    ):
        altura = 390 if toque and largura > 700 else 844
        context = browser.new_context(viewport={'width': largura, 'height': altura},
                                      has_touch=toque, is_mobile=toque, reduced_motion=movimento)
        context.add_init_script('''
          Object.defineProperty(navigator, 'hardwareConcurrency', {get: () => 4});
          Object.defineProperty(navigator, 'deviceMemory', {get: () => 4});
        ''')
        page = context.new_page()
        page.goto(BASE, wait_until='load')
        page.wait_for_function("() => document.querySelector('#topo').dataset.tier")
        atual = page.locator('#topo').get_attribute('data-tier')
        check(f'{nome} com sinais 4/4: escolhe {esperado}', atual == esperado, f'escolheu {atual}')
        if atual == esperado == 'completo':
            page.evaluate('() => window.scrollTo(0, innerHeight * 0.8)')
            page.wait_for_function("() => Number(document.querySelector('#topo').dataset.doorProgress) > 0.2")
            check(f'{nome} sem parâmetro na URL: porta avança com a rolagem', page.locator('.pin-spacer').count() == 1)
            check(f'{nome}: Lenis ativo', page.locator('html.lenis').count() == 1)
        elif atual == esperado == 'leve':
            driver = page.locator('#topo').get_attribute('data-door-driver')
            check(f'{nome}: geometria delegada à rolagem CSS', driver == 'scroll-css', str(driver))
            check(f'{nome}: rolagem nativa sem seção presa', page.locator('.pin-spacer, html.lenis').count() == 0)
            check(f'{nome}: arco começa fechado', page.locator('.door-arch').evaluate(
                '(el) => Math.abs(el.getBoundingClientRect().width - el.offsetWidth) < 1'))
            fechado = page.locator('.door-arch').bounding_box()
            if largura < 700:
                botao = page.locator('.door-cta').bounding_box()
                check(f'{nome}: o arco começa abaixo do botão', fechado['y'] >= botao['y'] + botao['height'])
            # A seção fica fixa (220% da altura da tela) e a rolagem abre a porta.
            trava = page.evaluate('() => Math.round(innerHeight * 2.2)')
            page.evaluate('(d) => window.scrollTo(0, d * 0.3)', trava)
            page.wait_for_function('(d) => Math.abs(scrollY - d * 0.3) < 2', arg=trava)
            page.wait_for_function(DOIS_QUADROS)
            durante = page.locator('.door-arch').bounding_box()
            check(f'{nome}: arco inteiro cresce enquanto está na tela', durante['width'] > fechado['width'] * 1.05 and
                  durante['height'] >= fechado['height'] and durante['y'] < altura and durante['y'] + durante['height'] > 0,
                  f'{fechado} -> {durante}')
            check(f'{nome}: palco fixo no topo durante a abertura', abs(page.locator('.door-stage').bounding_box()['y']) < 1)
            page.evaluate('(d) => window.scrollTo(0, d * 0.6)', trava)
            page.wait_for_function('(d) => Math.abs(scrollY - d * 0.6) < 2', arg=trava)
            page.wait_for_function(DOIS_QUADROS)
            way = page.locator('.door-way')
            meio = way.bounding_box()['width']
            largo = page.locator('.door-arch').bounding_box()['width']
            check(f'{nome}: a passagem se abre com as demonstrações dentro do vão', 0 < meio < largura * 1.01 and largo > fechado['width'] * 1.3,
                  f'vão {meio:.0f}px, arco {largo:.0f}px (fechado {fechado["width"]:.0f}px)')
            page.evaluate('(d) => window.scrollTo(0, d)', trava)
            page.wait_for_function("() => document.querySelector('.door-way').getBoundingClientRect().width >= innerWidth")
            check(f'{nome}: arco abre com a rolagem', True)
            page.evaluate('(d) => window.scrollTo(0, d + 200)', trava)
            page.wait_for_function('(d) => Math.abs(scrollY - (d + 200)) < 2', arg=trava)
            page.wait_for_function(DOIS_QUADROS)
            check(f'{nome}: depois da trava a página segue com as demonstrações', page.evaluate(
                """() => {
                  const stage = document.querySelector('.door-stage').getBoundingClientRect();
                  const demos = document.querySelector('.door-inside').getBoundingClientRect();
                  return stage.top < 0 && Math.abs(stage.top - demos.top) < 1;
                }"""
            ))
        context.close()


def test_porta_sem_scroll_timeline(browser):
    context = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True,
                                  is_mobile=True, reduced_motion='no-preference')
    context.add_init_script("""(() => {
      const supports = CSS.supports.bind(CSS);
      CSS.supports = (...args) => !args[0].startsWith('animation-timeline') && supports(...args);
    })()""")
    page = context.new_page()
    page.goto(BASE, wait_until='load')
    esperar_tier(page, 'leve')
    check('sem scroll timeline: usa transição CSS', page.locator('#topo').get_attribute('data-door-driver') == 'transicao')
    fechado = page.locator('.door-way').bounding_box()['width']
    page.evaluate('() => window.scrollTo(0, innerHeight * 1.3)')
    page.wait_for_function("(w) => document.querySelector('.door-way').getBoundingClientRect().width > 1.5 * w", arg=fechado)
    check('sem scroll timeline: o vão abre, com rolagem nativa', page.locator('.pin-spacer, html.lenis').count() == 0)
    page.evaluate('() => window.scrollTo(0, 0)')
    page.wait_for_function("(w) => Math.abs(document.querySelector('.door-way').getBoundingClientRect().width - w) < 1", arg=fechado)
    check('sem scroll timeline: o vão fecha ao voltar ao topo', True)
    context.close()


def test_leve(browser):
    context, page, errors = abrir(browser, 390, "?tier=leve", **MOVIMENTO)
    esperar_tier(page, "leve")
    page.wait_for_function("() => document.documentElement.hasAttribute('data-motion')")
    abrir_porta(page)
    page.wait_for_function("() => getComputedStyle(document.querySelector('.door-inside')).opacity === '1'")
    check("leve: demonstrações opacas depois da porta", True)
    check("leve: demonstrações sem data-reveal (a porta já as revela)", page.locator("#demonstracoes [data-reveal]").count() == 0)
    if CARTOES:
        rolar_ate(page, "#precos .planos", "start")
        page.wait_for_function("() => document.querySelector('#precos article.plano').classList.contains('is-revealed')")
        check("leve: primeiro cartão revelado", True)
    varrer_pagina(page)
    page.wait_for_function(f"() => ({PENDENTES_NA_TELA_JS})().length === 0")
    page.wait_for_function(
        "() => [...document.querySelectorAll('[data-reveal]')].every((el) => getComputedStyle(el).opacity === '1')"
    )
    check("leve: depois de descer tudo, tudo opaco", True)
    check("leve: sem pageerror", not errors, str(errors))
    context.close()


def test_hover_botoes(browser):
    context, page, errors = abrir(browser, 1440, "?tier=estatico", **MOVIMENTO)
    esperar_tier(page, "estatico")
    botao = page.locator("#contato .btn-primario")
    botao.scroll_into_view_if_needed()
    check("botão principal com a seta", botao.locator(".btn-seta").count() == 1)
    botao.hover()
    page.wait_for_function(
        "() => { const b = document.querySelector('#contato .btn-primario'); return new DOMMatrix(getComputedStyle(b).transform).m42 === -2; }"
    )
    check("hover: botão sobe 2 px", True)
    page.wait_for_function(
        "() => new DOMMatrix(getComputedStyle(document.querySelector('#contato .btn-seta')).transform).m41 === 4"
    )
    check("hover: seta anda 4 px", True)
    context.close()

    # Toque (sem hover fino): nenhum deslocamento preso depois do toque.
    context, page, errors = abrir(browser, 390, "?tier=estatico", **MOVIMENTO)
    esperar_tier(page, "estatico")
    botao = page.locator("#contato .btn-primario")
    botao.scroll_into_view_if_needed()
    botao.hover()
    page.wait_for_function(DOIS_QUADROS)
    t = botao.evaluate("(b) => getComputedStyle(b).transform")
    check("toque: botão sem transform de hover", t == "none", t)
    context.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)
        for teste in (
            test_sem_js_tudo_visivel,
            test_estatico_tudo_visivel,
            test_reduced_motion_sem_data_motion,
            test_reveal_completo,
            test_titulos_intactos,
            test_salto_de_rolagem,
            test_leve,
            test_selecao_automatica_com_sinais_limitados,
            test_porta_sem_scroll_timeline,
            test_hover_botoes,
        ):
            try:
                teste(browser)
            except Exception as erro:
                check(f"{teste.__name__} terminou sem exceção", False, str(erro).splitlines()[0])
        browser.close()
    finish()
