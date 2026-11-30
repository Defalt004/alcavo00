"""Seções de conteúdo, preços, dúvidas, rodapé e WhatsApp flutuante.
Requer `npm run fresh`. Rodar: python -P tests-browser/test_sections.py"""
import os
import re
import sys
from urllib.parse import unquote

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # -P não inclui a pasta do script
from playwright.sync_api import sync_playwright
from helpers import ARGS, BASE, check, finish, page_at

TINTA = "rgb(16, 38, 46)"
CREME = "rgb(247, 241, 229)"
LINHO = "rgb(236, 227, 208)"
AMBAR = "rgb(227, 160, 47)"
ORDEM = ["topo", "potencial", "quem-faz", "como-funciona", "precos", "duvidas", "contato"]


def abrir(browser, largura, tier="estatico", **opcoes):
    context, page, errors = page_at(browser, largura, f"?tier={tier}", **opcoes)
    page.wait_for_function("(t) => document.querySelector('#topo').dataset.tier === t", arg=tier)
    page.wait_for_function("() => document.fonts.ready.then(() => true)")
    return context, page, errors


def abrir_porta(page):
    """completo/leve: leva a porta ao fim pelo gancho de teste e espera assentar."""
    page.wait_for_function("() => !!window.__door")
    page.evaluate("() => window.__door.goto(1)")
    page.wait_for_function("() => window.__door.progress > 0.999")


def rolar_ate(page, seletor, bloco="center"):
    """Leva o elemento para a tela (o Lenis acompanha a rolagem nativa) e espera ele estar visível."""
    page.evaluate(
        "([s, b]) => document.querySelector(s).scrollIntoView({ block: b, behavior: 'instant' })", [seletor, bloco]
    )
    page.wait_for_function(
        "(s) => { const r = document.querySelector(s).getBoundingClientRect();"
        " return r.top < innerHeight && r.bottom > 0; }",
        arg=seletor,
    )
    page.wait_for_function("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))")


# Fundo efetivo: sobe pelos ancestrais até achar um fundo opaco. A seção de demonstrações é
# transparente sobre o palco Creme da porta; subindo, ela chega ao body Creme, que é o que se vê.
FUNDO_EFETIVO_JS = """
(el) => {
  for (let n = el; n; n = n.parentElement) {
    const bg = getComputedStyle(n).backgroundColor;
    const m = bg.match(/rgba?\\(([^)]+)\\)/);
    if (!m) continue;
    const partes = m[1].split(',').map((v) => parseFloat(v));
    if (partes.length === 4 && partes[3] < 0.5) continue;
    return `rgb(${partes[0]}, ${partes[1]}, ${partes[2]})`;
  }
  return getComputedStyle(document.documentElement).backgroundColor;
}
"""

# Todo elemento visível com texto próprio (nó de texto direto) e cor Âmbar -> [descrição, fundo].
AMBAR_TEXTO_JS = (
    """
() => {
  const fundo = """
    + FUNDO_EFETIVO_JS
    + """;
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const temTexto = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
    if (!temTexto) continue;
    const cs = getComputedStyle(el);
    if (cs.color !== 'rgb(227, 160, 47)') continue;
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    out.push([el.tagName + '.' + el.className + ' "' + el.textContent.trim().slice(0, 30) + '"', fundo(el)]);
  }
  return out;
}
"""
)


def test_ancoras_ordem_e_fundos(browser):
    context, page, errors = abrir(browser, 1440)
    ids = page.evaluate(
        "(ids) => ids.map((id) => document.getElementById(id)).filter(Boolean).map((e) => e.id)", ORDEM
    )
    check("as âncoras existem", ids == ORDEM, str(ids))
    tops = page.evaluate(
        "(ids) => ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? -1)", ORDEM
    )
    check("âncoras na ordem do spec", tops == sorted(tops), str(tops))
    esperado = {
        "potencial": LINHO,
        "quem-faz": TINTA,
        "como-funciona": CREME,
        "precos": CREME,
        "duvidas": CREME,
        "contato": TINTA,
    }
    for id_, cor in esperado.items():
        bg = page.evaluate(f"(el) => ({FUNDO_EFETIVO_JS})(el)", page.locator(f"#{id_}").element_handle())
        check(f"#{id_} com fundo {cor}", bg == cor, bg)
    rodape = page.locator("footer.rodape")
    check("um rodapé", rodape.count() == 1)
    if rodape.count():
        bg = page.evaluate(f"(el) => ({FUNDO_EFETIVO_JS})(el)", rodape.element_handle())
        check("rodapé em Tinta", bg == TINTA, bg)
    for id_ in ORDEM[1:]:
        ok = page.locator(f"#{id_}[aria-labelledby] h2").count() == 1
        check(f"#{id_}: h2 ligado por aria-labelledby", ok)
    check("sem pageerror", not errors, str(errors))
    context.close()


