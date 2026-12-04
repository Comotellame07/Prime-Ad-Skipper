# Prime Ad Skipper (Vivaldi)

Extensión de navegador (Manifest V3) que **salta o acelera automáticamente los
anuncios de Prime Video**. Funciona en Vivaldi (y en cualquier navegador basado
en Chromium: Chrome, Edge, Brave, Opera).

**Modelo freemium:** la versión gratuita acelera hasta 8x y silencia; **Premium**
(4,99 € pago único) añade salto instantáneo, hasta 16x y estadísticas.

## Qué hace

- **Salto instantáneo por seek** (`video.currentTime += tiempo restante`): el
  anuncio desaparece de golpe (opción "Saltar de inmediato"). **Premium**.
- **Clic automático en "Skip Ad"** en cuanto el botón está disponible.
- **Aceleración de respaldo hasta 16x** (máximo de Chromium; **8x en la versión
  gratuita**) cuando el seek no es posible (p. ej. anuncios propios de Amazon),
  con **auto-silenciado** del audio.
- **Restaura tu estado**: vuelve a tu velocidad y audio normales al terminar el
  anuncio (respeta la velocidad que tuvieras puesta, p. ej. 1.5x).
- **Badge "AD"** en el icono mientras está saltando un anuncio.
- **Estadísticas locales** (anuncios saltados y tiempo ahorrado). **Premium**.
- Popup de configuración: activar/desactivar, salto instantáneo, velocidad
  (2x–16x), silenciar, clic automático y estado de la licencia.

## Licencia y pago (ExtensionPay)

- La librería `src/vendor/ExtPay.js` (LGPL-3.0) consulta el estado de pago a
  `extensionpay.com` y lo cachea; el cobro real lo procesa **Stripe**.
- Identificador configurado: **`prime-ad-skipper`** (`EXTPAY_ID` en
  `src/background.js`). Debe coincidir con el registrado en ExtensionPay.
- Si aún no has configurado ExtensionPay/Stripe, la extensión funciona en modo
  gratuito. Guía de activación en `PUBLISHING.md` (sección 2).
- Sin conexión se respeta la última licencia conocida.

## Instalación en Vivaldi (modo local)

1. Abre Vivaldi y ve a `vivaldi://extensions`.
2. Activa **"Modo de desarrollador"** (arriba a la derecha).
3. Pulsa **"Cargar descomprimida"**.
4. Selecciona la carpeta `prime-ad-skipper-vivaldi`.
5. Abre un título de [primevideo.com](https://www.primevideo.com) y reproduce.
6. (Opcional) Fija el icono en la barra para acceder al popup.

## Uso

- Todo funciona automáticamente. El popup permite ajustar opciones.
- Si una opción no se aplica al instante, la extensión reacciona a los cambios
  de configuración en la siguiente comprobación (~120 ms).

## Cómo funciona (técnico)

Prime Video usa **SSAI** (Server-Side Ad Insertion): los anuncios van pegados
dentro del mismo stream que el contenido. Por eso un adblocker tradicional no
puede eliminarlos sin romper el reproductor. Esta extensión **no elimina** el
anuncio: lo **salta con un seek** (Premium) o lo **acelera** y clica el botón de
skip cuando existe.

Detección (`src/content.js`):

| Señal | Selector |
| --- | --- |
| Contenedor del reproductor | `.dv-player-fullscreen`, `div[class^="rendererContainer"]`, `#dv-web-player`, `.webPlayerUIContainer`, `[data-testid="video-player"]` |
| Temporizador de anuncio | `.dv-player-fullscreen .atvwebplayersdk-ad-timer-remaining-time`, `[class*="ad-timer-remaining-time"]` |
| Indicador de anuncio (promos) | `div[class^="atvwebplayersdk-adtimeindicator"]`, `[class*="adtimeindicator"]` |
| Botón Skip Ad | `.atvwebplayersdk-skipelements-button`, `[data-testid="skip-ad-button"]`, `.adSkipButton.skippable` |
| En vivo (se ignora) | `[class*="atvwebplayersdk-live"]`, `[data-testid="live-badge"]` |
| Anuncio propio Amazon | `.fu4rd6c.f1cw2swo` (no se hace seek; se acelera) |

Flujo: detecta el temporizador de anuncio → guarda velocidad/audio originales →
**seeks** `video.currentTime += (restante - 1)` (máx. 90 s por salto, con espera
para no romper el player) → clica "Skip Ad" si existe → al desaparecer el
indicador restaura el estado original. Si no se puede hacer seek (versión
gratuita, anuncio propio, tiempo ilegible o directo), acelera a la velocidad de
respaldo y silencia.

## Mantenimiento / si deja de funcionar

Amazon cambia el DOM y los nombres de clase con frecuencia. Si deja de saltar:

1. Abre una página con anuncio, clic derecho sobre el contador del anuncio o el
   botón "Omitir anuncio" → **Inspeccionar**.
2. Copia el `class`/`data-testid` real del indicador o del botón.
3. Añádelo a `AD_INDICATORS` o `AD_SKIP_SELECTORS` en `src/content.js`.
4. Recarga la extensión en `vivaldi://extensions`.

## Limitaciones (honestas)

- **No elimina** el anuncio del stream (SSAI), pero lo **salta de golpe** con un
  seek (un corte de 30 s desaparece al instante). Si no se puede, lo acelera.
- Anuncios en **directo / deportes** no son saltables (forman parte del directo)
  y la extensión se desactiva automáticamente en ellos.
- Algunos anuncios (p. ej. los propios de Amazon) no admiten seek; esos se
  aceleran y clican "Skip Ad" cuando se puede.
- Los selectores dependen del DOM de Amazon y pueden requerir actualizaciones.
- El uso puede ir contra los Términos de Servicio de Amazon: úsalo bajo tu
  responsabilidad.

## Estructura

```
prime-ad-skipper-vivaldi/
├─ manifest.json
├─ icons/                 iconos 16/32/48/128
└─ src/
   ├─ content.js          detección, skip y gating freemium
   ├─ background.js       badge "AD" + licencia ExtPay
   ├─ vendor/
   │  ├─ ExtPay.js        librería de pagos (LGPL-3.0)
   │  └─ ExtPay.LICENSE
   └─ popup/              interfaz de configuración
      ├─ popup.html
      ├─ popup.css
      └─ popup.js
```

## Publicación en Chrome Web Store

La extensión está preparada para publicarse (Vivaldi instala extensiones desde la
Chrome Web Store). Ver:

- `PUBLISHING.md` — pasos completos (cuenta dev, ExtensionPay/Stripe, zip, ficha,
  privacidad, DSA).
- `STORE_LISTING.md` — copy ES/EN, categoría, justificación de permisos y datos.
- `PRIVACY.md` + `docs/privacy.html` — política de privacidad (GitHub Pages).
- `docs/terms.html` — términos de venta y reembolsos (obligatorio al cobrar).
- `store/` — icono 128, promo tile 440×280, marquee 1400×560, capturas y harness.

Generar el paquete `.zip`:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
```

Salida: `release/prime-ad-skipper-<version>.zip` con `manifest.json` en la raíz.
