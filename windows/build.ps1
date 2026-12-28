param(
    [switch]$Exe,
    [switch]$SkipTests
)
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$Root = Split-Path -Parent $PSScriptRoot
Push-Location $Root
try {
    if (-not $SkipTests) {
        Write-Host "Running Python tests..."
        python -m unittest discover -s . -p "test_*.py"
        if ($LASTEXITCODE -ne 0) { throw "Python tests failed" }

        Write-Host "Running Node tests..."
        Get-ChildItem -Filter "test_*.mjs" | ForEach-Object {
            node $_.FullName
            if ($LASTEXITCODE -ne 0) { throw "Node test failed: $($_.Name)" }
        }
    }

    $Dist = Join-Path $Root "dagitim"
    $Stage = Join-Path $Dist "Sindicate-win"
    $Zip = Join-Path $Dist "Sindicate-win.zip"

    if (Test-Path $Stage) { Remove-Item -Recurse -Force $Stage }
    if (Test-Path $Zip) { Remove-Item -Force $Zip }
    New-Item -ItemType Directory -Force -Path $Stage | Out-Null

    $PyFiles = @("sunucu.py", "islem.py", "limit.py", "notlar.py", "sistem.py", "kalite.py", "kopru.py", "sindicate_mcp.py")
    foreach ($f in $PyFiles) {
        Copy-Item (Join-Path $Root $f) (Join-Path $Stage $f)
    }
    Copy-Item -Recurse (Join-Path $Root "web") (Join-Path $Stage "web")
    Copy-Item -Recurse (Join-Path $Root "windows") (Join-Path $Stage "windows")
    Copy-Item -Recurse (Join-Path $Root "hooks") (Join-Path $Stage "hooks")
    Copy-Item (Join-Path $Root "README.md") (Join-Path $Stage "README.md")
    Copy-Item (Join-Path $Root "LICENSE") (Join-Path $Stage "LICENSE")

    Push-Location $Stage
    try {
        python -B -c "import sunucu"
        if ($LASTEXITCODE -ne 0) { throw "Staged import check failed" }
    } finally {
        Pop-Location
    }

    if ($Exe) {
        if (Get-Command pyinstaller -ErrorAction SilentlyContinue) {
            Write-Host "Building standalone executable with PyInstaller..."
            $IconArg = @()
            $IconPath = Join-Path $Root "windows\simge.ico"
            if (Test-Path $IconPath) { $IconArg = @("--icon", $IconPath) }
            pyinstaller --noconfirm --onefile --windowed --name Sindicate @IconArg `
                --add-data "web;web" `
                --add-data "hooks;hooks" `
                --add-data "sunucu.py;." `
                --add-data "islem.py;." `
                --add-data "limit.py;." `
                --add-data "notlar.py;." `
                --add-data "sistem.py;." `
                --add-data "kalite.py;." `
                --add-data "kopru.py;." `
                --add-data "sindicate_mcp.py;." `
                "windows\sindicate_win.py"
            if (Test-Path "dist\Sindicate.exe") {
                Copy-Item "dist\Sindicate.exe" (Join-Path $Stage "Sindicate.exe")
            }
        } else {
            Write-Warning "PyInstaller not found; continuing with portable Python package."
        }
    }

    Compress-Archive -Path (Join-Path $Stage "*") -DestinationPath $Zip -Force
    Write-Host "Built $Zip"
} finally {
    Pop-Location
}