def test_precos(browser):
    context, page, errors = abrir(browser, 1440)
    cards = page.locator("#precos article.plano")
    check("3 cartões de plano", cards.count() == 3, str(cards.count()))
    textos = [" ".join(cards.nth(i).text_content().split()) for i in range(cards.count())]
    for i, valor in enumerate(["a partir de R$ 1.400", "a partir de R$ 2.600", "a partir de R$ 4.000"]):
        check(f"cartão {i}: '{valor}'", i < len(textos) and valor in textos[i], textos[i][:80] if i < len(textos) else "")
    destaque = page.locator("#precos [data-destaque]")
    check("só um [data-destaque]", destaque.count() == 1, str(destaque.count()))
    if destaque.count() == 1:
        texto = destaque.text_content()
        check("destaque é o Profissional", "Profissional" in texto)
        check("selo Recomendado no destaque", "Recomendado" in texto)
        borda = page.evaluate(
            "(el) => { const s = getComputedStyle(el); return [s.borderTopWidth, s.borderTopColor]; }",
            destaque.element_handle(),
        )
        check("destaque com borda Âmbar de 2 px", borda == ["2px", AMBAR], str(borda))
    check("selo só uma vez nos cartões", page.locator("#precos .planos").get_by_text("Recomendado").count() == 1)
    faixas = ["Essencial", "Profissional", "Sob medida"]
    botoes = page.locator("#precos a.plano-cta")
    check("3 botões Quero este", botoes.count() == 3, str(botoes.count()))
    for i in range(botoes.count()):
        b = botoes.nth(i)
        href = unquote(b.get_attribute("href") or "")
        check(f"botão {i}: texto Quero este", "Quero este" in b.text_content())
        check(f"botão {i}: wa.me", href.startswith("https://wa.me/5531993326939?text="), href)
        check(f"botão {i}: mensagem com {faixas[i]}", f"plano {faixas[i]}" in href, href)
        check(f"botão {i}: nova aba segura", b.get_attribute("target") == "_blank" and "noopener" in (b.get_attribute("rel") or ""))
    # Exemplos: links para os demos; o site01 pendente fica sem link.
    esperados = [
        ["https://vespera-skin-lab.vercel.app/", "https://site07-torra-lenta.vercel.app/"],
        ["https://site03-confete.vercel.app/", "https://dentista-pied.vercel.app/", "https://site08-fio-de-luz.vercel.app/"],
        [],
    ]
    for i in range(cards.count()):
        links = cards.nth(i).locator("a.plano-demo")
        hrefs = [links.nth(j).get_attribute("href") for j in range(links.count())]
        check(f"cartão {i}: links de demonstração {esperados[i]}", hrefs == esperados[i], str(hrefs))
        for j in range(links.count()):
            a = links.nth(j)
            check(f"cartão {i} link {j}: ver demonstração", "ver demonstração" in a.text_content().lower())
            check(
                f"cartão {i} link {j}: nova aba noopener noreferrer",
                a.get_attribute("target") == "_blank"
                and "noopener" in (a.get_attribute("rel") or "")
                and "noreferrer" in (a.get_attribute("rel") or ""),
            )
    if cards.count():
        check("Essencial sem site01 em breve", "Negócio local" not in textos[0] and "em breve" not in textos[0].lower())
        exs = cards.nth(0).locator("li.plano-exemplo")
        check("Essencial: dois exemplos (Véspera e Torra Lenta, com link)", exs.count() == 2 and "Véspera Skin Lab" in exs.nth(0).text_content() and "Torra Lenta" in exs.nth(1).text_content() and exs.locator("a.plano-demo").count() == 2, str(exs.count()))
        check("Essencial: rótulo Exemplos (plural)", cards.nth(0).locator(".plano-exemplos .secao-rotulo").text_content().strip() == "Exemplos")
        check("Profissional: três exemplos (Confete, Ana & Lucas e Fio de Luz)", cards.nth(1).locator("li.plano-exemplo").count() == 3 and "Confete" in textos[1] and "Ana & Lucas" in textos[1] and "Fio de Luz" in textos[1])
        check("Profissional: sem Véspera nem agenda", "Véspera" not in textos[1] and "agenda" not in textos[1].lower())
        rotulo = cards.nth(1).locator(".plano-exemplos .secao-rotulo").text_content().strip()
        check("Profissional: rótulo Exemplos (plural)", rotulo == "Exemplos", rotulo)
        check("Sob medida: sem exemplos (decisão do Nicolas, 24/11/2026)", cards.nth(2).locator("li.plano-exemplo").count() == 0)
        parcelas = [cards.nth(i).locator(".plano-parcela").text_content().strip() for i in range(3)]
        check("parcelas: 5x, 10x sem juros e a consultar", parcelas == ["ou em até 5x sem juros", "ou em até 10x sem juros", "Parcelamento a consultar"], str(parcelas))
        check("faixa de confiança com 4 selos", page.locator(".confianca-item").count() == 4)
        alvo = cards.nth(0).locator("a.plano-demo").first.bounding_box()
        check("Essencial: alvo do link com 44 px", alvo is not None and alvo["height"] >= 43.5, str(alvo))
    corpo = page.evaluate("() => document.body.innerText.toLowerCase()")
    for termo in ["manutenção", "mensalidade", "por mês", "/mês", "reajuste"]:
        check(f"sem '{termo}' na página", termo not in corpo)
    context.close()


