"""Topo e porta. Requer `npm run fresh`. Rodar: python -P tests-browser/test_door.py"""
import json
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # -P não inclui a pasta do script
from playwright.sync_api import sync_playwright
from helpers import ARGS, check, finish, page_at

MOVIMENTO = {"reduced_motion": "no-preference"}  # o headless do Windows vem com animações desligadas

# Opacidade efetiva: produto da opacidade do elemento e de todos os ancestrais.
OPACIDADE = """(sel) => {
  let el = document.querySelector(sel);
  if (!el) return -1;
  let o = 1;
  for (; el; el = el.parentElement) o *= parseFloat(getComputedStyle(el).opacity);
  return o;
}"""

# Parte do elemento que está dentro da janela (0 a 1 da altura da janela).
NA_TELA = """(sel) => {
  const r = document.querySelector(sel).getBoundingClientRect();
  const visivel = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
  return r.width > 0 && visivel > 0 ? visivel / Math.min(r.height, innerHeight) : 0;
}"""


def door_state(p):
    """Compara o desenho no navegador com a função que embasa os testes de lógica."""
    js = "import { doorState } from './src/lib/door.js'; console.log(JSON.stringify(doorState(process.argv[1])));"
    return json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", js, str(p)], cwd=Path(__file__).resolve().parents[1], text=True,
    ))


def abrir(browser, largura, query="", **opcoes):
    context, page, errors = page_at(browser, largura, query, **opcoes)
    page.set_default_timeout(15000)
    return context, page, errors


def abrir_completo(browser, largura, **opcoes):
    context, page, errors = abrir(browser, largura, "?tier=completo", **{**MOVIMENTO, **opcoes})
    esperar_porta(page)
    return context, page, errors


def esperar_porta(page):
    page.wait_for_function("() => window.__door && document.querySelector('.pin-spacer') !== null")
    page.wait_for_function("() => document.querySelector('#topo').dataset.doorProgress !== undefined")


def progresso(page):
    return page.evaluate("() => window.__door.progress")


def ir_para(page, p):
    page.evaluate("(p) => window.__door.goto(p)", p)
    page.wait_for_function("(p) => Math.abs(window.__door.progress - p) < 0.02", arg=p)


def consistente(page, nome):
    """Texto do topo e demonstrações nunca aparecem juntos, e as variáveis batem com doorState(progresso)."""
    p = progresso(page)
    h1 = page.evaluate(OPACIDADE, "#topo h1")
    dentro = page.evaluate(OPACIDADE, "#demonstracoes")
    vars_css = page.evaluate(
        """() => { const s = getComputedStyle(document.querySelector('#topo'));
                   return ['--open', '--radius', '--hero-text', '--inside', '--rise'].map((v) => parseFloat(s.getPropertyValue(v))); }"""
    )
    esperado = door_state(p)
    bate = all(abs(a - esperado[chave]) < 0.01 for a, chave in zip(
        vars_css, ("open", "radius", "heroText", "inside", "rise"), strict=True,
    ))
    check(f"{nome}: variáveis = doorState({p:.3f})", bate, f"css={vars_css} esperado={esperado}")
    if h1 > 0.05:
        check(f"{nome}: com o H1 visível, demonstrações apagadas", dentro < 0.05, f"h1={h1:.2f} dentro={dentro:.2f}")
    if dentro > 0.95:
        check(f"{nome}: com as demonstrações visíveis, H1 apagado", h1 < 0.05, f"h1={h1:.2f} dentro={dentro:.2f}")
    return p, h1, dentro


def rolar_ate(page, condicao, delta, passos=60):
    page.mouse.move(700, 450)
    for _ in range(passos):
        if page.evaluate(condicao):
            break
        page.mouse.wheel(0, delta)
        page.wait_for_function("() => new Promise((r) => requestAnimationFrame(() => r(true)))")
    page.wait_for_function(condicao)


def test_completo_abre_e_volta(browser):
    context, page, errors = abrir_completo(browser, 1440)
    rolar_ate(page, "() => window.__door.progress >= 0.99", 250)
    check("completo: rolar abre a porta até o fim", progresso(page) >= 0.99, str(progresso(page)))
    page.wait_for_function(f"() => ({NA_TELA})('#demonstracoes') > 0.3")
    check("completo: demonstrações na tela e opacas", page.evaluate(OPACIDADE, "#demonstracoes") > 0.95)
    rolar_ate(page, "() => window.__door.progress <= 0.01", -250)
    check("completo: subir fecha a porta", progresso(page) <= 0.01, str(progresso(page)))
    check("completo: H1 de volta (opacidade > 0,9)", page.evaluate(OPACIDADE, "#topo h1") > 0.9)
    check("completo: sem pageerror", not errors, str(errors))
    context.close()


