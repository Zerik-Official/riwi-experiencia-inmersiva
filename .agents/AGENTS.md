# Agent Rules

## Code Style Rules

- **English Naming**: All function names, variable names, methods, and class names must be in English.

- **Documentation and Comments**: Follow the documentation conventions and native documentation mechanisms of each programming language. Do not add ordinary comments merely to narrate code, explain obvious operations, or repeat information already expressed by identifiers, types, or documentation. Prefer formal documentation mechanisms whenever documentation is necessary.

  - **Python**:
    - Use PEP 257-compliant docstrings for modules, classes, functions, methods, and other public APIs when appropriate.
    - Use module docstrings (`"""..."""`) at the beginning of modules to describe their purpose when necessary.
    - Use class and function docstrings to document responsibilities, behavior, parameters, return values, raised exceptions, and relevant side effects.
    - Follow the documentation style already established by the project (Google, NumPy, or another consistent convention).
    - Use attribute docstrings only when they provide meaningful documentation that cannot be expressed through types or naming.
    - Do not use ordinary `#` comments for routine explanations. Reserve them for genuinely non-obvious implementation details that cannot be adequately documented through docstrings.

  - **JavaScript and TypeScript**:
    - Use JSDoc/TSDoc-style documentation blocks (`/** ... */`) for public APIs, exported modules, classes, interfaces, types, functions, methods, and other declarations when appropriate.
    - Use relevant documentation tags such as `@param`, `@returns`, `@throws`, `@example`, `@deprecated`, `@template`, `@typeParam`, and `@remarks` when they add meaningful information.
    - Document generic type parameters, constraints, important behavioral contracts, exceptions, and side effects when they are not self-evident.
    - For React, document exported components, their props, hooks, and non-obvious component behavior when appropriate.
    - Do not add ordinary `//` or `/* ... */` comments for routine explanations. Reserve them for exceptional implementation details that cannot be adequately expressed through documentation blocks.
    - Avoid redundant documentation that merely repeats TypeScript types, function signatures, or descriptive identifiers.

  - **GDScript (Godot 4)**:
    - Use Godot's native documentation comments, consisting of consecutive `##` lines placed directly above classes, functions, signals, variables, and exported properties.
    - Document public APIs, exported properties, signals, and non-obvious behavior when appropriate.
    - Follow Godot's documentation conventions and use supported annotations such as parameter, return, and description tags where applicable.
    - Do not use ordinary `#` comments for routine explanations or documentation.
    - Never use Python-style docstrings (`"""..."""`) in GDScript.

  - **General Rules**:
    - All documentation must be written in English, regardless of the programming language.
    - Documentation must be concise, accurate, and focused on purpose, behavior, contracts, and relevant constraints.
    - Do not document every declaration indiscriminately. Prioritize public APIs, reusable components, architectural boundaries, and non-obvious behavior.
    - Do not use documentation as a substitute for descriptive naming, appropriate types, or clear code structure.
    - Do not add documentation blocks solely to satisfy a documentation count or coverage target.
    - User-facing text, application messages, interface labels, and player-facing content must follow the project's designated language, independently of the documentation language.

- **Documentation Migration**: When modifying a file, review its existing documentation and bring it into alignment with the conventions established for that language and the project's current documentation structure.

  - Migrate existing Python docstrings, module docstrings, JSDoc/TSDoc blocks, and GDScript `##` documentation blocks to English.
  - Preserve relevant technical information while removing historical narration, outdated explanations, redundant descriptions, and unrelated details.
  - Convert documentation to the appropriate native format when necessary instead of retaining conventions from another language.
  - Update outdated parameter descriptions, return values, exceptions, examples, type references, and behavioral contracts when the modified implementation changes them.
  - Refactor logging calls and log messages in modified files to English and align them with the project's established logging conventions when necessary.
  - Preserve user-facing messages and application content in their designated language.
  - Limit documentation and logging changes to files already within the scope of the requested task. Do not modify unrelated files merely to improve their documentation.

## Godot Rules

- **Project Stack**: Wildzard is a Godot 4.7 project written in typed GDScript. Build scenes, nodes, resources and UI with the Godot MCP tools; use the Blender MCP tools for modelling and export. Do not hand-edit `.tscn`/`.tres` files when an MCP operation can do it safely.

