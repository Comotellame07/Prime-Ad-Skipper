# Chrome Web Store — Ficha y metadatos

Copiar y pegar en el **Chrome Web Store Developer Dashboard** al crear el item.
Versión del paquete: **1.2.0**.

---

## Datos generales

| Campo | Valor |
| --- | --- |
| Nombre del producto | **Prime Ad Skipper** |
| Categoría | **Productividad** (Productivity) |
| Idiomas del listado | **Español (es)** y **English (en)** |
| Visibilidad | Pública (Public) |
| Precio | **Freemium**: gratis hasta 8x; Premium 4,99 € pago único |

---

## Descripción corta (máx. 132 caracteres)

**ES (predeterminado):**
```
Salta o acelera los anuncios de Prime Video. Gratis hasta 8x; saltos instantáneos y estadísticas con Premium.
```

**EN:**
```
Skip or speed through Prime Video ads. Free up to 8x; instant skips and stats with Premium.
```

---

## Descripción larga

### ES

```
Prime Ad Skipper mejora tu experiencia de reproducción en el reproductor web de Prime Video: detecta los cortes promocionales y los salta o acelera automáticamente, sin que tengas que tocar el teclado.

QUÉ HACE
• Salto instantáneo (Premium): cuando aparece un anuncio, avanza la reproducción de golpe hasta el final del corte (seek), de forma que desaparece en un instante.
• Clic automático en "Skip Ad" / "Omitir anuncio" en cuanto el botón está disponible.
• Aceleración de respaldo hasta 16x con silenciado automático cuando el salto instantáneo no es posible (por ejemplo, anuncios propios de la plataforma). En la versión gratuita el máximo es 8x.
• Restaura tu estado al terminar: vuelve a tu velocidad y a tu audio normales, incluida la velocidad personalizada que tuvieras puesta.
• Ajustes en el popup: activar/desactivar, velocidad de respaldo (2x–16x), silenciar y clic automático.
• Estadísticas locales (Premium): anuncios gestionados y tiempo ahorrado. Puedes reiniciarlas cuando quieras.

GRATIS VS PREMIUM
• Gratis: aceleración de hasta 8x, silenciado automático y clic en "Skip Ad".
• Premium (4,99 €, pago único): salto instantáneo sin límite, aceleración hasta 16x y estadísticas.

QUIÉN VENDE
La versión Premium la vende directamente el desarrollador, no Google ni Amazon. Precio con IVA incluido, pago único (no es suscripción) y reembolso completo dentro de los 14 días siguientes a la compra. Términos de venta: https://comotellame07.github.io/Prime-Ad-Skipper/terms.html

CÓMO FUNCIONA
El reproductor web de Prime Video entrega los anuncios dentro del mismo flujo de vídeo. Por eso, en lugar de "bloquear" peticiones, la extensión observa la interfaz del reproductor y actúa sobre el elemento de vídeo: salta el corte con un seek o, si no es posible, acelera y silencia el audio hasta que vuelve el contenido. No modifica tu cuenta ni envía datos de navegación a ningún servidor.

PRIVACIDAD
No rastrea tu navegación ni accede a tu cuenta de Amazon. Tus ajustes y estadísticas se guardan solo en tu navegador. Si compras Premium, tu correo y el estado del pago se comparten con ExtensionPay y Stripe para verificar la licencia. Ver la política de privacidad.

NOTAS
• Funciona en navegadores basados en Chromium.
• Los anuncios de retransmisiones en directo (deportes) no son saltables: forman parte del directo, así que la extensión se desactiva en esos casos.
• Los selectores de la interfaz pueden cambiar cuando la plataforma actualiza su reproductor; la extensión procura mantenerse robusta y es fácil de actualizar.

AVISO
Prime Ad Skipper no está afiliado, asociado ni respaldado por Amazon. "Prime Video" es una marca de Amazon.com, Inc. o sus filiales. Úsala bajo tu responsabilidad y respetando los términos del servicio que utilices.
```

### EN

