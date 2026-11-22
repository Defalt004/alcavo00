"""SEO e 404: python -P tests-browser/test_seo.py (precisa do servidor: npm run fresh)"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helpers import ARGS, BASE, check, finish, page_at  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

with sync_playwright() as p:
    browser = p.chromium.launch(args=ARGS)
    api = browser.new_context().request

    r = api.get(BASE + "robots.txt")
    check("robots.txt 200 text/plain", r.status == 200 and "text/plain" in r.headers.get("content-type", ""))
    check("robots.txt aponta o sitemap", "Sitemap: " in r.text() and "/sitemap.xml" in r.text())

    r = api.get(BASE + "sitemap.xml")
    check("sitemap.xml 200 xml", r.status == 200 and "xml" in r.headers.get("content-type", ""))
    check("sitemap.xml tem urlset", "<urlset" in r.text() and "<loc>" in r.text())

    r = api.get(BASE + "share.jpg")
    check("share.jpg 200 image/jpeg", r.status == 200 and r.headers.get("content-type") == "image/jpeg")

    r = api.get(BASE + "favicon.svg")
    check("favicon.svg 200", r.status == 200 and "svg" in r.headers.get("content-type", ""))

    r = api.get(BASE + "nao-existe")
    check("/nao-existe responde 404", r.status == 404)

    for largura in (1440, 390):
        context, page, errors = page_at(browser, largura, "nao-existe")
        page.wait_for_selector("h1")
        check(f"404 {largura}: título", page.inner_text("h1").strip() == "Essa página não existe.")
        check(f"404 {largura}: noindex", page.locator('meta[name="robots"]').get_attribute("content") == "noindex")
        check(f"404 {largura}: título da aba", page.title() == "Página não encontrada · Alcavo")
        check(f"404 {largura}: sem rolagem horizontal",
              page.evaluate("() => document.documentElement.scrollWidth <= document.documentElement.clientWidth"))
        links = page.locator('a[href="/"]')
        check(f"404 {largura}: link para o início", links.count() >= 1)
        links.first.click()
        page.wait_for_url(BASE)
        check(f"404 {largura}: link volta para a página inicial", page.url == BASE)
        check(f"404 {largura}: sem erros de script", not errors, str(errors))
        context.close()

    browser.close()
finish()
