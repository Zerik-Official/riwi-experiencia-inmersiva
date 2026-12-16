# Despliegue

RIWI Tour **todavía no tiene despliegue automatizado**. El CI compila ambas apps en cada cambio y la documentación se despliega en GitHub Pages en `main`. Esta página explica cómo se exporta el juego, cómo conoce la URL del backend y qué debe ofrecer el hosting estático.

## Cómo encaja todo

```mermaid
flowchart LR
    src["apps/godot"] --> ci["Godot Web Build<br/>GitHub Actions"]
    var["RIWI_BACKEND_URL<br/>variable de repositorio"] --> ci
    ci --> artifact["Artefacto de la exportación Web<br/>index.html, .js, .wasm, .pck"]
    artifact --> pub["apps/web/public/godot/"]
    pub --> build["bun run build<br/>dist/"]
    build --> host["Hosting estático<br/>HTTPS"]
```

La web es un bundle estático y el juego es un conjunto de archivos estáticos dentro de ella, servidos desde `/godot/index.html`. Publicar el sitio es publicar `apps/web/dist/` en cualquier hosting estático.

## URL del backend

Un juego exportado no puede leer `apps/godot/.env`: Godot ignora los archivos ocultos al empaquetar una build. La URL viaja como un ajuste del proyecto.

1. Define la variable de repositorio `RIWI_BACKEND_URL` en GitHub, en **Settings → Secrets and variables → Actions → Variables**, o con la CLI:

   ```bash
   gh variable set RIWI_BACKEND_URL --body "wss://api.example.com/ws/experience"
   ```

   Es una **variable, no un secreto**, porque el valor queda dentro del juego exportado y es visible para cualquiera.

2. El paso **Configure backend URL** del workflow Godot Web Build ejecuta `godot-set-backend-url.sh` antes de la exportación. Si la variable está definida, el script valida que sea una URL `ws://` o `wss://` sin espacios ni comillas y agrega una sección `[riwi]` con `backend_url` al `project.godot` del checkout del CI. Falla si la sección ya existe.
3. En ejecución el juego usa `apps/godot/.env` si existe, que es el caso del desarrollo local, y si no, el ajuste de proyecto `riwi/backend_url`.

Si la variable está vacía, el script no hace nada y la build funciona solo con almacenamiento local. Usa una URL `wss://`: el sitio se sirve por HTTPS y los navegadores bloquean `ws://` desde él.

## Exportar el juego en el CI

El workflow **Godot Web Build** exporta el juego en cada cambio relevante y sube el resultado como el artefacto `godot-web-<commit>`, que se conserva 7 días. También se puede iniciar a mano desde la pestaña **Actions**.

La exportación se configura con el preset que escribe `godot-export-web.sh`, porque `export_presets.cfg` no está versionado:

- **Los hilos están desactivados.** La build funciona en hosts que no pueden enviar las cabeceras de aislamiento de origen cruzado, como GitHub Pages, y no hacen falta cabeceras COOP ni COEP.
- **Las texturas se comprimen para escritorio y móvil**, así que la misma build funciona en teléfonos.
- **El addon Godot AI se excluye** del paquete.

## Exportar el juego en local

Instala primero las plantillas de exportación de Godot 4.7.2; ver [Primeros pasos](getting-started.md#instalar-las-plantillas-de-exportacion).

```bash
GODOT=/ruta/a/godot bash .github/scripts/godot-export-web.sh apps/godot build/web
```

El script escribe `export_presets.cfg` en `apps/godot`, que Git ignora, y genera `index.html`, `index.js`, `index.wasm`, `index.pck` y los archivos de apoyo del motor en `build/web`.

Para ver el juego dentro de la web, reemplaza el contenido de `apps/web/public/godot/` con esa salida y conserva `index.html` accesible en `/godot/index.html`. No hace falta ningún cambio en React.

Para probar el juego exportado por sí solo, sirve la carpeta por HTTP; abrir el archivo directamente no funciona.

```bash
cd build/web && python -m http.server 8000
```

Una página local se sirve por `http`, así que ahí se permite una URL `ws://`.

## Requisitos del hosting

- **HTTPS** y, por lo tanto, un backend `wss://`.
- Los `.wasm` servidos como `application/wasm`.
- Compresión (gzip o Brotli) para `.wasm`, `.js` y `.pck`, que son grandes.
- Todas las rutas de la web con respaldo a `index.html`, para que `/admin` abra al escribirla directamente.
- Ninguna cabecera especial, porque la build no usa hilos.

## Documentación

El workflow `docs` construye el sitio con `mkdocs build --strict` en los pull requests y pushes. En `main` lo publica en GitHub Pages en <https://zerik-official.github.io/riwi-tour/docs/>. Para que funcione, GitHub Pages debe usar **GitHub Actions** como fuente, en **Settings → Pages**.
