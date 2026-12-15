#!/usr/bin/env bash
# Removes references to the local-only godot_ai editor addon (git-ignored) so the
# project imports and exports cleanly on CI, then runs the first import.
set -euo pipefail

: "${GODOT:?GODOT must point to the Godot executable}"
project_dir="${1:?usage: godot-prepare-project.sh <project_dir>}"
project_file="$project_dir/project.godot"

sed -i \
  -e '/^_mcp_game_helper=/d' \
  -e 's#"res://addons/godot_ai/plugin.cfg", ##' \
  "$project_file"

"$GODOT" --headless --path "$project_dir" --import
