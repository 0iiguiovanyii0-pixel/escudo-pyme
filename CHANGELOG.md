# Registro de cambios

## v1.3 · 13/12/2026 · Mantenimiento perfectivo: reingeniería de la estructura (#12)

**Sin cambios para el usuario.** El sitio generado es idéntico, byte a byte, al de la v1.2.

- La cabecera, el menú, el panel de accesibilidad y el pie pasan a dos plantillas compartidas en `src/plantillas/`. Antes estaban copiados en las 9 páginas (1.054 líneas, el 48,5 % del HTML).
- Cada página queda en `src/paginas/` con su contenido y un bloque de datos (título y descripción).
- Nuevo generador `herramientas/construir.py`, que arma el sitio en `dist/`.
- Nuevas herramientas: `herramientas/analizar.py` (ingeniería inversa) y `herramientas/extraer.py` (migración).
- Nueva prueba `pruebas/equivalencia.py`; las pruebas de aceptación ahora revisan `dist/`.
- `netlify.toml` con el comando de construcción y la carpeta de publicación.

**Pruebas:** 35 de 35 archivos idénticos a la v1.2; 22 de 22 pruebas de aceptación aprobadas.

## v1.2 · 13/12/2026 · Iteración 3: accesibilidad

**Errores corregidos**
- #1 Los enlaces dentro del texto del pie ahora van subrayados (WCAG 1.4.1).
- #2 Orden de títulos corregido en el pie y en Amenazas (WCAG 1.3.1).
- #3 La barra de puntaje del autodiagnóstico tiene color en modo oscuro.
- #11 Las animaciones ya no ocultan títulos a los lectores de pantalla.

**Historias de usuario**
- HU-06 (#5) Transcripción de los cinco audios de resumen (WCAG 1.2.1).
- HU-07 (#6, cierra #4) Panel de accesibilidad con botón para pausar animaciones (WCAG 2.2.2).
- HU-08 (#7) Tamaño de texto entre 90 % y 130 % (WCAG 1.4.4).
- HU-09 (#8) Página de accesibilidad.
- HU-10 (#9) Foco visible de 3 px (WCAG 2.4.7).

**Pruebas:** 22 de 22 pruebas de aceptación aprobadas; axe-core 4.10.2 sin violaciones en las 9 páginas; recorrido completo con teclado.

## v1.1 · 29/11/2026 · Iteración 2: mantenimiento
- HU-01 a HU-05: aviso sin resultados, página 404, modo oscuro, volver arriba y descarga del resultado.

## v1.0 · 29/11/2026 · Iteración 1: sitio inicial
- Siete páginas con HTML5, CSS3, Bootstrap 5.3, JavaScript y GSAP, publicadas en Netlify.
