# Stream Ad Skipper — ficha para AMO (Firefox Add-ons)

Copiar y pegar en <https://addons.mozilla.org/developers/> al crear el add-on.
Versión del paquete: **1.3.0**. Licencia: **MIT**.

---

## Datos generales

| Campo | Valor |
| --- | --- |
| Nombre | **Stream Ad Skipper** |
| Categoría | **Productividad** (Productivity) |
| Idiomas del listado | **Español (es)** y **English (en)** |
| Visibilidad | Pública |
| Precio | **Gratis** (beta). Pro futuro: 2,99 € pago único |
| Licencia | MIT |
| Política de privacidad | `https://github.com/Comotellame07/Prime-Ad-Skipper/blob/main/PRIVACY.md` |
| Soporte | `https://github.com/Comotellame07/Prime-Ad-Skipper/issues` |
| Web | `https://github.com/Comotellame07/Prime-Ad-Skipper` |

---

## Descripción corta (máx. 250 caracteres en AMO)

**ES:**
```
Acelera o salta los anuncios de Prime Video. Gratis hasta 8x con silencio automático; durante la beta, 16x y 10 saltos instantáneos al día.
```

**EN:**
```
Speed through or skip Prime Video ads. Free up to 8x with automatic mute; during the beta, 16x and 10 instant skips per day.
```

---

## Descripción larga

### ES

```
Stream Ad Skipper mejora tu experiencia en el reproductor web de Prime Video: detecta los cortes promocionales y los salta o acelera automáticamente, sin que tengas que tocar el teclado.

NIVELES
• Gratis: aceleración hasta 8x, silencio automático y clic en «Skip Ad».
• Beta (quien instala ahora): 16x, silencio automático y 10 saltos instantáneos al día. Se conserva para siempre y no caduca.
• Pro (futuro): saltos ilimitados y estadísticas. Precio previsto 2,99 €, pago único.

QUÉ HACE
• Salto instantáneo: cuando aparece un anuncio, avanza la reproducción de golpe hasta el final del corte (seek). Disponible en beta (10 al día) y Pro (ilimitado).
• Clic automático en «Skip Ad» / «Omitir anuncio» en cuanto el botón está disponible.
• Aceleración de respaldo hasta 16x (8x en gratis) con silenciado automático cuando el salto no es posible (anuncios propios de la plataforma, tiempo ilegible o directo).
• Restaura tu estado al terminar: vuelve a tu velocidad y audio normales, incluida la velocidad personalizada que tuvieras puesta.
• Ajustes en el popup: activar/desactivar, velocidad de respaldo (2x–16x), silenciar y clic automático.
• Estadísticas locales (solo Pro): anuncios gestionados y tiempo ahorrado.

CUOTA DIARIA DE LA BETA
Al llegar a los 10 saltos, la extensión sigue funcionando: acelera a 16x y silencia el anuncio. La cuota vuelve a 10 a medianoche local.

CÓMO FUNCIONA
El reproductor web de Prime Video entrega los anuncios dentro del mismo flujo de vídeo. Por eso, en lugar de «bloquear» peticiones, la extensión observa la interfaz del reproductor y actúa sobre el elemento de vídeo: salta el corte con un seek o, si no es posible, acelera y silencia el audio hasta que vuelve el contenido. No modifica tu cuenta ni envía datos de navegación a ningún servidor.

PRIVACIDAD
No rastrea tu navegación ni accede a tu cuenta de Amazon. No hay cuentas, analíticas ni peticiones de red. Tus ajustes, la cuota y la marca de beta se guardan solo en tu navegador.

NOTAS
• Funciona en Firefox 128 o superior y en navegadores basados en Chromium.
• Los anuncios de retransmisiones en directo (deportes) no son saltables: forman parte del directo, así que la extensión se desactiva en esos casos.
• Los selectores de la interfaz pueden cambiar cuando la plataforma actualiza su reproductor.

AVISO
Stream Ad Skipper no está afiliado, asociado ni respaldado por Amazon. «Prime Video» es una marca de Amazon.com, Inc. o sus filiales. Úsala bajo tu responsabilidad y respetando los términos del servicio que utilices.
```

### EN

```
Stream Ad Skipper improves your viewing experience on the Prime Video web player by detecting promotional breaks and automatically skipping or speeding through them, so you don't have to touch your keyboard.

TIERS
• Free: acceleration up to 8x, automatic mute and "Skip Ad" clicking.
• Beta (install now): 16x, automatic mute and 10 instant skips per day. Kept forever, no expiry.
• Pro (future): unlimited skips and statistics. Planned price €2.99, one-time payment.

WHAT IT DOES
• Instant skip: when an ad appears, playback jumps straight to the end of the break (seek). Available in beta (10/day) and Pro (unlimited).
• Automatic click on "Skip Ad" as soon as the button becomes available.
• Fallback acceleration up to 16x (8x on free) with automatic mute when a skip isn't possible (the platform's own promos, unreadable timer or live streams).
• Restores your state when the break ends: your normal speed and audio come back, including any custom playback speed you had set.
• Popup controls: enable/disable, fallback speed (2x–16x), mute and auto-click.
• Local statistics (Pro only): ads handled and time saved.

BETA DAILY QUOTA
When the 10 skips run out, the extension keeps working: it accelerates to 16x and mutes the ad. The quota resets to 10 at local midnight.

HOW IT WORKS
The Prime Video web player delivers ads within the same video stream. Instead of blocking requests, the extension watches the player UI and acts on the video element: it seeks past the break or, if that isn't possible, accelerates and mutes the audio until the content resumes. It doesn't modify your account or send browsing data to any server.

PRIVACY
It does not track your browsing or access your Amazon account. There are no accounts, analytics or network requests. Your settings, quota and beta stamp are stored only in your browser.

NOTES
• Works on Firefox 128+ and Chromium-based browsers.
• Ads during live broadcasts (sports) cannot be skipped: they are part of the live feed, so the extension stays inactive in those cases.
• Player selectors may change when the platform updates its player.

DISCLAIMER
Stream Ad Skipper is not affiliated with, associated with, or endorsed by Amazon. "Prime Video" is a trademark of Amazon.com, Inc. or its affiliates. Use it at your own responsibility and in compliance with the terms of service you use.
```

