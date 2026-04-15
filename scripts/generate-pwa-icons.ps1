$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  if ($r -le 0) {
    $path.AddRectangle([System.Drawing.RectangleF]::new($x, $y, $w, $h))
    return $path
  }
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-Icon([string]$path, [int]$size, [bool]$maskable) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.Color]::Transparent)

  if ($maskable) {
    $bgPath = New-RoundedRectPath 0 0 $size $size 0
  } else {
    $bgPath = New-RoundedRectPath ($size*0.04) ($size*0.04) ($size*0.92) ($size*0.92) ($size*0.18)
  }

  $rect = [System.Drawing.RectangleF]::new(0, 0, $size, $size)
  $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, ([System.Drawing.Color]::FromArgb(12, 86, 196)), ([System.Drawing.Color]::FromArgb(31, 157, 85)), 45
  $g.FillPath($bgBrush, $bgPath)
  $bgBrush.Dispose(); $bgPath.Dispose()

  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
  $soft = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(232, 246, 255))
  $green = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(55, 213, 133))
  $blueBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(12, 86, 196))
  $penWhite = New-Object System.Drawing.Pen ([System.Drawing.Color]::White), ([Math]::Max(4, $size*0.026))
  $penSoft = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(210,255,255,255)), ([Math]::Max(3, $size*0.018))

  $roof = New-Object System.Drawing.Drawing2D.GraphicsPath
  $roof.AddPolygon([System.Drawing.PointF[]]@(
    [System.Drawing.PointF]::new($size*0.20, $size*0.42),
    [System.Drawing.PointF]::new($size*0.50, $size*0.24),
    [System.Drawing.PointF]::new($size*0.80, $size*0.42)
  ))
  $g.FillPath($soft, $roof)
  $roof.Dispose()

  $body = New-RoundedRectPath ($size*0.24) ($size*0.42) ($size*0.52) ($size*0.34) ($size*0.035)
  $g.FillPath($white, $body)
  $body.Dispose()

  $x = $size*0.32
  foreach ($w in @(0.018,0.010,0.026,0.012,0.020,0.010,0.030)) {
    $barW = $size*$w
    $g.FillRectangle($blueBrush, [float]$x, [float]($size*0.50), [float]$barW, [float]($size*0.18))
    $x += $barW + $size*0.022
  }

  $g.DrawLine($penWhite, [float]($size*0.17), [float]($size*0.20), [float]($size*0.17), [float]($size*0.33))
  $g.DrawLine($penWhite, [float]($size*0.17), [float]($size*0.20), [float]($size*0.30), [float]($size*0.20))
  $g.DrawLine($penWhite, [float]($size*0.83), [float]($size*0.20), [float]($size*0.70), [float]($size*0.20))
  $g.DrawLine($penWhite, [float]($size*0.83), [float]($size*0.20), [float]($size*0.83), [float]($size*0.33))
  $g.DrawLine($penWhite, [float]($size*0.17), [float]($size*0.80), [float]($size*0.30), [float]($size*0.80))
  $g.DrawLine($penWhite, [float]($size*0.17), [float]($size*0.80), [float]($size*0.17), [float]($size*0.67))
  $g.DrawLine($penWhite, [float]($size*0.83), [float]($size*0.80), [float]($size*0.70), [float]($size*0.80))
  $g.DrawLine($penWhite, [float]($size*0.83), [float]($size*0.80), [float]($size*0.83), [float]($size*0.67))

  $g.FillEllipse($green, [float]($size*0.69), [float]($size*0.64), [float]($size*0.13), [float]($size*0.13))
  $g.DrawEllipse($penSoft, [float]($size*0.69), [float]($size*0.64), [float]($size*0.13), [float]($size*0.13))

  $white.Dispose(); $soft.Dispose(); $green.Dispose(); $blueBrush.Dispose(); $penWhite.Dispose(); $penSoft.Dispose()
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

Draw-Icon 'D:\codex\scanner-webapp\public\icon-192.png' 192 $false
Draw-Icon 'D:\codex\scanner-webapp\public\icon-512.png' 512 $false
Draw-Icon 'D:\codex\scanner-webapp\public\maskable-icon-512.png' 512 $true
Draw-Icon 'D:\codex\scanner-webapp\public\apple-touch-icon.png' 180 $false
