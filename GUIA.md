# Mis finanzas: cómo ponerla en internet con Google Drive

Esto se hace **una sola vez** y lo haces tú, el dueño de la app. Toma de 20 a 30 minutos.
Las personas a las que les pases la app no tienen que hacer nada de esto: solo abren el enlace y entran con su cuenta de Google.

Todo es gratis. No te van a pedir tarjeta.

---

## Parte 1. Subir la app a GitHub Pages (te da la dirección web)

1. Crea una cuenta gratis en **github.com**, si no tienes. Anota tu nombre de usuario (por ejemplo `bruno123`).
2. Arriba a la derecha, toca **+** → **New repository**.
   - Repository name: **`TU-USUARIO.github.io`** (exactamente tu usuario + `.github.io`; por ejemplo `bruno123.github.io`). Con ese nombre la app queda en la raíz de tu dirección, y eso hace falta para el APK de la Parte 5.
   - Elige **Public**.
   - Toca **Create repository**.
3. En la página del repositorio, toca **uploading an existing file**. Arrastra **todos** los archivos de esta carpeta:
   `index.html`, `privacidad.html`, `config.js`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png` y `.nojekyll`.
   (`.nojekyll` es un archivo vacío y oculto. En Windows, si no lo ves, activa "Elementos ocultos" en el menú Vista del Explorador.)
   Toca **Commit changes**.
4. Ve a **Settings** → **Pages**. En "Branch", elige `main` y la carpeta `/ (root)`. Toca **Save**.
5. Espera 1 o 2 minutos. Tu app queda en:
   **`https://TU-USUARIO.github.io/`**

Si abres esa dirección ahora, vas a ver el aviso "falta configurar config.js". Es normal: eso se arregla en la Parte 2.

> El código de la app queda público, pero **los datos no**. Los datos de cada persona viven en su propio Google Drive, nunca en GitHub.

---

## Parte 2. Permiso de Google Drive (Google Cloud)

1. Entra a **console.cloud.google.com** con tu cuenta de Google.
2. Arriba, en el selector de proyectos, toca **Proyecto nuevo**. Ponle de nombre `Mis finanzas` y créalo. Asegúrate de que quede seleccionado.
3. **Activa la API de Drive.** En el buscador de arriba escribe **Google Drive API**, ábrela y toca **Habilitar**.
   (Opcional: haz lo mismo con **Google Picker API**. Sirve para el botón "Traer otro archivo de mi Drive".)
4. **Pantalla de permiso.** Busca **Google Auth Platform** (puede aparecer como "Pantalla de consentimiento de OAuth") y toca **Comenzar**:
   - Nombre de la app: `Mis finanzas`. Correo de asistencia: el tuyo.
   - Público: **Externo**.
   - Correo de contacto: el tuyo. Acepta y crea.
5. En **Acceso a los datos** (o "Permisos"), toca **Agregar o quitar permisos** y marca solo
   `.../auth/drive.file`
   Google lo marca como **no sensible**. Guarda.
6. Antes de publicar, ve a **Información de la marca** (Desarrollo de la marca) y llena:
   - **Página principal de la aplicación:** `https://TU-USUARIO.github.io/`
   - **Vínculo a la política de privacidad:** `https://TU-USUARIO.github.io/privacidad.html` (el archivo `privacidad.html` ya viene en esta carpeta; súbelo a GitHub con los demás).
   - **Dominios autorizados:** `TU-USUARIO.github.io`
   - **No subas logo.** Si pones logo, Google pide verificar la marca y tarda días.
   - Toca **Guardar**.

   Después, en **Público** (Audience), toca **Publicar app** → confirmar.
   Si la dejas en "Prueba", solo pueden entrar las personas que agregues a mano como usuarios de prueba.
   Como solo usa el permiso `drive.file`, Google no exige verificar la app.
7. **Crea el Client ID.** Ve a **Clientes** (o Credenciales) → **Crear cliente**:
   - Tipo: **Aplicación web**.
   - Nombre: `Mis finanzas web`.
   - **Orígenes autorizados de JavaScript** → Agregar URI: `https://TU-USUARIO.github.io`
     (sin `/` al final).
   - Crear. Copia el **ID de cliente**: termina en `.apps.googleusercontent.com`.
