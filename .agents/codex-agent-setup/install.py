#!/usr/bin/env python3
"""Install routing instructions and custom agents without replacing unrelated settings."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tomllib

ROOT = Path(__file__).resolve().parent
START = "<!-- codex-auto-routing:start -->"
END = "<!-- codex-auto-routing:end -->"
PROFILE = "<!-- codex-agent-routing:profile -->"

def read(path):
    return path.read_text(encoding="utf-8")

def block_merge(old, block):
    if old.count(START) != old.count(END) or old.count(START) > 1:
        raise ValueError("Bloque de instrucciones inválido")
    if START in old:
        a = old.index(START)
        b = old.index(END, a) + len(END)
        return old[:a] + block.rstrip() + old[b:]
    return old.rstrip() + ("\n\n" if old.strip() else "") + block.rstrip() + "\n"

def merge_profile(raw, extra):
    data = tomllib.loads(raw)
    instructions = data.get("developer_instructions")
    if not isinstance(instructions, str):
        raise ValueError("El perfil existente carece de instrucciones editables")
    if PROFILE in instructions:
        return raw
    pattern = r'(?ms)^developer_instructions[ \t]*=[ \t]*("""(?:[^"\\]|\\.|"(?!""))*"""|\x27\x27\x27.*?\x27\x27\x27|"(?:[^"\\]|\\.)*"|\x27[^\x27]*\x27)'
    for match in re.finditer(pattern, raw):
        value = match.group(1)
        try:
            parsed = tomllib.loads("value = " + value)["value"]
        except tomllib.TOMLDecodeError:
            continue
        if parsed != instructions:
            continue
        combined = instructions + "\n\n" + PROFILE + "\n" + extra
        replacement = json.dumps(combined, ensure_ascii=False)
        candidate = raw[:match.start(1)] + replacement + raw[match.end(1):]
        if tomllib.loads(candidate).get("developer_instructions") == combined:
            return candidate
    raise ValueError("Formato de perfil existente no modificable con seguridad")

def main():
    parser = argparse.ArgumentParser()
    scope = parser.add_mutually_exclusive_group(required=True)
    scope.add_argument("--global", dest="global_scope", action="store_true")
    scope.add_argument("--project", type=Path, help="Raíz de un repositorio Git existente")
    parser.add_argument("--with-skill", action="store_true", help="Instalar también la habilidad local")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    if args.global_scope:
        home = Path(os.environ.get("CODEX_HOME", str(Path.home() / ".codex"))).expanduser()
        agent_dir = home / "agents"
        instruction_dir = home
        skill_dir = Path.home() / ".agents/skills/codex-agent-routing"
    else:
        project = args.project.expanduser().resolve()
        result = subprocess.run(["git", "-C", str(project), "rev-parse", "--show-toplevel"], capture_output=True, text=True)
        if result.returncode or Path(result.stdout.strip()).resolve() != project:
            raise ValueError("--project debe apuntar a la raíz real de un repositorio Git")
        agent_dir = project / ".codex/agents"
        instruction_dir = project
        skill_dir = project / ".agents/skills/codex-agent-routing"
    override = instruction_dir / "AGENTS.override.md"
    target = override if override.exists() and read(override).strip() else instruction_dir / "AGENTS.md"
    writes = {}
    old = read(target) if target.exists() else ""
    merged = block_merge(old, read(ROOT / "AGENTS.md"))
    if merged != old:
        writes[target] = merged
    by_name = {}
    if agent_dir.exists():
        for p in sorted(agent_dir.glob("*.toml")):
            data = tomllib.loads(read(p))
            name = data.get("name")
            if name in by_name:
                raise ValueError("Nombre de perfil duplicado: " + str(name))
            by_name[name] = p
    for source in sorted((ROOT / ".codex/agents").glob("*.toml")):
        template = read(source)
        spec = tomllib.loads(template)
        name = spec["name"]
        dest = by_name.get(name, agent_dir / source.name)
        if dest.exists():
            raw = read(dest)
            current = tomllib.loads(raw)
            if current.get("name") != name:
                raise ValueError("Colisión de nombre de archivo: " + str(dest))
            if raw == template:
                continue
            merged = merge_profile(raw, spec["developer_instructions"].strip())
            if merged != raw:
                writes[dest] = merged
        else:
            writes[dest] = template
    if args.with_skill:
        skill_file = skill_dir / "SKILL.md"
        template = read(ROOT / "skill/SKILL.md")
        if skill_file.exists() and read(skill_file) != template:
            raise ValueError("Ya existe una habilidad distinta en " + str(skill_dir))
        if not skill_file.exists():
            writes[skill_file] = template
    for path, content in writes.items():
        print(("PREVIEW " if args.dry_run else "WRITE ") + str(path))
        if not args.dry_run:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8")
    if not writes:
        print("Sin cambios. La configuración ya está integrada.")

if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as exc:
        print("No se pudo completar la instalación:", exc, file=sys.stderr)
        sys.exit(1)
