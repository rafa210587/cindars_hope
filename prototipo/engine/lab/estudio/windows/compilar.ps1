[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$Html,
    [Parameter(Mandatory)][string]$Destino
)

$ErrorActionPreference = 'Stop'
if ($Html -notmatch '^(?:[a-z]:[\\/]|\\\\).+\.html$' -or $Destino -notmatch '^(?:[a-z]:[\\/]|\\\\).+\.exe$') {
    throw 'Informe caminhos absolutos para o arquivo .html e o destino .exe.'
}
$Html = [IO.Path]::GetFullPath($Html)
$Destino = [IO.Path]::GetFullPath($Destino)
if (-not [IO.File]::Exists($Html) -or (Get-Item -LiteralPath $Html).Length -eq 0) {
    throw 'HTML ausente ou vazio.'
}
if (Test-Path -LiteralPath $Destino) { throw "Destino existente, preservado em $Destino" }
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not [IO.File]::Exists($csc)) { throw 'Instale o compilador .NET Framework 4 de 64 bits.' }

# Criar a montagem ao lado do destino para publicar sem substituir outro arquivo.
$pasta = [IO.Path]::GetDirectoryName($Destino)
$temporaria = Join-Path $pasta ('vaalara-' + [Guid]::NewGuid().ToString('N'))
$recurso = Join-Path $temporaria 'projeto.html'
$exe = Join-Path $temporaria 'Vaalara.exe'
$fonte = Join-Path $PSScriptRoot 'Vaalara.cs'
New-Item -ItemType Directory -Path $temporaria | Out-Null
try {
    [IO.File]::Copy($Html, $recurso, $false)
    Push-Location -LiteralPath $temporaria
    try {
        & $csc /nologo /target:winexe /platform:anycpu /optimize+ /codepage:65001 /reference:System.Windows.Forms.dll /out:Vaalara.exe /resource:projeto.html,projeto.html $fonte
        if ($LASTEXITCODE -ne 0) { throw "Erro de compilacao $LASTEXITCODE." }
        $hash = Get-FileHash -LiteralPath $recurso -Algorithm SHA256
        $verificacao = & $exe --verificar | Out-String
        if ($LASTEXITCODE -ne 0 -or $verificacao.Trim() -ne $hash.Hash) {
            throw 'Falha na verificacao do recurso HTML incorporado.'
        }
    }
    finally { Pop-Location }
    [IO.File]::Move($exe, $Destino)
    [pscustomobject]@{ Destino = $Destino; SHA256Html = $hash.Hash }
}
finally {
    if (Test-Path -LiteralPath $recurso) { Remove-Item -LiteralPath $recurso -Force }
    if (Test-Path -LiteralPath $exe) { Remove-Item -LiteralPath $exe -Force }
    [IO.Directory]::Delete($temporaria, $false)
}
