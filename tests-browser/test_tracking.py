"""Medição desligada: sem IDs, nada sai da página. python -P tests-browser/test_tracking.py"""
import os
import sys
from urllib.parse import urlsplit

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright  # noqa: E402
from helpers import ARGS, BASE, check, finish, page_at  # noqa: E402

PLACEMENTS = {"cabecalho", "topo", "preco-essencial", "preco-profissional", "preco-sob-medida", "final", "flutuante", "rodape"}
ORIGEM = urlsplit(BASE)[:2]

with sync_playwright() as p:
    browser = p.chromium.launch(args=ARGS)
    for largura in (1440, 390):
        context, page, errors = page_at(browser, largura, "?tier=estatico")
        externos = []
        page.on("request", lambda r: externos.append(r.url) if urlsplit(r.url)[:2] != ORIGEM else None)
        page.route("**/wa.me/**", lambda route: route.abort())
        page.wait_for_function("() => document.querySelectorAll('a[href*=\"wa.me\"]').length >= 8")
        info = page.evaluate(
            """() => ({
              n: document.querySelectorAll('a[href*="wa.me"]').length,
              semAttr: [...document.querySelectorAll('a[href*="wa.me"]')].filter(a => !a.dataset.contact).length,
              usados: [...new Set([...document.querySelectorAll('a[href*="wa.me"]')].map(a => a.dataset.contact))],
              fbq: 'fbq' in window, gtag: 'gtag' in window, dl: 'dataLayer' in window,
              scripts: [...document.scripts].map(s => s.src).filter(s => s && new URL(s).origin !== location.origin),
            })"""
        )
        check(f"{largura}: há links do WhatsApp", info["n"] >= 8, info["n"])
        check(f"{largura}: todo link tem data-contact", info["semAttr"] == 0, info["semAttr"])
        check(f"{largura}: placements válidos", set(info["usados"]) <= PLACEMENTS and len(info["usados"]) == 8, info["usados"])
        check(f"{largura}: fbq presente, gtag e dataLayer ausentes", info["fbq"] and not (info["gtag"] or info["dl"]), info)
        check(f"{largura}: só scripts do Pixel da Meta são externos", info["scripts"] and all(urlsplit(s).hostname == "connect.facebook.net" for s in info["scripts"]) and any("fbevents.js" in s for s in info["scripts"]), info["scripts"])
        # clica em cada link (força o clique por script, pois alguns ficam fora da tela ou ocultos)
        total = page.locator('a[href*="wa.me"]').count()
        for i in range(total):
            page.locator('a[href*="wa.me"]').nth(i).evaluate("a => a.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true}))")
        page.wait_for_function("() => document.readyState === 'complete'")
        # o Pixel envia o evento Contact para o Facebook; qualquer outra origem externa é erro. O próprio
        # Pixel às vezes manda um aviso para connect.facebook.net ("Bot traffic detected" no navegador de
        # teste): é domínio da Meta, já liberado na CSP.
        check(f"{largura}: cliques só enviam dados ao Facebook", all(urlsplit(u).hostname.endswith(("facebook.com", "facebook.net")) for u in externos), externos)
        check(f"{largura}: sem erros de página", errors == [], errors)
        context.close()
    browser.close()
finish()
