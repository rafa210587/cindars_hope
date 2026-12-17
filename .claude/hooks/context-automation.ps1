# Optional Codex views and accounting. Leave the original call intact on any hook error.
$ErrorActionPreference = 'Stop'
try {
    $root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
    $python = (Get-Command python.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
    $raw = [Console]::In.ReadToEnd()
    if (-not $raw) { exit 0 }
    # Keep observation independent from routing. Send the original envelope unchanged.
    $env:CINDARS_OBSERVED_SHAPE = $null
    try {
        $eventData = ConvertFrom-Json -InputObject $raw -ErrorAction Stop
        if ($eventData.hook_event_name -eq 'PreToolUse' -and
            $eventData.tool_input.command -is [string]) {
            . (Join-Path $root 'tools/codex/Measure-CommandShape.ps1')
            $env:CINDARS_OBSERVED_SHAPE = Get-CommandShape -Text $eventData.tool_input.command
        }
    } catch {
        $env:CINDARS_OBSERVED_SHAPE = 'observer_error'
    }
    $OutputEncoding = New-Object System.Text.UTF8Encoding($false)
    $raw | & $python -I -B (Join-Path $root 'tools/codex/context_automation.py')
} catch {
    [Console]::Error.WriteLine('Context automation unavailable. Keep original command.')
}
exit 0
