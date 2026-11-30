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

## Cómo verlo en local

Abrir `index.html` en el navegador, o servir la carpeta con cualquier servidor estático:

```
python -m http.server 8000
```