def test_numeros_em_tinta(browser):
    context, page, errors = abrir(browser, 1440)
    nums = page.locator("#como-funciona .passo-numero")
    check("3 números", nums.count() == 3, str(nums.count()))
    for i in range(nums.count()):
        cor = page.evaluate("(el) => getComputedStyle(el).color", nums.nth(i).element_handle())
        check(f"número {i + 1} em Tinta", cor == TINTA, cor)
        check(f"número {i + 1} é '{i + 1}'", nums.nth(i).text_content().strip() == str(i + 1))
    context.close()


def test_ambar_nunca_texto_no_claro(browser):
    for largura in (1440, 390):
        for tier in ("estatico", "completo"):
            context, page, errors = abrir(browser, largura, tier)
            if tier == "completo":
                abrir_porta(page)
            achados = page.evaluate(AMBAR_TEXTO_JS)
            ruins = [a for a in achados if a[1] != TINTA]
            check(f"{largura}px {tier}: âmbar como texto só sobre Tinta", not ruins, str(ruins))
            check(f"{largura}px {tier}: o rótulo do topo foi visto (detector funciona)", any("door-rotulo" in a[0] for a in achados))
            # Autoteste: um texto âmbar posto nas demonstrações (transparentes) e no Linho precisa ser pego.
            page.evaluate(
                """() => {
                  for (const s of ['#demonstracoes h2', '#potencial h2', '#precos h2']) {
                    const el = document.createElement('span');
                    el.className = 'sonda-ambar';
                    el.textContent = 'sonda';
                    el.style.color = '#E3A02F';
                    document.querySelector(s).appendChild(el);
                  }
                }"""
            )
            sondas = [a for a in page.evaluate(AMBAR_TEXTO_JS) if "sonda-ambar" in a[0]]
            check(
                f"{largura}px {tier}: autoteste pega âmbar sobre Creme e Linho",
                len(sondas) == 3 and all(s[1] in (CREME, LINHO) for s in sondas),
                str(sondas),
            )
            context.close()


