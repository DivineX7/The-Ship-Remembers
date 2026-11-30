$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$dist = Join-Path $root "dist"
$release = Join-Path $root "release"
$packageDir = Join-Path $release "web"
$zip = Join-Path $release "the-ship-remembers-web.zip"

if (-not (Test-Path $dist)) {
  throw "dist folder missing. Run npm run build first."
}

New-Item -ItemType Directory -Force -Path $release | Out-Null
if (Test-Path $packageDir) {
  Remove-Item -LiteralPath $packageDir -Recurse -Force
}
Copy-Item -Path $dist -Destination $packageDir -Recurse -Force

Get-ChildItem -Path $packageDir -Recurse -Include *.html,*.js,*.css | ForEach-Object {
  $content = [System.IO.File]::ReadAllText($_.FullName)
  $assetPrefix = if ($_.Extension -eq ".css") { "../assets/" } else { "assets/" }
  $content = $content -replace '(?<![\w./:-])/assets/', $assetPrefix
  [System.IO.File]::WriteAllText($_.FullName, $content)
}

if (Test-Path $zip) {
  Remove-Item -LiteralPath $zip -Force
}

Compress-Archive -Path (Join-Path $packageDir "*") -DestinationPath $zip -CompressionLevel Optimal

$size = (Get-Item $zip).Length
Write-Output "Packaged $zip ($size bytes)"