8. (Opcional, solo para el botón de traer archivos de Drive)
   - En **Credenciales** → **Crear credenciales** → **Clave de API**. Cópiala.
   - Edítala: en "Restricciones de aplicaciones" elige **Sitios web** y agrega `https://TU-USUARIO.github.io/*`. En "Restricciones de API" elige solo **Google Picker API**. Guarda.
   - Copia también el **Número del proyecto**: lo ves en la página principal del proyecto ("Panel" o "Configuración del proyecto"). Son solo números.

---

## Parte 3. Pegar los datos en config.js

1. En GitHub, abre `config.js` y toca el lápiz para editarlo.
2. Reemplaza:
   ```js
   clientId: "TU-ID-DE-CLIENTE.apps.googleusercontent.com",
   apiKey: "TU-CLAVE-DE-API",   // opcional
   appId: "123456789012"        // opcional: número del proyecto
   ```
3. **Commit changes**. Espera 1 minuto y abre tu dirección. Ya debería salir **Entrar con Google**.

Estos datos **no son contraseñas**. Son públicos y solo funcionan desde tu dirección de GitHub.

---

## Parte 4. Instalarla

- **PC (Chrome o Edge):** abre la dirección. En la barra de direcciones aparece un ícono de **Instalar** (una pantalla con una flecha). Tócalo. Queda con su ícono, como un programa.
- **Android (Chrome):** menú **⋮** → **Instalar app** (o "Agregar a la pantalla principal").
- **iPhone (Safari):** botón **Compartir** → **Agregar a inicio**.

Para pasársela a alguien, mándale la dirección. Entra con **su** cuenta de Google y sus datos quedan en **su** Drive.

---

## Parte 5 (opcional). Hacer un APK para Android

Instalar desde Chrome (Parte 4) ya te da una app de verdad en Android: Chrome la empaqueta como app, sale en el cajón de aplicaciones y abre sin la barra del navegador. Haz un APK solo si quieres **mandar un archivo** por WhatsApp o subirla a Play Store.

**No uses "convertidores de web a APK"** (WebIntoApp, AppsGeyser, etc.). Esos meten la página en un navegador interno, y **Google bloquea el inicio de sesión** dentro de ese tipo de navegador: la app abriría, pero nadie podría entrar con Google.

Usa **PWABuilder**, que crea una app de tipo *Trusted Web Activity*: una app de Android que abre tu página con Chrome, así que el inicio de sesión con Google funciona.

1. Con la app ya en internet (Partes 1 a 3), entra a **pwabuilder.com**, pega `https://TU-USUARIO.github.io/` y toca **Start**.
2. Toca **Package for stores** → **Android** → **Generate Package**.
   - Package ID: algo como `io.github.tuusuario.finanzas`.
   - Signing key: **Create new**. Llena tu nombre y ciudad.
3. Descarga el ZIP. Adentro vienen:
   - el **.apk**, para instalar directo en el celular o pasarlo por WhatsApp;
   - el **.aab**, solo si algún día la subes a Play Store;
   - `assetlinks.json`;
   - el archivo `signing.keystore` y sus contraseñas. **Guárdalos en un lugar seguro.** Sin ellos no puedes sacar versiones nuevas del mismo APK.
4. **Para que abra a pantalla completa:** en tu repositorio de GitHub, toca **Add file → Create new file**, escribe como nombre `.well-known/assetlinks.json`, pega el contenido del `assetlinks.json` del ZIP y haz **Commit**. Si te saltas este paso, la app funciona igual, pero arriba muestra una barra con la dirección web.
5. **Instalar el APK:** pásalo al celular y ábrelo. Android pide permitir "instalar apps de fuentes desconocidas" para la app desde la que lo abres (WhatsApp, Archivos o Chrome). Puede salir un aviso de Play Protect porque la app no viene de la tienda: toca **Instalar de todos modos**.

Cuando cambies la app (subes un `index.html` nuevo a GitHub), **el APK se actualiza solo**, porque abre tu página. Solo tienes que hacer un APK nuevo si cambias el nombre, el ícono o la dirección.

