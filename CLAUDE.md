# Mis finanzas: contexto del proyecto

Este archivo resume todo lo que se decidió, se construyó y se aprendió al hacer esta app con Claude (diciembre de 2026). Léelo antes de tocar el código. Lo que dice aquí manda sobre lo que supongas.

---

## 1. Qué es

App personal de finanzas, en español (Perú). Sirve para:
- anotar **ingresos** y **gastos** en **soles (S/) o dólares ($)**;
- convertir soles a dólares con el **tipo de cambio de compra** de una casa de cambio;
- ver **cuánto sobra cada mes**, gasto por **categoría**, **efectivo vs. tarjeta de crédito** y el **historial** mes a mes.

Es una **PWA** (app web instalable) de un solo archivo HTML, **sin servidor**. Los datos de cada persona se guardan **en su propio Google Drive**. Funciona en PC (instalada desde Chrome o Edge) y en celular (instalada desde Chrome, o como APK).

**Dueño:** Bruno (usuario de GitHub `BrunoSalas`), en Lima. Escribe en español, y casi siempre ve la app en soles.

---

## 2. Dónde vive

| Qué | Dónde |
|---|---|
| App publicada | https://brunosalas.github.io/App-Finanzas/ |
| Código | Repositorio público `BrunoSalas/App-Finanzas` (GitHub Pages, rama `main`, carpeta raíz) |
| Proyecto de Google Cloud | `mis-finanzas-518115` (nombre visible: "Mis finanzas") |
| ID de cliente OAuth (público, va en `config.js`) | `979908201470-fbgd9g338uncru7jkt6hcv83dap6nik1.apps.googleusercontent.com` |
| Origen autorizado del cliente | `https://brunosalas.github.io` (solo el dominio, sin carpeta) |
| Datos de cada usuario | Su Google Drive: `Mis finanzas - datos.json` + carpeta `Mis finanzas - comprobantes` |

**El `client_secret` (empieza con `GOCSPX-`) NO se usa, NO va en el código y NO se sube a GitHub.** El repositorio es público. La app solo usa el ID de cliente.

---

## 3. Archivos de esta carpeta

| Archivo | Para qué |
|---|---|
| `index.html` | Toda la app: HTML, CSS y JS en un solo archivo (~1,100 líneas, ~100 KB) |
| `config.js` | `self.MF_CONFIG = {clientId, apiKey, appId}`. `apiKey` y `appId` vacíos (opcionales, solo para el selector de archivos de Drive) |
| `manifest.webmanifest` | Nombre, íconos, `display: standalone` y `share_target` (recibir fotos con "Compartir") |
| `sw.js` | Service worker: funciona sin internet (primero la red y, si falla, la caché) y recibe el POST de `./compartir` |
| `privacidad.html` | Política de privacidad (la pide Google para publicar la pantalla de permiso) |
| `icon-192.png`, `icon-512.png` | Íconos: una dona de colores sobre fondo ciruela |
| `.nojekyll` | Para que GitHub Pages publique carpetas que empiezan con punto |
| `GUIA.md` | Guía paso a paso para el dueño: GitHub Pages, Google Cloud, instalar, APK |
| `CLAUDE.md` | Este archivo |

**Para actualizar la app:** se reemplaza el archivo en GitHub (Add file → Upload files → Commit), se espera 1 o 2 minutos y se recarga con Ctrl+Shift+R. **El APK no se regenera para cambios de `index.html`**: abre la página, así que se actualiza solo.

---

## 4. Cómo funciona el código (`index.html`)

Todo el JS está en un solo bloque `<script>{ ... }</script>` al final, con helpers `$` (querySelector) y `esc` (escapar HTML). **Todo lo que viene de datos se escapa con `esc()` antes de entrar a `innerHTML`.**

