# Experiencia inmersiva RIWI Barranquilla

## Objetivo del producto

Crear una experiencia web que ayude a las personas a entender qué es RIWI Barranquilla, resolver sus preguntas mediante un asistente de IA representado por un zorrito, explorar la experiencia interactiva en 3D y continuar hacia un canal oficial de RIWI si desean convertirse en coders.

## Alcance de la primera versión

La primera versión incluye:

- Landing page pública de RIWI Barranquilla.
- Asistente de IA del zorrito integrado en la landing page.
- Base de conocimiento validada para el asistente.
- Sesión de experiencia identificada mediante un UUID guardado en el navegador.
- Guardado y recuperación de la posición y rotación del visitante cuando exista un progreso válido.
- Formulario de interés para personas que quieran convertirse en futuros coders de RIWI.
- Registro de consentimientos para el tratamiento de datos personales y los términos aplicables.
- Analítica anónima o agregada de la landing page, el asistente, el formulario y la experiencia 3D.
- Panel de administración protegido para consultar métricas.
- Experiencia 3D interactiva de los espacios aprobados de RIWI Barranquilla.

## Fuera del alcance de la primera versión

Las siguientes funcionalidades quedan para una versión posterior:

- Narración por voz y guion del recorrido.
- Animaciones avanzadas y comportamiento autónomo del zorrito como guía.
- Experiencias de Medellín, San Andrés u otras sedes.
- Confirmación de inscripción dentro de la experiencia.
- Reemplazo del proceso oficial de inscripción de RIWI.
- Cuentas o contraseñas para visitantes.
- Almacenamiento completo de las conversaciones por defecto.

## Recorrido del visitante

1. La persona entra a la landing page pública.
2. Consulta la información aprobada sobre RIWI.
3. Abre el asistente del zorrito y realiza preguntas.
4. El asistente responde usando la base de conocimiento aprobada o informa cuando no tiene una respuesta confirmada.
5. La persona puede abrir la experiencia 3D.
6. Una persona nueva recibe un UUID y comienza en el punto de respawn.
7. Una persona que regresa puede reanudar un progreso válido o comenzar nuevamente desde el respawn.
8. La persona puede abrir y enviar el formulario de interés.
9. Un envío exitoso crea un registro de persona interesada y guarda el consentimiento correspondiente.
10. La persona puede continuar hacia un canal oficial de RIWI.

## Reglas de negocio

- La experiencia representa únicamente a RIWI Barranquilla hasta que el alcance se modifique formalmente.
- El asistente no puede inventar fechas, requisitos, precios, decisiones de admisión ni otra información no validada.
- Cuando no conozca una respuesta, debe informarlo y ofrecer un canal oficial de RIWI.
- Un clic en un CTA representa interés inicial; solo un envío exitoso del formulario crea un registro de persona interesada.
- Enviar el formulario no garantiza la admisión ni la asignación de un cupo.
- El UUID no debe contener información personal ni reemplazar el número de documento.
- Los datos personales solo se recopilan después de mostrar el aviso correspondiente y obtener consentimiento explícito.
- Un fallo de analítica no debe impedir que la persona utilice la experiencia.
- El panel de administración debe exigir autorización antes de mostrar datos reales.

## Datos recopilados

### Datos de la experiencia

- UUID.
- Estado de la sesión.
- Sala o espacio actual.
- Posición: `x`, `y`, `z`.
- Rotación: `r`, o los tres valores de rotación que requiera el motor 3D seleccionado.
- Fecha y hora de la última actividad.
- Versión de la experiencia.

### Datos del formulario de interés

- Nombre.
- Apellido.
- Correo electrónico.
- Tipo de documento.
- Número de documento.
- Número de teléfono.
- Fecha de nacimiento.
- Sede de interés.

Los términos de la convocatoria pueden exigir datos adicionales, como nivel educativo, situación laboral, residencia y otras variables de caracterización. Esos datos deben permanecer en el proceso oficial de inscripción, salvo que el equipo apruebe expresamente recopilarlos en esta experiencia.

## Criterios de éxito

La primera versión será exitosa cuando:

- Una persona pueda preguntarle algo al zorrito y recibir una respuesta validada.
- El asistente entregue una respuesta segura cuando no pueda responder.
- Una persona pueda entrar a la experiencia 3D con un UUID.
- Una persona que regrese pueda elegir entre reanudar o comenzar de nuevo.
- Una persona pueda enviar el formulario después de aceptar el consentimiento aplicable.
- El backend almacene los eventos requeridos y el registro de persona interesada.
- Los administradores autorizados puedan consultar métricas agregadas.
- Los datos personales no se expongan en páginas públicas ni en gráficos agregados.

## Decisiones pendientes

- Proveedor y modelo de IA.
- Backend y base de datos que se utilizarán en producción.
- Motor 3D final y assets de producción.
- Espacios exactos aprobados para la experiencia de Barranquilla.
- Integración y URLs oficiales de RIWI Join.
- Periodos de conservación y eliminación de progreso, eventos y formularios.
- Texto y versión final del aviso de privacidad y los términos.