def checar_estatico(page, nome, errors):
    page.wait_for_function("() => document.querySelector('#topo').dataset.tier === 'estatico'")
    check(f"{nome}: H1 visível", page.evaluate(OPACIDADE, "#topo h1") > 0.9 and page.evaluate(NA_TELA, "#topo h1") > 0.9)
    check(f"{nome}: demonstrações opacas", page.evaluate(OPACIDADE, "#demonstracoes") > 0.95)
    page.locator("#demonstracoes").scroll_into_view_if_needed()
    page.wait_for_function(f"() => ({NA_TELA})('#demonstracoes') > 0.3")
    check(f"{nome}: demonstrações visíveis na tela", page.locator("#demonstracoes").is_visible())
    check(f"{nome}: sem .pin-spacer", page.locator(".pin-spacer").count() == 0)
    check(f"{nome}: __door.progress = 1", page.evaluate("() => window.__door ? window.__door.progress : 1") == 1)
    check(f"{nome}: sem pageerror", not errors, str(errors))


def test_estatico_sem_pin(browser):
    context, page, errors = abrir(browser, 390, "?tier=estatico")
    checar_estatico(page, "estático 390", errors)
    context.close()


def test_reduced_motion_vira_estatico(browser):
    context, page, errors = abrir(browser, 1440, "", reduced_motion="reduce")
    checar_estatico(page, "movimento reduzido 1440", errors)
    context.close()


def tecla(page, nome):
    """Aperta a tecla e espera a rolagem suave do Chrome terminar (evento scrollend). Sem isso, uma
    tecla apertada durante a animação da anterior é ignorada pelo próprio navegador."""
    page.evaluate("() => { window.__fimRolagem = false; addEventListener('scrollend', () => { window.__fimRolagem = true; }, { once: true }); }")
    page.keyboard.press(nome)
    page.wait_for_function("() => window.__fimRolagem")


def test_salto_end_e_recarregar(browser):
    context, page, errors = abrir_completo(browser, 1440)
    tecla(page, "End")
    page.wait_for_function("() => window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2")
    page.wait_for_function("() => window.__door.progress === 1")
    p, h1, dentro = consistente(page, "End")
    check("End: demonstrações visíveis", dentro > 0.95, f"{dentro:.2f}")

    tecla(page, "Home")
    page.wait_for_function("() => window.scrollY === 0 && window.__door.progress === 0")
    p, h1, dentro = consistente(page, "Home")
    check("Home: H1 visível", h1 > 0.9, f"{h1:.2f}")

    ir_para(page, 0.4)
    page.reload(wait_until="load")
    esperar_porta(page)
    page.wait_for_function(
        """() => { const d = window.__door; const p = Math.min(1, Math.max(0, (scrollY - d.start) / (d.end - d.start)));
                   return Math.abs(p - d.progress) < 0.01; }"""
    )
    p, h1, dentro = consistente(page, "recarregar a 40%")
    check("recarregar a 40%: volta ao mesmo ponto da porta", 0.38 <= p <= 0.42, f"{p:.3f}")
    ir_para(page, 0.9)
    page.reload(wait_until="load")
    esperar_porta(page)
    page.wait_for_function("() => window.__door.progress > 0.85")
    p, h1, dentro = consistente(page, "recarregar a 90%")
    check("recarregar a 90%: demonstrações visíveis, sem o texto do topo", dentro > 0.95 and h1 < 0.05, f"h1={h1:.2f} dentro={dentro:.2f}")
    check("salto: sem pageerror", not errors, str(errors))
    context.close()


def contar_resize(page):
    return page.evaluate("() => window.__door.resizes")


def redimensionar(page, largura, altura):
    antes = contar_resize(page)
    page.set_viewport_size({"width": largura, "height": altura})
    page.wait_for_function("(n) => window.__door.resizes > n", arg=antes)