def test_faq_sem_js(browser):
    context, page, errors = abrir_sem_js(browser)
    itens = page.locator("#duvidas details")
    check("7 perguntas em <details>", itens.count() == 7, str(itens.count()))
    alvo = page.locator("#duvidas details", has_text="Quanto tempo leva")
    resposta = alvo.locator("p", has_text="2 a 4 dias")
    check("resposta fechada no início", not resposta.is_visible())
    alvo.locator("summary").click()
    check("sem JS: abrir o summary mostra '2 a 4 dias'", resposta.is_visible())
    context.close()


def abrir_sem_js(browser):
    context = browser.new_context(viewport={"width": 390, "height": 844}, java_script_enabled=False, has_touch=True, is_mobile=True)
    page = context.new_page()
    page.goto(BASE, wait_until="load")
    return context, page, []


def test_faq_teclado_e_foco(browser):
    context, page, errors = abrir(browser, 1440)
    summary = page.locator("#duvidas summary").first
    rolar_ate(page, "#duvidas")
    summary.focus()
    page.keyboard.press("Tab")
    page.keyboard.press("Shift+Tab")
    estilo = page.evaluate(
        "(el) => { const s = getComputedStyle(el); return [el === document.activeElement, s.outlineStyle, s.outlineWidth]; }",
        summary.element_handle(),
    )
    check("summary com foco visível", estilo[0] and estilo[1] != "none" and estilo[2] != "0px", str(estilo))
    page.keyboard.press("Enter")
    check("Enter abre a pergunta", page.locator("#duvidas details").first.evaluate("(d) => d.open"))
    page.keyboard.press("Enter")
    check("Enter fecha a pergunta", not page.locator("#duvidas details").first.evaluate("(d) => d.open"))
    context.close()
    # As máscaras dos títulos vêm do HTML do servidor (React), não de JavaScript: sem JS elas já existem.
    sem_js = browser.new_context(java_script_enabled=False)
    pg = sem_js.new_page()
    pg.goto(BASE, wait_until="load")
    html = pg.content()
    sem_js.close()
    h2s = [h for h in re.findall(r"<h2\b.*?</h2>", html, re.S) if 'data-reveal="linhas"' in h]
    check("sem JavaScript: todo h2 animado já traz máscaras .rv-w do servidor", len(h2s) == 6 and all('class="rv-w"' in h for h in h2s), str(len(h2s)))
    duvidas = [h for h in h2s if "Dúvidas" in h]
    check("sem JavaScript: h2 de Dúvidas vem com máscaras", len(duvidas) == 1 and "rv-w" in duvidas[0])


def test_rodape_sem_redes(browser):
    context, page, errors = abrir(browser, 1440)
    redes = page.evaluate(
        "() => [...document.querySelectorAll('a[href]')].map((a) => a.href)"
        ".filter((h) => /instagram|facebook|tiktok|linkedin|twitter|x\\.com|youtube/i.test(h))"
    )
    check("nenhum link de rede social", not redes, str(redes))
    rodape = page.locator("footer.rodape")
    check("rodapé com o logo", rodape.locator("svg.logo-mark").count() == 1)
    wa = rodape.locator('a[href^="https://wa.me/"]')
    check("rodapé com um link de WhatsApp", wa.count() == 1, str(wa.count()))
    if wa.count():
        check("WhatsApp do rodapé com a mensagem própria", "saber mais sobre os sites" in unquote(wa.get_attribute("href")))
    check("rodapé com o ano", "2026" in rodape.text_content())
    final = page.locator("#contato a.btn-primario")
    check("chamada final com botão", final.count() == 1)
    if final.count():
        check("botão final com a mensagem 'final'", "na tela de quem procura" in unquote(final.get_attribute("href")))
    context.close()


ESTADO_FLUTUANTE_JS = """
() => {
  const f = document.querySelector('a.whats-float');
  const s = getComputedStyle(f);
  const oculto = parseFloat(s.opacity) < 0.05 || s.visibility === 'hidden';
  return { oculto, visivel: !oculto && parseFloat(s.opacity) > 0.95, r: f.getBoundingClientRect().toJSON() };
}
"""

