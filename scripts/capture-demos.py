"""Captura as demonstrações. Rodar: python -P scripts/capture-demos.py
Abre cada site no ar em 1440x900, espera a página ficar pronta e salva WebP (qualidade 80, largura 1200)
em public/demos/. O quadro do site01 (ainda sem endereço) é gerado: Linho com "Em breve" em Fraunces."""
import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public" / "demos"
FONTE = RAIZ / "public" / "fonts" / "Fraunces-600.woff2"
LINHO = "#ECE3D0"
TINTA = "#10262E"

# O LUSTRO usa ?tier=estatico: esta máquina não tem GPU e a cena 3D não renderizaria.
SITES = {
    "lustro": "https://lustro-seven.vercel.app/?tier=estatico",
    "vespera": "https://vespera-skin-lab.vercel.app/",
    "confete": "https://site03-confete.vercel.app/",
    "ana-lucas": "https://dentista-pied.vercel.app/?tier=leve",
}


def para_webp(png: bytes, destino: Path) -> None:
    img = Image.open(io.BytesIO(png)).convert("RGB")
    altura = round(img.height * 1200 / img.width)
    img.resize((1200, altura), Image.LANCZOS).save(destino, "WEBP", quality=80, method=6)
    print(f"{destino.name}: 1200x{altura}, {destino.stat().st_size / 1024:.0f} KB")


def pronta(page) -> None:
    """Condições reais de página pronta: h1 visível, fontes carregadas e imagens completas."""
    page.wait_for_function("() => { const h = document.querySelector('h1'); return !!h && h.getBoundingClientRect().height > 0 && getComputedStyle(h).visibility !== 'hidden'; }")
    page.evaluate("() => document.fonts.ready.then(() => true)")
    page.wait_for_function("() => [...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight).every((i) => i.complete)")
    # dois quadros: deixa a animação de entrada do topo assentar
    page.wait_for_function("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))")


def quadro_pendente(browser) -> None:
    html = f"""<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family: Fraunces; src: url('{FONTE.as_uri()}') format('woff2'); font-weight: 600; }}
html, body {{ margin: 0; width: 1200px; height: 750px; background: {LINHO}; }}
body {{ display: grid; place-items: center; font-family: Fraunces, serif; font-weight: 600; font-size: 72px; letter-spacing: -0.02em; color: {TINTA}; }}
</style><body>Em breve</body>"""
    arquivo = SAIDA / "_pendente.html"
    arquivo.write_text(html, encoding="utf-8")
    try:
        page = browser.new_page(viewport={"width": 1200, "height": 750})
        page.goto(arquivo.as_uri())
        page.evaluate("() => document.fonts.load('600 72px Fraunces').then(() => document.fonts.ready).then(() => true)")
        page.wait_for_function("() => document.fonts.check('600 72px Fraunces')")
        para_webp(page.screenshot(), SAIDA / "site01-pendente.webp")
        page.close()
    finally:
        arquivo.unlink(missing_ok=True)


def main() -> int:
    SAIDA.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for nome, url in SITES.items():
            context = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
            page = context.new_page()
            resposta = page.goto(url, wait_until="networkidle", timeout=60000)
            if resposta is None or not resposta.ok:
                print(f"ERRO: {url} respondeu {resposta.status if resposta else 'nada'}")
                return 1
            pronta(page)
            para_webp(page.screenshot(), SAIDA / f"{nome}.webp")
            context.close()
        quadro_pendente(browser)
        browser.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
