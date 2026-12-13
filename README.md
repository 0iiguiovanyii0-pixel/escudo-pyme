# Escudo Pyme

Guía web de seguridad digital para micro y pequeños negocios en Colombia. Explica las amenazas más comunes, diez buenas prácticas, herramientas gratuitas, un glosario y un autodiagnóstico de 10 preguntas.

- **Sitio publicado:** https://stellular-kataifi-d2cd7d.netlify.app
- **Tecnologías:** HTML5, CSS3, Bootstrap 5.3, JavaScript, GSAP y ScrollTrigger
- **Autor:** Guiovany Abril De Alcazar

## Ramas del repositorio

| Rama | Entorno | Uso |
|------|---------|-----|
| `main` | Producción | Versión estable que se publica en Netlify |
| `qa` | Pruebas | Versión que se revisa antes de pasar a producción |
| `develop` | Integración | Donde se unen las historias de usuario terminadas |
| `feature/HU-0X-...` | Desarrollo | Una rama por historia de usuario |

Flujo: `feature/HU-0X` → `develop` → `qa` → `main`.

## Historias de usuario

Las historias de usuario están en [HISTORIAS_DE_USUARIO.md](HISTORIAS_DE_USUARIO.md).

## Estructura del proyecto (desde la v1.3)

Desde la versión 1.3 el sitio se arma a partir de plantillas. La cabecera, el menú, el panel de accesibilidad y el pie se escriben una sola vez y se comparten entre las 9 páginas.

```
src/
  plantillas/cabecera.html   cabecera, menú y panel de accesibilidad (una sola copia)
  plantillas/pie.html        pie y scripts (una sola copia)
  paginas/*.html             contenido propio de cada página y sus datos (título, descripción)
  css/ js/ img/ media/       recursos estáticos
herramientas/
  construir.py               genera el sitio en dist/
  analizar.py                mide la estructura (ingeniería inversa)
  extraer.py                 migración de la v1.2 a plantillas (se usó una sola vez)
pruebas/
  equivalencia.py            compara dist/ con la v1.2, byte a byte
  verificar_historias.py     pruebas de aceptación HU-01 a HU-10
dist/                        sitio generado (no se sube al repositorio)
```

Cada página de `src/paginas/` empieza con un bloque de datos:

```
<!--
titulo: Glosario
descripcion: Glosario de términos de ciberseguridad...
-->
```

Para la página 404 se agregan `robots: noindex` y `rutas: absolutas`.

## Cómo construirlo y verlo en local

```
python herramientas/construir.py
python -m http.server 8000 --directory dist
```

## Pruebas

```
python pruebas/equivalencia.py
python pruebas/verificar_historias.py
```

## Publicación

Se publica la carpeta `dist/` en Netlify. El archivo `netlify.toml` deja configurado el comando de construcción y la carpeta de publicación para cuando el sitio se conecte al repositorio.
