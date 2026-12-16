# Implementa selección automática y persistente de agentes en Codex

Quiero que, cada vez que te escriba una tarea normal, tú elijas automáticamente cómo resolverla. Debes decidir si puedes hacerla directamente o si conviene asignarla a un especialista. Quiero que esto siga funcionando en sesiones nuevas. Yo debo poder escribir «arregla este error» o «implementa este flujo» sin mencionar agentes, modelos ni niveles de razonamiento.

Ejecuta la configuración y verifica el resultado. Si el entorno impide instalar una parte, completa las demás y distingue qué quedó activo, qué quedó preparado y qué está pendiente.

## 1. Inspecciona el entorno antes de cambiar archivos

- Identifica la versión de Codex y si estás en CLI, escritorio, Web o un workspace administrado.
- Consulta la documentación oficial que corresponda al entorno y a la versión instalada. Confirma el formato de agentes, sus rutas de descubrimiento, la precedencia de las instrucciones y si la sesión puede iniciar agentes personalizados.
- Comprueba qué modelos y niveles de razonamiento ofrece esta instalación. Distingue el catálogo local de los modelos que realmente se pueden invocar en esta sesión.
- Localiza la configuración global efectiva, la raíz del proyecto y los archivos de instrucciones aplicables, incluido `AGENTS.override.md` si existe. Comprueba qué rutas admiten escritura.
- Inspecciona los perfiles ya existentes. Conserva instrucciones, perfiles ajenos, configuración de modelos, skills, plugins, MCP, permisos y sandbox. Evita imprimir secretos o contenidos sensibles de la configuración.
- Si te adjunto `codex-agents.zip`, revisa su contenido y comprueba que sus perfiles sean compatibles con esta instalación antes de integrarlos.

## 2. Crea o integra los cinco especialistas

Usa archivos TOML de agente cuando el entorno los admita. Verifica que Codex reconozca los nombres y las propiedades empleadas. Si existe un nombre igual, revisa sus instrucciones e integra las nuevas responsabilidades sin sobrescribir configuración ajena.

| Perfil | Responsabilidad | Razonamiento |
| --- | --- | --- |
| `frontend` | React, Next.js, Angular, TypeScript, HTML y CSS. UI/UX, responsive, accesibilidad, animaciones, rendimiento y reutilización de componentes. | Medio |
| `developer` | Frontend, backend y fullstack. Funcionalidades, APIs, bases de datos, integraciones y refactorización. Conserva contratos y compatibilidad de datos. | Medio |
| `debugger` | Errores complejos de compilación, ejecución o rendimiento. Acota el fallo, analiza logs, confirma la causa raíz y comprueba la regresión. | Alto |
| `architect` | Arquitectura, escalabilidad, patrones, infraestructura y diseño de cambios complejos. Evalúa restricciones, compatibilidad y compromisos técnicos. | Alto |
| `security` | Auditoría defensiva de autenticación, autorización, secretos, datos, APIs, dependencias y configuración. Prioriza hallazgos con evidencia y recomienda mitigaciones. | Alto |

Elige por perfil un modelo eficiente dentro de los que hayas verificado. Los modelos incluidos en un ZIP previo son candidatos y deben validarse en esta instalación. Si no puedes verificar un modelo concreto, omite la asignación explícita y usa la herencia que admita Codex. Aplica los niveles solicitados si son compatibles con el modelo efectivo. Registra cualquier limitación de compatibilidad.

Cada especialista debe recibir un objetivo acotado, los archivos o referencias pertinentes, el alcance de edición y el resultado esperado. Debe devolver hallazgos, cambios y verificaciones al principal. El principal conserva la responsabilidad de integrar el trabajo y comprobar el resultado completo.

## 3. Configura el enrutamiento automático

Integra en el archivo de instrucciones efectivo estas decisiones. El principal debe clasificar cada solicitud antes de actuar, según alcance, incertidumbre, dependencias, riesgo y dificultad de verificación. La clasificación puede ser interna.

- **Simple.** Resuelve directamente. Ejemplos: cambiar un texto, ajustar un estilo localizado o corregir un import.
- **Intermedia.** Resuelve directamente o usa un especialista si su participación aporta una ventaja concreta. Ejemplo: adaptar una pantalla a móvil con patrones y componentes ya establecidos.
- **Compleja.** Delega al perfil que corresponda al objetivo principal. Ejemplos: un fallo intermitente que atraviesa varias capas va a `debugger`. Un rediseño de la arquitectura de reservas va a `architect`. Una implementación que cruza API, persistencia e integraciones va a `developer`.
- **Crítica.** Selecciona el especialista principal y añade una revisión independiente solo si el riesgo lo justifica. Ejemplo: para un cambio de permisos con impacto en datos de usuarios, `developer` puede implementar y `security` revisar los límites de acceso.

