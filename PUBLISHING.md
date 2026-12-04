# Publicar en Firefox Add-ons (AMO) — paso a paso

Repositorio: <https://github.com/Comotellame07/Prime-Ad-Skipper>
Paquete a subir: `release/stream-ad-skipper-1.3.0.zip` (lo genera `scripts/package.ps1`).

**Modelo:** beta gratuita. No hay cobros, ni cuentas, ni peticiones de red. La
extensión se publica gratis en AMO y el nivel beta se conserva para siempre en el
navegador de quien la instale durante la beta.

> Chrome Web Store queda para más adelante: cuesta US$5 y no es necesario para
> validar el interés. El mismo zip sirve para ambas tiendas.

---

## 1) Cuenta de desarrollador en AMO

1. Entra en <https://addons.mozilla.org/developers/> e inicia sesión con una cuenta
   de Firefox (o créala).
2. Acepta las condiciones de desarrollador.
3. Completa el perfil público: nombre visible y correo de contacto.
4. No hace falta pagar nada ni tener cuenta de empresa.

---

## 2) Generar el paquete

Desde la carpeta del proyecto:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
```

Salida: `release/stream-ad-skipper-1.3.0.zip` con `manifest.json` en la raíz
(solo `manifest.json`, `src/` e `icons/`). El script comprueba que:

- `browser_specific_settings.gecko.id` existe (obligatorio para firmar).
- `data_collection_permissions.required` incluye `none`.
- Todas las rutas referenciadas por el manifest están dentro del zip.
- No se cuelan docs, scripts, capturas ni `release/`.

---

## 3) Probar antes de subir (recomendado)

1. Descomprime `release/stream-ad-skipper-1.3.0-firefox.zip` en una carpeta temporal
   (así el manifest ya viene sin `service_worker`, que Firefox no admite).
2. Abre `about:debugging#/runtime/this-firefox`.
3. **Cargar complemento temporal** → elige el `manifest.json` descomprimido.
4. Abre el popup: debe mostrar **BETA**, 16x y 10 saltos.
5. Mueve la velocidad y recarga el popup para comprobar que se guarda.
6. Abre `about:addons` → Stream Ad Skipper → **Permisos**: solo debe pedir
   almacenamiento y acceso a los dominios de Prime Video/Amazon.
7. Con un vídeo de Prime Video (cuenta propia) comprueba que acelera y silencia
   durante el anuncio. Esto no se puede validar sin sesión de Prime Video.

Si algo falla, revisa la consola de la página (`F12`) y la consola del complemento
en `about:debugging`.

---

## 4) Crear el add-on y subir el zip

1. En el panel de AMO: **My add-ons → Submit a new add-on**.
2. Elige **On this site** (listado público en AMO).
3. Sube `release/stream-ad-skipper-1.3.0.zip`.
4. AMO valida el manifest y puede pedirte elegir la versión de Firefox mínima.
   Debe ser **128.0** o superior (ya viene en el manifest).
5. Si la validación automática da avisos, revísalos: los habituales son sobre
   `background.scripts` en MV3 (correcto en Firefox) y sobre `all_frames`
   (justificado en la ficha).

---

## 5) Rellenar la ficha

Usa el copy de `STORE_LISTING.md`. Resumen:

| Campo | Valor |
| --- | --- |
| Name | Stream Ad Skipper |
| Category | Productividad / Productivity |
| License | MIT |
| Summary | (ver `STORE_LISTING.md`) |
| Description | (ES y EN, incluye niveles y privacidad) |
| Privacy policy | URL raw de GitHub de `PRIVACY.md` |
| Icon | `store/icon-128.png` |
| Screenshots | `store/screenshot-1-beta.png`, `store/screenshot-2-limite.png` |

> AMO permite una URL de privacidad en GitHub; no hace falta activar GitHub Pages.
> Si más adelante quieres una página propia, `docs/` está listo.

---

## 6) Privacidad y datos

En el formulario de AMO:

- **Data collection**: marca **None**. El manifest ya declara
  `data_collection_permissions.required: ["none"]`.
- **Remote code**: **No**. Todo el código va empaquetado.
- **Reviewer notes**: pega el bloque de `STORE_LISTING.md` con la explicación de
  permisos y cómo probar sin cuenta de Amazon.

---

## 7) Enviar a revisión

1. Revisa la lista de comprobación de `STORE_LISTING.md`.
2. Pulsa **Submit version for review**.
3. Plazo típico: de unas horas a varios días para add-ons nuevos.
4. Si lo rechazan, el motivo aparece en el panel; corrige y reenvía subiendo una
   versión nueva (sube `version` en `manifest.json`).

---

## 8) Después de publicar

1. Copia la URL pública del add-on (será `https://addons.mozilla.org/firefox/addon/stream-ad-skipper/`).
2. Ponla en el README y en el repo (botón de instalación).
3. Usa las métricas de AMO (usuarios diarios, instalaciones) para el umbral de
   decisión: **≥200 usuarios diarios medios a 60 días** y **≥25 correos** en la
   lista de espera → valorar activar Pro. Si no, se queda gratis.
4. Actualizaciones: sube la versión en `manifest.json`, regenera el zip y sube una
   nueva versión desde el panel (**Upload new version**).

---

## 9) Lista de espera de Pro (sin telemetría)

El botón **«Ver Pro»** del popup abre `APP_CONFIG.proUrl` en `src/config.js`.
Mientras esté vacío, abre el ancla `#pro` del repositorio.

1. Crea un formulario gratuito (Tally, Google Forms, etc.) con un solo campo de
   correo y una casilla de consentimiento.
2. Copia la URL pública en `src/config.js`:
   ```js
   proUrl: "https://tu-formulario",
   ```
3. Regenera el zip y publica una versión nueva.
4. No se envía ningún dato desde la extensión: el usuario rellena el formulario en
   el navegador, fuera del add-on.

---

## Riesgos y cómo mitigarlos

- **Marca**: el nombre ya no contiene "Prime", pero la descripción menciona Prime
  Video. Es uso descriptivo; mantén el aviso de no afiliación.
- **Política de AMO**: describe la función como «mejorar la experiencia de
  reproducción saltando segmentos promocionales»; evita palabras como
  "block/bypass/adblock".
- **Permisos amplios**: justifica que el reproductor se sirve desde primevideo.com
  y dominios regionales de Amazon.
- **Mantenimiento**: Amazon cambia selectores; actualiza `src/content.js` y publica
  una versión nueva.
- **Cobro futuro**: si se activa Pro, hay que declarar la actividad comercial y
  volver a revisar la ficha (precio, términos, datos de pago). Hasta entonces, la
  beta es gratuita y no requiere alta de autónomo.
