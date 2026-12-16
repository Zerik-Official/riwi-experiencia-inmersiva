# Sincronización del progreso

Esta página describe cómo el juego identifica a un visitante, guarda dónde se quedó y mantiene sincronizado el backend. Es también el **contrato** que el backend debe implementar: se redactó desde el lado del juego y puede ajustarlo quien construya el backend, siempre que se actualice el juego en consecuencia (ver la página de [backend](services/backend.md)).

## Identidad del visitante

Cada visitante se identifica con un **UUID v4** aleatorio que se genera la primera vez que abre la experiencia y se guarda en `localStorage` bajo `riwi_visitor_uuid`. No codifica datos personales y es el único identificador que el juego comparte con el backend.

- Un valor guardado solo se reutiliza si es un UUID v4 válido en minúsculas; cualquier otra cosa se reemplaza por uno nuevo.
- Un UUID nuevo también borra el progreso guardado, para que un visitante nunca herede el progreso de otra identidad.
- Fuera de la Web, donde no hay `localStorage`, las mismas claves se guardan en `user://local_storage.cfg`, lo que permite probar el flujo desde el editor.

## Progreso guardado

El progreso es una instantánea inmutable de dónde está el visitante y hacia dónde mira la cámara. Se guarda en `localStorage` bajo `riwi_visitor_progress` como JSON, con los mismos nombres planos de campo que viajan al backend.

| Campo | Tipo | Significado |
| --- | --- | --- |
| `position_x`, `position_y`, `position_z` | número | Posición global del visitante, en metros |
| `rotation_r` | número | Giro horizontal (yaw) del cuerpo, en radianes |
| `camera_pitch_r` | número | Ángulo arriba y abajo de la cámara, en radianes; positivo mira hacia arriba. Opcional al cargar, así que el progreso guardado antes de que existiera se carga como `0` |
| `current_room` | texto | Identificador de la sala donde está el visitante. Hoy está vacío: el nivel prototipo todavía no tiene salas |
| `last_activity_at` | número | Tiempo Unix en segundos en que se tomó la instantánea |
| `experience_version` | texto | El valor de `application/config/version` del juego cuando se tomó la instantánea |

Una instantánea con un campo obligatorio ausente, de otro tipo o no finito se rechaza como corrupta, y el juego arranca como si no hubiera progreso.

### Cuándo se guarda

Mientras la experiencia está `active`, un temporizador muestrea al visitante cada **2 segundos**. Una muestra solo se guarda si difiere de la última guardada: el visitante se movió más de **0,05 m**, giró más de **0,01 rad** (cuerpo o cámara) o cambió de sala. Quedarse quieto no escribe nada. Un visitante nuevo, o uno que reinició, se guarda de inmediato.

## Mensajes

El juego abre un WebSocket a `RIWI_BACKEND_URL` (ver [Despliegue](deployment.md#url-del-backend)) e intercambia objetos JSON con un campo `type`.

### Del juego al backend

| `type` | Cuándo se envía | Campos |
| --- | --- | --- |
| `hello` | Cada vez que se abre la conexión, también tras una reconexión | `uuid`, `experience_version` |
| `progress` | Cada vez que se guarda una muestra, si la conexión está abierta; y una vez con el inicio elegido tras reanudar | `uuid` y todos los campos del [progreso guardado](#progreso-guardado) |

### Del backend al juego

| `type` | Cuándo | Campos |
| --- | --- | --- |
| `session` | Respuesta a `hello` | `uuid`, `is_new`, `progress` (el progreso guardado, o `null`) |
| `progress_ack` | Respuesta a `progress` | `last_activity_at`, `stored` |
| `error` | El backend rechazó un mensaje | `code`, `message` |

El juego actúa sobre `session` y solo registra `progress_ack` y `error`. Ignora cualquier otro mensaje.

### Validación esperada del backend

| Campo | Regla |
| --- | --- |
| `uuid` | Un UUID v4 válido |
| `position_x`, `position_z` | Valor absoluto máximo 5000 |
| `position_y` | Entre -100 y 500 |
| `rotation_r` | Valor absoluto máximo 2π |
| `camera_pitch_r` | Valor absoluto máximo π/2 |
| `current_room` | Máximo 64 caracteres |
| `last_activity_at` | Como mucho 300 segundos por delante del reloj del servidor |
| `experience_version` | Máximo 32 caracteres |

Una actualización más antigua que la guardada se confirma con `stored: false` y no se aplica, de modo que un mensaje tardío nunca sobrescribe un progreso más reciente.

## Reanudación

```mermaid
sequenceDiagram
    participant G as Juego
    participant L as localStorage
    participant B as Backend
    G->>L: cargar uuid y progreso
    G->>B: hello (uuid, experience_version)
    B-->>G: session (progreso o null)
    Note over G: espera como máximo 2,5 s, si no usa el progreso local
    G->>G: gana el last_activity_at más reciente
    G->>G: aviso: continuar o empezar de nuevo
    G->>B: progress (el inicio elegido)
    loop cada 2 s, si cambió
        G->>L: guardar progreso
        G->>B: progress
        B-->>G: progress_ack
    end
```

- **Gana el más reciente.** El candidato es la instantánea con mayor `last_activity_at`; en un empate, la local.
- **Continuar.** El juego coloca al visitante en la posición, el giro y la inclinación de cámara guardados. Un progreso que vino del backend también se guarda en local.
- **Empezar de nuevo.** Se borra el progreso local, el visitante arranca en el punto de respawn y el nuevo inicio se guarda de inmediato, lo que también reemplaza el progreso anterior en el backend.
- **Otra versión.** Si el candidato tiene una `experience_version` distinta a la del juego en ejecución, no se ofrece continuar: la posición guardada puede no existir en el nuevo nivel, así que el aviso solo ofrece empezar de nuevo.
- **Sin backend o sin respuesta.** Sin URL configurada, el juego usa el progreso local de inmediato. Con URL pero sin respuesta `session` en 2,5 segundos, hace lo mismo y sigue intentando conectar.

## Reconexión

El visitante nunca sale de la experiencia por culpa de la conexión.

| Comportamiento | Valor |
| --- | --- |
| Timeout de un intento de conexión | 5 segundos; una conexión rechazada o muda se quedaría conectando para siempre |
| Primer reintento | 1 segundo después de un fallo |
| Espera creciente (backoff) | La espera se duplica tras cada fallo, hasta 15 segundos, y se reinicia cuando la conexión se abre |
| Mientras el backend está caído | El progreso se sigue guardando en local |
| Cuando vuelve | El juego envía `hello` y, cuando el backend responde con `session`, reenvía la última instantánea guardada |
| Aviso al visitante | Un banner dice "Sin conexión. Tu avance se guarda en este dispositivo." con un botón **Reintentar** que salta la espera |

El banner permanece oculto mientras se establece la primera conexión, así que un visitante con buena conexión nunca lo ve.

## Notas de seguridad

- La página se sirve por HTTPS, así que los navegadores bloquean `ws://` desde ella. Un backend desplegado debe ser accesible por `wss://`.
- El backend corre en un entorno distinto al del juego, así que su handshake WebSocket debe aceptar el origen de la web en la cabecera `Origin`.
- La URL del WebSocket no es un secreto: queda dentro del juego exportado, visible para cualquiera. Nunca pongas credenciales en ella.
- El UUID identifica a un navegador, no a una persona. Perder el almacenamiento del navegador significa perder la identidad y el progreso local.
