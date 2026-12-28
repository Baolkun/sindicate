param(
    [switch]$ApplyCodex,
    [switch]$ApplyAntigravity
)
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$McpPath = (Join-Path $Root "sindicate_mcp.py")
$PythonCmd = (Get-Command python -ErrorAction SilentlyContinue).Source
if (-not $PythonCmd) { $PythonCmd = "python" }

$McpEscaped = $McpPath -replace "\\", "\\"
$PyEscaped = $PythonCmd -replace "\\", "\\"

$CodexBlock = @"
[mcp_servers.sindicate]
command = "$PyEscaped"
args = ["$McpEscaped"]
"@

$JsonSnippet = @"
{
  "mcpServers": {
    "sindicate": {
      "command": "$PyEscaped",
      "args": ["$McpEscaped"]
    }
  }
}
"@

Write-Host "=== OpenAI Codex (~/.codex/config.toml) ==="
Write-Host $CodexBlock
Write-Host ""
Write-Host "=== Google Antigravity / Claude Code MCP JSON ==="
Write-Host $JsonSnippet

if ($ApplyCodex) {
    $CodexDir = Join-Path $env:USERPROFILE ".codex"
    if ($env:CODEX_HOME) { $CodexDir = $env:CODEX_HOME }
    New-Item -ItemType Directory -Force -Path $CodexDir | Out-Null
    $CodexCfg = Join-Path $CodexDir "config.toml"
    $Existing = if (Test-Path $CodexCfg) { Get-Content -Raw $CodexCfg } else { "" }
    if ($Existing -notmatch "\[mcp_servers\.sindicate\]") {
        Add-Content -Path $CodexCfg -Value "`n$CodexBlock`n" -Encoding UTF8
        Write-Host "Updated $CodexCfg"
    } else {
        Write-Host "Sindicate MCP entry already exists in $CodexCfg"
    }
}

if ($ApplyAntigravity) {
    $AgyDir = Join-Path $env:USERPROFILE ".gemini\antigravity"
    if ($env:ANTIGRAVITY_HOME) { $AgyDir = $env:ANTIGRAVITY_HOME }
    New-Item -ItemType Directory -Force -Path $AgyDir | Out-Null
    $AgyCfg = Join-Path $AgyDir "mcp_config.json"
    if (Test-Path $AgyCfg) {
        $Cfg = Get-Content -Raw $AgyCfg | ConvertFrom-Json
    } else {
        $Cfg = [pscustomobject]@{}
    }
    if (-not $Cfg.PSObject.Properties["mcpServers"]) {
        $Cfg | Add-Member -NotePropertyName mcpServers -NotePropertyValue ([pscustomobject]@{})
    }
    $Entry = [pscustomobject]@{ command = $PythonCmd; args = @($McpPath) }
    if ($Cfg.mcpServers.PSObject.Properties["sindicate"]) {
        $Cfg.mcpServers.sindicate = $Entry
    } else {
        $Cfg.mcpServers | Add-Member -NotePropertyName sindicate -NotePropertyValue $Entry
    }
    $Cfg | ConvertTo-Json -Depth 10 | Set-Content -Path $AgyCfg -Encoding UTF8
    Write-Host "Updated $AgyCfg"
}
