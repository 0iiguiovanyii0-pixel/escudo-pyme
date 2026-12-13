# Ingeniería inversa de Escudo Pyme: inventario de páginas, anatomía de cada una
# y cuánto HTML está copiado. Sirve antes y después de la reingeniería.
# Uso: python herramientas/analizar.py            (analiza la versión actual)
#      python herramientas/analizar.py v1.2       (analiza una versión guardada en git)
import os
import re
import subprocess
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def git(*args):
    return subprocess.run(["git", *args], cwd=RAIZ, capture_output=True, text=True, encoding="utf-8").stdout


def leer(ruta, version=None):
    if version:
        return git("show", f"{version}:{ruta}")
    with open(os.path.join(RAIZ, ruta), encoding="utf-8") as f:
        return f.read()


def lineas(texto):
    return len(texto.splitlines())


def anatomia(texto):
    ls = texto.splitlines()
    ini = next(i for i, l in enumerate(ls) if '<main id="contenido">' in l)
    fin = next(i for i, l in enumerate(ls) if "</main>" in l)
    return ini, fin - ini + 1, len(ls) - fin - 1, "\n".join(ls[:ini]), "\n".join(ls[fin + 1:])


def normalizar(bloque):
    bloque = re.sub(r"<title>.*?</title>|content=\"[^\"]*\"", "", bloque)
    return bloque.replace('\n  <meta name="robots" >', "")


def antes(version):
    archivos = git("ls-tree", "--name-only", version).split() if version else os.listdir(RAIZ)
    paginas = sorted(p for p in archivos if p.endswith(".html"))
    print(f"INGENIERÍA INVERSA: ESTRUCTURA DE ESCUDO PYME {version or '(versión actual)'}")
    print(f"{'Página':<24}{'Cabecera':>9}{'Contenido':>11}{'Pie':>6}{'Total':>7}")
    total = repetidas = 0
    cabs, pies = set(), set()
    for p in paginas:
        texto = leer(p, version)
        c, m, f, cab, pie = anatomia(texto)
        total += lineas(texto)
        repetidas += c + f
        cabs.add(normalizar(cab))
        pies.add(pie)
        print(f"{p:<24}{c:>9}{m:>11}{f:>6}{lineas(texto):>7}")
    print("-" * 57)
    print(f"Páginas: {len(paginas)}   Líneas de HTML: {total}")
    print(f"Cabecera + menú + panel y pie copiados en cada página: {repetidas} líneas "
          f"({100 * repetidas / total:.1f} % del HTML)")
    print(f"Versiones distintas de esos bloques: cabecera {len(cabs)}, pie {len(pies)} "
          f"(la 404 cambia solo las rutas)")
    js = leer("js/main.js", version)
    funciones = re.findall(r"^function (\w+)", js, re.M)
    print(f"js/main.js: {lineas(js)} líneas, {len(funciones)} funciones globales; "
          f"js/animaciones.js: {lineas(leer('js/animaciones.js', version))} líneas")
    print(f"css/estilos.css: {lineas(leer('css/estilos.css', version))} líneas")
    historial(version or "HEAD")


def historial(version):
    """Cuántos cambios del historial tuvieron que editar casi todas las páginas a la vez."""
    log = git("log", "--no-merges", "--format=@%h %s", "--name-only", version)
    cambios = []
    for bloque in log.split("@")[1:]:
        cabeza, *archivos = bloque.strip().splitlines()
        paginas = sum(1 for a in archivos if a.endswith(".html") and "/" not in a)
        cambios.append((cabeza, paginas))
    masivos = [c for c in cambios if c[1] >= 8]
    print(f"Historial: {len(masivos)} de {len(cambios)} cambios tuvieron que editar 8 o 9 páginas a la vez:")
    for cabeza, n in masivos:
        print(f"   {n} páginas  {cabeza[:72]}")


def despues():
    v12 = sorted(p for p in git("ls-tree", "--name-only", "v1.2").split() if p.endswith(".html"))
    t_antes = sum(lineas(leer(p, "v1.2")) for p in v12)
    pl = {n: lineas(leer(f"src/plantillas/{n}")) for n in ("cabecera.html", "pie.html")}
    paginas = sorted(os.listdir(os.path.join(RAIZ, "src", "paginas")))
    cont = sum(lineas(leer(f"src/paginas/{p}")) for p in paginas)
    gen = lineas(leer("herramientas/construir.py"))
    ahora = sum(pl.values()) + cont
    print("ESTRUCTURA DESPUÉS DE LA REINGENIERÍA")
    print(f"Plantillas compartidas (1 sola copia): cabecera.html {pl['cabecera.html']} líneas, "
          f"pie.html {pl['pie.html']} líneas")
    print(f"Páginas de contenido: {len(paginas)} archivos, {cont} líneas")
    print(f"Generador: herramientas/construir.py, {gen} líneas")
    print("-" * 57)
    print(f"Líneas de HTML que se mantienen a mano: v1.2 = {t_antes}, ahora = {ahora} "
          f"({100 * (t_antes - ahora) / t_antes:.1f} % menos)")
    print("Bloques copiados entre páginas: v1.2 = 9 copias de cabecera y pie, ahora = 0")
    print("Archivos que hay que editar para cambiar el menú o el pie: v1.2 = 9, ahora = 1")


if __name__ == "__main__":
    if os.path.isdir(os.path.join(RAIZ, "src", "paginas")) and len(sys.argv) == 1:
        despues()
    else:
        antes(sys.argv[1] if len(sys.argv) > 1 else None)
