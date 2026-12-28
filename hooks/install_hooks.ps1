param(
    [string]$RepoPath = ".",
    [switch]$DryRun
)
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$GateScript = Join-Path $Root "hooks\quality_gate.py"
$PythonCmd = (Get-Command python -ErrorAction SilentlyContinue).Source
if (-not $PythonCmd) { $PythonCmd = "python" }

$TargetRepo = (Resolve-Path $RepoPath).Path
$HooksDir = Join-Path $TargetRepo ".git\hooks"
$PreCommit = Join-Path $HooksDir "pre-commit"

$HookContent = @"
#!/bin/sh
"$($PythonCmd -replace '\\', '/')" "$($GateScript -replace '\\', '/')" --cwd .
"@

Write-Host "=== Git pre-commit hook ($PreCommit) ==="
Write-Host $HookContent
Write-Host ""
Write-Host "=== Claude Code Stop hook (~/.claude/settings.json) ==="
$ClaudeSnippet = @{
    hooks = @{
        Stop = @(
            @{
                matcher = ""
                hooks = @(
                    @{
                        type = "command"
                        command = "`"$PythonCmd`" `"$GateScript`" --claude-stop-hook"
                    }
                )
            }
        )
    }
}
Write-Host ($ClaudeSnippet | ConvertTo-Json -Depth 6)

if (-not $DryRun) {
    if (-not (Test-Path $HooksDir)) {
        throw "No .git\hooks directory found at $HooksDir"
    }
    if ((Test-Path $PreCommit) -and (-not (Test-Path "$PreCommit.bak"))) {
        Copy-Item $PreCommit "$PreCommit.bak"
    }
    [System.IO.File]::WriteAllText($PreCommit, $HookContent.Replace("`r`n", "`n"), [System.Text.UTF8Encoding]::new($false))
    Write-Host "Installed Git pre-commit hook at $PreCommit"
}
