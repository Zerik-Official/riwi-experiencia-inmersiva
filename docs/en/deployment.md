# Deployment

RIWI Tour has **no automated deployment yet**. CI builds both apps on every change, and the documentation is deployed to GitHub Pages on `main`. This page explains how the game is exported, how it learns the backend URL, and what the static hosting must provide.

## How it fits together

```mermaid
flowchart LR
    src["apps/godot"] --> ci["Godot Web Build<br/>GitHub Actions"]
    var["RIWI_BACKEND_URL<br/>repository variable"] --> ci
    ci --> artifact["Web export artifact<br/>index.html, .js, .wasm, .pck"]
    artifact --> pub["apps/web/public/godot/"]
    pub --> build["bun run build<br/>dist/"]
    build --> host["Static hosting<br/>HTTPS"]
```

The web app is a static bundle, and the game is a set of static files inside it, served from `/godot/index.html`. Publishing the site is publishing `apps/web/dist/` to any static host.

## Backend URL

An exported game cannot read `apps/godot/.env`: Godot ignores hidden files when it packs a build. The URL travels as a project setting instead.

1. Define the repository variable `RIWI_BACKEND_URL` in GitHub, under **Settings → Secrets and variables → Actions → Variables**, or with the CLI:

   ```bash
   gh variable set RIWI_BACKEND_URL --body "wss://api.example.com/ws/experience"
   ```

   It is a **variable, not a secret**, because the value ends up in the exported game and is visible to anyone.

2. The step **Configure backend URL** of the Godot Web Build workflow runs `godot-set-backend-url.sh` before the export. If the variable is set, the script validates that it is a `ws://` or `wss://` URL with no spaces or quotes and appends a `[riwi]` section with `backend_url` to `project.godot` of the CI checkout. It fails if the section already exists.
3. At runtime the game uses `apps/godot/.env` if it exists, which is the local development case, and otherwise the `riwi/backend_url` project setting.

If the variable is empty, the script does nothing and the build runs with local storage only. Use a `wss://` URL: the site is served over HTTPS and browsers block `ws://` from it.

## Export the game on CI

The **Godot Web Build** workflow exports the game on every relevant change and uploads the result as the artifact `godot-web-<commit>`, kept for 7 days. It can also be started by hand from the **Actions** tab.

The export is configured by the preset that `godot-export-web.sh` writes, because `export_presets.cfg` is not versioned:

- **Threads are disabled.** The build runs on hosts that cannot send the cross-origin isolation headers, such as GitHub Pages, and no COOP or COEP headers are needed.
- **Textures are compressed for desktop and mobile**, so the same build runs on phones.
- **The Godot AI addon is excluded** from the package.

## Export the game locally

Install the Godot 4.7.2 export templates first; see [Getting started](getting-started.md#install-the-export-templates).

```bash
GODOT=/path/to/godot bash .github/scripts/godot-export-web.sh apps/godot build/web
```

The script writes `export_presets.cfg` into `apps/godot`, which Git ignores, and produces `index.html`, `index.js`, `index.wasm`, `index.pck` and the support files of the engine in `build/web`.

To see the game inside the web app, replace the contents of `apps/web/public/godot/` with that output and keep `index.html` reachable at `/godot/index.html`. No change in React is needed.

To try the exported game on its own, serve the folder over HTTP; opening the file directly does not work.

```bash
cd build/web && python -m http.server 8000
```

A local page is served over `http`, so there a `ws://` URL is allowed.

## Hosting requirements

- **HTTPS**, and therefore a `wss://` backend.
- `.wasm` served as `application/wasm`.
- Compression (gzip or Brotli) for `.wasm`, `.js` and `.pck`, which are large.
- Every route of the web app falling back to `index.html`, so `/admin` opens when typed directly.
- No special headers, because the build does not use threads.

## Documentation

The `docs` workflow builds the site with `mkdocs build --strict` on pull requests and pushes. On `main` it publishes it to GitHub Pages at <https://zerik-official.github.io/riwi-tour/docs/>. For that to work, GitHub Pages must use **GitHub Actions** as its source, under **Settings → Pages**.
