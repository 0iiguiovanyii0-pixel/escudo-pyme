# Pruebas de aceptación de las historias de usuario HU-01 a HU-05 (Escudo Pyme)
# Se ejecutan en la rama qa antes de pasar a producción: python pruebas/verificar_historias.py
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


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
]

fallas = 0
print("Pruebas de aceptación - Escudo Pyme")
print("-" * 60)
for hu, nombre, ok in PRUEBAS:
    print(f"[{'OK ' if ok else 'FALLA'}] {hu}  {nombre}")
    fallas += 0 if ok else 1
print("-" * 60)
print(f"{len(PRUEBAS) - fallas} de {len(PRUEBAS)} pruebas aprobadas")
sys.exit(1 if fallas else 0)
