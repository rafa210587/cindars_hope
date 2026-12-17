# Pure syntax inventory for the Codex shell hook. Never resolve or invoke a command.
using namespace System.Management.Automation.Language

function Get-CommandShape {
    param([string]$Text)
    if ([string]::IsNullOrWhiteSpace($Text)) { return 'empty' }
    if ($Text.Length -gt 8192) { return 'oversize' }
    if ($Text -match '(?i)\busing\s+(module|assembly|namespace)\b|#requires\b') { return 'unsupported' }
    $tokens = $null
    $errors = $null
    $tree = [Parser]::ParseInput($Text, [ref]$tokens, [ref]$errors)
    if ($errors.Count) { return 'parse_error' }
    if ($tree.BeginBlock -or $tree.ProcessBlock -or $tree.ParamBlock -or
        $tree.DynamicParamBlock -or $tree.EndBlock.Traps.Count) { return 'dynamic' }
    $statements = $tree.EndBlock.Statements
    if (-not $statements.Count) { return 'empty' }
    $batch = $statements.Count -gt 1
    $shape = 'simple'
    foreach ($statement in $statements) {
        if ($statement -isnot [PipelineAst] -or $statement.Background) { return 'dynamic' }
        $family = $null
        $index = 0
        foreach ($part in $statement.PipelineElements) {
            if ($part -isnot [CommandAst] -or $part.InvocationOperator -ne [TokenKind]::Unknown) {
                return 'dynamic'
            }
            if ($part.Redirections.Count) { return 'redirect' }
            $words = $part.CommandElements
            foreach ($word in $words) {
                if ($word -is [CommandParameterAst] -and -not $word.Argument) { continue }
                if ($word -is [StringConstantExpressionAst] -or $word -is [ConstantExpressionAst]) { continue }
                return 'dynamic'
            }
            $name = $part.GetCommandName()
            if ($part.Extent.Text -match '(?i)\s-(?:OutVariable|PipelineVariable|ErrorVariable|WarningVariable|ov|pv|ev|wv)\b') {
                return 'dynamic'
            }
            if ($name -eq 'git' -and $part.Extent.Text -match '\s--(?:output|ext-diff|textconv)\b') {
                return 'unsupported'
            }
            if ($name -eq 'rg' -and $part.Extent.Text -match '\s--pre\b') { return 'unsupported' }
            if ($name -in @('Set-Content','Add-Content','Out-File','Tee-Object','Remove-Item','Move-Item')) {
                return 'write'
            }
            if ($index++ -eq 0) {
                if ($name -eq 'Get-Content') { $family = 'read' }
                elseif ($name -in @('Get-ChildItem','Get-Item','Test-Path','Resolve-Path')) { $family = 'inventory' }
                elseif ($name -eq 'Select-String') { $family = 'text_search' }
                elseif ($name -eq 'rg') { $family = 'search' }
                elseif ($name -eq 'git' -and $words.Count -gt 1 -and $words[1].Extent.Text -cin @('diff','status')) { $family = 'git' }
                elseif ($name -in @('node','node.exe') -and $words.Count -gt 1 -and $words[1].Extent.Text -ceq '--test') {
                    $family = 'tap'
                } elseif ($name -in @('node','node.exe')) {
                    if ($words.Count -lt 2) { return 'node_other' }
                    $first = $words[1].Extent.Text
                    if ($first -cin @('--check','-c')) { return 'node_check' }
                    if ($first -cin @('-e','--eval','-p','--print','-')) { return 'node_inline' }
                    if ($first -match '\.(?:cjs|mjs|js)[''"]?$') { return 'node_script' }
                    return 'node_other'
                } elseif ($name -in @('Copy-Item','New-Item','Rename-Item','Clear-Content')) {
                    return 'write'
                } elseif ($name -in @('Set-Location','Push-Location','Pop-Location','cd')) {
                    return 'change_directory'
                } elseif ($name -in @('python','python.exe','python3','py')) {
                    return 'python'
                } elseif ($name -in @('Start-Process','Stop-Process','Start-Job')) {
                    return 'process'
                } elseif ($name -in @('Get-Date','Get-Process','Get-NetTCPConnection','Get-Location','Get-Command')) {
                    return 'environment'
                } elseif ($name -eq 'git') {
                    return 'git_other'
                } elseif ($name -in @('Add-Type','Import-Module','Invoke-Expression')) {
                    return 'dynamic'
                } else { return 'other' }
                continue
            }
            if ($name -eq 'Select-Object' -and
                $part.Extent.Text -match '^Select-Object(?:\s+-(?:Skip|First|Last)\s+\d+)+$') {
                if ($shape -ne 'simple') { $shape = 'multi' }
                elseif ($part.Extent.Text -match '\s-Last\s') { $shape = 'tail' }
                else { $shape = 'range' }
            } elseif ($name -eq 'Select-String') {
                if ($shape -ne 'simple') { $shape = 'multi' } else { $shape = 'match' }
            } else { return 'other_pipeline' }
        }
        if ($batch -and $family -eq 'tap') { return 'mixed_batch' }
    }
    if ($batch) { return 'read_batch' }
    if ($shape -eq 'simple' -and $family -in @('inventory','text_search')) { return $family }
    if ($shape -eq 'simple') { return 'simple' }
    return $family + '_' + $shape
}
