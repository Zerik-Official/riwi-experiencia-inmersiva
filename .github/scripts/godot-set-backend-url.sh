#!/usr/bin/env bash
# Writes the backend WebSocket URL into the project settings (riwi/backend_url) so an
# exported build can connect to it. Exported builds do not ship the hidden .env file
# used for local development. An empty RIWI_BACKEND_URL leaves the project untouched
# and the build runs with local storage only.
set -euo pipefail

project_dir="${1:?usage: godot-set-backend-url.sh <project_dir>}"
project_file="$project_dir/project.godot"
backend_url="${RIWI_BACKEND_URL:-}"

if [ -z "$backend_url" ]; then
  echo "RIWI_BACKEND_URL is not set: the build will use local storage only."
  exit 0
fi

if ! [[ "$backend_url" =~ ^wss?://[^[:space:]\"]+$ ]]; then
  echo "RIWI_BACKEND_URL must be a ws:// or wss:// URL without spaces or quotes." >&2
  exit 1
fi

if grep -q '^\[riwi\]' "$project_file"; then
  echo "project.godot already has a [riwi] section." >&2
  exit 1
fi

printf '\n[riwi]\n\nbackend_url="%s"\n' "$backend_url" >> "$project_file"
echo "Backend URL written to $project_file."