def test_resize_so_altura_nao_pula(browser):
    context, page, errors = abrir_completo(browser, 390, viewport={"width": 390, "height": 844})
    ir_para(page, 0.5)
    redimensionar(page, 390, 700)
    check("altura 844→700: progresso fica perto de 0,5", 0.4 <= progresso(page) <= 0.6, str(progresso(page)))
    redimensionar(page, 390, 844)
    check("altura 700→844: progresso fica perto de 0,5", 0.4 <= progresso(page) <= 0.6, str(progresso(page)))
    consistente(page, "depois da mudança de altura")
    check("altura: sem pageerror", not errors, str(errors))
    context.close()


def test_giro_preserva_progresso(browser):
    context, page, errors = abrir_completo(browser, 390, viewport={"width": 390, "height": 844})
    ir_para(page, 0.5)
    redimensionar(page, 844, 390)
    check("giro: progresso fica perto de 0,5", 0.4 <= progresso(page) <= 0.6, str(progresso(page)))
    consistente(page, "depois do giro")
    check("giro: sem pageerror", not errors, str(errors))
    context.close()


def test_sem_rolagem_horizontal(browser):
    for largura in (360, 390):
        for query in ("", "?tier=completo"):
            context, page, errors = abrir(browser, largura, query, **MOVIMENTO)
            page.wait_for_function("() => document.querySelector('#topo').dataset.tier !== undefined")
            largo = page.evaluate("() => document.documentElement.scrollWidth <= innerWidth")
            check(f"{largura}px {query or 'padrão'}: sem rolagem horizontal no início", largo)
            if query:
                esperar_porta(page)
                ir_para(page, 0.5)
                largo = page.evaluate("() => document.documentElement.scrollWidth <= innerWidth")
                check(f"{largura}px completo: sem rolagem horizontal no meio da porta", largo)
            context.close()


ARCO_NA_TELA = """() => {
  const a = document.querySelector('.door-arch').getBoundingClientRect();
  const b = document.querySelector('#topo .door-cta').getBoundingClientRect();
  return { ok: a.left >= 0 && a.right <= innerWidth && a.top >= 0 && a.bottom <= innerHeight + 0.5 && a.top >= b.bottom
                && a.height >= 96,
           arco: [a.left, a.top, a.right, a.bottom].map(Math.round), botao: Math.round(b.bottom) };
}"""


def test_arco_inteiro_no_celular(browser):
    casos = (
        ("?tier=completo", 844),
        ("?tier=completo", 800),
        ("?tier=completo", 664),  # Safari do iPhone com as barras abertas
        ("?tier=estatico", 800),
        ("?tier=estatico", 664),
        ("?tier=leve", 800),
        ("?tier=leve", 664),
    )
    for query, altura in casos:
        context, page, errors = abrir(browser, 390, query, viewport={"width": 390, "height": altura}, **MOVIMENTO)
        page.wait_for_function("() => document.querySelector('#topo').dataset.tier !== undefined")
        r = page.evaluate(ARCO_NA_TELA)
        check(f"390x{altura} {query}: arco inteiro na tela, abaixo do texto", r["ok"], str(r))
        h1 = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('#topo h1')).fontSize)")
        check(f"390x{altura} {query}: H1 com pelo menos 36 px (R11)", h1 >= 36, f"{h1}px")
        context.close()


def test_topo_cabe_em_tela_baixa_e_larga(browser):
    """Celular deitado e janelas baixas: título, subtítulo e botão cabem no palco antes de rolar."""
    medir = """() => {
      const stage = document.querySelector('.door-stage').getBoundingClientRect();
      const cta = document.querySelector('.door-hero .btn').getBoundingClientRect();
      const h1 = document.querySelector('#topo h1').getBoundingClientRect();
      return { stage: stage.bottom, cta: cta.bottom, h1top: h1.top, h1bottom: h1.bottom, vh: innerHeight };
    }"""
    for largura, altura in ((844, 390), (932, 430), (740, 360), (1280, 600), (1366, 657)):
        for query in ("?tier=completo", "?tier=estatico"):
            context, page, errors = abrir(
                browser, largura, query, viewport={"width": largura, "height": altura}, has_touch=True, **MOVIMENTO
            )
            page.wait_for_function("() => document.querySelector('#topo').dataset.tier !== undefined")
            if "completo" in query:
                esperar_porta(page)
            r = page.evaluate(medir)
            nome = f"{largura}x{altura} {query}"
            if "completo" in query:
                check(f"{nome}: botão do topo termina dentro do palco", r["cta"] <= r["stage"] + 0.5, str(r))
                check(f"{nome}: H1 inteiro na tela", r["h1top"] >= 0 and r["h1bottom"] <= r["vh"], str(r))
            else:
                check(f"{nome}: botão do topo termina dentro da janela ou da página", r["cta"] <= max(r["stage"], r["vh"]) + 0.5 or r["stage"] > r["vh"], str(r))
            context.close()


