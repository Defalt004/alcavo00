# Recompila e reinicia a prévia da porta 4180. No modo interativo, abre o navegador e mantém o servidor no console.
param([switch]$Interativo)

$ErrorActionPreference = 'Stop'
$porta = 4180
$raiz = Split-Path -Parent $PSScriptRoot
Set-Location $raiz

# Resolve o executável usado no PATH do npm. Start-Process com "node" pode abrir
# o wrapper node.ps1 no editor em vez de executá-lo ao usar o Node pelo npx.
$nodeExe = & cmd.exe /d /c 'node -p process.execPath'
if ($LASTEXITCODE -ne 0 -or -not $nodeExe -or -not (Test-Path -LiteralPath $nodeExe -PathType Leaf)) {
  throw 'Nao foi possivel localizar o executavel do Node.js. Instale o Node.js 22 e tente novamente.'
}

Get-NetTCPConnection -LocalPort $porta -State Listen -ErrorAction SilentlyContinue |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }

npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw 'Build falhou.' }

$env:ALCAVO_HOST = '127.0.0.1'
$env:ALCAVO_PORT = [string]$porta
if ($Interativo) {
  & $nodeExe scripts/serve.mjs --open
  exit $LASTEXITCODE
}

Start-Process -FilePath $nodeExe -ArgumentList 'scripts/serve.mjs' -WorkingDirectory $raiz -WindowStyle Hidden

$limite = (Get-Date).AddSeconds(30)
while ((Get-Date) -lt $limite) {
  if (Get-NetTCPConnection -LocalPort $porta -State Listen -ErrorAction SilentlyContinue) {
    Write-Host "Servidor no ar em http://127.0.0.1:$porta"
    exit 0
  }
  Start-Sleep -Milliseconds 300
}
throw "O servidor nao respondeu na porta $porta."
