# Publicar en Chrome Web Store — paso a paso

Repositorio: <https://github.com/Comotellame07/Prime-Ad-Skipper>
Paquete a subir: `release/prime-ad-skipper-1.2.0.zip` (se genera con `scripts/package.ps1`).

> Vivaldi instala extensiones desde la Chrome Web Store, así que publicar aquí es
> lo que te permite un "instalar desde la tienda" en Vivaldi (además de Chrome,
> Edge, Brave, Opera, etc.).

**Modelo:** freemium. Gratis hasta 8x sin saltos; Premium 4,99 € pago único con
saltos instantáneos, 16x y estadísticas. El cobro se gestiona con **ExtensionPay +
Stripe**, no con la tienda (Chrome Web Store cerró sus pagos en 2021).

---

## 1) Cuenta de desarrollador

1. Entra en <https://chrome.google.com/webstore/devconsole> con tu cuenta de Google.
2. Acepta el acuerdo y paga la cuota **única de US$5**.
3. Verifica el **email de contacto** y activa **verificación en 2 pasos** (obligatoria).
4. Completa el perfil de publicador (nombre visible, etc.).

---

## 2) Activar el pago (ExtensionPay + Stripe) — guía rápida

El código ya está integrado con el identificador **`prime-ad-skipper`**. Solo falta
crear las cuentas y el plan. Mientras no lo hagas, la extensión funciona en modo
gratuito (la consulta de licencia falla y se queda en "no pagado").

1. **Stripe**: crea una cuenta en <https://dashboard.stripe.com/register>.
   - Activa los **pagos** y completa tus datos fiscales (España).
   - Puedes empezar en **modo test** sin cobrar de verdad.
2. **ExtensionPay**: regístrate en <https://extensionpay.com/signup> y conecta tu
   cuenta de Stripe desde el panel.
3. En ExtensionPay, **registra la extensión** con:
   - Nombre: `Prime Ad Skipper`
   - **Extension ID (slug): `prime-ad-skipper`** — debe coincidir exactamente con
     `EXTPAY_ID` en `src/background.js`.
4. Crea **un plan de pago único**:
   - Precio: **4,99 EUR** (o el que prefieras; si lo cambias, actualiza
     `docs/terms.html` y `STORE_LISTING.md`).
   - Intervalo: **once** (pago único, no suscripción).
5. **Probar el pago**:
   - Carga la extensión sin empaquetar en `vivaldi://extensions`.
   - Abre el popup → **Desbloquear** → se abre la página de ExtensionPay.
   - En modo test puedes usar la tarjeta `4242 4242 4242 4242`, cualquier fecha
     futura y cualquier CVC. En desarrollo ExtensionPay te pedirá tu contraseña
     para autorizar la simulación.
   - Tras "pagar", vuelve a abrir el popup: debe mostrar **PREMIUM** y desbloquear
     saltos y estadísticas.
6. Pasa a **modo live** en Stripe/ExtensionPay cuando estés listo para cobrar.

> Nota: el precio y los reembolsos se gestionan en Stripe/ExtensionPay. La política
> de reembolso publicada (14 días) está en `docs/terms.html`.

---

## 3) Subir el código y activar GitHub Pages (privacidad y términos)

La tienda exige una **URL pública** de política de privacidad y, al cobrar, también
términos de venta. Usaremos GitHub Pages.

### 3.1 Subir el repo
Desde la carpeta del proyecto (`C:\Users\Comote\prime-ad-skipper-vivaldi`), en PowerShell:

```powershell
git init
git add .
git commit -m "Prime Ad Skipper 1.2.0 - freemium paywall"
git branch -M main
git remote add origin https://github.com/Comotellame07/Prime-Ad-Skipper.git
git push -u origin main
```

> `.gitignore` ya excluye `release/` y los `.zip`, que no deben ir al repo.

### 3.2 Activar GitHub Pages
1. En el repo: **Settings → Pages**.
2. *Source*: **Deploy from a branch**.
3. *Branch*: **main**, carpeta **/docs**. Guarda.
4. Espera 1–2 min. URLs resultantes:
   ```
   https://comotellame07.github.io/Prime-Ad-Skipper/privacy.html
   https://comotellame07.github.io/Prime-Ad-Skipper/terms.html
   ```
5. Abre ambas para confirmar que cargan. Esas serán las URLs de la tienda.

---

## 4) Capturas de pantalla

Ya generadas en `store/` (1280×800, PNG 24 bits sin transparencia):

- `store/screenshot-1-gratis.png` — popup en versión gratuita con el aviso Premium.
- `store/screenshot-2-premium.png` — popup con Premium activo y estadísticas.

