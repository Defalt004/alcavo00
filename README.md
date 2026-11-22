# Alcavo, landing (Site05)

Landing de uma página da Alcavo: sites para negócios locais, com a conversa no WhatsApp.
Next.js (exportação estática), GSAP e Lenis. Ainda não publicada.

## Rodar

    npm install
    npm run fresh      # compila e sobe em http://127.0.0.1:4180

## Testar

    npm test                              # lógica (Node)
    python -P tests-browser/run_all.py    # navegador (Playwright), 1440 e 390 px

`?tier=completo|leve|estatico` força o nível de animação. Instruções do projeto em
`CLAUDE.md`; estado e pendências em `CONTINUIDADE.md`.