```
Prime Ad Skipper improves your viewing experience on the Prime Video web player by detecting promotional breaks and automatically skipping or speeding through them, so you don't have to touch your keyboard.

WHAT IT DOES
• Instant skip (Premium): when an ad appears, playback jumps straight to the end of the break (seek), so it disappears in an instant.
• Automatic click on "Skip Ad" as soon as the button becomes available.
• Fallback acceleration up to 16x with automatic mute when an instant skip isn't possible (for example, the platform's own promos). The free version is capped at 8x.
• Restores your state when the break ends: your normal speed and audio come back, including any custom playback speed you had set.
• Popup controls: enable/disable, fallback speed (2x–16x), mute and auto-click.
• Local statistics (Premium): ads handled and time saved. Reset anytime.

FREE VS PREMIUM
• Free: acceleration up to 8x, automatic mute and "Skip Ad" clicking.
• Premium (€4.99, one-time payment): unlimited instant skip, acceleration up to 16x and statistics.

WHO SELLS IT
The Premium version is sold directly by the developer, not by Google or Amazon. Price includes VAT, one-time payment (not a subscription), with a full refund within 14 days of purchase. Terms of sale: https://comotellame07.github.io/Prime-Ad-Skipper/terms.html

HOW IT WORKS
The Prime Video web player delivers ads within the same video stream. Instead of blocking requests, the extension watches the player UI and acts on the video element: it seeks past the break or, if that isn't possible, accelerates and mutes the audio until the content resumes. It doesn't modify your account or send browsing data to any server.

PRIVACY
It does not track your browsing or access your Amazon account. Your settings and statistics are stored only in your browser. If you buy Premium, your email and payment status are shared with ExtensionPay and Stripe to verify the licence. See the privacy policy.

NOTES
• Works on Chromium-based browsers.
• Ads during live broadcasts (sports) cannot be skipped: they are part of the live feed, so the extension stays inactive in those cases.
• Player selectors may change when the platform updates its player; the extension aims to stay robust and is easy to update.

DISCLAIMER
Prime Ad Skipper is not affiliated with, associated with, or endorsed by Amazon. "Prime Video" is a trademark of Amazon.com, Inc. or its affiliates. Use it at your own responsibility and in compliance with the terms of service you use.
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

## Justificación de permisos (Permission justification)

**storage**
- ES: Guardar localmente tus preferencias (activado/desactivado, salto instantáneo, velocidad, silencio, clic automático), las estadísticas y el estado de la licencia Premium. No se transmite nada salvo la verificación de licencia con ExtensionPay.
- EN: Store your preferences locally (enabled/disabled, instant skip, speed, mute, auto-click), statistics and Premium licence status. Nothing is transmitted except licence verification with ExtensionPay.

**Acceso a sitios / content script matches (`*://*.primevideo.com/*`, `*://*.amazon.*/…`)**
- ES: El reproductor de Prime Video se sirve desde primevideo.com y desde dominios regionales de Amazon (amazon.com/gp/video, etc.). El content script necesita ejecutarse en esas páginas para localizar el reproductor y el temporizador del anuncio y poder saltarlo.
- EN: The Prime Video player is served from primevideo.com and regional Amazon domains (amazon.com/gp/video, etc.). The content script must run on those pages to locate the player and the ad timer in order to skip the break.

**all_frames: true**
- ES: El reproductor puede estar embebido en un iframe; el script se ejecuta en todos los frames de esos dominios para detectarlo correctamente.
- EN: The player may be embedded in an iframe; the script runs in all frames of those domains to detect it reliably.

**Sin código remoto**
- ES: Todo el código va incluido en el paquete, incluida la librería de pagos ExtPay. No se descarga ni evalúa código remoto.
- EN: All code ships inside the package, including the ExtPay payment library. No remote code is downloaded or evaluated.

---

## Divulgación de datos (Data usage)

- ¿Recopila datos de usuario? **Sí, solo si compras Premium**: correo electrónico y estado de pago.
- ¿Recopila datos de navegación o de la cuenta de Amazon? **No.**
- ¿Vende datos a terceros? **No.**
- ¿Usa datos para fines no relacionados? **No.**
- ¿Usa datos para determinar solvencia o préstamos? **No.**
- ¿Transmite datos fuera del dispositivo? **Sí, solo para gestionar el pago**: correo y estado de la compra se envían a ExtensionPay y Stripe cuando compras o restauras la licencia.
- Ajustes: `chrome.storage.sync` (puede sincronizarse mediante la cuenta de Google del usuario a través del servicio de Chrome; el desarrollador no accede a ellos).
- Estadísticas: `chrome.storage.local` (solo en el dispositivo).
- Licencia: estado de pago y correo, almacenados localmente y sincronizados por ExtPay para poder restaurar la compra.

URL de política de privacidad:
```
https://comotellame07.github.io/Prime-Ad-Skipper/privacy.html
```

URL de términos de venta:
```
https://comotellame07.github.io/Prime-Ad-Skipper/terms.html
```

---

## Assets requeridos / recomendados

| Asset | Tamaño | Estado |
| --- | --- | --- |
| Icono de tienda | 128×128 PNG | `store/icon-128.png` ✅ |
| Captura 1 (obligatoria) | 1280×800 o 640×400 | `store/screenshot-1-gratis.png` ✅ |
| Captura 2 (opcional) | 1280×800 o 640×400 | `store/screenshot-2-premium.png` ✅ |
| Promo tile pequeña | 440×280 PNG | `store/promo-tile-440x280.png` ✅ |
| Marquee (opcional) | 1400×560 PNG | `store/marquee-1400x560.png` ✅ |

---

## Checklist de la ficha (resumen)

- [ ] Nombre: **Prime Ad Skipper**
- [ ] Categoría: **Productividad**
- [ ] Idiomas: **es + en**
- [ ] Descripción corta (≤132) y larga pegadas
- [ ] **Declarar que parte de la función requiere pago** (freemium 8x / Premium)
- [ ] Propósito único rellenado
- [ ] Justificación de permisos rellenada
- [ ] Divulgación de datos: correo + estado de pago vía ExtensionPay/Stripe
- [ ] URL de privacidad válida
- [ ] URL de términos de venta válida
- [ ] Icono 128×128 y ≥1 captura 1280×800
- [ ] DSA / trader (UE): **trader** al vender Premium