Se generan con el harness local `store/harness/` (ver `store/SCREENSHOTS.md`).
Si cambias la UI, vuelve a capturarlas.

---

## 5) Generar el paquete `.zip`

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
```

Genera **`release/prime-ad-skipper-1.2.0.zip`** con `manifest.json` en la raíz
(solo `manifest.json`, `src/`, `icons/`). El script valida el contenido.

---

## 6) Crear el item y subir el zip

1. En el Developer Dashboard: **New item** (o "Add new item").
2. **Upload** el archivo `release/prime-ad-skipper-1.2.0.zip`.
3. Si hay errores de validación del manifiesto, corrígelos y vuelve a subir
   (sube la versión en `manifest.json` antes de re-subir).

---

## 7) Rellenar la ficha (Store listing)

Usa el copy exacto de `STORE_LISTING.md`. Resumen:

| Campo | Valor |
| --- | --- |
| Name | Prime Ad Skipper |
| Category | Productividad / Productivity |
| Language | Español (añade English como idioma adicional) |
| Short description | (ver `STORE_LISTING.md`, ≤132) |
| Detailed description | (ES y EN, incluye GRATIS VS PREMIUM y QUIÉN VENDE) |
| Store icon | `store/icon-128.png` |
| Screenshots | `store/screenshot-1-gratis.png`, `store/screenshot-2-premium.png` |
| Small promo tile | `store/promo-tile-440x280.png` |
| Marquee (opcional) | `store/marquee-1400x560.png` |

> La política de CWS exige que quede claro en la descripción que **parte de la
> función requiere pago** y que **el vendedor eres tú, no Google**. Ya está incluido
> en el copy; no lo elimines.

---

## 8) Pestaña Privacy / Privacidad

1. **Single purpose**: pega el propósito único de `STORE_LISTING.md`.
2. **Permission justification**: justifica `storage`, el acceso a los sitios
   (`primevideo.com`, `amazon.*`) y `all_frames`.
3. **Remote code**: marca **No** usa código remoto (ExtPay va empaquetado).
4. **Data usage**: declara **SÍ** recoges **correo electrónico y estado de pago**
   (solo para gestionar Premium), y **NO** datos de navegación ni de la cuenta de
   Amazon. Marca las certificaciones de uso limitado (no vender, no uso no
   relacionado, etc.).
5. **Privacy policy URL**: la URL de GitHub Pages del paso 3.

---

## 9) Distribución (Distribution)

1. **Visibility**: Public.
2. **Regions**: todos (o los que quieras).
3. **Pricing**: **Free** en la tienda (el cobro de Premium va por ExtensionPay).
4. **DSA / trader status (UE)**: al vender Premium realizas actividad comercial, así
   que debes declararte **trader** y verificar tus datos de contacto/empresa. No es
   compatible con declararte non-trader.

---

## 10) Enviar a revisión

1. Revisa que no falte nada (la lista de comprobación de `STORE_LISTING.md`).
2. Pulsa **Submit for review**.
3. Plazo típico: **de unos días a un par de semanas**. Si lo rechazan, verás el
   motivo en el dashboard; corrige y reenvía.

---

## 11) Actualizaciones futuras

1. Cambia lo que necesites.
2. **Sube la versión** en `manifest.json` (p. ej. `1.2.1`).
3. Regenera el zip con `scripts/package.ps1`.
4. Dashboard → tu item → **Package → Upload new package** → nueva revisión.

---

## Riesgos y cómo mitigarlos

- **Marca**: el nombre contiene "Prime" (marca de Amazon). Hay precedentes en la
  tienda, pero existe riesgo de rechazo por marca. Mitigación: disclaimer en la
  descripción ("no afiliado a Amazon") y en el popup. Si lo rechazan por marca,
  renombra a **Stream Ad Skipper** y reenvía.
- **Monetización de un ad-skipper**: cobrar aumenta la visibilidad del producto y el
  riesgo de reclamación de la plataforma o de la marca. Mantén el disclaimer, evita
  prometer "bloqueo" y responde a los reembolsos.
- **Política de anuncios**: describe la función como "mejorar la experiencia de
  reproducción saltando segmentos promocionales"; evita palabras como
  "block/bypass/adblock".
- **Permisos amplios**: justifica que el reproductor se sirve desde primevideo.com
  y dominios regionales de Amazon.
- **Precio**: si cambias el precio en ExtensionPay, actualiza `docs/terms.html` y
  `STORE_LISTING.md` para que coincidan.
- **Mantenimiento**: Amazon cambia selectores; actualiza `src/content.js` y
  publica una nueva versión.
