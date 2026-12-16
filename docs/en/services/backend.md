# Backend

The backend is **not implemented in this repository yet**. `apps/backend/` only reserves the folder, and the person who builds it owns it. This page records what the game and the web app expect from it, so both sides can be developed against the same contract.

## Planned stack

FastAPI, SQLAlchemy and WebSockets, with a single service that exposes both interfaces below.

## What the game needs

A WebSocket endpoint, `/ws/experience`, that identifies a visitor by UUID, stores their latest progress and returns it on the next visit. The messages, the validation rules and the expected behavior of stale updates are specified in [Progress sync](../progress-sync.md). The work is tracked in the GitHub issue *backend: bootstrap the FastAPI service with SQLAlchemy and WebSocket progress sync* (#26).

Requirements that come from the deployment, not from the protocol:

- Reachable over `wss://`, because the web app is served over HTTPS.
- It accepts the origin of the web app in the `Origin` header of the handshake, since both live in different environments.
- It never needs credentials from the game: the UUID is the only identifier.

## What the web app needs

An analytics API, used when `VITE_API_URL` is set:

| Endpoint | Purpose |
| --- | --- |
| `POST /analytics/events` | Anonymous event ingestion: room view, tour start and completion, consent, calls to action |
| `GET /analytics/metrics?range=7d\|30d\|all` | Aggregated data for the `/admin` dashboard |
| `POST /assistant/chat` | Optional: answers of the fox assistant. The web app has local replies as a fallback |

The metrics are anonymous: time per room, UTM source and approximate city, without storing full IP addresses.

## Developing the game without it

The game runs without a backend and falls back to the browser storage. To exercise the synchronization, resuming and reconnection, run any throwaway server that implements the [messages](../progress-sync.md#messages) and point `RIWI_BACKEND_URL` at it in `apps/godot/.env`. Such a server is a testing tool and does not belong in the repository.
