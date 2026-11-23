"""Seção de demonstrações. Requer `npm run fresh`. Rodar: python -P tests-browser/test_demos.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # -P não inclui a pasta do script
from playwright.sync_api import sync_playwright
from helpers import ARGS, check, finish, page_at

URLS = {
    "https://lustro-seven.vercel.app/",
    "https://vespera-skin-lab.vercel.app/",
    "https://site03-confete.vercel.app/",
    "https://dentista-pied.vercel.app/",
}


def abrir(browser, largura):
    context, page, errors = page_at(browser, largura, "?tier=estatico")
    page.wait_for_function("() => document.querySelector('#topo').dataset.tier === 'estatico'")
    return context, page, errors


def test_quatro_cards_com_rotulo(browser):
    context, page, errors = abrir(browser, 1440)
    cards = page.locator("#demonstracoes article.demo")
    check("5 article.demo", cards.count() == 5, str(cards.count()))
    for i in range(cards.count()):
        card = cards.nth(i)
        check(f"card {i}: rótulo Demonstração", "Demonstração" in card.text_content())
        alt = card.locator("img").get_attribute("alt") or ""
        check(f"card {i}: alt não vazio", alt.strip() != "", alt)
    check("h2 ligado à seção", page.locator("#demonstracoes[aria-labelledby='demonstracoes-titulo'] h2#demonstracoes-titulo").count() == 1)
    check("sem pageerror", not errors, str(errors))
    context.close()


def test_links_abrem_em_nova_aba(browser):
    context, page, errors = abrir(browser, 1440)
    links = page.locator('#demonstracoes a[href^="https://"]')
    check("4 links externos", links.count() == 4, str(links.count()))
    hrefs = set()
    for i in range(links.count()):
        a = links.nth(i)
        hrefs.add(a.get_attribute("href"))
        check(f"link {i}: target _blank", a.get_attribute("target") == "_blank")
        check(f"link {i}: rel noopener", "noopener" in (a.get_attribute("rel") or ""))
    check("endereços da Task 2", hrefs == URLS, str(hrefs))
    context.close()


def test_pendente_sem_link(browser):
    context, page, errors = abrir(browser, 1440)
    card = page.locator("#demonstracoes article.demo").nth(4)
    check("pendente: sem a[href]", card.locator("a[href]").count() == 0)
    check("pendente: mostra Em breve", "Em breve" in card.text_content())
    context.close()


def test_imagens_carregam_e_sem_rolagem_horizontal(browser):
    for largura in (1440, 390):
        context, page, errors = abrir(browser, largura)
        page.locator("#demonstracoes").scroll_into_view_if_needed()
        page.evaluate("() => document.querySelectorAll('#demonstracoes img').forEach((i) => { i.loading = 'eager'; })")
        page.wait_for_function("() => [...document.querySelectorAll('#demonstracoes img')].every((i) => i.complete && i.naturalWidth > 0)")
        imgs = page.evaluate("() => [...document.querySelectorAll('#demonstracoes img')].map((i) => i.naturalWidth)")
        check(f"{largura}px: 5 imagens carregadas", len(imgs) == 5 and all(w > 0 for w in imgs), str(imgs))
        check(f"{largura}px: sem rolagem horizontal", page.evaluate("() => document.documentElement.scrollWidth <= innerWidth"))
        colunas = page.evaluate(
            "() => new Set([...document.querySelectorAll('#demonstracoes article.demo')].map((a) => Math.round(a.getBoundingClientRect().left))).size"
        )
        check(f"{largura}px: {2 if largura > 700 else 1} coluna(s)", colunas == (2 if largura > 700 else 1), str(colunas))
        context.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)
        for teste in (
            test_quatro_cards_com_rotulo,
            test_links_abrem_em_nova_aba,
            test_pendente_sem_link,
            test_imagens_carregam_e_sem_rolagem_horizontal,
        ):
            try:
                teste(browser)
            except Exception as erro:
                check(f"{teste.__name__} terminou sem exceção", False, str(erro).splitlines()[0])
        browser.close()
    finish()