### Modelo de datos (en memoria `D`, en localStorage `fin-drive-v2` y en Drive)
```json
{"app":"mis-finanzas","v":2,
 "movs":{"<id>":{"tipo":"ing|gas","monto":25,"moneda":"PEN|USD","usd":7.2|null,"tc":3.47,"casa":"Cambio Mundial",
          "fecha":"2026-12-17","cat":"Comida","desc":"...","pago":"efectivo|tarjeta","comp":"B045-00012345",
          "foto":{"id":"<driveId>","l":"<idLocal>","nombre":"..."},"creado":"ISO","mod":1797600000000}},
 "cats":{"<id>":{"nombre":"Comida","color":"#338ced","mod":...}},
 "fijos":{"<id>":{"nombre":"Alquiler","monto":900,"moneda":"PEN","dia":28,"cat":"Vivienda","pago":"efectivo","desde":"2026-12","mod":...}},
 "conf":{"ahorro":{"monto":300,"moneda":"PEN","mod":...}},
 "borrados":{"<id>":<timestamp>}}
```
- `usd` es `null` cuando se anotó en **modo solo soles** (sin tipo de cambio). En la vista en dólares se convierte con el tipo de cambio actual.
- `mod` es la marca de tiempo del último cambio y sirve para unir copias. `borrados` guarda lo que se eliminó, para que un borrado viaje entre dispositivos.

### Almacenamiento y sincronización
- `store.set/del` → `cambio()` → `guardarLocal()` + `programarSync()` (sube a los 1.5 s).
- `sync()`: lee el archivo de Drive → `unir(local, remoto)` (gana el `mod` más alto y, en empate, la copia de Drive; los borrados ganan si son más nuevos) → `subirFotos()` → `subir()`.
- `alConectar()`: busca archivos de la app en Drive. Si hay otros "parecidos" (de otro dispositivo), `revisarParecidos()` muestra cuántos movimientos nuevos o repetidos tiene cada uno y deja traer solo lo nuevo (`analizar` + `aplicar`, con duplicados detectados por `firma`).
- Login: Google Identity Services, `initTokenClient`, permiso **`https://www.googleapis.com/auth/drive.file`** (solo los archivos que la app crea o que el usuario elige). El token dura 1 hora y se renueva al enviar un formulario.
- `api()` traduce los errores: API de Drive desactivada (`accessNotConfigured`) o permiso no marcado.

### Funciones
- **Vista en soles o dólares** (`vista`, localStorage `fin-vista`). En soles se ocultan todos los campos de tipo de cambio (`body.soles .solo-usd`).
- **Casas de cambio:** lista de cuantoestaeldolar.pe con su precio de **compra**. El precio se guarda por casa y por dispositivo (localStorage `fin-casas`). La app **no puede leer esa página**: el usuario copia el precio a mano.
- **Escaneo de boletas** (`escanear`): primero el **QR de SUNAT** con jsQR (formato `RUC|TIPO|SERIE|NUM|IGV|TOTAL|FECHA|...`, exacto). Si no hay QR, **OCR con Tesseract.js** en español (aproximado, el total siempre queda editable). Pide la categoría y deja separar por productos. Librerías desde jsDelivr con versiones fijas (jsqr@1.4.0, tesseract.js@5.1.1, tesseract.js-core@5.1.1, @tesseract.js-data/spa@1.0.0).
- **Fotos de comprobantes:** JPG de 1600 px en IndexedDB (`mis-finanzas/fotos`) hasta que se sube a la carpeta de Drive. Galería en Movimientos.
- **Voz** (`abrirVoz`, `entenderFrase`): Web Speech API `es-PE`. Entiende monto (números y palabras), moneda, tipo, categoría (por nombre o palabras clave), pago y "ayer". Si no hay micrófono, se escribe la frase.
- **Compartir → Finanzas** (solo Android, app instalada): `share_target` → `sw.js` guarda la foto en la caché `mf-compartido` → redirige a `?compartido=1` → `escanear()`.
- **Navegación:** barra inferior flotante con pestañas por hash (`#inicio`, `#movimientos`, `#graficas`, `#ajustes`; atributo `data-v` en cada sección) y botón **+** central → hoja con Gasto, Ingreso, Con la voz y Escanear.
- **Editar un movimiento:** tocando el texto de cualquier fila (`data-edit`) se abre `abrirEditar`, que permite cambiar monto, fecha, tipo de cambio, categoría, pago y descripción, y tiene el botón Borrar. El `usd` se recalcula al guardar.
- **"Puedes gastar hoy"** (`#porDia`, solo en el mes actual): (lo que sobra − gastos fijos por pagar − ahorro) ÷ días que faltan, incluido hoy (`pintarPorDia`). Si no queda margen, lo dice en rosa.
- **Gastos fijos** (Ajustes, `D.fijos`): `anotarFijos()` crea el movimiento el día de pago (al abrir la app, tras sincronizar o al cambiar el día) y recupera meses atrasados. El id es fijo, `fx-<idFijo>-<AAAA-MM>`, y `mod` es la fecha de pago: así dos dispositivos no lo anotan doble y uno borrado no revive. **No cambies ese formato.** Día 31 en meses cortos = último día.
- **Ahorro separado** (Ajustes, `D.conf.ahorro`): solo se resta del cálculo por día; no crea movimientos.
- **Selector de meses** al tocar el mes (cuadrícula con año; un punto verde marca los meses con datos). Las flechas ‹ › se mantienen.
- **Gráficas:** barras por mes (rosa = el mes que más gastó, verde = el que menos) y dona por categoría (SVG propio). Paleta de categorías validada para daltonismo sobre el fondo oscuro.

