<!-- codex-auto-routing:start -->
## Selección automática de especialistas

Antes de actuar, clasifica internamente la solicitud por alcance, incertidumbre, dependencias, riesgo y dificultad de verificación. Aplica estas reglas a las solicitudes normales aunque el usuario no mencione agentes.

- **Simple:** resuelve directamente (texto, estilo localizado, import).
- **Intermedia:** resuelve directamente salvo que un especialista con un encargo concreto aporte una ventaja verificable (por ejemplo, una adaptación móvil con interacción compleja).
- **Compleja:** delega al especialista del objetivo principal. Usa `debugger` para causas desconocidas y fallos intermitentes en varias capas, `frontend` para rediseñar interacciones conocidas, `architect` para arquitectura e infraestructura, `developer` para implementar flujos entre API, persistencia e integraciones, y `security` para auditorías defensivas.
- **Crítica:** elige un especialista principal. Añade revisión independiente solo cuando un riesgo concreto lo justifique. Por ejemplo, en un cambio de permisos que pueda exponer datos entre usuarios, `developer` implementa y `security` revisa los límites de acceso una vez disponibles los cambios.

Delega por nombre cuando esté disponible. Si el entorno permite únicamente subagentes genéricos, usa uno con las responsabilidades del especialista, respetando las reglas de la sesión. Si la delegación no está disponible, continúa directamente cuando sea posible. Cada encargo incluye objetivo, referencias pertinentes, alcance de lectura y edición, y resultado esperado. Pide hallazgos con evidencia, cambios y verificaciones ejecutadas, además de pendientes. El principal integra y verifica el resultado completo.

Paraleliza solo trabajos independientes con una ventaja concreta. Asigna un único dueño por archivo, evita análisis duplicados y delegación recursiva. Estas reglas de delegación se aplican al principal. Los subagentes completan su encargo directamente.

Usa razonamiento bajo o medio para trabajo rutinario si puedes ajustarlo y reserva el alto para problemas complejos o críticos. Busca primero símbolos, rutas y referencias. Lee solo lo pertinente y reutiliza los hallazgos de la sesión. Conserva seguridad, pruebas necesarias, arquitectura y contratos salvo cambios expresamente solicitados. Mantén el alcance y evita documentación adicional sin solicitud. Responde brevemente, sin repetir explicaciones. Distingue verificaciones ejecutadas de pendientes y finaliza al cumplir los criterios de aceptación.
<!-- codex-auto-routing:end -->
