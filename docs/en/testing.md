# Testing and CI

There are **no automated test suites yet**. Changes are validated by four GitHub Actions workflows that build and parse the code, and by a manual verification of the experience flow. Each workflow runs on every pull request and push to `dev` and `main`; all of them except Web CI only when the change touches their files.

## Workflows

| Workflow | Trigger paths | Steps |
| --- | --- | --- |
| Web CI | Every pull request and push | Installs Bun 1.4.4, runs `bun install --frozen-lockfile` and `bun run build`, which type checks and builds the app |
| Godot Check | `apps/godot/**`, the Godot scripts and workflow | Downloads Godot 4.7.2, imports the project and parses every GDScript file outside `addons/` with `--check-only`, failing on any parse or compile error |
| Godot Web Build | `apps/godot/**`, the Godot scripts and workflow, or a manual run | Imports the project, writes the backend URL, exports the Web build and uploads it as an artifact kept for 7 days |
| docs | `docs/**`, `mkdocs.yml`, `requirements.txt` | `mkdocs build --strict`, and deployment to GitHub Pages on `main` |

The Godot workflows share the scripts in `.github/scripts/`:

| Script | Purpose |
| --- | --- |
| `godot-prepare-project.sh` | Removes the Godot AI plugin entry and its autoload from `project.godot`, so CI never starts its server, and runs the first import |
| `godot-check-scripts.sh` | Parses each script and prints one `OK` line per file |
| `godot-set-backend-url.sh` | Writes `RIWI_BACKEND_URL` into the project settings; see [Deployment](deployment.md#backend-url) |
| `godot-export-web.sh` | Writes the Web export preset, which is not versioned, and exports a release build without threads and without the Godot AI addon |

No secret is stored for CI.

## Local checks

```bash
# Web app: type check and production build
cd apps/web && bun run build

# Game: parse every script, with GODOT pointing to the executable
GODOT=/path/to/godot bash .github/scripts/godot-check-scripts.sh apps/godot

# Documentation
mkdocs build --strict
```

Run the game check from the repository root. It leaves `project.godot` untouched, unlike the prepare script, which edits it and is meant for CI only.

## Verifying the experience by hand

The startup flow depends on a backend and on the browser, so it is verified by playing it. The debug overlay (`F1`) and the console show the UUID, the connection status, the last save and the lines prefixed with `[Experience]` and `[Backend]`.

Use a throwaway server that implements the [messages](progress-sync.md#messages), and stop and start it during the checks.

| # | Scenario | Expected |
| --- | --- | --- |
| 1 | First visit with no `.env` | The visitor starts at the respawn point, a UUID is created, `Sin backend` appears in the overlay and nothing is sent |
| 2 | First visit with a backend | No prompt is shown; the UUID is sent in `hello`, the first position is saved at once and acknowledged |
| 3 | Walk and turn, then wait a few seconds | New progress is saved only after moving or turning; the overlay shows the time since the last save |
| 4 | Reload and choose **Continuar** | The visitor returns to the saved position, yaw and camera pitch |
| 5 | Reload and choose **Empezar de nuevo** | The visitor starts at the respawn point and the new start replaces the old progress on the backend |
| 6 | Clear the local storage, keep the backend, reload | The newer progress comes from the backend and the prompt appears |
| 7 | Raise `application/config/version` and reload | Only **Empezar de nuevo** is offered, with the message about the previous version |
| 8 | Start with the backend down | After the timeouts the banner **Sin conexión** appears, the game stays playable and the progress is saved locally |
| 9 | Start the backend again | The banner disappears by itself, `Conectado` shows and the latest progress reaches the backend |
| 10 | Press **Reintentar** while the backend is down | A connection attempt starts without waiting for the backoff |

On a phone, also check that the touch controls appear, that the prompt buttons can be tapped and that dragging on the right half turns the camera.
