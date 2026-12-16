#!/usr/bin/env bash
# Removes the references to the godot_ai editor addon (plugin entry and game helper autoload)
# so CI never starts its MCP server and the project imports and exports cleanly, then runs
# the first import.
set -euo pipefail

: "${GODOT:?GODOT must point to the Godot executable}"
project_dir="${1:?usage: godot-prepare-project.sh <project_dir>}"
project_file="$project_dir/project.godot"

sed -i \
  -e '/^_mcp_game_helper=/d' \
  -e 's#"res://addons/godot_ai/plugin.cfg", ##' \
  "$project_file"

"$GODOT" --headless --path "$project_dir" --import
