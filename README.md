# Sitio web · Heidy Muñoz Miramontes

Sitio de una sola página para la terapia integral bioenergética y biomagnetismo de Heidy. Está pensado para GitHub Pages, que lo publica gratis.

- Se adapta al celular sin configurar nada.
- Formulario de contacto: los datos llegan a **Google Sheets** y a Heidy le avisa por **correo**.
- Botón flotante de WhatsApp y aviso de privacidad incluidos.

```
index.html                 ← página principal
aviso-de-privacidad.html   ← aviso de privacidad (completar los datos en amarillo)
assets/css/styles.css      ← colores y diseño
assets/js/config.js        ← aquí va la URL del formulario (paso 2)
assets/js/main.js          ← menú, validación y envío del formulario
assets/img/                ← logo BH (logo-bh.svg), fotos, patrones de arcos
assets/img/iconos/         ← tus 6 iconos en SVG (imanes, manos, hoja, calendario, ubicación, mensaje)
google-apps-script/Code.gs ← script que guarda los registros en Google Sheets
```

---

## 1. Subir el sitio a GitHub y publicarlo (unos 5 minutos)

1. Entra a <https://github.com> con tu cuenta y pulsa **New** (nuevo repositorio).
2. Ponle un nombre, por ejemplo `heidy-bioenergetica`. Márcalo como **Public** y pulsa **Create repository**.
3. En la página del repositorio pulsa **uploading an existing file** (o **Add file → Upload files**).
4. Descomprime el .zip en tu computadora. Abre la carpeta `heidy-site` y **arrastra todo su contenido** a la página de GitHub: los archivos y las carpetas `assets` y `google-apps-script`. No arrastres la carpeta `heidy-site` misma.
5. Abajo pulsa **Commit changes**.
6. Ve a **Settings → Pages**. En *Branch* elige `main` y la carpeta `/ (root)`, y pulsa **Save**.
7. Espera de 1 a 2 minutos y recarga la página. Arriba aparece la dirección del sitio, por ejemplo:
   `https://TU-USUARIO.github.io/heidy-bioenergetica/`

> El formulario ya funciona desde ese momento. Mientras no completes el paso 2, cuando alguien lo envía se abre WhatsApp con sus datos listos para mandárselos a Heidy, así no se pierde ningún cliente.

---

## 2. Conectar el formulario con Google Sheets y el correo (unos 10 minutos)

Haz estos pasos **con la cuenta de Google de Heidy**, que es la que recibirá los registros.

1. Entra a <https://sheets.new> para crear una hoja de cálculo nueva. Nómbrala, por ejemplo, **Registros sitio web**.
2. En el menú pulsa **Extensiones → Apps Script**.
3. Borra todo el código que aparece. Pega el contenido completo de `google-apps-script/Code.gs` y guarda con el ícono de disquete.
4. Opcional: al inicio del código, en `CONFIG`, puedes ajustar dos cosas:
   - `CORREO_AVISO`: el correo que recibe cada aviso. Si lo dejas vacío, llega al dueño de la hoja.
   - `CONFIRMAR_A_CLIENTE`: con `true`, la persona recibe un correo de “Recibí tus datos”. Ponlo en `false` si no lo quieres.
5. Arriba, en el selector de funciones, elige **configurar** y pulsa **Ejecutar**.
   - Google pedirá permisos. Pulsa **Revisar permisos**, elige la cuenta, luego **Configuración avanzada → Ir a … (no seguro)** y **Permitir**. Ese aviso sale porque el script es tuyo y no está verificado por Google; es normal.
   - En la hoja aparece una pestaña **Registros** con los encabezados.
6. Pulsa **Implementar → Nueva implementación**.
   - En el engrane elige **Aplicación web**.
   - *Ejecutar como*: **Yo**.
   - *Quién tiene acceso*: **Cualquier usuario**. Esto solo permite que el formulario envíe datos; nadie puede ver la hoja.
   - Pulsa **Implementar** y copia la **URL de la aplicación web**, la que termina en `/exec`.
7. En GitHub abre `assets/js/config.js`, pulsa el lápiz ✏️ para editarlo y pega la URL entre las comillas:
   ```js
   FORM_ENDPOINT: "https://script.google.com/macros/s/AKfy.../exec",
   ```
   Pulsa **Commit changes**. En 1 o 2 minutos el sitio se actualiza.
8. **Prueba:** llena el formulario en tu sitio. Debe aparecer una fila nueva en la hoja y llegar un correo a Heidy.

**Columnas de la hoja:** fecha, nombre, lada, celular, enlace directo a WhatsApp, correo, servicio, modalidad, horario, cómo te conoció, mensaje, consentimientos, campaña, **Estatus** y **Notas de Heidy**. El estatus es una lista desplegable: Nuevo, Contactado, Agendado, Pagado o No interesado. Así la hoja sirve también para dar seguimiento a cada cliente.

> **Si cambias `Code.gs` después:** ve a **Implementar → Administrar implementaciones → ✏️ → Versión: Nueva versión → Implementar**. La URL no cambia.

---

## 3. Antes de anunciar el sitio

- [ ] **Aviso de privacidad** (`aviso-de-privacidad.html`): reemplaza los textos entre corchetes que se ven en amarillo: domicilio, correo de contacto y fecha. Es un modelo base conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (2025). Conviene que lo revise un abogado.
- [ ] **Imagen para compartir**: en `index.html`, cambia `content="assets/img/og-image.jpg"` por la dirección completa, por ejemplo `https://TU-USUARIO.github.io/heidy-bioenergetica/assets/img/og-image.jpg`. Así se ve bien la vista previa al compartir el enlace en WhatsApp o Facebook.
- [ ] **Enlaza el sitio** en la biografía de Instagram y en Facebook. Para saber de dónde llegan los registros, agrega `?utm_source=instagram` al final del enlace. Ese dato aparece en la columna *Campaña* de la hoja.

## 4. Cambios comunes

| Quiero cambiar… | Dónde |
|---|---|
| Precios o textos | `index.html`: busca el texto con Ctrl+F y edítalo en GitHub (lápiz ✏️) |
| Número de WhatsApp | `index.html` (busca `525567870403`), `assets/js/config.js` y `Code.gs` |
| Fotos | Sube la nueva imagen a `assets/img/` con el **mismo nombre** y súbela en `.jpg` y `.webp` (o borra el `.webp`). Fotos actuales: `calma` (portada), `rio` (¿Te identificas?), `imanes` (bioenergética), `sesion-imanes` (proceso), `heidy` (sobre mí) y `lluvia` (fondo del taller) |
| Colores | Al inicio de `assets/css/styles.css`, en la sección `:root` (paleta de marca: #00563F, #7BA375, #A575BD, #FCF6ED, #293B32) |
| Iconos | Cambia el nombre después de `#` en `<use href="assets/img/iconos.svg#hoja"/>` por `imanes`, `manos`, `hoja`, `calendario`, `ubicacion` o `mensaje` |
| Dominio propio (ej. heidymunoz.com) | Settings → Pages → *Custom domain* (el dominio se compra aparte) |
