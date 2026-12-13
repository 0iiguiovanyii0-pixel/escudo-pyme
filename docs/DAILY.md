# Daily stand-up: iteración 3 (v1.2, accesibilidad)

Proyecto individual: el autor cumple los roles de dueño del producto y desarrollador. Cada daily responde tres preguntas: qué hice, qué voy a hacer y qué me bloquea. Las entradas se guardan con un commit, así la hora queda registrada en Git.

## Daily 1 · 13/12/2026, inicio de la iteración

- **Qué hice:** auditoría de accesibilidad con axe-core 4.10.2 en las 7 páginas publicadas en Netlify. Resultado: 2 tipos de violación (enlace del pie sin subrayar en las 7 páginas y saltos en el orden de títulos en 3 páginas). La revisión manual encontró además: audios sin transcripción, animaciones que no se pueden pausar y la barra de puntaje clara en modo oscuro.
- **Qué voy a hacer:** registrar los hallazgos como issues en GitHub, armar el tablero Kanban (GitHub Projects) con límite de trabajo en progreso y empezar por los errores de mayor impacto.
- **Bloqueos:** ninguno. Riesgo: el plazo de entrega es hoy a las 23:59, así que priorizo lo que más afecta a los usuarios.

## Daily 2 · 13/12/2026, mitad de la iteración

- **Qué hice:** corregí los issues #1 (enlace del pie), #2 (orden de títulos) y #3 (barra en modo oscuro). Están integrados en `develop` y sus tarjetas pasaron a «In review».
- **Qué voy a hacer:** HU-07 (pausar animaciones) y el issue #11, que no estaba planeado. Después siguen HU-06, HU-08, HU-09 y HU-10.
- **Bloqueos y cambios:** al repetir la auditoría sobre la versión en desarrollo apareció un error nuevo (#11): las animaciones ocultaban títulos a los lectores de pantalla. Como afecta a usuarios ciegos, lo pasé directo a «In progress» por delante de las historias que estaban en Backlog. Para no pasar el límite de 3 tarjetas en progreso, solo trabajo #11 y HU-07 al mismo tiempo.

## Daily 3 · 13/12/2026, cierre de la iteración

- **Qué hice:** terminé HU-06, HU-08, HU-09 y HU-10. En la rama `qa` amplié las pruebas de aceptación (22 de 22 aprobadas), repetí axe-core en las 9 páginas (0 violaciones) e hice el recorrido completo con teclado.
- **Qué voy a hacer:** unir `qa` en `main`, marcar la versión v1.2 y publicarla en Netlify (issue #10).
- **Bloqueos y aprendizajes:** la HU-06 falló al integrarse porque dependía de un cambio de la HU-08. Deshice esos dos commits y los rehice en el orden correcto. Lección para la siguiente iteración: anotar las dependencias entre tarjetas en el tablero.
