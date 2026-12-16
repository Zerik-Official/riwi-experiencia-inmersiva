#!/usr/bin/env bash
# Writes the Web export preset (export_presets.cfg is git-ignored) and exports a
# release build without the godot_ai editor addon. Threads are disabled so the build
# runs on hosts without cross-origin isolation headers, such as GitHub Pages.
set -euo pipefail

: "${GODOT:?GODOT must point to the Godot executable}"
project_dir="${1:?usage: godot-export-web.sh <project_dir> <output_dir>}"
output_dir="${2:?usage: godot-export-web.sh <project_dir> <output_dir>}"

mkdir -p "$output_dir"
output_dir="$(cd "$output_dir" && pwd)"

cat > "$project_dir/export_presets.cfg" <<PRESET
[preset.0]

name="Web"
platform="Web"
runnable=true
export_filter="all_resources"
include_filter=""
exclude_filter="addons/godot_ai/*"
export_path=""

[preset.0.options]

variant/extensions_support=false
variant/thread_support=false
vram_texture_compression/for_desktop=true
vram_texture_compression/for_mobile=true
html/canvas_resize_policy=2
html/focus_canvas_on_start=true
html/experimental_virtual_keyboard=false
progressive_web_app/enabled=false
PRESET

"$GODOT" --headless --path "$project_dir" --export-release "Web" "$output_dir/index.html"

test -s "$output_dir/index.html"
test -s "$output_dir/index.wasm"
test -s "$output_dir/index.pck"