### Estilo
Fondo ciruela `#1a0f1f`, paneles `#251829`, acento rosa `#ff8fa3`, verde `#9ee6c0`, malva `#8f7aa8`. Tipografías Inter Tight (títulos y cifras) e Inter (texto). Siempre en modo oscuro.

---

## 5. Errores que ya pasaron (no los repitas)

1. **`config.js` con `self.MF_CONFIG = {` duplicado** (pegaron un bloque dentro de otro) → la app decía "falta configurar". El archivo debe tener exactamente 1 objeto.
2. **API de Drive activada en otro proyecto** ("My First Project") y el cliente en "Mis finanzas" → nada se guardaba en Drive. **Todo va en el mismo proyecto.**
3. **El permiso `drive.file` no se guardó** en "Acceso a los datos" (faltó tocar Save). Tiene que aparecer en "permisos no sensibles".
4. **Origen autorizado mal escrito** (`https://brunosalas.github.io.App-Finanzas.`). Va solo `https://brunosalas.github.io`.
5. La pantalla de permiso está en **modo Prueba**: solo entran los correos agregados en *Público → Usuarios de prueba* (máximo 100). Para publicarla hacen falta la página principal, la política de privacidad y el dominio autorizado en *Información de la marca*, **sin logo**, porque con logo Google exige verificación.
6. **Tabla del historial más ancha que el celular** → la página se movía de lado y la barra inferior quedaba cortada. Arreglado con `.scroll{overflow-x:auto}`, `body{overflow-x:clip}` y quitando la columna "% ahorro" bajo 600 px. **Prueba siempre a 390 px de ancho.**
7. **El botón flotante de voz tapaba el campo Descripción** → se reemplazó por la barra inferior con el +.
8. **Guardar como "precio de venta"**: para cambiar dólares a soles se usa el precio de **compra** de la casa.

## 6. Límites (no prometas esto)

- **Login con Google dentro de WebViews:** Google lo bloquea. Por eso **no sirven** Electron, Nativefier ni los "convertidores de web a APK" (WebIntoApp, AppsGeyser). El APK se hace con **PWABuilder (Trusted Web Activity)**, que abre la página con Chrome por dentro.
- **Widget de Android:** las PWA no pueden tener widgets en Android. Habría que hacerlo nativo (Kotlin) dentro del proyecto del APK, con su propio login a Drive. Se descartó por complejo. Alternativa: "Puedes gastar hoy" en Inicio (ya hecho) y atajos del ícono (pendiente).
- **Bot de WhatsApp:** se descartó. Necesita un servidor y la API de Meta (de pago desde oct. 2026 después de 1,000 respuestas al mes), y rompe la privacidad. Se reemplazó por la voz y "Compartir".
- **Leer páginas de otros sitios desde la app:** CORS lo impide, así que el tipo de cambio se copia a mano.
- **iPhone:** no hay APK ni "Compartir → Finanzas". Se instala desde Safari con Compartir → Agregar a inicio.