---

## Propósito único (Single purpose)

**ES:**
```
Saltar o acelerar automáticamente los anuncios del reproductor web de Prime Video.
```

**EN:**
```
Automatically skip or speed through advertisements in the Prime Video web player.
```

---

## Justificación de permisos

**storage**
- ES: Guardar localmente preferencias, cuota diaria de saltos y marca de beta. No se transmite nada.
- EN: Store preferences, daily skip quota and beta stamp locally. Nothing is transmitted.

**Acceso a sitios / content script matches (`*://*.primevideo.com/*`, `*://*.amazon.*/…`)**
- ES: El reproductor de Prime Video se sirve desde primevideo.com y desde dominios regionales de Amazon (amazon.com/gp/video, etc.). El content script necesita ejecutarse en esas páginas para localizar el reproductor y el temporizador del anuncio.
- EN: The Prime Video player is served from primevideo.com and regional Amazon domains (amazon.com/gp/video, etc.). The content script must run on those pages to locate the player and the ad timer.

**all_frames: true**
- ES: El reproductor puede estar embebido en un iframe; el script se ejecuta en todos los frames de esos dominios para detectarlo correctamente.
- EN: The player may be embedded in an iframe; the script runs in all frames of those domains to detect it reliably.

**Sin código remoto**
- ES: Todo el código va incluido en el paquete. No se descarga ni evalúa código remoto.
- EN: All code ships inside the package. No remote code is downloaded or evaluated.

**Sin permisos de red propios**
- ES: No hay `host_permissions` adicionales ni llamadas a servidores. Solo se ejecuta el content script en los dominios indicados.
- EN: There are no extra `host_permissions` and no server calls. The content script only runs on the listed domains.

---

## Divulgación de datos (AMO Data collection)

- ¿Recopila datos de usuario? **No.**
- `browser_specific_settings.gecko.data_collection_permissions.required`: `["none"]`.
- ¿Datos de navegación o de la cuenta de Amazon? **No.**
- ¿Transmite datos fuera del dispositivo? **No.**
- Ajustes: `storage.sync` (puede sincronizarse mediante la cuenta del navegador; el desarrollador no accede a ellos).
- Cuota y marca de beta: `storage.local`.
- Estadísticas: `storage.local`, solo en nivel Pro.

URL de privacidad:
```
https://github.com/Comotellame07/Prime-Ad-Skipper/blob/main/PRIVACY.md
```

---

## Assets

| Asset | Tamaño | Estado |
| --- | --- | --- |
| Icono del add-on | 128×128 PNG | `store/icon-128.png` |
| Captura 1 | 1280×800 PNG | `store/screenshot-1-beta.png` |
| Captura 2 | 1280×800 PNG | `store/screenshot-2-limite.png` |
| Promo tile | 440×280 PNG | `store/promo-tile-440x280.png` |
| Marquee (opcional) | 1400×560 PNG | `store/marquee-1400x560.png` |

---

## Notas para el revisor (Reviewer notes)

```
This add-on has no accounts, no analytics and makes no network requests. It runs a
content script only on primevideo.com and regional Amazon domains to detect the
video element and the ad timer, then either seeks past the ad or accelerates and
mutes it. Settings, the daily skip quota and a local beta stamp are stored with the
storage API. The bundled code is plain JavaScript; nothing is loaded remotely.

To test without an Amazon account: install the add-on, open the popup (it should
show the BETA tier and 10 skips) and move the fallback speed slider. The ad-skipping
logic only activates when a Prime Video player with an ad timer is present.

Firefox 128+ is required because the manifest uses the MV3 event page
(background.scripts) and the data_collection_permissions key.
```

---

## Checklist de la ficha

- [ ] Nombre: **Stream Ad Skipper**
- [ ] Categoría: **Productividad**
- [ ] Idiomas: **es + en**
- [ ] Descripción corta y larga pegadas
- [ ] Licencia: **MIT**
- [ ] Propósito único rellenado
- [ ] Justificación de permisos rellenada
- [ ] Data collection: **none**
- [ ] URL de privacidad válida
- [ ] Icono 128×128 y ≥1 captura 1280×800
- [ ] Notas para el revisor pegadas
