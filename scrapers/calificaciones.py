"""Convierte las respuestas de la encuesta en calificaciones para la app.

Uso:
  1. En la hoja "Respuestas encuesta BogoCine": Archivo > Descargar > Valores separados por comas (.csv).
  2. Guarda el archivo como  encuesta/respuestas.csv  dentro del proyecto.
  3. python scrapers/calificaciones.py

Resultado: app/www/data/calificaciones.json, con el promedio de cada sala por categoría
(de 1 a 5), cuántas personas la calificaron y cuántas la eligieron como favorita o como la
que menos les gusta. La app solo debería mostrar la nota de salas con al menos MINIMO votos.
"""
import csv
import json
import sys
from datetime import datetime
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
ENTRADA = RAIZ / "encuesta" / "respuestas.csv"
SALIDA = RAIZ / "app" / "www" / "data" / "calificaciones.json"
MINIMO = 5

# Deben coincidir con encuesta/crear_encuesta.gs
CATEGORIAS = {
    "comodidad": "Comodidad (sillas y espacio)",
    "imagen_sonido": "Imagen y sonido",
    "precio": "Precio de las boletas",
    "ubicacion": "Ubicación (qué tan fácil es llegar)",
    "limpieza": "Limpieza",
    "atencion": "Atención del personal",
    "confiteria": "Confitería (comida y sus precios)",
}
FAVORITO = "Tu cine favorito"
NOTA_FAVORITO = "Califica tu cine favorito"
MENOS = "El cine que menos te gusta"
NOTA_MENOS = "Califica el cine que menos te gusta"


def ids_por_etiqueta():
    salas = json.loads((RAIZ / "app" / "www" / "data" / "salas.json").read_text(encoding="utf-8"))["salas"]
    return {f"{s['operador']} · {s['nombre']}": s["id"] for s in salas if s["tipo"] == "cadena"}


def notas(fila, titulo):
    """Lee las 7 columnas «titulo [categoría]» de una respuesta."""
    res = {}
    for clave, texto in CATEGORIAS.items():
        valor = (fila.get(f"{titulo} [{texto}]") or "").strip()
        if valor.isdigit() and 1 <= int(valor) <= 5:
            res[clave] = int(valor)
    return res if len(res) == len(CATEGORIAS) else None


def main():
    entrada = Path(sys.argv[1]) if len(sys.argv) > 1 else ENTRADA
    if not entrada.exists():
        sys.exit(f"No encontré {entrada}. Descarga la hoja como CSV y guárdala ahí.")
    ids = ids_por_etiqueta()
    acumulado = {}   # id -> {"suma": {cat: n}, "n": votos, "favorito": n, "menos": n}
    respuestas = desconocidas = repetidas = 0

    def sumar(sala_id, valores, papel):
        a = acumulado.setdefault(sala_id, {"suma": dict.fromkeys(CATEGORIAS, 0), "n": 0, "favorito": 0, "menos": 0})
        for k, v in valores.items():
            a["suma"][k] += v
        a["n"] += 1
        a[papel] += 1

    with entrada.open(encoding="utf-8-sig", newline="") as f:
        for fila in csv.DictReader(f):
            respuestas += 1
            fav = ids.get((fila.get(FAVORITO) or "").strip())
            nf = notas(fila, NOTA_FAVORITO)
            if fav and nf:
                sumar(fav, nf, "favorito")
            elif fila.get(FAVORITO):
                desconocidas += 1
            menos = ids.get((fila.get(MENOS) or "").strip())
            nm = notas(fila, NOTA_MENOS)
            if menos and nm:
                if menos == fav:
                    repetidas += 1          # eligió la misma sala dos veces: solo cuenta como favorita
                else:
                    sumar(menos, nm, "menos")

    salas = {}
    for sala_id, a in sorted(acumulado.items()):
        prom = {k: round(v / a["n"], 2) for k, v in a["suma"].items()}
        salas[sala_id] = {
            "votos": a["n"],
            "favorito": a["favorito"],
            "menos": a["menos"],
            "promedio": round(sum(prom.values()) / len(prom), 2),
            "categorias": prom,
        }
    datos = {
        "generado": datetime.now().astimezone().isoformat(timespec="seconds"),
        "respuestas": respuestas,
        "minimo_votos": MINIMO,
        "categorias": CATEGORIAS,
        "salas": salas,
    }
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{respuestas} respuestas → {len(salas)} salas calificadas "
          f"({sum(1 for s in salas.values() if s['votos'] >= MINIMO)} con {MINIMO}+ votos).")
    if desconocidas:
        print(f"Ojo: {desconocidas} respuestas con un cine que no reconocí (¿cambiaste nombres en el formulario?).")
    if repetidas:
        print(f"{repetidas} personas eligieron el mismo cine como favorito y como el que menos.")
    print(f"Guardado en {SALIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
