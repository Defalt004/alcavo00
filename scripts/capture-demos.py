"""Captura as demonstrações. Rodar: python -P scripts/capture-demos.py
Abre cada site no ar em dois perfis (PC 1440x900 e celular 390x844), rola tela por tela até o limite,
cola cada tela na posição real da rolagem e salva WebP (qualidade 80) em public/demos/:
<id>-pc.webp (largura 1200) e <id>-cel.webp (largura 390).
A captura é tela a tela porque esticar a janela deforma sites com seções da altura da tela."""
import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public" / "demos"

SITES = {
    "vespera": "https://vespera-skin-lab.vercel.app/",
    "confete": "https://site03-confete.vercel.app/",
    "ana-lucas": "https://dentista-pied.vercel.app/?tier=leve",
    "fio-de-luz": "https://site08-fio-de-luz.vercel.app/",
    "torra-lenta": "https://site07-torra-lenta.vercel.app/",
}

# Rodar só alguns: python -P scripts/capture-demos.py fio-de-luz torra-lenta

# Limite próprio por site e perfil (px na largura capturada).
LIMITES = {}

PERFIS = {
    "pc": {"viewport": {"width": 1440, "height": 900}, "limite": 5400, "largura": 1200},
    "cel": {"viewport": {"width": 390, "height": 844}, "limite": 3400, "largura": 390,
            "extra": {"is_mobile": True, "has_touch": True}},
}

# Esconde elementos fixos ou grudados. Na primeira tela só os da metade de baixo (barras de celular);
# nas seguintes, todos (o cabeçalho de alguns sites só fica fixo depois que a página rola).
ESCONDE_FIXOS = """(soEmbaixo) => {
  for (const el of document.querySelectorAll('body *')) {
    const pos = getComputedStyle(el).position;
    if (pos !== 'fixed' && pos !== 'sticky') continue;
    if (soEmbaixo && el.getBoundingClientRect().top < innerHeight / 2) continue;
    el.style.setProperty('opacity', '0', 'important'); // opacity vale para os filhos; visibility não
  }
}"""


def pronta(page) -> None:
    """Condições reais de página pronta: h1 visível, fontes carregadas e imagens da tela completas."""
    page.wait_for_function("() => { const h = document.querySelector('h1'); return !!h && h.getBoundingClientRect().height > 0 && getComputedStyle(h).visibility !== 'hidden'; }")
    page.evaluate("() => document.fonts.ready.then(() => true)")
    tela_pronta(page)


def tela_pronta(page) -> None:
    # imagens preguiçosas em carrosséis horizontais não carregam sozinhas: força o carregamento
    page.evaluate("() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; })")
    page.wait_for_function("() => [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).every((i) => i.complete)")
    # complete não garante a imagem pintada (decoding="async"): espera a decodificação das imagens da tela
    page.evaluate("() => Promise.all([...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && i.naturalWidth > 0; }).map((i) => i.decode().catch(() => null))).then(() => true)")
    # dois quadros: deixa as revelações da rolagem assentarem
    page.wait_for_function("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))")


def capturar(browser, url: str, perfil: dict, limite: int) -> Image.Image:
    context = browser.new_context(viewport=perfil["viewport"], reduced_motion="reduce", **perfil.get("extra", {}))
    page = context.new_page()
    resposta = page.goto(url, wait_until="networkidle", timeout=60000)
    if resposta is None or not resposta.ok:
        raise RuntimeError(f"{url} respondeu {resposta.status if resposta else 'nada'}")
    pronta(page)
    largura = perfil["viewport"]["width"]
    janela = perfil["viewport"]["height"]
    total = min(page.evaluate("() => document.documentElement.scrollHeight"), limite)
    folha = Image.new("RGB", (largura, total))
    alvo = 0
    primeira = True
    while alvo < total:
        page.evaluate(f"() => window.scrollTo(0, {alvo})")
        page.wait_for_function(f"() => Math.abs(window.scrollY - Math.min({alvo}, document.documentElement.scrollHeight - innerHeight)) < 2")
        tela_pronta(page)
        page.evaluate(ESCONDE_FIXOS, primeira)
        y = page.evaluate("() => Math.round(window.scrollY)")
        folha.paste(Image.open(io.BytesIO(page.screenshot())).convert("RGB"), (0, y))
        primeira = False
        alvo += janela
    context.close()
    return folha


def salvar(folha: Image.Image, largura: int, destino: Path) -> None:
    altura = round(folha.height * largura / folha.width)
    img = folha if folha.width == largura else folha.resize((largura, altura), Image.LANCZOS)
    img.save(destino, "WEBP", quality=80, method=6)
    print(f"{destino.name}: {img.width}x{img.height}, {destino.stat().st_size / 1024:.0f} KB")


def main() -> int:
    SAIDA.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        escolhidos = sys.argv[1:] or list(SITES)
        for nome in escolhidos:
            url = SITES[nome]
            for sufixo, perfil in PERFIS.items():
                try:
                    folha = capturar(browser, url, perfil, LIMITES.get((nome, sufixo), perfil["limite"]))
                except Exception as erro:  # noqa: BLE001
                    print(f"ERRO: {nome}-{sufixo}: {str(erro).splitlines()[0]}")
                    return 1
                salvar(folha, perfil["largura"], SAIDA / f"{nome}-{sufixo}.webp")
        browser.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