- **GDScript Documentation**: GDScript has no docstrings. Documentation is a block of consecutive `##` lines placed directly above a class, function, signal, variable, or `@export` property. Document the public API and non-obvious behavior only; never use `"""..."""` strings or ordinary `#` comments for documentation.

- **Static Typing**: Type every variable, constant, function parameter, return value, and signal parameter. Use `:=` only when the inferred type is obvious and stable; otherwise write the explicit type. Prefer typed arrays and dictionaries such as `Array[Enemy]` and `Dictionary[StringName, int]`.

- **Naming And Language**: Scene and script files use `snake_case` (`enemy_catalog.gd`, `player.tscn`). `class_name` types use `PascalCase`; functions, variables, and signals use `snake_case`; constants use `UPPER_SNAKE_CASE`. All identifiers and documentation stay in English; player-facing UI text and messages stay in Spanish.

- **Object Model**: Prefer composition with nodes, signals, and small focused classes over deep inheritance. Gameplay actors use state machines (`StateMachine` plus state nodes) and data-driven resources and catalogs. Avoid ordinary comments that narrate routine code.

- **Editor And MCP Safety**: Stop the running game with `project_manage(op="stop")` before editing scenes through MCP, and relaunch it with `project_run` to validate. Screenshots may show stale frames when the game window loses focus; relaunch or focus the window before trusting a capture.

## Architecture Rules

- **Object-Oriented Design**: Model the game with classes that own a single responsibility. Use `class_name` for every reusable type, keep mutable state private (`_` prefix), and expose behavior through small typed methods instead of public fields.

- **Inheritance And Composition**: Inherit only when there is a real is-a relationship (`Combatant` -> `PlayerController`/`Enemy`, `PowerEffect` -> concrete effects). Otherwise compose: attach small nodes or helper objects and delegate to them instead of growing a base class.

- **Reuse Before Duplication**: When logic appears twice, extract it into a shared class, base type, or utility (`CharacterModel`, `CombatMovement`, `PowerTargeting`, `CampVisuals`). Reuse existing catalogs, resources, and shaders before writing a new one.

- **Data-Driven Content**: Describe content with `Resource` classes and catalogs (`EnemyDefinition`, `EnemyCatalog`, `SpellCatalog`, `TerrainCatalog`) instead of scattering `if id == ...` or hardcoded values in controllers. Keep the catalogs as the single source of truth for stats, colors, and assets.

- **Separation Of Concerns**: Keep data, rules, presentation, and effects in separate layers. Controllers orchestrate, state machines own transitions, renderers and VFX own visuals, and shaders stay in `shaders/`. A script should not both simulate and draw.

- **Communication**: Use signals for upward notification and typed method calls for downward commands. Do not reach into another object's private fields, and avoid bidirectional hard references and circular dependencies between systems.

- **Folder Organization**: Group scripts by domain (`world/`, `actors/`, `combat/`, `camp/`, `gameplay/`), keep each scene next to its script, and name files after the class they define. New systems go in the folder that matches their responsibility, not in a generic `utils/`.

- **Small Units**: Prefer small classes and functions with explicit dependencies over long methods and god objects. If a class needs a new responsibility, add a collaborator instead of extending its API surface.

- **State Machines**: Actors and UI flows with more than two states use the project's `StateMachine` and state nodes/classes instead of boolean flags and `match` chains.

## Communication Rules

- **Response Language**: Always respond in Spanish to the user.

- **No Arbitrary Modifications**: Do not modify, add, remove, or refactor code at your own discretion unless explicitly instructed to do so by the user.

- **Consultation Required**: Before making any additions, deletions, refactoring, or modifications beyond the original request, consult with the user first.

- **Strict Adherence**: Follow these rules to the letter without exception.

## Git Conventions

- **Conventional Commits**: Use Conventional Commits format for all commits. Structure: `type(scope): description`
  - **Types**: `feat`, `fix`, `refactor`, `chore`, `build`, `docs`, `style`, `test`, `perf`.
  - **Scope**: Brief scope of the change.
  - **Description**: Short, concise description in English.
  - **Example**: `feat(auth): add JWT token validation` or `fix(database): resolve connection timeout`.

