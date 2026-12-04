<#
  Empaqueta la extension para AMO (Firefox) o Chrome Web Store.

  El manifest es dual, pero cada tienda rechaza la clave de fondo de la otra:
  - firefox: background.scripts + browser_specific_settings.gecko
  - chrome:  background.service_worker (sin browser_specific_settings)

  Uso:
    powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
    powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1 -Target chrome
    powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1 -Version 1.3.1 -Target firefox
#>
[CmdletBinding()]
param(
  [ValidateSet("firefox", "chrome")]
  [string]$Target = "firefox",
  [string]$Version
)

$ErrorActionPreference = "Stop"

$root = if ($PSScriptRoot) { Split-Path -Parent $PSScriptRoot } else { (Get-Location).Path }
$manifestPath = Join-Path $root "manifest.json"
if (-not (Test-Path -LiteralPath $manifestPath)) { throw "No se encontro manifest.json en $root" }

$manifest = Get-Content -Raw -LiteralPath $manifestPath | ConvertFrom-Json
if (-not $Version) { $Version = $manifest.version }

$releaseDir = Join-Path $root "release"
$stage = Join-Path $releaseDir ("staging-" + $Target)
$zip = Join-Path $releaseDir ("stream-ad-skipper-{0}-{1}.zip" -f $Version, $Target)

Write-Host ("Target:   {0}" -f $Target)
Write-Host ("Version:  {0}" -f $Version)
Write-Host ("Staging:  {0}" -f $stage)

if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage -Force | Out-Null

# --- Manifest adaptado al destino ---
if ($Target -eq "firefox") {
  $manifest.background.PSObject.Properties.Remove("service_worker")
  $manifest.PSObject.Properties.Remove("minimum_chrome_version")
} else {
  $manifest.background.PSObject.Properties.Remove("scripts")
  $manifest.PSObject.Properties.Remove("browser_specific_settings")
}

$stageManifest = Join-Path $stage "manifest.json"
$manifestJson = $manifest | ConvertTo-Json -Depth 20
[System.IO.File]::WriteAllText($stageManifest, $manifestJson, (New-Object System.Text.UTF8Encoding($false)))

# Solo archivos de runtime.
Copy-Item -LiteralPath (Join-Path $root "src") -Destination $stage -Recurse
Copy-Item -LiteralPath (Join-Path $root "icons") -Destination $stage -Recurse
Copy-Item -LiteralPath (Join-Path $root "LICENSE") -Destination $stage

if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip -Force }

# Crear el ZIP asegurando barras diagonales (/) en todas las entradas (requerido por AMO)
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zipStream = [System.IO.File]::Open($zip, [System.IO.FileMode]::Create)
$zipArchive = New-Object System.IO.Compression.ZipArchive($zipStream, [System.IO.Compression.ZipArchiveMode]::Create)

try {
  $files = Get-ChildItem -LiteralPath $stage -Recurse | Where-Object { -not $_.PSIsContainer }
  foreach ($file in $files) {
    $relPath = $file.FullName.Substring($stage.Length + 1) -replace '\\', '/'
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zipArchive, $file.FullName, $relPath, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally {
  $zipArchive.Dispose()
  $zipStream.Dispose()
}

# --- Validacion ---
$archive = [System.IO.Compression.ZipFile]::OpenRead($zip)
try {
  $rawEntries = $archive.Entries | ForEach-Object { $_.FullName }
  $hasBackslashes = $rawEntries | Where-Object { $_ -like "*\*" }
  if ($hasBackslashes) {
    throw ("El zip contiene barras invertidas (\\) en los nombres de archivo (rechazado por AMO): " + ($hasBackslashes -join ", "))
  }
  $entries = $rawEntries
} finally {
  $archive.Dispose()
}

$required = @(
  "manifest.json",
  "LICENSE",
  "src/config.js",
  "src/content.js",
  "src/background.js",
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
$manifestRefs = @()
$manifestRefs += $manifest.action.default_popup
$manifestRefs += $manifest.background.service_worker
$manifestRefs += @($manifest.background.scripts)
$manifestRefs += @($manifest.icons.PSObject.Properties.Value)
$manifestRefs += @($manifest.action.default_icon.PSObject.Properties.Value)
foreach ($contentScript in @($manifest.content_scripts)) {
  $manifestRefs += @($contentScript.js)
}
$manifestRefs | Where-Object { $_ } | ForEach-Object {
  $ref = ($_ -replace '\\', '/')
  if ($entries -notcontains $ref) { throw ("Referencia del manifest no encontrada en el zip: " + $ref) }
}

if ($Target -eq "firefox") {
  $geckoId = $manifest.browser_specific_settings.gecko.id
  if (-not $geckoId) { throw "Falta browser_specific_settings.gecko.id (obligatorio para firmar en AMO)" }
  $dataPerms = @($manifest.browser_specific_settings.gecko.data_collection_permissions.required)
  if ($dataPerms -notcontains "none") {
    throw 'Falta data_collection_permissions.required: ["none"] en el manifest'
  }
  if ($manifest.background.service_worker) { throw "El manifest de Firefox no debe incluir service_worker" }
  if (-not $manifest.background.scripts) { throw "El manifest de Firefox necesita background.scripts" }
  $minVersion = $manifest.browser_specific_settings.gecko.strict_min_version
  if (-not $minVersion) { throw "Falta strict_min_version" }
} else {
  if (-not $manifest.background.service_worker) { throw "El manifest de Chrome necesita service_worker" }
  if ($manifest.background.scripts) { throw "El manifest de Chrome no debe incluir background.scripts" }
  if ($manifest.browser_specific_settings) { throw "El manifest de Chrome no debe incluir browser_specific_settings" }
}

$descLen = ($manifest.description).Length
if ($descLen -gt 132) { throw ("La descripcion supera 132 caracteres (" + $descLen + ")") }

Write-Host ""
Write-Host ("OK -> {0}" -f $zip)
if ($Target -eq "firefox") { Write-Host ("Gecko ID: {0}" -f $geckoId) }
Write-Host ("Descripcion: {0} caracteres" -f $descLen)
Write-Host ("Entradas ({0}):" -f $entries.Count)
$entries | Sort-Object | ForEach-Object { Write-Host "  $_" }
