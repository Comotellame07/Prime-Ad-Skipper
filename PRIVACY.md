# Política de privacidad · Privacy Policy

**Prime Ad Skipper**
Última actualización / Last updated: **2026-12-04**

---

## Español

### Resumen
Prime Ad Skipper **no rastrea tu navegación ni accede a tu cuenta de Amazon**. Solo
se comparte información con **ExtensionPay** y **Stripe** cuando decides comprar la
versión Premium o iniciar sesión para recuperar una compra.

### Qué datos se guardan y dónde
- **Preferencias** (activado/desactivado, salto instantáneo, velocidad, silencio,
  clic automático): se guardan con `chrome.storage.sync`. Si tienes la sincronización
  de Chrome activada, estos ajustes pueden sincronizarse entre tus dispositivos a
  través del servicio de Google; el desarrollador no tiene acceso a ellos.
- **Estadísticas** (número de anuncios gestionados y tiempo ahorrado): se guardan con
  `chrome.storage.local`, únicamente en tu dispositivo. Solo se generan con Premium.
- **Licencia Premium** (estado de pago, correo e identificador de licencia): se guarda
  en `chrome.storage.local` y también en `chrome.storage.sync` a través de la librería
  ExtPay, para que puedas recuperar la compra en otro navegador o dispositivo.
- Puedes borrar los datos locales en cualquier momento desde el popup o desinstalando
  la extensión.

### Pagos (solo si compras Premium)
- El pago lo procesa **Stripe** a través de **ExtensionPay**. La extensión **nunca ve
  ni almacena los datos de tu tarjeta**.
- Se comparten con ExtensionPay/Stripe el **correo electrónico** que indiques y el
  **estado de la compra** (pagado, plan, fecha). ExtensionPay lo usa para verificar la
  licencia y Stripe para procesar el cobro y los reembolsos.
- Base jurídica: ejecución del contrato de compra.
- Políticas de terceros:
  [ExtensionPay](https://extensionpay.com/privacy) ·
  [Stripe](https://stripe.com/privacy).
- Para solicitar la eliminación de los datos de tu licencia, escribe por el canal de
  contacto indicado abajo.

### Qué NO hacemos
- No recopilamos información de navegación ni de tu cuenta de Amazon.
- No enviamos datos a servidores propios.
- No usamos analíticas, rastreadores ni publicidad.
- No vendemos ni compartimos datos con nadie más que los proveedores de pago citados.
- No accedemos a tus credenciales de Amazon.

### Permisos y para qué se usan
- `storage`: guardar tus ajustes, estadísticas y estado de licencia.
- Acceso a `primevideo.com` y dominios regionales de Amazon: ejecutar el script que
  detecta el reproductor y el temporizador de anuncios para poder saltarlos.
- `all_frames`: el reproductor puede estar dentro de un iframe.

### Código remoto
La extensión no descarga ni ejecuta código remoto. La librería ExtPay va incluida en
el paquete y solo se comunica con `extensionpay.com` para consultar el estado de la
licencia.

### Cambios en esta política
Si cambia, se actualizará esta página con una nueva fecha.

### Contacto
Dudas o solicitudes: abre un issue en
<https://github.com/Comotellame07/Prime-Ad-Skipper>.

### Aviso de marcas
Prime Ad Skipper no está afiliado, asociado ni respaldado por Amazon. "Prime Video"
es una marca de Amazon.com, Inc. o sus filiales.

---

## English

### Summary
Prime Ad Skipper **does not track your browsing or access your Amazon account**.
Information is only shared with **ExtensionPay** and **Stripe** when you choose to buy
the Premium version or log in to restore a purchase.

### What is stored and where
- **Preferences** (enabled/disabled, instant skip, speed, mute, auto-click): stored via
  `chrome.storage.sync`. If Chrome sync is enabled, these settings may sync across your
  devices through Google's service; the developer has no access to them.
- **Statistics** (ads handled and time saved): stored via `chrome.storage.local`, on your
  device only. They are only generated with Premium.
- **Premium licence** (payment status, email and licence identifier): stored in
  `chrome.storage.local` and in `chrome.storage.sync` through the ExtPay library, so you
  can restore your purchase on another browser or device.
- You can erase local data anytime from the popup or by uninstalling the extension.

### Payments (only if you buy Premium)
- Payment is processed by **Stripe** through **ExtensionPay**. The extension **never
  sees or stores your card details**.
- The **email address** you provide and the **purchase status** (paid, plan, date) are
  shared with ExtensionPay/Stripe. ExtensionPay uses it to verify the licence and
  Stripe to process the charge and refunds.
- Legal basis: performance of the purchase contract.
- Third-party policies:
  [ExtensionPay](https://extensionpay.com/privacy) ·
  [Stripe](https://stripe.com/privacy).
- To request deletion of your licence data, contact us through the channel below.

### What we do NOT do
- We do not collect browsing or Amazon account information.
- We do not send data to our own servers.
- We do not use analytics, trackers or advertising.
- We do not sell or share data with anyone other than the payment providers above.
- We do not access your Amazon credentials.

### Permissions and why they are used
- `storage`: to save your settings, statistics and licence status.
- Access to `primevideo.com` and regional Amazon domains: to run the script that detects
  the player and the ad timer so ads can be skipped.
- `all_frames`: the player may be embedded in an iframe.

### Remote code
The extension does not download or execute remote code. The ExtPay library is bundled
in the package and only talks to `extensionpay.com` to check licence status.

### Changes to this policy
If it changes, this page will be updated with a new date.

### Contact
Questions or requests: open an issue at
<https://github.com/Comotellame07/Prime-Ad-Skipper>.

### Trademark notice
Prime Ad Skipper is not affiliated with, associated with, or endorsed by Amazon.
"Prime Video" is a trademark of Amazon.com, Inc. or its affiliates.