## 7. APK (Android)

- Se genera en **pwabuilder.com** → pegar la URL de la app → *Package for stores* → *Google Play* → Package ID `io.github.brunosalas.finanzas`, nombre "Mis finanzas" → *Download Package*.
- **Solo se regenera** si cambian el nombre, el ícono o el manifest (por ejemplo `share_target`). **Cada APK nuevo de PWABuilder sale con otra firma**: hay que desinstalar el anterior.
- El ZIP trae `signing.keystore` y sus contraseñas. **Guardarlo fuera del repositorio.** Sin él no se pueden sacar actualizaciones con la misma firma.
- **Pantalla completa (sin barra de dirección):** hace falta `https://brunosalas.github.io/.well-known/assetlinks.json`. Eso exige un repositorio llamado **`brunosalas.github.io`** con `.nojekyll` y `.well-known/assetlinks.json` (el que viene en el ZIP del APK **más reciente**). **Ese repositorio todavía no existe.**

## 8. Cómo se probó

Con Playwright y Chrome headless, sirviendo la carpeta con `python3 -m http.server`:
- **Drive falso:** interceptar `googleapis.com` (listar, leer con `alt=media`, subir en multipart con POST, actualizar con PATCH, crear la carpeta) y `accounts.google.com/gsi/client` con un `google.accounts.oauth2.initTokenClient` que devuelve un token.
- Librerías de OCR servidas localmente con `self.MF_OCR = {jsqr, lib, workerPath, corePath, langPath}` en `config.js` (**solo para pruebas; no subir eso**).
- Boletas de prueba hechas con PIL + qrcode (una con QR de SUNAT y una boleta simple).
- Casos probados: login, crear el archivo, unir el archivo de "otro celular", borrar en un dispositivo y verlo en otro, importar sin duplicar, OCR y QR, guardar foto y verla en otro dispositivo, frases de voz, compartir una foto al service worker y la vista de 390 px.

## 9. Pendiente (a la fecha)

- [ ] Comprobar que el **`index.html` más reciente** (barra inferior y arreglo del historial) esté subido a GitHub.
- [ ] Ubicar el **ZIP del último APK** (con "Compartir") y guardarlo en un lugar seguro.
- [ ] Crear el repositorio `brunosalas.github.io` con `assetlinks.json` (pantalla completa del APK).
- [x] "Puedes gastar hoy" en Inicio y editar movimientos (22 dic).
- [x] Gastos fijos y ahorro separado (22 dic).
- [ ] Opcional: PIN con datos locales cifrados (importante si la app se comparte).
- [ ] Opcional: atajos del ícono (`shortcuts` en el manifest).
- [ ] Siguientes mejoras acordadas, en orden: límite por categoría (con un mes completo de datos), ciclo de la tarjeta (cierre y pago), meta de ahorro, búsqueda, exportar a CSV.
- [ ] Opcional: publicar la pantalla de permiso (salir de "Prueba") para que entre cualquiera.
- [ ] Seguridad: verificación en dos pasos en GitHub y en Google (quien entra al GitHub puede cambiar la app de todos).

## 10. Cómo trabajar con el dueño

- Responde en **español**, con pasos numerados y concretos, nombrando los botones como aparecen en pantalla.
- Él pidió un asesor **honesto y directo, sin halagos**: señalar excusas, prioridades y costo de oportunidad, y cerrar con un plan corto y priorizado.
- Patrón que se le señaló: tendía a **agregar funciones en vez de usar la app**. El 22 de diciembre dijo que ya la está usando. Antes de construir algo grande, pregúntale qué le frena al anotar.
- No le hagas cambiar el repositorio ni el proyecto de Google sin necesidad: todo ya funciona.
