# Capturas de pantalla (AMO / Firefox Add-ons)

AMO pide capturas en **PNG o JPEG**; el formato recomendado es **1280×800**. Este
proyecto incluye **2 capturas ya generadas**:

| Archivo | Contenido |
| --- | --- |
| `store/screenshot-1-beta.png` | Popup real en nivel beta: 16x, cuota 10/10 y aviso de Pro. |
| `store/screenshot-2-limite.png` | Popup con la cuota agotada: 0/10, aviso y respaldo a 16x. |

Ambas son **1280×800, PNG de 24 bits sin transparencia**.

> Honestidad: las capturas muestran la **interfaz real** de la extensión (mismo
> `popup.css`), no una recreación del reproductor de Prime Video ni contenido de
> Amazon. No se simulan pantallas de la plataforma.

---

## Cómo regenerarlas

El harness está en `store/harness/`:

- `preview-beta.html` — estado beta con cuota completa.
- `preview-limit.html` — estado beta con la cuota agotada.
- `harness.css` — lienzo de 1280×800 y composición.

El script `scripts/capture-shots.ps1` genera versiones **autocontenidas** en
`store/harness/build/` (ignorado por git): inyecta `popup.css` y `harness.css` como
`<style>`, porque el servidor de vista previa bloquea las hojas externas por
cross-origin y el popup saldría sin estilos.

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\capture-shots.ps1
```

Pasos:

1. Abre cada HTML de `store/harness/build/` en un navegador Chromium (o con la
   herramienta de navegador de OpenCode).
2. Comprueba antes de capturar que el popup tiene fondo oscuro, tipografía propia y
   el texto con tildes correcto.
3. Captura **página completa**. El lienzo mide 1280×800 CSS y el navegador lo
   renderiza a 1600×1000 (escala 1,25), así que hay que **reducir a 1280×800**
   manteniendo la proporción.
4. Guarda en PNG de **24 bits** (sin canal alfa): `screenshot-1-beta.png` y
   `screenshot-2-limite.png`.

PowerShell para convertir a 24 bits:

```powershell
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile("entrada.png")
$bmp = New-Object System.Drawing.Bitmap 1280, 800, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($img, 0, 0, 1280, 800)
$g.Dispose()
$bmp.Save("store\screenshot-1-beta.png", [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose(); $img.Dispose()
```

Si cambias textos o estilos del popup, actualiza el harness (copia el markup nuevo)
y vuelve a capturar.

---

## Capturas opcionales (reales, si quieres añadirlas)

Puedes complementar con capturas reales del reproductor (por ejemplo, el badge
**AD** durante un anuncio o el popup mostrando «Saltando anuncio...»):

1. Instala la extensión en `about:debugging#/runtime/this-firefox`.
2. Reproduce un contenido con anuncio.
3. Captura y ajusta a **1280×800**.
4. Guarda como `store/screenshot-3-badge.png`.

No incluyas datos personales (correo, nombre de perfil, etc.).

---

## Checklist final de assets

- [x] `store/icon-128.png` (128×128)
- [x] `store/screenshot-1-beta.png` (1280×800)
- [x] `store/screenshot-2-limite.png` (1280×800)
- [ ] `store/screenshot-3-badge.png` (opcional, captura real)
- [x] `store/promo-tile-440x280.png`
- [x] `store/marquee-1400x560.png` (opcional)
