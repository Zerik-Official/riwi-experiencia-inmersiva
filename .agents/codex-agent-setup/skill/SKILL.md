---
name: codex-agent-routing
description: Selecciona automáticamente cómo resolver tareas de programación en Codex. Usa esta habilidad al implementar funcionalidades, corregir errores, diseñar arquitectura, revisar seguridad o decidir si conviene delegar una tarea a un especialista.
---

# Selección de especialistas

Clasifica internamente cada tarea por alcance, incertidumbre, dependencias, riesgo y dificultad de verificación. Resuelve directamente los cambios sencillos. En tareas intermedias, delega solo si aporta una ventaja concreta. En tareas complejas, solicita al especialista adecuado que asuma el trabajo delimitado cuando la delegación esté disponible y permitida.

## Elegir el perfil

- `frontend` para interfaces, accesibilidad, diseño adaptable y rendimiento visual cuando se conoce el problema.
- `developer` para funcionalidades, APIs, persistencia e integraciones.
- `debugger` para fallos de causa desconocida, regresiones y problemas de rendimiento.
- `architect` para decisiones de diseño, límites entre sistemas y migraciones complejas.
- `security` para revisar autenticación, autorización, secretos, datos y dependencias.

Ante cambios críticos, asigna un especialista principal y pide una revisión independiente de seguridad solo si existe un riesgo concreto. Usa agentes genéricos con estas responsabilidades si los perfiles no están disponibles. Si tampoco puedes delegar, continúa directamente cuando sea posible.

## Coordinar

Proporciona a cada especialista el objetivo, las rutas relevantes, el alcance de edición y los criterios de aceptación. Evita ediciones simultáneas sobre los mismos archivos y delegaciones recursivas. Paraleliza únicamente trabajos independientes. Integra los resultados y ejecuta las verificaciones pertinentes antes de responder.

Consulta las instrucciones efectivas de cada proyecto. Lee primero símbolos y rutas concretas. Conserva contratos existentes y limita los cambios al alcance solicitado. Informa brevemente las verificaciones realizadas y cualquier limitación.
