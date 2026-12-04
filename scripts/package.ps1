<#
  Empaqueta la extension para Chrome Web Store.
  Genera release/prime-ad-skipper-<version>.zip con manifest.json en la raiz
  (solo runtime: manifest.json, src/ e icons/) y valida el contenido.

  Uso:
    powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
    powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1 -Version 1.1.2
#>
[CmdletBinding()]
param(
  [string]$Version
)

$ErrorActionPreference = "Stop"

$root = if ($PSScriptRoot) { Split-Path -Parent $PSScriptRoot } else { (Get-Location).Path }
$manifestPath = Join-Path $root "manifest.json"
if (-not (Test-Path -LiteralPath $manifestPath)) { throw "No se encontro manifest.json en $root" }

$manifest = Get-Content -Raw -LiteralPath $manifestPath | ConvertFrom-Json
if (-not $Version) { $Version = $manifest.version }

$releaseDir = Join-Path $root "release"
$stage = Join-Path $releaseDir "staging"
$zip = Join-Path $releaseDir ("prime-ad-skipper-{0}.zip" -f $Version)

Write-Host "Version:  $Version"
Write-Host "Staging:  $stage"

if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage -Force | Out-Null

# Solo archivos de runtime.
Copy-Item -LiteralPath $manifestPath -Destination $stage
Copy-Item -LiteralPath (Join-Path $root "src") -Destination $stage -Recurse
Copy-Item -LiteralPath (Join-Path $root "icons") -Destination $stage -Recurse

if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip -Force }
Compress-Archive -Path (Join-Path $stage "*") -DestinationPath $zip -CompressionLevel Optimal -Force

# --- Validacion ---
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::OpenRead($zip)
try {
  $entries = $archive.Entries | ForEach-Object { ($_.FullName -replace '\\', '/') }
} finally {
  $archive.Dispose()
}

$required = @(
  "manifest.json",
  "src/content.js",
  "src/background.js",
  "src/vendor/ExtPay.js",
  "src/vendor/ExtPay.LICENSE",
  "src/popup/popup.html",
  "src/popup/popup.css",
  "src/popup/popup.js",
  "icons/icon16.png",
  "icons/icon32.png",
  "icons/icon48.png",
  "icons/icon128.png"
)
$missing = $required | Where-Object { $entries -notcontains $_ }
if ($missing) { throw ("Faltan en el zip: " + ($missing -join ", ")) }
if ($entries -notcontains "manifest.json") { throw "manifest.json no esta en la raiz del zip" }

$forbidden = $entries | Where-Object {
  $_ -match '^(README\.md|STORE_LISTING\.md|PRIVACY\.md|PUBLISHING\.md|docs/|store/|scripts/|release/|\.git)'
}
if ($forbidden) { throw ("Archivos no deseados en el zip: " + ($forbidden -join ", ")) }

# Verificar que las rutas referenciadas por el manifest existen dentro del zip.
$manifestRefs = @(
  $manifest.action.default_popup,
  $manifest.background.service_worker
)
$manifestRefs += @($manifest.icons.PSObject.Properties.Value)
$manifestRefs += @($manifest.action.default_icon.PSObject.Properties.Value)
$manifestRefs | Where-Object { $_ } | ForEach-Object {
  $ref = ($_ -replace '\\', '/')
  if ($entries -notcontains $ref) { throw ("Referencia del manifest no encontrada en el zip: " + $ref) }
}

Write-Host ""
Write-Host "OK -> $zip"
Write-Host ("Entradas ({0}):" -f $entries.Count)
$entries | Sort-Object | ForEach-Object { Write-Host "  $_" }
