# Herramienta de migración (se usa una sola vez): convierte las 9 páginas escritas a mano
# de la v1.2 en dos plantillas compartidas + un archivo de contenido por página.
# Antes de borrar nada comprueba que, al volver a unir las piezas, cada página
# queda idéntica a la original.
# Uso: python herramientas/extraer.py
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from construir import RAIZ, SRC, renderizar  # noqa: E402

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def partes(texto):
    """Ingeniería inversa de una página: cabecera, contenido (<main>) y pie."""
    lineas = texto.splitlines(keepends=True)
    ini = next(i for i, l in enumerate(lineas) if '<main id="contenido">' in l)
    fin = next(i for i, l in enumerate(lineas) if "</main>" in l)
    return "".join(lineas[:ini]), "".join(lineas[ini:fin + 1]), "".join(lineas[fin + 1:])


def valor(patron, texto):
    return re.search(patron, texto).group(1)


def datos_de(cabecera):
    titulo = valor(r"<title>(.*?) \| Escudo Pyme</title>", cabecera)
    desc = valor(r'<meta name="description" content="([^"]*)">', cabecera)
    og = valor(r'<meta property="og:description" content="([^"]*)">', cabecera)
    datos = {"titulo": titulo, "descripcion": desc}
    if og != desc:
        datos["og_descripcion"] = og
    if 'name="robots" content="noindex"' in cabecera:
        datos["robots"] = "noindex"
    if 'href="/css/estilos.css"' in cabecera:
        datos["rutas"] = "absolutas"
    return datos


def a_plantilla(bloque):
    """Cambia los datos propios de una página por marcadores {{...}}."""
    bloque = re.sub(r"<title>.*? \| Escudo Pyme</title>", "<title>{{titulo}} | Escudo Pyme</title>", bloque)
    bloque = re.sub(r'(<meta name="description" content=")[^"]*', r"\1{{descripcion}}", bloque)
    bloque = re.sub(r'(<meta property="og:title" content=")[^|]*', r"\1{{titulo}} ", bloque)
    bloque = re.sub(r'(<meta property="og:description" content=")[^"]*', r"\1{{og_descripcion}}", bloque)
    bloque = bloque.replace('<meta charset="utf-8">', '<meta charset="utf-8">{{robots}}', 1)
    # Rutas internas: index.html -> {{raiz}}index.html (la 404 usa /index.html)
    return re.sub(r'(href|src)="(?!https?:|#|/|mailto:)([^"]+)"', r'\1="{{raiz}}\2"', bloque)


def main():
    paginas = sorted(p for p in os.listdir(RAIZ) if p.endswith(".html"))
    originales = {p: open(os.path.join(RAIZ, p), encoding="utf-8", newline="").read() for p in paginas}
    cab, _, pie = partes(originales["index.html"])
    cabecera, pie = a_plantilla(cab), a_plantilla(pie)
    piezas = {}
    for p, texto in originales.items():
        c, contenido, _ = partes(texto)
        piezas[p] = (datos_de(c), contenido)
    # Prueba de ida y vuelta: si una sola página no queda igual, no se toca nada
    fallas = [p for p, (d, cont) in piezas.items() if renderizar(cabecera, pie, d, cont) != originales[p]]
    if fallas:
        print("No se migró: estas páginas no quedan idénticas ->", ", ".join(fallas))
        sys.exit(1)
    os.makedirs(os.path.join(SRC, "plantillas"), exist_ok=True)
    os.makedirs(os.path.join(SRC, "paginas"), exist_ok=True)
    for nombre, texto in (("cabecera.html", cabecera), ("pie.html", pie)):
        with open(os.path.join(SRC, "plantillas", nombre), "w", encoding="utf-8", newline="") as f:
            f.write(texto)
    for p, (d, cont) in piezas.items():
        bloque = "<!--\n" + "".join(f"{k}: {v}\n" for k, v in d.items()) + "-->\n"
        with open(os.path.join(SRC, "paginas", p), "w", encoding="utf-8", newline="") as f:
            f.write(bloque + cont)
        os.remove(os.path.join(RAIZ, p))
    print(f"Plantillas: src/plantillas/cabecera.html ({cabecera.count(chr(10))} líneas), "
          f"src/plantillas/pie.html ({pie.count(chr(10))} líneas)")
    print(f"Páginas de contenido: {len(piezas)} archivos en src/paginas/")
    print(f"Prueba de ida y vuelta: {len(piezas)}/{len(piezas)} páginas idénticas a la v1.2")


if __name__ == "__main__":
    main()
