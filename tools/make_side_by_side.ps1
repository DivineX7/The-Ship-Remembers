Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$outDir = Join-Path $root "reference\qa"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$pairs = @(
  @{ Name = "start"; Left = "reference\godot\01_start_crew_select.png"; Right = "reference\littlejs\07_hud_start.png" },
  @{ Name = "normal"; Left = "reference\godot\02_normal_ship.png"; Right = "reference\littlejs\07_hud_normal.png" },
  @{ Name = "combat"; Left = "reference\godot\03_combat.png"; Right = "reference\littlejs\07_hud_combat.png" },
  @{ Name = "breach"; Left = "reference\godot\04_hull_breach.png"; Right = "reference\littlejs\07_hud_breach.png" },
  @{ Name = "inventory"; Left = "reference\godot\05_inventory_popup.png"; Right = "reference\littlejs\07_inventory_popup.png" }
)

function Draw-ScaledImage($graphics, $image, [int]$x, [int]$y, [int]$targetHeight) {
  $scale = $targetHeight / [double]$image.Height
  $width = [int][Math]::Round($image.Width * $scale)
  $graphics.DrawImage($image, $x, $y, $width, $targetHeight)
  return $width
}

foreach ($pair in $pairs) {
  $leftPath = Join-Path $root $pair.Left
  $rightPath = Join-Path $root $pair.Right
  $left = [System.Drawing.Bitmap]::FromFile($leftPath)
  $right = [System.Drawing.Bitmap]::FromFile($rightPath)
  try {
    $targetHeight = 540
    $labelHeight = 34
    $gap = 12
    $leftWidth = [int][Math]::Round($left.Width * ($targetHeight / [double]$left.Height))
    $rightWidth = [int][Math]::Round($right.Width * ($targetHeight / [double]$right.Height))
    $canvas = New-Object System.Drawing.Bitmap ($leftWidth + $rightWidth + $gap * 3), ($targetHeight + $labelHeight + $gap * 2)
    $graphics = [System.Drawing.Graphics]::FromImage($canvas)
    try {
      $graphics.Clear([System.Drawing.Color]::FromArgb(8, 12, 18))
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
      $font = New-Object System.Drawing.Font ("Arial", 14, [System.Drawing.FontStyle]::Bold)
      $brush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(226, 240, 255))
      $graphics.DrawString("Godot reference", $font, $brush, $gap, $gap)
      $graphics.DrawString("LittleJS port", $font, $brush, ($leftWidth + $gap * 2), $gap)
      Draw-ScaledImage $graphics $left $gap ($labelHeight + $gap) $targetHeight | Out-Null
      Draw-ScaledImage $graphics $right ($leftWidth + $gap * 2) ($labelHeight + $gap) $targetHeight | Out-Null
      $outPath = Join-Path $outDir ("qa_" + $pair.Name + ".png")
      $canvas.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
      Write-Output $outPath
    }
    finally {
      if ($graphics) { $graphics.Dispose() }
      if ($canvas) { $canvas.Dispose() }
    }
  }
  finally {
    $left.Dispose()
    $right.Dispose()
  }
}