# [sel, alvo]: o alvo precisa estar na tela no momento da checagem (sem passar no vazio).
NAO_COBRE_JS = """
([sel, alvo]) => {
  const t = document.querySelector(alvo).getBoundingClientRect();
  if (!(t.top < innerHeight && t.bottom > 0)) return false;
  const f = document.querySelector('a.whats-float');
  const s = getComputedStyle(f);
  if (parseFloat(s.opacity) < 0.05 || s.visibility === 'hidden') return true;
  const a = f.getBoundingClientRect();
  return [...document.querySelectorAll(sel)].every((el) => {
    const b = el.getBoundingClientRect();
    return a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom;
  });
}
"""


def esperar(page, js, arg=None, timeout=4000):
    try:
        page.wait_for_function(js, arg=arg, timeout=timeout)
        return True
    except Exception:
        return False


def test_flutuante_nao_cobre(browser):
    for tier in ("estatico", "completo"):
        context, page, errors = abrir(browser, 390, tier)
        f = page.locator("a.whats-float")
        check(f"{tier}: um a.whats-float", f.count() == 1)
        if f.count() != 1:
            context.close()
            continue
        check(f"{tier}: nome acessível", f.get_attribute("aria-label") == "Falar no WhatsApp")
        check(f"{tier}: mensagem flutuante", "Vim pelo site da Alcavo" in unquote(f.get_attribute("href")))
        check(f"{tier}: oculto no topo", page.evaluate(ESTADO_FLUTUANTE_JS)["oculto"])
        if tier == "completo":
            abrir_porta(page)
        rolar_ate(page, "#potencial", "start")
        check(f"{tier}: aparece depois do topo", esperar(page, "() => (" + ESTADO_FLUTUANTE_JS + ")().visivel"))
        botoes = page.locator("#precos a.plano-cta")
        for i in range(botoes.count()):
            alvo = f"#precos article.plano:nth-of-type({i + 1}) a.plano-cta"
            rolar_ate(page, alvo, "end")
            ok = esperar(page, NAO_COBRE_JS, ["#precos a.plano-cta", alvo])
            check(f"{tier}: não cobre o Quero este {i + 1}", ok, str(page.evaluate(ESTADO_FLUTUANTE_JS)))
        # Subindo de volta para antes dos preços, ele reaparece (o observador solta os cartões).
        rolar_ate(page, "#como-funciona", "start")
        check(f"{tier}: volta a aparecer fora dos preços", esperar(page, "() => (" + ESTADO_FLUTUANTE_JS + ")().visivel"))
        rolar_ate(page, "#contato", "center")
        check(f"{tier}: não cobre a chamada final", esperar(page, NAO_COBRE_JS, ["#contato a, #contato h2", "#contato a"]))
        rolar_ate(page, "footer.rodape", "end")
        check(f"{tier}: não cobre o rodapé", esperar(page, NAO_COBRE_JS, ["footer.rodape a", "footer.rodape .rodape-whats"]))
        check(f"{tier}: sem pageerror", not errors, str(errors))
        context.close()


def test_flutuante_movimento_reduzido(browser):
    context, page, errors = abrir(browser, 390, "estatico", reduced_motion="reduce")
    rolar_ate(page, "#potencial", "start")
    check("reduce: aparece", esperar(page, "() => (" + ESTADO_FLUTUANTE_JS + ")().visivel"))
    estilo = page.evaluate("() => { const s = getComputedStyle(document.querySelector('a.whats-float')); return [s.transform, s.transitionDuration]; }")
    check("reduce: sem deslocamento nem transição", estilo[0] == "none" and all(float(d.strip()[:-1]) == 0 for d in estilo[1].split(",")), str(estilo))
    context.close()


