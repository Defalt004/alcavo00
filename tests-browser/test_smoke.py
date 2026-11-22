"""Fumaça: a página abre. Requer `npm run fresh`. Rodar: python -P tests-browser/test_smoke.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # -P não inclui a pasta do script
from playwright.sync_api import sync_playwright
from helpers import ARGS, BASE, check, finish, page_at


def test_pagina_abre(browser):
    for largura in (1440, 390):
        context, page, errors = page_at(browser, largura)
        resposta = page.request.get(BASE)
        check(f"{largura}px: status 200", resposta.status == 200, str(resposta.status))
        check(f"{largura}px: html lang pt-BR", page.locator('html[lang="pt-BR"]').count() == 1)
        check(f"{largura}px: h1 visível", page.locator("h1").first.is_visible())
        check(f"{largura}px: sem pageerror", not errors, str(errors))
        context.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)
        test_pagina_abre(browser)
        browser.close()
    finish()
