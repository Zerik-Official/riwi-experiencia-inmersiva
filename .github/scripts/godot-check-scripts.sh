#!/usr/bin/env bash
# Parses every project GDScript file (third-party addons excluded) with the Godot
# engine and fails if any of them has a parse or compile error.
set -uo pipefail

: "${GODOT:?GODOT must point to the Godot executable}"
project_dir="${1:?usage: godot-check-scripts.sh <project_dir>}"

mapfile -t scripts < <(cd "$project_dir" && find . -name '*.gd' -not -path './addons/*' -not -path './.godot/*' | sed 's#^\./##' | sort)

if [ "${#scripts[@]}" -eq 0 ]; then
  echo "No GDScript files found."
  exit 0
fi

failed=0
for script in "${scripts[@]}"; do
  output="$("$GODOT" --headless --path "$project_dir" --check-only --script "res://$script" 2>&1)"
  status=$?
  if [ "$status" -ne 0 ] || grep -qE 'SCRIPT ERROR|Parse Error|Compile Error' <<<"$output"; then
    echo "::error file=$project_dir/$script::GDScript check failed"
    echo "$output"
    failed=1
  else
    echo "OK   $script"
  fi
done

exit "$failed"
