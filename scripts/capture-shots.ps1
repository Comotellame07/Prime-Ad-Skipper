<#
  Genera vistas previas autocontenidas del popup para las capturas de tienda.

  Motivo: el servidor de vista previa trata cada directorio como un origen
  distinto, asi que <link href="../../src/popup/popup.css"> se bloquea y el
  popup sale sin estilos. Aqui se inyectan popup.css y harness.css como <style>.

  Uso:
    powershell -ExecutionPolicy Bypass -File .\scripts\capture-shots.ps1

  Salida: store/harness/build/*.html (ignorado por git).
  Despues: abrir cada HTML en un navegador Chromium y capturar 1280x800.
#>
[CmdletBinding()]
param(
  [string[]]$Templates = @("preview-beta.html", "preview-limit.html")
)

$ErrorActionPreference = "Stop"

$root = if ($PSScriptRoot) { Split-Path -Parent $PSScriptRoot } else { (Get-Location).Path }
$harnessDir = Join-Path $root "store/harness"
$buildDir = Join-Path $harnessDir "build"
$popupCssPath = Join-Path $root "src/popup/popup.css"
$harnessCssPath = Join-Path $harnessDir "harness.css"

if (-not (Test-Path -LiteralPath $popupCssPath)) { throw "No se encontro popup.css" }
if (-not (Test-Path -LiteralPath $harnessCssPath)) { throw "No se encontro harness.css" }

$popupCss = [System.IO.File]::ReadAllText($popupCssPath, [System.Text.Encoding]::UTF8)
$harnessCss = [System.IO.File]::ReadAllText($harnessCssPath, [System.Text.Encoding]::UTF8)

if ($popupCss.Length -lt 1000) { throw "popup.css parece vacio o truncado" }

New-Item -ItemType Directory -Path $buildDir -Force | Out-Null

foreach ($template in $Templates) {
  $path = Join-Path $harnessDir $template
  if (-not (Test-Path -LiteralPath $path)) { throw "No se encontro $template" }

  $html = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
  $stylePopup = "<style>`n/* src/popup/popup.css (inyectado) */`n$popupCss`n</style>"
  $styleHarness = "<style>`n/* store/harness/harness.css (inyectado) */`n$harnessCss`n</style>"

  $html = $html -replace '<link rel="stylesheet" href="../../src/popup/popup.css" />', $stylePopup
  $html = $html -replace '<link rel="stylesheet" href="harness.css" />', $styleHarness

  if ($html -match '<link[^>]+stylesheet') {
    throw ("$template sigue teniendo hojas externas; revisa las rutas")
  }

  $out = Join-Path $buildDir $template
  [System.IO.File]::WriteAllText($out, $html, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host ("OK -> {0}" -f $out)
}

Write-Host ""
Write-Host "Abre cada HTML en Chromium y captura la pagina completa (lienzo 1280x800)."
Write-Host "Verifica antes de guardar que el popup tiene fondo oscuro y tipografia propia."
