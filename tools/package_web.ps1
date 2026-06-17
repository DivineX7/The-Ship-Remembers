$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$dist = Join-Path $root "dist"
$release = Join-Path $root "release"
$zip = Join-Path $release "routine-drift-web.zip"

if (-not (Test-Path $dist)) {
  throw "dist folder missing. Run npm run build first."
}

New-Item -ItemType Directory -Force -Path $release | Out-Null
if (Test-Path $zip) {
  Remove-Item -LiteralPath $zip -Force
}

Compress-Archive -Path (Join-Path $dist "*") -DestinationPath $zip -CompressionLevel Optimal

$size = (Get-Item $zip).Length
Write-Output "Packaged $zip ($size bytes)"
