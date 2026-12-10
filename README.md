# Experiencia Inmersiva 3D — Sede RIWI Barranquilla

Landing inmersiva (React 18 + Vite + TypeScript + Tailwind CSS v4) con el recorrido 3D en
primera persona servido desde Godot 4 en un `<iframe>` aislado, carrusel de aliados con logos
reales y panel de analítica en `/admin` (Recharts). 100% client-side.

## Instalación y arranque

```bash
npm install
npm run dev      # desarrollo → http://localhost:5173
npm run build    # verificación de tipos + build de producción (dist/)
npm run preview  # sirve el build en http://localhost:4173
```

## Rutas

- `/` — Experiencia pública (captura UTMs `utm_source`, `utm_medium`, `utm_campaign` de la URL).
- `/admin` — Panel de métricas: KPIs, embudo por sala, tráfico por red social/QR y tabla
  geográfica, con filtro de fechas (7 / 30 días / histórico) y **Exportar CSV** (UTF-8 BOM, `;`).

## Estructura

```
src/
├── components/   RiwiLogo, Navbar, ConsentModal, GodotViewer, SpacePreviewGrid, AlliesCarousel
├── pages/        HomePage (/), AdminDashboard (/admin, lazy)
├── data/         riwiContent (salas, pilares, textos ES/EN), mockMetrics
├── services/     api.ts (UTMs, eventos, métricas; backend opcional vía VITE_API_URL)
├── types/        analytics.ts
└── index.css     tokens del diseño (Roboto, #6b5cff, #171e4a, #e1deff, #f8f9fa)
public/
├── godot/        escena 3D (simulador temporal incluido)
├── colaboradores/ logos de aliados del carrusel (versiones -fit recortadas + originales)
└── assets/figma/ zorro astronauta (riwi-fox-astronaut.png)
```

## Reemplazar `public/godot/` con la exportación final de Godot

El equipo 3D debe entregar la exportación **Web (HTML5)** de Godot 4. Al recibirla:

1. Borra el contenido de `public/godot/` (hoy contiene una simulación sin dependencias).
2. Copia allí el `index.html` exportado por Godot y **todos** sus assets
   (`*.js`, `*.wasm`, `*.pck`, imágenes, etc.) conservando la ruta `/godot/index.html`.
3. No se requiere ningún cambio en React: `GodotViewer.tsx` ya carga
   `/godot/index.html?utm_source=…&utm_medium=…&utm_campaign=…` en un iframe con
   `allow="autoplay; fullscreen; gamepad"`.
4. En Godot, lee los parámetros UTM con `JavaScriptBridge` (`window.location.search`)
   o escucha eventos `postMessage` (`riwi:godot_ready`, `riwi:room_viewed`).
5. Sirve los `.wasm` con MIME `application/wasm` y cabeceras COOP/COEP si el build usa hilos.

## Analítica / Backend (opcional)

Crea un archivo `.env` a partir de `.env.example` con `VITE_API_URL` para conectar el backend
REST (`POST /analytics/events`, `GET /analytics/metrics?range=7d|30d|all`). Sin esa variable,
la app usa métricas simuladas locales y guarda los eventos en `sessionStorage`.

## Deep links con UTM (Instagram / TikTok / QR)

```
https://tu-dominio/?utm_source=instagram&utm_medium=story&utm_campaign=feria_barranquilla
https://tu-dominio/?utm_source=qr_feria&utm_medium=afiche&utm_campaign=feria_barranquilla
```

## Cumplimiento

Métricas anónimas: tiempo por sala, origen UTM y ciudad aproximada, sin almacenar direcciones
IP completas (Ley 1581 de 2012). El modal de consentimiento es obligatorio antes de abrir la escena.