def test_tipografia(browser):
    for largura, h2 in ((1440, "36px"), (390, "28px")):
        context, page, errors = abrir(browser, largura)
        tamanhos = page.evaluate(
            "() => ['potencial','como-funciona','precos','duvidas','contato']"
            ".map((id) => getComputedStyle(document.querySelector('#' + id + ' h2')).fontSize)"
        )
        check(f"{largura}px: H2 {h2}", all(t == h2 for t in tamanhos), str(tamanhos))
        botoes = page.evaluate(
            "() => [...document.querySelectorAll('#precos .btn, #contato .btn')].map((b) => getComputedStyle(b).fontSize)"
        )
        check(f"{largura}px: botões 16px", botoes and all(t == "16px" for t in botoes), str(botoes))
        corpo = page.evaluate(
            "() => [...document.querySelectorAll('#potencial p, #como-funciona p, #duvidas details p')]"
            ".map((p) => [parseFloat(getComputedStyle(p).fontSize), p.getBoundingClientRect().width / parseFloat(getComputedStyle(p).fontSize)])"
        )
        check(f"{largura}px: corpo 16 a 17 px", corpo and all(16 <= c[0] <= 17 for c in corpo), str(corpo[:3]))
        # 65 caracteres de Manrope cabem em cerca de 34em; a linha não pode ser mais larga que isso.
        check(f"{largura}px: linha do corpo até ~65 caracteres", all(c[1] <= 34.5 for c in corpo), str([round(c[1], 1) for c in corpo]))
        rotulos = page.evaluate(
            "() => [...document.querySelectorAll('.secao-rotulo')].map((r) => { const s = getComputedStyle(r);"
            " return [s.fontSize, s.textTransform, s.letterSpacing]; })"
        )
        check(
            f"{largura}px: rótulos 13px caixa alta 0,12em",
            all(r[0] == "13px" and r[1] == "uppercase" and abs(float(r[2][:-2]) - 1.56) < 0.05 for r in rotulos),
            str(rotulos),
        )
        context.close()


def test_sem_rolagem_horizontal(browser):
    for largura in (360, 390):
        context, page, errors = abrir(browser, largura)
        largo = page.evaluate("() => document.documentElement.scrollWidth - innerWidth")
        check(f"{largura}px: sem rolagem horizontal", largo <= 0, str(largo))
        fora = page.evaluate(
            "() => [...document.querySelectorAll('main *, footer *')].filter((e) => {"
            " if (e.parentElement.closest('.comparativo-rolagem')) return false;"
            " const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 0.5 || r.left < -0.5); })"
            ".map((e) => e.tagName + '.' + e.className).slice(0, 5)"
        )
        check(f"{largura}px: nada passa da borda", not fora, str(fora))
        context.close()


def test_costura_depois_da_porta(browser):
    for largura, altura in ((1440, 900), (390, 844)):
        for tier in ("completo", "leve", "estatico"):
            context, page, errors = abrir(browser, largura, tier, viewport={"width": largura, "height": altura})
            if tier != "estatico":
                abrir_porta(page)
            rolar_ate(page, "#potencial", "center")
            medida = page.evaluate(
                "() => { const t = document.querySelector('#topo').getBoundingClientRect();"
                " const d = document.querySelector('#demonstracoes').getBoundingClientRect();"
                " const p = document.querySelector('#potencial').getBoundingClientRect();"
                " return [t.bottom, d.bottom, p.top]; }"
            )
            check(f"{largura}px {tier}: Potencial começa onde a porta termina", abs(medida[0] - medida[2]) < 1, str(medida))
            check(f"{largura}px {tier}: demonstrações não invadem o Potencial", medida[1] <= medida[2] + 0.5, str(medida))
            context.close()


def test_exemplos_levam_a_demo(browser):
    """Cada exemplo da tabela (e do bloco do celular) sobe a página até a demonstração correspondente."""
    for largura in (1440, 390):
        context, page, errors = abrir(browser, largura)
        seletor = "#precos .comparativo-tabela a.comparativo-exemplo" if largura >= 700 else "#precos .comparativo-cel a.comparativo-exemplo"
        links = page.locator(seletor)
        hrefs = [links.nth(i).get_attribute("href") for i in range(links.count())]
        check(f"{largura}px: cinco exemplos com link", sorted(hrefs) == sorted(["#demo-vespera", "#demo-torra-lenta", "#demo-confete", "#demo-ana-lucas", "#demo-fio-de-luz"]), str(hrefs))
        rolar_ate(page, "#precos .comparativo", "center")
        links.nth(hrefs.index("#demo-confete")).click()
        page.wait_for_function(
            "() => { const r = document.getElementById('demo-confete').getBoundingClientRect(); return r.top > -4 && r.top < 60; }"
        )
        check(f"{largura}px: clicar em Confete sobe até a demonstração", True)
        check(f"{largura}px: exemplo sem erro de página", not errors, str(errors))
        context.close()