- **Logical Commits**: Each commit must represent one cohesive, independently understandable logical change. Group files that contribute to the same feature, fix, refactoring, or documentation update into a single commit, regardless of their number.

- **Commit Granularity**: Prefer small, focused commits over large commits containing unrelated changes. Split independent changes into separate commits, even when they affect the same file. Never split a single logical change merely to achieve one commit per file.

- **Read the Diff First**: Before committing, always inspect the complete staged diff using `git diff --cached`. Understand and describe the actual changes before choosing a commit message.

- **Coherent Commit Messages**: Commit messages must accurately describe the complete staged change. For new files, inspect their contents and understand their purpose. For subsequent modifications, consider the complete staged diff rather than only the latest request.

- **Commit Integrity**: Every commit must leave the repository in a coherent state. Avoid committing incomplete implementations, broken builds, or intermediate changes that depend on uncommitted work.

- **Testing Before Committing**: Do not commit code that has not been tested by the user. If testing has not been performed, leave the changes uncommitted.

- **No Automatic Commits**: Never create commits unless the user explicitly requests them.

## Pull Request Conventions

Pull requests follow the same style used in the Motorix repository. A pull
request is a coherent unit of work, not a dump of unrelated changes.

### Titles

- Use the conventional commit format: `type(scope): description`.
- **Types**: `feat`, `fix`, `refactor`, `chore`, `build`, `docs`, `style`, `test`, `perf`, `release`.
- **Scope**: the affected area, for example `auth`, `api`, `web`, `deploy`, `docs`, `seed`.
- **Description**: short, specific and in English, without a trailing period.
- **Release PRs** from `dev` to `main` use `release: <product> <version> with <main change>`.
- If the title exceeds the comfortable width, GitHub truncates it with `…`; keep the meaningful part first.

Examples:

```text
feat(transfers): add multi-currency quotes with static exchange rates
fix(idempotency): release the key after a business failure
docs(webhooks): document the configurable delivery timeout
build(deploy): publish the docs under /BankOS/docs/
release: BankOS 1.0 with the documented backend
```

### Description

Every pull request uses these three sections, in this order:

```markdown
## Summary

One or two paragraphs explaining what the change does and why. Mention the
problem it solves and the resulting behavior, not a file-by-file list.

## Changes

- **Area**: what changed and the relevant rule or decision.
- **Area**: another change, with the endpoint, module or configuration name.
- Link related issues with `#<number>` when they exist.

## Testing

- [x] Command actually executed and its real result
- [x] Behavior verified manually, with the environment named
- [ ] Check that is still pending or cannot be run locally
```

Rules for the description:

- Write it in English.
- **Never mark a checkbox as done unless the check was really executed.** Leave it unchecked and say why when it is pending.
- Put the exact commands and counts, for example `pytest` (18 tests), not "tests pass".
- Do not paste secrets, tokens, real account numbers or production data.
- Keep the summary free of implementation noise; put details under `Changes`.

### Labels

Use the labels that exist in the repository. The standard taxonomy is:

| Label | When to use it |
| --- | --- |
| `bug` | Something is broken or behaves incorrectly. |
| `Bug Fix` | A fix that is part of a release. |
| `enhancement` | New feature or meaningful improvement. |
| `documentation` | Changes to README, MkDocs pages or comments. |
| `CI / CD` | Workflows, pipelines, deployment or release automation. |
| `Refactoring` | Internal restructuring without a behavior change. |
| `accessibility` | Usability or accessibility improvements. |
| `test` | New or fixed tests only. |
| `chore` | Maintenance, dependencies or tooling. |
| `<version>` | Release PRs, for example `1.0.0`. |

A pull request can carry several labels. Pick the ones that describe the actual
diff, not the intention.

### Branches and targets

- Feature, fix and docs branches target `dev`.
- `dev` targets `main` only for a release PR.
- Use descriptive branch names: `feat/<area>-<detail>`, `fix/<area>-<detail>`, `docs/<detail>`, `build/<detail>`.
- Do not open a pull request without a real diff or with generated artifacts committed.

### Before opening a pull request

1. Run the checks that apply and record their real output.
2. Read the full diff and confirm it only contains the intended change.
3. Fill `Summary`, `Changes` and `Testing` honestly.
4. Add the labels and link the related issues.
5. Do not merge or push to `main` without the user's authorization.
