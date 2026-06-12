$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$Godot = Join-Path $Root "Godot_v4.6.3-stable_win64_console.exe"
$BuildWeb = Join-Path $Root "build\web"
$DeployWeb = Join-Path $Root "deploy\web"

if (-not (Test-Path $Godot)) {
    throw "Godot console executable not found: $Godot"
}

New-Item -ItemType Directory -Force -Path $BuildWeb | Out-Null
New-Item -ItemType Directory -Force -Path $DeployWeb | Out-Null

Write-Host "Running smoke test..."
& $Godot --headless --path $Root --script res://tests/smoke_test.gd
if ($LASTEXITCODE -ne 0) {
    throw "Smoke test failed."
}

Write-Host "Exporting Godot Web build..."
& $Godot --headless --path $Root --export-release Web (Join-Path $BuildWeb "index.html")
if ($LASTEXITCODE -ne 0) {
    throw "Godot Web export failed."
}

$DeployWebResolved = Resolve-Path $DeployWeb
if (-not $DeployWebResolved.Path.StartsWith($Root.Path, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to clean deploy web outside workspace: $DeployWebResolved"
}

Write-Host "Mirroring build/web -> deploy/web..."
Get-ChildItem -LiteralPath $DeployWebResolved.Path -Force | Remove-Item -Recurse -Force
Copy-Item -Path (Join-Path $BuildWeb "*") -Destination $DeployWebResolved.Path -Recurse -Force

Write-Host "Web publish prepared in deploy/web."
Write-Host "Commit deploy/web and run spaceship-update on the server."
