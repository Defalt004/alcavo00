# Política de segurança

## Como relatar uma vulnerabilidade

Encontrou uma falha de segurança neste projeto? Relate de forma **privada** pelo GitHub:
[Security → Report a vulnerability](https://github.com/Defalt004/alcavo00/security/advisories/new).

Não abra uma issue pública para falhas de segurança. Respondo em até 7 dias e aviso quando a correção for publicada.

## O que este projeto faz para se proteger

- **Site estático:** não há servidor de aplicação, login, banco de dados, pagamentos nem upload. Os formulários não enviam dados a nenhum servidor; quando há contato, ele abre o WhatsApp com uma mensagem pronta. A página usa o Pixel da Meta para medir os anúncios (o ID do Pixel é público por natureza, não é segredo); a CSP só libera os domínios da Meta e do Google necessários para isso.
- **Cabeçalhos de segurança** na hospedagem: Content-Security-Policy, HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` e `Permissions-Policy` (câmera, microfone e localização bloqueados).
- **Sem segredos no código:** `.env`, chaves e mapas de código ficam fora do Git, e a varredura de segredos com bloqueio de envio do GitHub está ativa.
- **Dependências monitoradas** pelo Dependabot, com alertas e atualizações de segurança automáticas.
- **Branch principal protegida** contra exclusão e reescrita de histórico.

## Versões atendidas

Só a versão publicada na branch principal recebe correções.
