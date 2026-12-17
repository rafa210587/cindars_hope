$ErrorActionPreference = 'Stop'
$temporaria = Join-Path ([IO.Path]::GetTempPath()) ('Vaalara teste ' + [Guid]::NewGuid().ToString('N'))
$amostra = Join-Path $temporaria 'Amostra #1.html'
$exe = Join-Path $temporaria 'Amostra #1.exe'
$compilar = Join-Path $PSScriptRoot 'compilar.ps1'
New-Item -ItemType Directory -Path $temporaria | Out-Null
try {
    [IO.File]::WriteAllText($amostra, '<!doctype html><meta charset="utf-8"><title>Vaalara</title><p>Teste de exportacao.</p>')
    & $compilar -Html $amostra -Destino $exe | Out-Null
    $hash = (& $exe --verificar | Out-String).Trim()
    if ($LASTEXITCODE -ne 0 -or $hash -ne (Get-FileHash -LiteralPath $amostra).Hash) {
        throw 'HTML divergente.'
    }
    $antes = (Get-FileHash -LiteralPath $exe).Hash
    $recusado = $false
    try { & $compilar -Html $amostra -Destino $exe }
    catch {
        if ($_.Exception.Message -notlike 'Destino existente*') { throw }
        $recusado = $true
    }
    if (-not $recusado -or (Get-FileHash -LiteralPath $exe).Hash -ne $antes) {
        throw 'O destino existente precisa ser preservado.'
    }
    Write-Output "PASS compilacao, --verificar, SHA256 $hash e destino preservado."
}
finally {
    if (Test-Path -LiteralPath $amostra) { Remove-Item -LiteralPath $amostra }
    if (Test-Path -LiteralPath $exe) { Remove-Item -LiteralPath $exe }
    [IO.Directory]::Delete($temporaria, $false)
}
