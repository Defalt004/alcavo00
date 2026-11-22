"""Gera public/share.jpg (1200x630) a partir de scripts/share.html.
Rodar: python -P scripts/gen-share.py"""
import io
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

raiz = Path(__file__).resolve().parent.parent
html = raiz / "scripts" / "share.html"
saida = raiz / "public" / "share.jpg"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.goto(html.as_uri())
    page.evaluate("() => document.fonts.ready")
    png = page.screenshot(type="png")
    browser.close()

imagem = Image.open(io.BytesIO(png)).convert("RGB")
assert imagem.size == (1200, 630), imagem.size
imagem.save(saida, "JPEG", quality=88, optimize=True)
print(f"{saida} {saida.stat().st_size} bytes")
