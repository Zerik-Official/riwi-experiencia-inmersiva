# Selección automática de agentes para Codex

Esta es la única copia de mantenimiento del instalador. Los perfiles activos
de esta instalación están en `~/.codex/agents/`, y el enrutamiento global en
`~/.codex/AGENTS.md`. Las skills del proyecto permanecen en `.agents/skills/`,
que es su ruta de descubrimiento independiente.

Requiere Python 3.11 o posterior y Codex con agentes personalizados.

Desde esta carpeta, ejecuta una opción.

- Global: `python3 install.py --global`
- Proyecto: `python3 install.py --project /ruta/raiz-del-repositorio`
- Vista previa: añade `--dry-run`
- Habilidad local opcional: añade `--with-skill` si aún no está instalada en ese entorno.

El instalador conserva el archivo de instrucciones efectivo y añade o actualiza su bloque identificado. Integra las responsabilidades en perfiles existentes con el mismo nombre y conserva sus demás ajustes. Si encuentra un formato incompatible o una colisión, se detiene antes de escribir. En perfiles existentes conserva el modelo y el esfuerzo previos.

Las sesiones nuevas leen las instrucciones al iniciarse. La selección depende de que la superficie admita delegación y permita estos perfiles. Los modelos incluidos deben estar disponibles en tu cuenta y cliente. Comprueba el resultado en una sesión nueva con una tarea sencilla y una investigación compleja.

Los archivos de `.codex/agents/` son los perfiles de proyecto. El instalador global los coloca bajo `CODEX_HOME/agents/`, o `~/.codex/agents/` si no se definió CODEX_HOME. No modifica config.toml, permisos, MCP ni plugins.