**iPhone:** no usa APK. En el iPhone se instala desde Safari con **Compartir → Agregar a inicio** (Parte 4).

---

## Cómo funciona

- **Un solo archivo de datos:** la app guarda todos los movimientos en `Mis finanzas - datos.json`, en tu Drive. Las fotos de comprobantes, si eliges guardarlas, van aparte en la carpeta `Mis finanzas - comprobantes`. No borres ni cambies el nombre de ninguno de los dos.
- **PC y celular:** entra con la misma cuenta de Google en los dos. Cada cambio se sube a Drive a los segundos, y al abrir la app en el otro dispositivo se baja lo nuevo. Si cambias algo en los dos sin internet, al conectar se juntan los dos cambios.
- **Sin internet:** la app abre igual y guarda en el dispositivo. Cuando vuelve la conexión, toca **Conectar Drive** o **Sincronizar**.
- **Archivos parecidos:** al entrar, la app revisa si en tu Drive hay otros archivos suyos (por ejemplo, de otro celular donde la usaste antes de entrar con Google). Te muestra cuántos movimientos son nuevos y cuántos ya tienes, y solo trae lo nuevo, sin duplicar.
- **Traer otro archivo:** abajo del todo puedes traer un archivo de Drive o del dispositivo, incluido el respaldo `.json` de la versión anterior de la app. También compara y no duplica.
- **Escanear boletas y facturas:** en "Gasto", toca **Escanear boleta o factura**. En el celular se abre la cámara; en la PC eliges una foto. Si es una boleta o factura **electrónica**, la app lee su código QR, así que el total y la fecha salen exactos. Si es una **boleta simple**, lee el texto de la foto. Después te pide la categoría, y si quieres, separa los productos en categorías distintas. Siempre revisa el total antes de guardar. Si marcas **"Guardar la foto del comprobante"**, la foto se sube como un JPG a la carpeta **"Mis finanzas - comprobantes"** de tu Drive. La ves con **"Ver fotos de comprobantes"** (las del mes o todas) o con **"Ver foto"** en cada gasto. Cada foto pesa de 100 a 300 KB. No van dentro del archivo de datos, para que ese archivo siga siendo liviano. La primera vez necesita internet para descargar el lector de texto (unos 5 MB).
- **Anotar con la voz:** en "Gasto" toca **Anotar con la voz** (en el celular también sale un botón rosado redondo, abajo a la derecha) y di, por ejemplo, *"gasté 25 soles en taxi con tarjeta"* o *"me pagaron 800 dólares de sueldo"*. La app llena el monto, la moneda, la categoría, el método de pago y la fecha (entiende "ayer"). Revisas y tocas **Guardar**. El dictado funciona mejor en Chrome y necesita internet. Si el micrófono no funciona, puedes escribir la frase.
- **Compartir → Mis finanzas (Android):** con la app instalada desde Chrome, en la galería, la cámara o cualquier app tocas **Compartir** en una foto de boleta y eliges **Finanzas**. La app se abre y la lee como si la hubieras escaneado. Si ya la tenías instalada, desinstálala y vuelve a instalarla desde Chrome para que aparezca en el menú Compartir. El APK hecho antes de este cambio no lo tiene: si quieres esta opción en el APK, genéralo de nuevo con PWABuilder. En iPhone esta opción no existe.
- **Gastos fijos y ahorro:** en **Ajustes** registras lo que pagas cada mes (monto y día) y cuánto quieres guardar. "Puedes gastar por día" descuenta las dos cosas, y cada gasto fijo se anota solo el día de pago, cuando abres la app.
- **Permiso limitado:** la app solo puede ver los archivos que ella misma creó o los que tú le elijas. No puede leer el resto de tu Drive.

## Lo que tienes que saber

- Google pide el permiso de nuevo cada cierta cantidad de horas. Cuando pasa, la app muestra **Conectar Drive**, y al tocarlo se renueva solo con un clic.
- Si borras el proyecto de Google Cloud, **la app deja de poder entrar a Drive para todos**. Los datos siguen en el Drive de cada persona, pero la app no podrá leerlos hasta que la configures otra vez. No borres el proyecto.
- Si el navegador bloquea la ventana de Google, permite las ventanas emergentes para tu dirección.
