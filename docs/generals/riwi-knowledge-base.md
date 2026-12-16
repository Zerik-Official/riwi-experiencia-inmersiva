# Base de conocimiento del asistente de RIWI Tour

> Estado del documento: borrador pendiente de validación por el equipo de desarrollo.

Esta base contiene información que el zorrito puede utilizar para orientar a los visitantes de la experiencia web inmersiva RIWI Tour. Cada entrada debe conservar su fuente, estado y fecha de revisión antes de publicarse. El equipo decide qué información es válida y publicable; no se requiere aprobación externa.

## Estados

- `draft`: propuesta pendiente de revisión.
- `approved`: validada por una persona del equipo (`reviewed_by`) y autorizada para producción.
- `retired`: retirada porque está desactualizada o ya no aplica.

## Reglas de uso

- El asistente solo debe responder con entradas `approved`.
- Si no existe una entrada aprobada, debe reconocer que no tiene información confirmada y ofrecer un canal oficial.
- Las fechas, requisitos, convocatorias, becas, costos y decisiones de admisión deben validarse antes de publicarse.
- El asistente no debe afirmar que una persona fue aceptada o que tiene un cupo asignado.
- La información de la convocatoria debe mantenerse separada de la información general de la experiencia.
- Cada entrada tiene un id estable (`KB-nnn`) y debe existir en español e inglés antes de aprobarse.
- La información que cambia con el tiempo (fechas, convocatorias, becas, precios, requisitos) debe incluir una fecha de vigencia (`valid_until`).
- La fuente (`source`) indica de dónde proviene la información para que cualquier miembro del equipo pueda verificarla.
- El formato final de las entradas y su carga en el asistente se definen en la historia #3; el comportamiento del asistente, en #2, #6 y #7.

## Entradas iniciales

### KB-001 — Identidad de RIWI

- **Pregunta:** ¿Qué es RIWI?
- **Respuesta propuesta:** RIWI forma talento Tech mediante formación práctica en desarrollo de software e inteligencia artificial, inglés y habilidades para la vida.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — `OFFICIAL.tagline`, `PILLARS`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar el texto institucional y las cifras que puedan aparecer en la landing.

### KB-002 — Sede de la experiencia

- **Pregunta:** ¿Qué sede muestra la experiencia?
- **Respuesta propuesta:** La experiencia muestra la sede RIWI Barranquilla.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — `OFFICIAL.approaText`, `OFFICIAL.addressFooter`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar dirección, autorización de uso y espacios que se mostrarán.

### KB-003 — Pilares de formación

- **Pregunta:** ¿Qué se aprende en RIWI?
- **Respuesta propuesta:** La experiencia presenta tres pilares: desarrollo de software e inteligencia artificial, inglés y habilidades para la vida.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — `PILLARS`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar nombres, descripción y alcance de cada pilar.

### KB-004 — Desarrollo de software e IA

- **Pregunta:** ¿Qué se aprende en el aula de desarrollo?
- **Respuesta propuesta:** El aula representa un aprendizaje práctico en el que los coders trabajan con código, retos reales e inteligencia artificial.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — room `aula-desarrollo`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar que el mensaje refleje el programa vigente.

### KB-005 — Inglés

- **Pregunta:** ¿Por qué se incluye inglés?
- **Respuesta propuesta:** El inglés forma parte de la rutina de aprendizaje para ayudar a conectar el talento con oportunidades del mercado global.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — pillar `globe`, room `aula-ingles`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar metodología, intensidad y cualquier requisito específico.

### KB-006 — Habilidades para la vida

- **Pregunta:** ¿Qué son las habilidades para la vida?
- **Respuesta propuesta:** Son espacios de formación socioemocional, trabajo en equipo y desarrollo de habilidades para la vida.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — pillar `users`, room `socioemocional`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar la descripción institucional.

### KB-007 — Espacios del recorrido

- **Pregunta:** ¿Qué espacios puedo conocer?
- **Respuesta propuesta:** La experiencia propone seis espacios: fachada y recepción, aula de desarrollo, aula de inglés, espacio socioemocional, zona de proyectos y cierre con empleabilidad.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — `ROOMS`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar que los seis espacios estén aprobados y existan en la sede.

### KB-008 — Zona de proyectos

- **Pregunta:** ¿Qué se muestra en la zona de proyectos?
- **Respuesta propuesta:** Es un espacio para presentar soluciones y proyectos creados por coders.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — room `zona-proyectos`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar proyectos, imágenes y autorizaciones de uso.

### KB-009 — Empleabilidad y aliados

- **Pregunta:** ¿Qué ocurre al final del recorrido?
- **Respuesta propuesta:** El cierre presenta próximos pasos, empleabilidad y la conexión con empresas aliadas de RIWI.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — room `cierre`, UI strings `ctaCoder` y `ctaBusiness`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar aliados, mensajes y enlaces oficiales vigentes.

### KB-010 — Inscripción e interés

- **Pregunta:** ¿Cómo puedo postularme?
- **Respuesta propuesta:** El asistente debe dirigir a la persona al canal oficial de RIWI y aclarar que la experiencia no reemplaza el proceso oficial de inscripción.
- **Fuente:** `apps/web/src/data/riwiContent.ts` — `OFFICIAL.riwiUrl`, UI strings `ctaCoder`.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar si se utilizará RIWI Join, la URL de la convocatoria y los parámetros permitidos.

### KB-011 — Becas y convocatorias

- **Pregunta:** ¿Cómo funcionan las becas o cuál es la convocatoria vigente?
- **Respuesta propuesta:** El asistente debe consultar únicamente información de una convocatoria aprobada y vigente. Si no existe información validada, debe dirigir a la persona al canal oficial de RIWI.
- **Fuente:** `apps/web/src/components/RiwiAiAssistant.tsx` — pregunta sugerida; términos oficiales de la convocatoria, cuando sean aprobados.
- **Estado:** `draft`.
- **Revisión requerida:** Confirmar fechas, requisitos, cupos, condiciones y texto legal antes de responder.

## Registro de validación

| Campo | Valor pendiente |
| --- | --- |
| Responsable de validación | Persona del equipo, por definir |
| Fecha de validación | Por definir |
| Versión de la política de datos | Por definir |
| Versión de los términos de convocatoria | Por definir |
| URL oficial de inscripción | Por definir |
| Espacios aprobados para la sede | Por definir |

## Checklist para publicar una entrada

- [ ] La fuente fue revisada.
- [ ] El contenido fue aprobado por el equipo.
- [ ] La respuesta no contiene información temporal sin fecha de vigencia.
- [ ] Los enlaces fueron comprobados.
- [ ] La entrada tiene responsable y fecha de revisión.
- [ ] El estado cambió a `approved`.
