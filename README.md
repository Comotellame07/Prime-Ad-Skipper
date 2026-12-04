# Stream Ad Skipper

Extensión de navegador (Manifest V3) que **salta o acelera automáticamente los
anuncios de Prime Video**. Funciona en **Firefox** (AMO) y en navegadores
Chromium: Vivaldi, Chrome, Edge, Brave u Opera.

> **Beta gratuita.** Todo el que instale durante la beta conserva su nivel beta
> para siempre: 16x, silencio automático y 10 saltos instantáneos al día, sin
> pagar nada y sin fecha de caducidad.

## Niveles

| | Gratis (nuevos usuarios) | Beta (quien instala ahora) | Pro (futuro) |
| --- | --- | --- | --- |
| Aceleración | 8x | **16x** | 16x |
| Silencio automático | sí | sí | sí |
| Clic en «Skip Ad» | sí | sí | sí |
| Salto instantáneo | no | **10/día** | ilimitado |
| Estadísticas | no | no | sí |

Cuando se acaban los 10 saltos de la beta, la extensión sigue funcionando: acelera
a 16x y silencia el anuncio. La cuota vuelve a 10 a medianoche local.

## Qué hace

- **Salto instantáneo por seek** (`video.currentTime += tiempo restante`): el
  anuncio desaparece de golpe. Disponible en beta (10/día) y Pro (ilimitado).
- **Clic automático en «Skip Ad»** en cuanto el botón está disponible.
- **Aceleración de respaldo** hasta 16x (8x en gratis) cuando el seek no es
  posible (anuncios propios de Amazon, tiempo ilegible o directo), con
  **auto-silenciado** del audio.
- **Restaura tu estado**: vuelve a tu velocidad y audio normales al terminar el
  anuncio (respeta la velocidad que tuvieras puesta, p. ej. 1.5x).
- **Badge «AD»** en el icono mientras hay un anuncio en curso.
- **Estadísticas locales** (Pro): anuncios saltados y tiempo ahorrado.
- **Sin red y sin cuentas**: no hay analíticas ni peticiones a servidores.

## Pro

El nivel **Pro** todavía no está a la venta. Cuando se active incluirá:

- Saltos instantáneos **ilimitados** (sin la cuota de 10 al día).
- **Estadísticas** locales de anuncios saltados y tiempo ahorrado.
- Precio previsto: **2,99 € pago único**, igual para todos.
- Quien haya instalado durante la **beta** conserva su nivel beta gratis para
  siempre, sin necesidad de pagar.

Si quieres que te avise cuando salga, el botón **«Ver Pro»** del popup abre el
formulario de lista de espera (o esta página mientras no exista).

## Instalación local

**Firefox**

1. Genera el paquete con `package.ps1 -Target firefox` y descomprime el zip en una
   carpeta temporal (el manifest de AMO no incluye `service_worker`).
2. Abre `about:debugging#/runtime/this-firefox`.
3. **Cargar complemento temporal** → elige `manifest.json` de esa carpeta.
4. Abre un título de [primevideo.com](https://www.primevideo.com) y reproduce.

**Vivaldi / Chromium**

1. Abre `vivaldi://extensions` (o `chrome://extensions`).
2. Activa **Modo de desarrollador**.
3. **Cargar descomprimida** → selecciona esta carpeta.

## Cómo funciona (técnico)

Prime Video usa **SSAI** (Server-Side Ad Insertion): los anuncios van pegados
dentro del mismo stream que el contenido. Por eso un adblocker tradicional no
puede eliminarlos sin romper el reproductor. Esta extensión **no elimina** el
anuncio: lo **salta con un seek** o lo **acelera** y clica el botón de skip cuando
existe.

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
**seek** `video.currentTime += (restante - 1)` (máx. 90 s por salto, con espera
para no romper el player) → clica «Skip Ad» si existe → al desaparecer el
indicador restaura el estado original. Si no se puede hacer seek (nivel gratis,
cuota agotada, anuncio propio, tiempo ilegible o directo), acelera a la velocidad
de respaldo y silencia.

## Mantenimiento / si deja de funcionar

Amazon cambia el DOM y los nombres de clase con frecuencia. Si deja de saltar:

1. Abre una página con anuncio, clic derecho sobre el contador del anuncio o el
   botón «Omitir anuncio» → **Inspeccionar**.
2. Copia el `class`/`data-testid` real del indicador o del botón.
3. Añádelo a `AD_INDICATORS` o `AD_SKIP_SELECTORS` en `src/content.js`.
4. Recarga la extensión.

## Limitaciones (honestas)

- **No elimina** el anuncio del stream (SSAI), pero lo **salta de golpe** con un
  seek. Si no se puede, lo acelera.
- Anuncios en **directo / deportes** no son saltables y la extensión se desactiva
  automáticamente en ellos.
- Algunos anuncios (p. ej. los propios de Amazon) no admiten seek.
- Los selectores dependen del DOM de Amazon y pueden requerir actualizaciones.
- El uso puede ir contra los Términos de Servicio de Amazon: úsalo bajo tu
  responsabilidad.

## Estructura

```
stream-ad-skipper/
├─ manifest.json          MV3 dual: Firefox + Chromium
├─ LICENSE                MIT
├─ icons/                 iconos 16/32/48/128
├─ docs/                  páginas públicas (privacidad y condiciones)
├─ scripts/
│  ├─ package.ps1         zip para AMO/Chrome Web Store
│  ├─ capture-shots.ps1   capturas autocontenidas del popup
│  └─ test-levels.js      pruebas de niveles, cuota y manifest
├─ store/                 iconos de tienda, capturas y harness
└─ src/
   ├─ config.js           marca, niveles y límites
   ├─ content.js          detección, skip y cuotas
   ├─ background.js       badge «AD», nivel y marca de beta
   └─ popup/              interfaz de configuración
```

## Privacidad y condiciones

- `PRIVACY.md` — no se recoge ni transmite ningún dato.
- `docs/privacy.html` y `docs/terms.html` — versiones publicables.
- `docs/index.html` — página de entrada.

## Publicación

- `PUBLISHING.md` — flujo de AMO (Firefox) y pasos para Chrome Web Store.
- `STORE_LISTING.md` — ficha ES/EN, permisos, datos y notas al revisor.
- `store/SCREENSHOTS.md` — cómo regenerar las capturas 1280×800.

Generar el paquete:

```powershell
# Firefox (AMO)
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1 -Target firefox

# Chrome Web Store
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1 -Target chrome
```

Salida: `release/stream-ad-skipper-<version>-firefox.zip` y
`release/stream-ad-skipper-<version>-chrome.zip`, con `manifest.json` en la raíz.
Cada tienda rechaza la clave de fondo de la otra, así que el script adapta el
manifest en el staging: `background.scripts` para Firefox y
`background.service_worker` para Chrome.

Comprobar la lógica de niveles, la cuota y el manifest:

```powershell
node .\scripts\test-levels.js
```

### Nota sobre versiones

La versión con paywall (ExtPay + Stripe) está etiquetada como `v1.2.0-paywall`.
Si algún día se activa el cobro, se recupera desde esa etiqueta y se fusiona con
la rama de la beta.
