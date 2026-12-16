# Progress sync

This page describes how the game identifies a visitor, saves where they stopped, and keeps the backend in sync. It is also the **contract** that the backend must implement: it was drafted from the game side and can be adjusted by whoever builds the backend, as long as the game is updated accordingly (see the [backend](services/backend.md) page).

## Visitor identity

Each visitor is identified by a random **UUID v4** that is generated the first time they open the experience and stored in `localStorage` under `riwi_visitor_uuid`. It does not encode personal data and it is the only identifier the game shares with the backend.

- A stored value is reused only if it is a valid lowercase UUID v4; anything else is replaced by a new one.
- A new UUID also clears the saved progress, so a visitor never inherits the progress of another identity.
- Outside the Web, where there is no `localStorage`, the same keys are kept in `user://local_storage.cfg`, which lets the flow be tested from the editor.

## Saved progress

The progress is an immutable snapshot of where the visitor is and where the camera points. It is stored in `localStorage` under `riwi_visitor_progress` as JSON, with the same flat field names that travel to the backend.

| Field | Type | Meaning |
| --- | --- | --- |
| `position_x`, `position_y`, `position_z` | number | Global position of the visitor, in meters |
| `rotation_r` | number | Yaw of the body, in radians |
| `camera_pitch_r` | number | Up and down angle of the camera, in radians; positive looks up. Optional when loading, so progress saved before it existed still loads, as `0` |
| `current_room` | string | Identifier of the room the visitor is in. Empty today: the prototype level has no rooms yet |
| `last_activity_at` | number | Unix time in seconds at which the snapshot was taken |
| `experience_version` | string | The value of `application/config/version` of the game when the snapshot was taken |

A snapshot with a missing, mistyped or non-finite required field is rejected as corrupted, and the game starts as if there were no progress.

### When it is saved

While the experience is `active`, a timer samples the visitor every **2 seconds**. A sample is saved only if it differs from the last one saved: the visitor moved more than **0.05 m**, turned more than **0.01 rad** (body or camera), or changed room. Standing still writes nothing. A new visitor, or one who restarted, is saved immediately.

## Messages

The game opens a WebSocket to `RIWI_BACKEND_URL` (see [Deployment](deployment.md#backend-url)) and exchanges JSON objects with a `type` field.

### Game to backend

| `type` | Sent | Fields |
| --- | --- | --- |
| `hello` | Every time the connection opens, including after a reconnection | `uuid`, `experience_version` |
| `progress` | Every time a sample is saved, when the connection is open; and once with the chosen start after resuming | `uuid` and every field of the [saved progress](#saved-progress) |

### Backend to game

| `type` | When | Fields |
| --- | --- | --- |
| `session` | Answer to `hello` | `uuid`, `is_new`, `progress` (the stored progress, or `null`) |
| `progress_ack` | Answer to `progress` | `last_activity_at`, `stored` |
| `error` | The backend rejected a message | `code`, `message` |

The game acts on `session` and only logs `progress_ack` and `error`. It ignores any other message.

### Validation expected from the backend

| Field | Rule |
| --- | --- |
| `uuid` | A valid UUID v4 |
| `position_x`, `position_z` | Absolute value at most 5000 |
| `position_y` | Between -100 and 500 |
| `rotation_r` | Absolute value at most 2π |
| `camera_pitch_r` | Absolute value at most π/2 |
| `current_room` | At most 64 characters |
| `last_activity_at` | At most 300 seconds ahead of the server clock |
| `experience_version` | At most 32 characters |

An update older than the stored one is acknowledged with `stored: false` and not applied, so a late message never overwrites newer progress.

## Resuming

```mermaid
sequenceDiagram
    participant G as Game
    participant L as localStorage
    participant B as Backend
    G->>L: load uuid and progress
    G->>B: hello (uuid, experience_version)
    B-->>G: session (progress or null)
    Note over G: wait at most 2.5 s, otherwise use local progress
    G->>G: newest last_activity_at wins
    G->>G: prompt: resume or restart
    G->>B: progress (the chosen start)
    loop every 2 s, if changed
        G->>L: save progress
        G->>B: progress
        B-->>G: progress_ack
    end
```

- **Newest wins.** The candidate is the snapshot with the greater `last_activity_at`; on a tie, the local one.
- **Resume.** The game places the visitor at the saved position, yaw and camera pitch. A progress that came from the backend is also stored locally.
- **Restart.** The local progress is deleted, the visitor starts at the respawn point and the new start is saved right away, which replaces the old progress on the backend too.
- **Another version.** If the candidate has a different `experience_version` than the running game, resuming is not offered: the saved position may not exist in the new level, so the prompt only offers to start over.
- **No backend or no answer.** With no URL configured, the game uses the local progress straight away. With a URL but no `session` answer within 2.5 seconds, it does the same and keeps trying to connect.

## Reconnecting

The visitor is never removed from the experience because of the connection.

| Behavior | Value |
| --- | --- |
| Connection attempt timeout | 5 seconds; a refused or silent connection would otherwise stay connecting forever |
| First retry | 1 second after a failure |
| Backoff | The delay doubles after each failure, up to 15 seconds, and resets when the connection opens |
| While the backend is down | Progress keeps being saved locally |
| When it is back | The game sends `hello`, and the latest saved snapshot is resent when the backend answers with `session` |
| Visitor feedback | A banner reads "Sin conexión. Tu avance se guarda en este dispositivo." with a **Reintentar** button that skips the wait |

The banner is hidden while the first connection is still being established, so a visitor with a healthy connection never sees it.

## Security notes

- The page is served over HTTPS, so browsers block `ws://` from it. A deployed backend must be reachable over `wss://`.
- The backend runs in a different environment than the game, so its WebSocket handshake must accept the origin of the web app in the `Origin` header.
- The WebSocket URL is not a secret: it ends up in the exported game, visible to anyone. Never put credentials in it.
- The UUID identifies a browser, not a person. Losing the browser storage means losing the identity and the local progress.