def test_leve_abre_com_rolagem(browser):
    context, page, errors = abrir(browser, 1440, "?tier=leve", **MOVIMENTO)
    page.wait_for_function("() => document.querySelector('#topo').dataset.tier === 'leve'")
    check("leve: sem .pin-spacer", page.locator(".pin-spacer").count() == 0)
    check("leve: começa fechada", progresso(page) == 0)
    check("leve: demonstrações apagadas com a porta fechada", page.evaluate(OPACIDADE, "#demonstracoes") < 0.05)
    check("leve: seção fixa por CSS (sticky)", page.evaluate("() => getComputedStyle(document.querySelector('.door-unit')).position") == "sticky")
    trava = page.evaluate("() => [window.__door.end, innerHeight]")
    check("leve: trava de 220% da altura da tela", abs(trava[0] - 2.2 * trava[1]) <= 1, str(trava))
    vao = "() => document.querySelector('.door-way').getBoundingClientRect().width"
    fechado = page.evaluate(vao)
    page.evaluate("() => window.__door.goto(0.5)")
    page.wait_for_function("() => window.__door.progress > 0.4 && window.__door.progress < 0.6")
    page.wait_for_function("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))")
    # No meio da porta o desenho no navegador bate com doorState (o mesmo estado do desktop).
    p = progresso(page)
    esperado = door_state(p)
    texto = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('.door-hero')).opacity)")
    dentro = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('.door-inside')).opacity)")
    check("leve: texto do topo acompanha doorState", abs(texto - esperado["heroText"]) < 0.06, f"{texto} x {esperado['heroText']}")
    check("leve: demonstrações acompanham doorState", abs(dentro - esperado["inside"]) < 0.06, f"{dentro} x {esperado['inside']}")
    parcial = page.evaluate(vao)
    page.evaluate("() => window.__door.goto(1)")
    page.wait_for_function("() => window.__door.progress === 1")
    check("leve: o vão cresce progressivamente", fechado < parcial < page.evaluate(vao))
    page.reload(wait_until="load")
    page.wait_for_function("() => window.__door?.progress === 1")
    check("leve: recarregar preserva rolagem e conteúdo", page.evaluate(OPACIDADE, "#demonstracoes") > 0.95)
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_function("() => window.__door.progress === 0")
    page.wait_for_function(f"(w) => ({vao})() < w + 1", arg=fechado)
    check("leve: voltar ao topo fecha a porta", True)
    page.evaluate("() => window.__door.goto(1)")
    page.wait_for_function("() => window.__door.progress === 1")
    page.wait_for_function("() => getComputedStyle(document.querySelector('.door-stage')).visibility === 'hidden'")
    check("leve: palco Tinta some depois da porta aberta (sem faixa entre os cartões)", True)
    page.evaluate("() => window.__door.goto(0.9)")
    page.wait_for_function("() => getComputedStyle(document.querySelector('.door-stage')).visibility !== 'hidden'")
    check("leve: palco volta ao rolar para trás", True)
    check("leve: sem pageerror", not errors, str(errors))
    context.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)
        for teste in (
            test_completo_abre_e_volta,
            test_estatico_sem_pin,
            test_reduced_motion_vira_estatico,
            test_salto_end_e_recarregar,
            test_resize_so_altura_nao_pula,
            test_giro_preserva_progresso,
            test_sem_rolagem_horizontal,
            test_arco_inteiro_no_celular,
            test_topo_cabe_em_tela_baixa_e_larga,
            test_leve_abre_com_rolagem,
        ):
            try:
                teste(browser)
            except Exception as erro:  # um teste que estoura conta como falha e não derruba os outros
                check(f"{teste.__name__} terminou sem exceção", False, str(erro).splitlines()[0])
        browser.close()
    finish()
