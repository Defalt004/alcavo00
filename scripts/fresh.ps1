# Mata o servidor da porta 4180, recompila e sobe o servidor em segundo plano.
$ErrorActionPreference = 'Stop'
$porta = 4180
$raiz = Split-Path -Parent $PSScriptRoot
Set-Location $raiz

Get-NetTCPConnection -LocalPort $porta -State Listen -ErrorAction SilentlyContinue |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }

npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build falhou.' }

Start-Process -FilePath node -ArgumentList 'scripts/serve.mjs' -WorkingDirectory $raiz -WindowStyle Hidden

$limite = (Get-Date).AddSeconds(30)
while ((Get-Date) -lt $limite) {
  if (Get-NetTCPConnection -LocalPort $porta -State Listen -ErrorAction SilentlyContinue) {
    Write-Host "Servidor no ar em http://127.0.0.1:$porta"
    exit 0
  }
  Start-Sleep -Milliseconds 300
}
throw "O servidor nao respondeu na porta $porta."
