# Prueba de equivalencia de la reingeniería: el sitio que genera construir.py
# debe ser idéntico, byte a byte, al sitio publicado en la versión 1.2.
# Si todo coincide, el comportamiento para el usuario no cambió.
# Uso: python pruebas/equivalencia.py   (después de python herramientas/construir.py)
import hashlib
import os
import subprocess
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(RAIZ, "dist")
REFERENCIA = "v1.2"
CARPETAS = ("css/", "js/", "img/", "media/")


def huella(datos):
    return hashlib.sha256(datos).hexdigest()[:10]


archivos_v12 = subprocess.run(["git", "ls-tree", "-r", "--name-only", REFERENCIA], cwd=RAIZ,
                              capture_output=True, text=True).stdout.split("\n")
esperados = sorted(a for a in archivos_v12 if a and (a.endswith(".html") and "/" not in a or a.startswith(CARPETAS)))
generados = sorted(os.path.relpath(os.path.join(d, f), DIST).replace("\\", "/")
                   for d, _, fs in os.walk(DIST) for f in fs)

print(f"PRUEBA DE EQUIVALENCIA: dist/ contra la versión {REFERENCIA}")
print(f"{'Archivo':<26}{REFERENCIA:>12}{'dist/':>12}  Resultado")
iguales = 0
for a in esperados:
    original = subprocess.run(["git", "show", f"{REFERENCIA}:{a}"], cwd=RAIZ, capture_output=True).stdout
    ruta = os.path.join(DIST, a)
    nuevo = open(ruta, "rb").read() if os.path.exists(ruta) else b""
    ok = original == nuevo
    iguales += ok
    if a.endswith(".html"):
        print(f"{a:<26}{huella(original):>12}{huella(nuevo):>12}  {'idéntica' if ok else 'DIFERENTE'}")
recursos = [a for a in esperados if not a.endswith(".html")]
rec_ok = sum(1 for a in recursos if os.path.exists(os.path.join(DIST, a))
             and open(os.path.join(DIST, a), "rb").read() == subprocess.run(
                 ["git", "show", f"{REFERENCIA}:{a}"], cwd=RAIZ, capture_output=True).stdout)
print(f"{'css, js, img y media':<26}{len(recursos):>12}{rec_ok:>12}  {'idénticos' if rec_ok == len(recursos) else 'DIFERENTES'}")
sobran = sorted(set(generados) - set(esperados))
faltan = sorted(set(esperados) - set(generados))
print("-" * 62)
print(f"Archivos iguales: {iguales}/{len(esperados)}   sobran: {len(sobran)}   faltan: {len(faltan)}")
if iguales == len(esperados) and not sobran and not faltan:
    print("RESULTADO: el sitio reconstruido es idéntico a la v1.2 (mismo comportamiento)")
else:
    print("RESULTADO: hay diferencias", sobran, faltan)
    sys.exit(1)
