# Pruebas de aceptación de Escudo Pyme: HU-01 a HU-10 y errores corregidos (#1, #2, #3, #11)
# Se ejecutan en la rama qa antes de pasar a producción: python pruebas/verificar_historias.py
# Desde la v1.3 revisan el sitio generado en dist/ (primero: python herramientas/construir.py)
import os
import sys

# Salida en UTF-8 para que la consola de Windows muestre tildes y el signo «−»
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

RAIZ = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dist")


def leer(ruta):
    with open(os.path.join(RAIZ, ruta), encoding="utf-8") as f:
        return f.read()


main_js = leer("js/main.js")
css = leer("css/estilos.css")
paginas = [p for p in os.listdir(RAIZ) if p.endswith(".html")]

PRUEBAS = [
    ("HU-01", "El glosario tiene el aviso de sin resultados", 'id="sin-resultados"' in leer("glosario.html")),
    ("HU-01", "El buscador muestra u oculta el aviso", 'aviso.hidden = visibles !== 0' in main_js),
    ("HU-02", "Existe la página 404.html", os.path.exists(os.path.join(RAIZ, "404.html"))),
    ("HU-02", "La 404 enlaza al inicio y al glosario", all(x in leer("404.html") for x in ('href="/index.html"', 'href="/glosario.html"'))),
    ("HU-02", "La 404 usa rutas absolutas para estilos", 'href="/css/estilos.css"' in leer("404.html")),
    ("HU-03", "Todas las páginas tienen el botón de tema", all('id="btn-tema"' in leer(p) for p in paginas)),
    ("HU-03", "Se respeta la preferencia del sistema", all("prefers-color-scheme: dark" in leer(p) for p in paginas)),
    ("HU-03", "Existen los estilos del modo oscuro", '[data-tema="oscuro"]' in css),
    ("HU-04", "Existe la función de volver arriba", "function activarVolverArriba" in main_js),
    ("HU-04", "El botón tiene texto accesible", 'aria-label", "Volver arriba"' in main_js),
    ("HU-05", "El autodiagnóstico tiene el botón de descarga", 'id="descargar-resultado"' in leer("autodiagnostico.html")),
    ("HU-05", "El archivo se genera en el navegador (Blob)", "new Blob(" in main_js),
    ("#1", "Los enlaces del texto del pie van subrayados", ".site-footer .legal a { text-decoration: underline" in css),
    ("#2", "El pie no usa h4 y Amenazas tiene h2 antes de las tarjetas", all("<h4>La guía</h4>" not in leer(p) for p in paginas) and 'class="visually-hidden">Las siete amenazas</h2>' in leer("amenazas.html")),
    ("#3", "La barra de puntaje tiene color en modo oscuro", '[data-tema="oscuro"] .meter' in css),
    ("#11", "Las animaciones no ocultan contenido (sin autoAlpha)", "autoAlpha" not in leer("js/animaciones.js")),
    ("HU-06", "Los 5 audios tienen transcripción", all('class="btn-transcripcion"' in leer(p) and 'class="transcripcion"' in leer(p) for p in ("amenazas.html", "buenas-practicas.html", "herramientas.html", "autodiagnostico.html", "glosario.html"))),
    ("HU-07", "Todas las páginas tienen el botón de pausa", all('id="btn-pausa"' in leer(p) for p in paginas)),
    ("HU-07", "Existe la función que detiene las animaciones", "window.escudoPausarAnimaciones" in leer("js/animaciones.js")),
    ("HU-08", "Todas las páginas tienen A−, A y A+", all(leer(p).count("data-texto=") == 3 for p in paginas)),
    ("HU-09", "Existe accesibilidad.html y se enlaza en todas las páginas", os.path.exists(os.path.join(RAIZ, "accesibilidad.html")) and all("accesibilidad.html" in leer(p) for p in paginas)),
    ("HU-10", "Hay estilo de foco visible de 3 px", ":focus-visible { outline: 3px solid" in css),
]

fallas = 0
print("Pruebas de aceptación - Escudo Pyme v1.2")
print("-" * 60)
for hu, nombre, ok in PRUEBAS:
    print(f"[{'OK ' if ok else 'FALLA'}] {hu}  {nombre}")
    fallas += 0 if ok else 1
print("-" * 60)
print(f"{len(PRUEBAS) - fallas} de {len(PRUEBAS)} pruebas aprobadas")
sys.exit(1 if fallas else 0)