def test_quem_faz(browser):
    for largura in (1440, 390):
        for opcoes in ({}, {"reduced_motion": "reduce"}):
            context, page, errors = abrir(browser, largura, **opcoes)
            secao = page.locator("#quem-faz")
            check(f"{largura}px: seção quem faz", secao.count() == 1)
            if not secao.count():
                context.close()
                continue
            rolar_ate(page, "#quem-faz")
            check(f"{largura}px: h2 Nicolas", secao.locator("h2").text_content().strip() == "Nicolas")
            texto = secao.text_content()
            check(f"{largura}px: rótulo e texto aprovados", "Quem faz o seu site" in texto and "Sou eu quem conversa com você no WhatsApp" in texto and "Alcavo" in texto)
            check(f"{largura}px: 3 itens", secao.locator("li").count() == 3)
            check(f"{largura}px: sem foto", secao.locator("img").count() == 0)
            if opcoes:
                visivel = page.evaluate("() => [...document.querySelectorAll('#quem-faz p, #quem-faz li, #quem-faz h2')].every((e) => parseFloat(getComputedStyle(e).opacity) > 0.99)")
                check(f"{largura}px movimento reduzido: tudo visível", visivel)
            check(f"{largura}px: largura do layout igual à janela", page.evaluate("() => innerWidth") == largura)
            context.close()


def test_comparativo(browser):
    for largura in (1440, 390):
        context, page, errors = abrir(browser, largura)
        tabela = page.locator("#precos table.comparativo-tabela")
        check(f"{largura}px: tabela do comparativo", tabela.count() == 1)
        if not tabela.count():
            context.close()
            continue
        cabecas = [tabela.locator("thead th[scope=col]").nth(i).text_content() for i in range(tabela.locator("thead th[scope=col]").count())]
        check(f"{largura}px: colunas dos três tamanhos", [any(n in c for c in cabecas) for n in ("Essencial", "Profissional", "Sob medida")] == [True] * 3, str(cabecas))
        destaque = tabela.locator("thead th.comparativo-destaque")
        check(f"{largura}px: Profissional destacado com o selo", destaque.count() == 1 and "Profissional" in destaque.text_content() and "Recomendado" in destaque.text_content())
        check(f"{largura}px: largura do layout igual à janela (nada alarga a página)", page.evaluate("() => innerWidth") == largura, str(page.evaluate("() => innerWidth")))
        recursos = tabela.locator("tbody th[scope=row]")
        check(f"{largura}px: 8 recursos + exemplos + investimento", recursos.count() == 10, str(recursos.count()))
        valores = tabela.locator("tbody tr.comparativo-valor td")
        textos_valor = [" ".join(valores.nth(i).text_content().split()) for i in range(valores.count())]
        esperado_valor = ["a partir de R$ 1.400", "a partir de R$ 2.600", "a partir de R$ 4.000"]
        check(f"{largura}px: linha de investimento com os três valores", len(textos_valor) == 3 and all(textos_valor[i].startswith(v) for i, v in enumerate(esperado_valor)), str(textos_valor))
        if largura < 700:
            cel_valores = page.locator("#precos .comparativo-cel-valor .comparativo-preco")
            check("390px: cada bloco com o valor", [cel_valores.nth(i).text_content() for i in range(cel_valores.count())] == esperado_valor)
        exemplos = tabela.locator("tbody tr.comparativo-exemplos td")
        textos = [exemplos.nth(i).text_content().strip() for i in range(exemplos.count())]
        check(f"{largura}px: Sob medida sem exemplo e sem LUSTRO", len(textos) == 3 and "LUSTRO" not in " ".join(textos) and textos[2].startswith("–"), str(textos))
        ctas = page.locator("#precos a.comparativo-cta")
        placements = [ctas.nth(i).get_attribute("data-contact") for i in range(ctas.count())]
        check(f"{largura}px: botões com os placements dos tamanhos", placements == ["preco-essencial", "preco-profissional", "preco-sob-medida"], str(placements))
        for i in range(ctas.count()):
            a = ctas.nth(i)
            check(f"{largura}px: botão {i} nova aba segura", a.get_attribute("target") == "_blank" and "noopener" in (a.get_attribute("rel") or ""))
        check(f"{largura}px: sem rolagem horizontal na página", page.evaluate("() => document.documentElement.scrollWidth <= innerWidth"))
        celular = page.locator("#precos .comparativo-cel")
        check(f"{largura}px: formato certo (tabela no PC, blocos no celular)", tabela.is_visible() == (largura >= 700) and celular.is_visible() == (largura < 700))
        if largura < 700:
            check("390px: um bloco por tamanho, com todas as linhas", celular.locator("article").count() == 3 and celular.locator("article").nth(0).locator("li").count() == 8)
        if largura < 700:
            rolar_ate(page, "#potencial", "start")
            esperar(page, "() => (" + ESTADO_FLUTUANTE_JS + ")().visivel")
            rolar_ate(page, "#precos .comparativo-cel-tamanho:last-child", "end")
            check("390px: flutuante some sobre os botões da tabela", esperar(page, "() => (" + ESTADO_FLUTUANTE_JS + ")().oculto"))
        check(f"{largura}px: sem pageerror", not errors, str(errors))
        context.close()


