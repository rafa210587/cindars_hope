[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidatePattern('^[A-Za-z0-9_-]{1,60}$')][string]$Sessao,
    [Parameter(Mandatory)][ValidateSet('capturar','preparar','gravar','repetir','treinar','importar','percurso','forjar','estilo')][string]$Acao,
    [ValidateSet('espada','lanceiro','mago','arqueiro','adaga','forjado')][string]$Estilo = 'espada',
    [ValidateSet('combate','grupo','retirada','travessia','cerco','corredor','chefe','expedicao')][string]$Exercicio = 'combate',
    [ValidateRange(1,50)][int]$Vezes = 1,
    [ValidateRange(1,9000)][int]$Quadros,
    [switch]$SemPreparo,
    [string]$Unity = 'C:\Unity\6000.5.7f1\Editor\Unity.exe'
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$base = Join-Path $root 'Library/GameLab/Academia'
$dir = Join-Path $base $Sessao
$Acao = $Acao.ToLowerInvariant()
$Exercicio = $Exercicio.ToLowerInvariant()
if ($Acao -in 'preparar','percurso') { $Exercicio = 'expedicao' }
$Estilo = $Estilo.ToLowerInvariant()
if ($Acao -eq 'estilo' -and $Estilo -eq 'espada') { throw 'Para a espada use preparar.' }
if ($Acao -in 'forjar','estilo') { $Exercicio = 'combate' }
if ($Estilo -ne 'espada' -and $Acao -notin 'estilo','percurso') { throw 'Use -Estilo com estilo ou percurso.' }
if ($Sessao -eq '_logs') { throw 'Nome reservado para os registros.' }
if ($Quadros -and $Acao -ne 'gravar') { throw 'O orçamento de quadros é definido apenas ao gravar.' }
if ($Quadros -gt 2250 -and $Exercicio -ne 'expedicao') { throw 'Limite de 2250 quadros para exercícios curtos.' }
if ($SemPreparo -and $Acao -ne 'importar') { throw 'Use -SemPreparo apenas ao importar.' }
$create = $Acao -in 'capturar','importar'
if ($create -and (Test-Path -LiteralPath $dir)) { throw "A sessão $Sessao já existe." }
if ($Vezes -gt 1 -and $Acao -notin 'treinar','repetir') { throw 'Use -Vezes apenas para treinar ou repetir.' }
if ($Acao -eq 'importar') {
    $fixture = Join-Path $root 'prototipo/evidencia/game-lab/unity/academia'
    $files = 'partida.json','partida.sha256','combate.json','grupo.json','travessia.json','retirada.json','cerco.json','corredor.json','chefe.json'
    if (!$SemPreparo) { $files += 'preparada.json','preparada.sha256','expedicao.json' }
    foreach ($name in $files) {
        if (!(Test-Path -LiteralPath (Join-Path $fixture $name))) { throw "Referência ausente $name" }
    }
    $null = New-Item -ItemType Directory -Path $dir -Force
    foreach ($name in $files) { Copy-Item -LiteralPath (Join-Path $fixture $name) -Destination $dir }
}
if ($Acao -ne 'capturar') {
    $hash = (Get-FileHash -LiteralPath (Join-Path $dir 'partida.json') -Algorithm SHA256).Hash
    if ($hash -ne (Get-Content -LiteralPath (Join-Path $dir 'partida.sha256') -Raw).Trim()) { throw 'Save divergente.' }
    if ($Acao -eq 'importar') {
        if (!$SemPreparo) {
            $hash = (Get-FileHash -LiteralPath (Join-Path $dir 'preparada.json')).Hash
            if ($hash -ne (Get-Content (Join-Path $dir 'preparada.sha256') -Raw).Trim()) { throw 'Preparação divergente.' }
        }
        Write-Output "Sessão $Sessao importada em $dir"
        return
    }
    $recorded = Test-Path -LiteralPath (Join-Path $dir "$Exercicio.json")
    if ($Acao -eq 'gravar' -and $recorded) { throw 'Já há uma gravação. Use repetir ou treinar.' }
    if ($Acao -eq 'preparar') {
        if ($recorded -or (Test-Path (Join-Path $dir 'preparada.json'))) { throw 'Use uma sessão sem preparação.' }
    } elseif ($Exercicio -eq 'expedicao' -and $Estilo -eq 'espada') {
        $ready = (Get-FileHash -LiteralPath (Join-Path $dir 'preparada.json')).Hash
        if ($ready -ne (Get-Content (Join-Path $dir 'preparada.sha256') -Raw).Trim()) { throw 'Preparação divergente.' }
    }
    if ($Acao -in 'repetir','treinar' -and !$recorded) { throw "Grave $Exercicio antes de $Acao." }
}
$lockFile = Join-Path $root 'Temp/UnityLockfile'
if (Test-Path -LiteralPath $lockFile) {
    # A closed batch editor can leave an empty file behind. Never remove a lock.
    if (Get-Process -Name Unity -ErrorAction SilentlyContinue) { throw 'O projeto já está aberto na Unity.' }
    [IO.File]::Open($lockFile, 'Open', 'Read', 'None').Dispose()
}
$method = if ($create) { 'CaptureAcademy' } else { 'AcademyDrill' }
$filter = "CindarsHope.Tests.PlayMode.Composition.GameLabPlayerControlsTests.$method"
$logs = Join-Path $base '_logs'
$null = New-Item -Path $logs -ItemType Directory -Force
$vars = 'VAALARA_LAB_SESSION','VAALARA_LAB_DRILL','VAALARA_LAB_MODE','VAALARA_LAB_FRAMES','VAALARA_LAB_STYLE'
$before = @{}
foreach ($key in $vars) { $before[$key] = [Environment]::GetEnvironmentVariable($key) }
try {
    $env:VAALARA_LAB_SESSION = $Sessao
    $env:VAALARA_LAB_DRILL = if ($Acao -eq 'forjar') { 'forja' } elseif ($Acao -eq 'estilo') { $Estilo } else { $Exercicio }
    $env:VAALARA_LAB_STYLE = $Estilo
    $env:VAALARA_LAB_MODE = @{gravar='record'; repetir='replay'; treinar='train'; preparar='prepare'; percurso='journey'; forjar='forge'; estilo='style'}[$Acao]
    $env:VAALARA_LAB_FRAMES = if ($Quadros) { "$Quadros" } else { $null }
    $failed = 0
    for ($n = 1; $n -le $Vezes; $n++) {
        $tag = if ($Acao -eq 'percurso') { $Estilo } else { $env:VAALARA_LAB_DRILL }
        $id = "$Sessao-$tag-$Acao-" + [guid]::NewGuid().ToString('N')
        $xml = Join-Path $logs "$id.xml"
        $log = Join-Path $logs "$id.log"
        $argsUnity = @('-batchmode','-force-d3d11','-projectPath',('"{0}"' -f $root),'-runTests','-testPlatform','PlayMode','-testFilter',$filter,'-testResults',('"{0}"' -f $xml),'-logFile',('"{0}"' -f $log))
        Write-Output "[$n/$Vezes] $log"
        $p = Start-Process -FilePath $Unity -ArgumentList $argsUnity -WindowStyle Hidden -PassThru
        $p.WaitForExit()
        $lines = @(Select-String -LiteralPath $log -Pattern '^Academia |error CS' | ForEach-Object Line)
        $lines
        if ($Acao -eq 'treinar') {
            $result = $lines | Where-Object { $_ -match '^Academia result ' } | Select-Object -Last 1
            if ($result -match 'file=([a-z]+-train-[a-f0-9]+\.json)$') {
                $trial = Get-Content -LiteralPath (Join-Path $dir $Matches[1]) -Raw | ConvertFrom-Json
                $ref = Get-Content -LiteralPath (Join-Path $dir "$Exercicio.json") -Raw | ConvertFrom-Json
                $summary = [ordered]@{
                    arquivo = $id
                    exercicio = $Exercicio
                    referencia = $ref.outcome
                    resultado = $trial.outcome
                    variacaoQuadros = $trial.keys.Count - $ref.keys.Count
                    variacaoDano = $trial.damage - $ref.damage
                    variacaoAbates = $trial.kills - $ref.kills
                    vidaFinal = $trial.hp
                }
                switch ($Exercicio) {
                    'cerco' {
                        $summary.inicioCerco = $trial.triggerFrame
                        $summary.anguloMaximo = $trial.angle
                        $summary.quadrosLivres = $trial.clearFrames
                    }
                    'corredor' {
                        $summary.largura = $trial.width
                        $summary.comprimento = $trial.length
                    }
                    { $_ -in 'chefe','expedicao' } {
                        $summary.segundos = [math]::Round($trial.keys.Count * $trial.step, 2)
                        $summary.vidaInicialChefe = $trial.bossStart
                        $summary.vidaChefe = $trial.bossHp
                        $summary.acertos = $trial.bossHits
                        $summary.danoChefe = $trial.bossDamage
                        $summary.variacaoDanoChefe = $trial.bossDamage - $ref.bossDamage
                        $summary.portaoAberto = $trial.gateOpen
                        $summary.fasesAtivas = $trial.hasPhases
                    }
                }
                $summary | ConvertTo-Json -Compress | Tee-Object -FilePath (Join-Path $logs "$id.json")
            }
        }
        [xml]$doc = Get-Content -LiteralPath $xml -Raw
        $case = $doc.SelectSingleNode('//test-case')
        if ($p.ExitCode -ne 0 -or $case.fullname -ne $filter -or $case.result -ne 'Passed') {
            $failed++
            $doc.SelectNodes('//test-case/failure/message') | ForEach-Object InnerText
            continue
        }
        & (Join-Path $PSScriptRoot 'ScanUnityLogs.ps1') -Context Tests -LogFile $log -ResultsPath $xml
        if ($LASTEXITCODE -ne 0) { $failed++ }
    }
    if ($failed) { throw "$failed de $Vezes execuções falharam. Consulte $logs." }
} finally {
    foreach ($key in $vars) { [Environment]::SetEnvironmentVariable($key, $before[$key]) }
}
