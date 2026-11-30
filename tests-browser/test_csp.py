"""A página sob a CSP REAL de produção (a do vercel.json commitado): nenhuma violação.
O servidor local tem outra CSP (scripts/serve.mjs, com hashes); aqui os cabeçalhos da resposta são trocados
pelos de produção. Requer `npm run fresh`. Rodar: python -P tests-browser/test_csp.py"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # -P não inclui a pasta do script
from playwright.sync_api import sync_playwright
from helpers import ARGS, BASE, check, finish

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOVIMENTO = {"reduced_motion": "no-preference"}  # o headless do Windows vem com animações desligadas

INSTALAR = """() => {
  window.__viol = [];
  document.addEventListener('securitypolicyviolation', (e) =>
    window.__viol.push(e.violatedDirective + ' ' + (e.blockedURI || 'inline') + ' ' + (e.sourceFile || '') + ':' + e.lineNumber));
}"""


def csp_de_producao():
    with open(os.path.join(RAIZ, "vercel.json"), encoding="utf-8") as f:
        config = json.load(f)
    for cabecalho in config["headers"][0]["headers"]:
        if cabecalho["key"] == "Content-Security-Policy":
            return cabecalho["value"]
    raise SystemExit("vercel.json sem Content-Security-Policy")


def abrir(browser, csp, largura, query, **opcoes):
    mobile = largura < 700
    ctx_opcoes = {"viewport": {"width": largura, "height": 800 if mobile else 900}, **MOVIMENTO}
    if mobile:
        ctx_opcoes.update(has_touch=True, is_mobile=True)
    ctx_opcoes.update(opcoes)
    context = browser.new_context(**ctx_opcoes)
    context.add_init_script("(" + INSTALAR + ")()")
    page = context.new_page()
    page.set_default_timeout(20000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def trocar(route):
        resposta = route.fetch()
        route.fulfill(response=resposta, headers={**resposta.headers, "content-security-policy": csp})

    page.route("**/*", trocar)
    page.goto(BASE + query, wait_until="load")
    return context, page, errors


def violacoes(page):
    return page.evaluate("() => window.__viol")


def percorrer(page):
    altura = page.evaluate("() => document.documentElement.scrollHeight")
    y = 0
    while y < altura:
        page.evaluate("(y) => window.scrollTo(0, y)", y)
        y += 700
    page.evaluate("() => window.scrollTo(0, document.documentElement.scrollHeight)")


def test_completo(browser, csp, largura):
    nome = f"{largura}px completo"
    context, page, errors = abrir(browser, csp, largura, "?tier=completo")
    page.wait_for_function("() => window.__door && document.querySelector('.pin-spacer') !== null")
    page.evaluate("() => window.__door.goto(0.5)")
    page.wait_for_function("() => Math.abs(window.__door.progress - 0.5) < 0.02")
    page.evaluate("() => window.__door.goto(1)")
    page.wait_for_function("() => window.__door.progress > 0.98")
    check(f"{nome}: a porta abre sob a CSP de produção", True)
    percorrer(page)
    page.locator("#duvidas details summary").first.click()
    page.wait_for_function("() => document.querySelector('#duvidas details').open")
    fontes = page.evaluate(
        """async () => { await document.fonts.ready;
          return ['Fraunces', 'Manrope'].map((f) => document.fonts.check('600 20px "' + f + '"') &&
            [...document.fonts].some((x) => x.family.replace(/"/g, '') === f && x.status === 'loaded')); }"""
    )
    check(f"{nome}: Fraunces e Manrope carregadas", all(fontes), str(fontes))
    page.locator("#demonstracoes").scroll_into_view_if_needed()
    page.evaluate("() => document.querySelectorAll('#demonstracoes img').forEach((i) => { i.loading = 'eager'; })")
    page.wait_for_function("() => [...document.querySelectorAll('#demonstracoes img')].every((i) => i.complete && i.naturalWidth > 0)")
    imgs = page.evaluate("() => [...document.querySelectorAll('#demonstracoes img')].map((i) => i.naturalWidth)")
    check(f"{nome}: 10 imagens das demos carregadas (PC e celular)", len(imgs) == 10 and all(w > 0 for w in imgs), str(imgs))
    check(f"{nome}: zero violações de CSP", not violacoes(page), str(violacoes(page)))
    check(f"{nome}: sem pageerror", not errors, str(errors))
    context.close()


def test_estatico(browser, csp):
    context, page, errors = abrir(browser, csp, 1440, "?tier=estatico")
    page.wait_for_function("() => document.querySelector('#topo').dataset.tier === 'estatico'")
    percorrer(page)
    page.locator("#duvidas details summary").first.click()
    check("estático: zero violações de CSP", not violacoes(page), str(violacoes(page)))
    check("estático: sem pageerror", not errors, str(errors))
    context.close()


if __name__ == "__main__":
    csp = csp_de_producao()
    print("CSP sob teste: " + csp)
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)
        for teste, args in (
            (test_completo, (1440,)),
            (test_completo, (390,)),
            (test_estatico, ()),
        ):
            try:
                teste(browser, csp, *args)
            except Exception as erro:  # um teste que estoura conta como falha e não derruba os outros
                check(f"{teste.__name__} terminou sem exceção", False, str(erro).splitlines()[0])
        browser.close()
    finish()