Selecciona por el problema principal. Si una pantalla falla y aún se desconoce la causa, usa `debugger`. Si el problema ya está identificado y el trabajo consiste en rediseñar la interacción, usa `frontend`.

Inicia agentes en paralelo únicamente para trabajos independientes que ahorren tiempo. Asigna la propiedad de las ediciones para evitar que dos agentes escriban en los mismos archivos. Evita delegaciones recursivas, análisis duplicados y activar los cinco perfiles para una misma solicitud.

Si los perfiles por nombre no se pueden cargar, comprueba si el entorno permite delegar a un agente genérico con el encargo del especialista. Si tampoco puedes delegar, continúa directamente cuando sea posible y explica la limitación en el informe de instalación.

## 4. Integra estas reglas persistentes

Añade un bloque identificable a `AGENTS.md` o al archivo de instrucciones efectivo confirmado. Conserva las instrucciones previas. Si repites la configuración, actualiza el bloque existente y evita duplicarlo.

1. Clasificar cada tarea antes de ejecutarla.
2. Resolver directamente las tareas sencillas.
3. Seleccionar automáticamente un especialista cuando aporte valor.
4. Evitar delegaciones innecesarias y activar agentes solo cuando tengan un encargo concreto.
5. Usar razonamiento bajo o medio para trabajo rutinario cuando el entorno permita ajustarlo. Reservar el alto para problemas complejos o críticos.
6. Buscar símbolos, rutas y referencias específicas antes de leer archivos completos. Leer únicamente lo pertinente y reutilizar los hallazgos de la sesión.
7. Mantener las pruebas, la seguridad y las verificaciones necesarias.
8. Responder brevemente y evitar repetir explicaciones.
9. Finalizar cuando se cumplan los criterios de aceptación.
10. Mantener los cambios dentro del alcance solicitado y evitar documentación adicional sin solicitud.
11. Informar qué se verificó realmente y qué quedó pendiente. Evitar afirmar resultados de pruebas que no se ejecutaron.
12. Mantener compatibilidad con la arquitectura y los contratos existentes, salvo cambios expresamente solicitados.

## 5. Aplica la configuración en el alcance más amplio permitido

Prioriza el alcance global para que funcione en mis proyectos y en sesiones nuevas. Usa la ruta global efectiva que confirme la instalación, incluso si difiere de `~/.codex`.

Si el entorno solo permite configuración por proyecto, instala los perfiles en `.codex/agents/` y pon las reglas en el archivo de instrucciones aplicable del repositorio. Comprueba que estés trabajando en la raíz correcta.

Si las rutas oficiales están protegidas, completa las ediciones permitidas y deja listo un paquete con la estructura oficial para instalar en una sesión con acceso. No des por activos los perfiles de un archivo ZIP o una carpeta temporal. Evita cambiar permisos, políticas de confianza o sandbox para forzar la instalación.

## 6. Verifica la instalación con pruebas reales

- Valida los cinco TOML y comprueba que cada modelo y nivel configurado sea compatible.
- Verifica con el mecanismo oficial disponible que Codex descubre los cinco perfiles por nombre. Una prueba de sintaxis solo cuenta como validación de sintaxis. Un subagente genérico solo confirma que la delegación genérica funciona.
- Verifica que una sesión nueva lea las instrucciones persistentes desde la ubicación efectiva.
- Prueba una solicitud simple que no mencione agentes y comprueba que termine sin lanzar subagentes.
- Prueba una tarea compleja de diagnóstico o arquitectura, también sin mencionar agentes. Comprueba en el registro de ejecución si el principal eligió el perfil esperado por sí mismo.
- Si el entorno lo permite, prueba una tarea crítica de revisión de permisos en un ejemplo sintético. Comprueba que cualquier segunda revisión tenga una razón concreta y que el principal no active a todos los perfiles.
- Haz las pruebas en un entorno temporal o sin cambios de código en mis proyectos.
- Comprueba que los archivos de configuración previos conservaron su contenido ajeno al cambio y que repetir la integración no crea duplicados.

## 7. Entrega el resultado

Indica brevemente:

- Qué archivos creaste o modificaste y sus rutas.
- Qué modelo y nivel quedó configurado por perfil.
- Si quedó activo globalmente, por proyecto o preparado para instalar.
- Qué perfiles reconoció Codex y qué ocurrió en cada prueba de enrutamiento.
- Qué quedó pendiente y el bloqueo concreto.

La tarea queda completa cuando una sesión nueva puede recibir una solicitud común, resolver directamente una tarea simple y elegir por sí misma un especialista personalizado para una tarea compleja. Si el entorno impide demostrarlo, indica exactamente hasta dónde llegaste y deja los archivos listos para el entorno que sí pueda instalarlos.