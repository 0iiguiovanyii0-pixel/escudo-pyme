# Generador del sitio Escudo Pyme (reingeniería v1.3)
# Une las plantillas compartidas (cabecera y pie) con el contenido de cada página
# y deja el sitio listo para publicar en la carpeta dist/.
# Uso: python herramientas/construir.py
import os
import shutil
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RAIZ, "src")
DIST = os.path.join(RAIZ, "dist")
ESTATICOS = ["css", "js", "img", "media"]


def leer(ruta):
    with open(ruta, encoding="utf-8", newline="") as f:
        return f.read()


def leer_pagina(ruta):
    """Separa los datos de la página (comentario inicial) de su contenido."""
    texto = leer(ruta)
    if not texto.startswith("<!--\n"):
        raise ValueError(f"{ruta}: falta el bloque de datos al inicio")
    fin = texto.index("-->\n")
    datos = {}
    for linea in texto[5:fin].splitlines():
        if linea.strip():
            clave, valor = linea.split(":", 1)
            datos[clave.strip()] = valor.strip()
    for obligatoria in ("titulo", "descripcion"):
        if obligatoria not in datos:
            raise ValueError(f"{ruta}: falta «{obligatoria}»")
    return datos, texto[fin + 4:]


def renderizar(cabecera, pie, datos, contenido):
    valores = {
        "titulo": datos["titulo"],
        "descripcion": datos["descripcion"],
        "og_descripcion": datos.get("og_descripcion", datos["descripcion"]),
        "robots": '\n  <meta name="robots" content="noindex">' if datos.get("robots") == "noindex" else "",
        # La 404 se muestra en cualquier ruta, por eso usa rutas absolutas
        "raiz": "/" if datos.get("rutas") == "absolutas" else "",
    }
    html = cabecera + contenido + pie
    for clave, valor in valores.items():
        html = html.replace("{{" + clave + "}}", valor)
    if "{{" in html:
        raise ValueError("quedó un marcador sin reemplazar")
    return html


def construir():
    cabecera = leer(os.path.join(SRC, "plantillas", "cabecera.html"))
    pie = leer(os.path.join(SRC, "plantillas", "pie.html"))
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)
    for carpeta in ESTATICOS:
        shutil.copytree(os.path.join(SRC, carpeta), os.path.join(DIST, carpeta))
    paginas = sorted(p for p in os.listdir(os.path.join(SRC, "paginas")) if p.endswith(".html"))
    for nombre in paginas:
        datos, contenido = leer_pagina(os.path.join(SRC, "paginas", nombre))
        with open(os.path.join(DIST, nombre), "w", encoding="utf-8", newline="") as f:
            f.write(renderizar(cabecera, pie, datos, contenido))
        print(f"  generada  dist/{nombre:<22} {datos['titulo']}")
    print(f"Listo: {len(paginas)} páginas y {len(ESTATICOS)} carpetas de recursos en dist/")


if __name__ == "__main__":
    construir()
