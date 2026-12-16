# Backend

El backend **todavía no está implementado en este repositorio**. `apps/backend/` solo reserva la carpeta, y su dueño es quien lo construya. Esta página registra lo que el juego y la web esperan de él, para que ambos lados se desarrollen contra el mismo contrato.

## Stack previsto

FastAPI, SQLAlchemy y WebSockets, con un único servicio que expone las dos interfaces de abajo.

## Qué necesita el juego

Un endpoint WebSocket, `/ws/experience`, que identifique a un visitante por UUID, guarde su último progreso y lo devuelva en la siguiente visita. Los mensajes, las reglas de validación y el comportamiento esperado de las actualizaciones obsoletas están especificados en [Sincronización del progreso](../progress-sync.md). El trabajo se sigue en el issue de GitHub *backend: bootstrap the FastAPI service with SQLAlchemy and WebSocket progress sync* (#26).

Requisitos que vienen del despliegue, no del protocolo:

- Accesible por `wss://`, porque la web se sirve por HTTPS.
- Acepta el origen de la web en la cabecera `Origin` del handshake, ya que ambos viven en entornos distintos.
- Nunca necesita credenciales del juego: el UUID es el único identificador.

## Qué necesita la web

Una API de analítica, usada cuando se define `VITE_API_URL`:

| Endpoint | Propósito |
| --- | --- |
| `POST /analytics/events` | Ingesta anónima de eventos: visita a sala, inicio y fin del tour, consentimiento, llamadas a la acción |
| `GET /analytics/metrics?range=7d\|30d\|all` | Datos agregados para el panel `/admin` |
| `POST /assistant/chat` | Opcional: respuestas del asistente zorrito. La web tiene respuestas locales como respaldo |

Las métricas son anónimas: tiempo por sala, origen UTM y ciudad aproximada, sin almacenar direcciones IP completas.

## Desarrollar el juego sin él

El juego funciona sin backend y recurre al almacenamiento del navegador. Para ejercitar la sincronización, la reanudación y la reconexión, ejecuta cualquier servidor desechable que implemente los [mensajes](../progress-sync.md#mensajes) y apunta `RIWI_BACKEND_URL` a él en `apps/godot/.env`. Un servidor así es una herramienta de pruebas y no pertenece al repositorio.