# Topo: o botão diz que abre o WhatsApp; "Ver exemplos" desce até as demonstrações (abrindo a porta).
DEMOS_NA_TELA_JS = (
    "() => { const r = document.getElementById('demonstracoes-titulo').getBoundingClientRect();"
    " return r.top >= -4 && r.top < innerHeight * 0.75; }"
)


def test_topo_botao_e_ver_exemplos(browser):
    for largura, tier in ((1440, "completo"), (390, "leve"), (390, "estatico")):
        nome = f"{largura}px {tier}"
        context, page, errors = abrir(browser, largura, tier)
        cta = page.locator("#topo a.door-cta")
        check(f"{nome}: botão do topo diz o que faz", "Pedir orçamento no WhatsApp" in cta.text_content())
        href = unquote(cta.get_attribute("href") or "")
        check(f"{nome}: botão do topo abre o WhatsApp com pedido de orçamento", cta.get_attribute("data-contact") == "topo" and "orçamento" in href, href)
        ver = page.locator("#topo a.door-ver")
        check(f"{nome}: link Ver exemplos", ver.count() == 1 and ver.get_attribute("href") == "#demonstracoes")
        alvo = ver.bounding_box()
        check(f"{nome}: Ver exemplos com alvo de 44 px", alvo is not None and alvo["height"] >= 43.5, str(alvo))
        check(f"{nome}: Ver exemplos visível na primeira tela", alvo is not None and alvo["y"] + alvo["height"] <= page.viewport_size["height"], str(alvo))
        ver.click()
        check(f"{nome}: Ver exemplos leva às demonstrações", esperar(page, DEMOS_NA_TELA_JS, timeout=6000))
        if tier != "estatico":
            check(f"{nome}: porta aberta depois do link", esperar(page, "() => window.__door.progress > 0.99", timeout=6000), str(page.evaluate("() => window.__door.progress")))
        check(f"{nome}: sem pageerror", not errors, str(errors))
        context.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)
        for teste in (
            test_ancoras_ordem_e_fundos,
            test_precos,
            test_numeros_em_tinta,
            test_ambar_nunca_texto_no_claro,
            test_faq_sem_js,
            test_faq_teclado_e_foco,
            test_rodape_sem_redes,
            test_flutuante_nao_cobre,
            test_flutuante_movimento_reduzido,
            test_tipografia,
            test_sem_rolagem_horizontal,
            test_costura_depois_da_porta,
            test_comparativo,
            test_quem_faz,
            test_exemplos_levam_a_demo,
            test_topo_botao_e_ver_exemplos,
        ):
            try:
                teste(browser)
            except Exception as erro:
                check(f"{teste.__name__} terminou sem exceção", False, str(erro).splitlines()[0])
        browser.close()
    finish()
