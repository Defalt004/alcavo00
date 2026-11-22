"""Utilidades dos testes de navegador (scripts simples, sem pytest).
Rodar cada teste: python -P tests-browser/test_X.py"""
import os
import sys

BASE = os.environ.get("ALCAVO_TEST_URL", "http://127.0.0.1:4180").rstrip("/") + "/"
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
_falhas = []


def page_at(browser, width, query="", **context_options):
    """Abre a página em `width` px. Retorna (context, page, errors); errors junta os pageerror."""
    mobile = width < 700
    opcoes = {"viewport": {"width": width, "height": 800 if mobile else 900}}
    if mobile:
        opcoes.update(has_touch=True, is_mobile=True)
    opcoes.update(context_options)
    context = browser.new_context(**opcoes)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE + query, wait_until="load")
    return context, page, errors


def check(nome, ok, detalhe=""):
    print(("PASS " if ok else "FAIL ") + nome + (f" {detalhe}" if detalhe and not ok else ""))
    if not ok:
        _falhas.append(nome)


def finish():
    sys.exit(1 if _falhas else 0)
