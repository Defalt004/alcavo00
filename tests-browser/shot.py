"""Captura de apoio: python -P tests-browser/shot.py <saida.png> [largura] [altura] [rolagem_px] [query] [porta]
`porta` (0 a 1) leva a rolagem a esse progresso da porta pelo gancho window.__door (precisa de ?tier=).
`--full` em qualquer posição captura a página inteira (depois da rolagem e da porta)."""
import sys
from playwright.sync_api import sync_playwright

full = "--full" in sys.argv
sys.argv = [a for a in sys.argv if a != "--full"]
out = sys.argv[1]
width = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
height = int(sys.argv[3]) if len(sys.argv) > 3 else 900
scroll = int(sys.argv[4]) if len(sys.argv) > 4 else 0
query = sys.argv[5] if len(sys.argv) > 5 else ""
door = float(sys.argv[6]) if len(sys.argv) > 6 else None

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    context = browser.new_context(
        viewport={"width": width, "height": height}, has_touch=width < 700, is_mobile=width < 700, reduced_motion="no-preference"
    )
    page = context.new_page()
    logs = []
    page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}"))
    page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
    page.goto("http://127.0.0.1:4180/" + query, wait_until="networkidle")
    page.evaluate("() => document.fonts.ready.then(() => true)")
    if scroll:
        page.evaluate("(y) => window.scrollTo(0, y)", scroll)
        page.wait_for_function(
            "(y) => Math.abs(window.scrollY - y) < 2 || window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2",
            arg=scroll,
        )
    if door is not None:
        page.wait_for_function("() => window.__door && document.querySelector('#topo').dataset.tier")
        page.evaluate("(p) => window.__door.goto(p)", door)
        page.wait_for_function("(p) => Math.abs(window.__door.progress - p) < 0.01", arg=door)
        page.wait_for_function("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))")
    page.screenshot(path=out, full_page=full)
    for line in logs:
        print(line)
    browser.close()
