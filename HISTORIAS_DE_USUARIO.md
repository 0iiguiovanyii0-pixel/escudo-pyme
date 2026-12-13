# Historias de usuario: mantenimiento de Escudo Pyme

Proyecto base: Escudo Pyme v1.0, sitio desarrollado en la asignatura Electiva I: Diseño de aplicaciones web I.
Cada historia se relaciona con un tipo de mantenimiento de software y se desarrolla en su propia rama.

| ID | Historia | Tipo de mantenimiento | Rama | Estado |
|----|----------|----------------------|------|--------|
| HU-01 | Aviso cuando el buscador del glosario no encuentra resultados | Correctivo | `feature/HU-01-glosario-sin-resultados` | Hecha |
| HU-02 | Página 404 personalizada | Preventivo | `feature/HU-02-pagina-404` | Hecha |
| HU-03 | Modo oscuro | Adaptativo | `feature/HU-03-modo-oscuro` | Hecha |
| HU-04 | Botón para volver arriba y barra de progreso de lectura | Perfectivo | `feature/HU-04-volver-arriba` | Hecha |
| HU-05 | Descargar el resultado del autodiagnóstico | Perfectivo | `feature/HU-05-descargar-resultado` | Hecha |
| HU-07 | Botón para pausar las animaciones | Accesibilidad (WCAG 2.2.2) | `feature/HU-07-pausar-animaciones` | Hecha |
| HU-08 | Control de tamaño de texto (A− / A+) | Accesibilidad (WCAG 1.4.4) | `feature/HU-08-tamano-texto` | Hecha |
| HU-06 | Transcripción de los audios de resumen | Accesibilidad (WCAG 1.2.1) | `feature/HU-06-transcripciones` | Hecha |
| HU-09 | Página de accesibilidad | Accesibilidad | `feature/HU-09-pagina-accesibilidad` | Hecha |
| HU-10 | Foco visible y navegación con teclado | Accesibilidad (WCAG 2.4.7) | `feature/HU-10-foco-visible` | Hecha |

---

## HU-01. Aviso de búsqueda sin resultados (correctivo)

**Como** dueño de un negocio que consulta el glosario,
**quiero** ver un mensaje cuando la palabra que busco no aparece,
**para** saber que la búsqueda funcionó y que debo intentar con otra palabra.

**Problema actual:** si la búsqueda no coincide con ningún término, la lista queda vacía sin ninguna explicación y parece que la página falló.

**Criterios de aceptación**
1. Si no hay coincidencias, aparece el mensaje «No encontré ese término» con una sugerencia.
2. El mensaje desaparece en cuanto vuelve a haber resultados.
3. El contador muestra «0 términos».

## HU-02. Página 404 personalizada (preventivo)

**Como** visitante que entra por un enlace roto o mal escrito,
**quiero** ver una página de error con el diseño del sitio y enlaces útiles,
**para** no quedarme en una pantalla genérica y poder seguir navegando.

**Criterios de aceptación**
1. Existe el archivo `404.html` con el menú y el pie de página del sitio.
2. La página ofrece enlaces al inicio, al autodiagnóstico y al glosario.
3. Netlify la muestra automáticamente cuando una ruta no existe.

## HU-03. Modo oscuro (adaptativo)

**Como** usuario que revisa la guía de noche o con el celular en modo oscuro,
**quiero** que el sitio se adapte a esa preferencia y pueda cambiarla con un botón,
**para** leer sin que la pantalla me encandile.

**Criterios de aceptación**
1. La primera vez, el sitio respeta la preferencia del sistema operativo (`prefers-color-scheme`).
2. Un botón en el menú cambia entre modo claro y oscuro.
3. La elección se guarda en el navegador y se mantiene al cambiar de página.
4. Los textos conservan un contraste legible en ambos modos.

## HU-04. Volver arriba y barra de progreso (perfectivo)

**Como** lector de las páginas largas (amenazas, buenas prácticas),
**quiero** ver cuánto me falta por leer y poder regresar al inicio con un clic,
**para** moverme más rápido por el contenido.

**Criterios de aceptación**
1. Una barra delgada en la parte superior muestra el porcentaje de la página que se ha leído.
2. Después de bajar 600 px aparece un botón «Volver arriba».
3. El botón tiene texto accesible y funciona con el teclado.

## HU-05. Descargar el resultado del autodiagnóstico (perfectivo)

**Como** dueño de un negocio que hizo el autodiagnóstico,
**quiero** descargar mi resultado en un archivo,
**para** guardarlo y compararlo cuando vuelva a hacer la prueba.

**Criterios de aceptación**
1. Junto al resultado aparece el botón «Descargar resultado».
2. Se descarga un archivo `.txt` con la fecha, el puntaje, el nivel y las acciones recomendadas.
3. El archivo se genera en el navegador, sin enviar datos a ningún servidor.

## HU-07. Pausar las animaciones (issue #6)

**Como** persona a la que el movimiento en pantalla distrae o marea,
**quiero** un botón para detener las animaciones del sitio,
**para** leer con calma.

**Criterios de aceptación**
1. Botón «Pausar animaciones» en el panel de accesibilidad del menú, en todas las páginas.
2. Al activarlo se detienen la franja de términos, la red de puntos, las etiquetas flotantes y las animaciones al bajar.
3. La elección se guarda en el navegador.

## HU-08. Tamaño de texto (issue #7)

**Como** adulto mayor o persona con baja visión,
**quiero** agrandar el texto del sitio con un botón,
**para** leer sin forzar la vista.

**Criterios de aceptación**
1. Botones A−, A y A+ en el panel de accesibilidad.
2. El tamaño va del 90 % al 130 % y no rompe el diseño.
3. La elección se guarda y se aplica en todas las páginas.

## HU-06. Transcripción de los audios (issue #5)

**Como** persona sorda o con baja audición (o alguien sin audífonos),
**quiero** leer el texto de los audios de resumen,
**para** no perderme esa información.

**Criterios de aceptación**
1. Debajo de cada audio hay un botón «Ver transcripción» que despliega el texto completo.
2. El botón funciona con teclado y anuncia si está abierto o cerrado (`aria-expanded`).

## HU-09. Página de accesibilidad (issue #8)

**Como** usuario con alguna discapacidad,
**quiero** una página que explique qué ayudas tiene el sitio y cómo reportar un problema,
**para** saber cómo usarlo y a quién avisar.

**Criterios de aceptación**
1. Existe `accesibilidad.html` con la lista de ayudas.
2. Explica el nivel buscado (WCAG 2.2 AA) y las limitaciones conocidas.
3. Tiene un enlace en el pie de todas las páginas y en el panel de accesibilidad.

## HU-10. Foco visible y teclado (issue #9)

**Como** persona que navega solo con teclado,
**quiero** ver siempre en qué elemento estoy,
**para** no perderme al usar Tab.

**Criterios de aceptación**
1. Todos los enlaces, botones y campos muestran un contorno de foco de 3 px con buen contraste.
2. El orden de tabulación sigue el orden visual.
3. Se verifica recorriendo cada página solo con teclado.
