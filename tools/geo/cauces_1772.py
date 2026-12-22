"""Los cauces de 1772, leídos del plano de 1772 (#977) → tools/geo/referencias/1772-cauces.json.

El «Exato mapa» dibuja continuos el Guaire, el Caroata, Los Padrones, el Catuche y el Anauco, en verde entre dos
orillas negras. Cada cauce se sigue por el centro de esa franja, en el propio original, entre las guías puestas a
mano (GUIAS), y se lleva al mosaico de 1936 con el mismo calce que calles y manzanas: así el agua queda del lado de
la calle que el plano le da. El plano da el CURSO. El ancho dibujado (unos 28 m para una quebrada) es convencional:
el lecho del sitio lo pone LECHO_M, que no es una medida de 1772 (docs/cauces-1772.md).

Fuera del marco del plano, y donde el plano no dibuja por dónde sale el Guaire, sigue el agua del plano de 1936; los
empalmes entre los dos van en ENLACES y se marcan como inferidos.

Uso: python tools/geo/cauces_1772.py [--raiz .]
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from shapely import LineString, MultiPolygon, Polygon, box, unary_union
from skimage.graph import route_through_array

from anclas_identidad import huella_calce
from calce import Calce

CARPETA = "1772-pares-agi-exato-mapa"
CLASE_AGUA = 7
MARGEN_ORILLA_M = 2.0   # el de src/hidrografia-epocas.js: lo que casas y calles dejan libre a cada orilla
MARGEN_CAJA_M = 60.0   # la caja llega a esto por fuera del marco: ahí se empalman los dos planos
CERCA_DE_PUENTE_M = 25.0  # el p90 del calce es 21,7 m
# Ancho del lecho que se dibuja (m). Inferido, no medido en 1772: en el plano de 1936 el Guaire mide de 9 a 13 m
# (mediana y p90 en el tramo central) y las quebradas de 4 a 6 m (docs/cauces-1772.md).
LECHO_M = {"rio": 12.0, "quebrada": 6.0, "afluente": 4.0}

# Guías en px del original (girado: arriba el poniente, a la derecha el norte), aguas abajo.
GUIAS = {
    "guaire": ("Río Guaire", "rio", [(329, 183), (314, 330), (325, 480), (285, 600), (235, 690), (215, 770), (265, 870),
               (340, 950), (390, 1040), (430, 1180), (500, 1265), (558, 1312), (530, 1375)]),
    "caroata": ("Quebrada Caroata", "quebrada", [(1332, 315), (1250, 310), (1120, 294), (1010, 330), (987, 400),
                (1003, 490), (920, 530), (838, 592), (767, 591), (720, 640), (690, 605), (640, 591), (500, 592),
                (380, 606), (290, 605)]),
    "padrones": ("Quebrada de Los Padrones", "quebrada", [(1765, 308), (1660, 310), (1560, 350), (1430, 397),
                 (1385, 440), (1366, 520), (1290, 580), (1240, 626), (1103, 632), (968, 624), (900, 618), (838, 592)]),
    "padrones-afluente": (None, "afluente", [(1535, 425), (1490, 441), (1430, 397)]),
    "catuche": ("Quebrada Catuche", "quebrada", [(1765, 413), (1700, 406), (1640, 440), (1600, 480), (1600, 530),
                (1570, 552), (1505, 543), (1450, 590), (1412, 650), (1362, 748), (1412, 800), (1330, 850), (1240, 920),
                (1170, 990), (1140, 1070), (1090, 1130), (1010, 1160), (970, 1220), (880, 1240), (860, 1285),
                (780, 1310), (690, 1370), (640, 1388), (530, 1375)]),
    "anauco": ("Río Anauco", "quebrada", [(1753, 1362), (1660, 1320), (1500, 1262), (1370, 1310), (1330, 1350),
               (1230, 1425), (1100, 1471), (1000, 1466), (960, 1485), (870, 1531), (780, 1500), (690, 1442),
               (640, 1388)]),
    "guaire-afluente-oeste": (None, "afluente", [(665, 183), (654, 240), (640, 278), (500, 287), (400, 303), (314, 355)]),
}
# La laguna del sureste, con su orilla dibujada (px del original).
LAGUNA = [(716, 1262), (716, 1244), (727, 1234), (745, 1230), (760, 1238), (766, 1252), (762, 1268), (748, 1280), (728, 1282)]
# Los puentes que el plano dibuja: tres tableros rojos con rayas, sobre la franja de agua (px del original).
PUENTES = [
    ("caroata", (767, 591), "rectángulo rojo rayado que interrumpe el agua en la calle del camino de la Vega"),
    ("padrones", (968, 624), "rectángulo rojo rayado que interrumpe el agua en la prolongación de una calle"),
    ("padrones", (1103, 632), "rectángulo rojo rayado que interrumpe el agua en la prolongación de una calle"),
]
# Lo que no da el plano de 1772 sigue el agua del de 1936: guías en px del mosaico, aguas abajo; con qué cauce del
# plano empalma (y en qué extremo de él, que se recorta ahí) y por qué. Se marcan como inferidos.
ENLACES = {
    "guaire-entrada": ("Río Guaire", "rio", [(5560, 9170), (5760, 9105)], ("guaire", "principio", (5960, 9180)),
                       "empalma el agua de 1936, fuera del marco, con la entrada del río en el plano de 1772"),
    "guaire-salida": ("Río Guaire", "rio", [(11020, 9150), (11180, 9100), (11520, 9060), (11900, 9000)], ("guaire", "final", (10820, 9141)),
                      "el plano de 1772 no dibuja por dónde sale el río; sigue el de 1936, que pasa a 30 m"),
    "padrones-entrada": ("Quebrada de Los Padrones", "quebrada", [(7785, 3560), (7762, 3650)], ("padrones", "principio", (7740, 3790)),
                         "empalma el agua de 1936 con la entrada de la quebrada en el plano de 1772"),
    "catuche-entrada": ("Quebrada Catuche", "quebrada", [(8330, 3560), (8225, 3780)], ("catuche", "principio", (8060, 3950)),
                        "empalma el agua de 1936 con la entrada de la quebrada en el plano de 1772"),
    "anauco-norte": ("Río Anauco", "quebrada", [(11080, 4080), (10960, 4200), (11060, 4320), (11020, 4530), (11100, 5000)],
                     ("anauco", "principio", (11070, 5130)),
                     "al norte del último control del calce la posición de 1772 no está medida: el cauce de 1936"),
    "anauco-afluente-norte": (None, "afluente", [(10258, 4150), (10416, 4291), (10604, 4450), (10730, 4540), (10720, 4800), (10960, 4900)],
                              ("anauco-norte", "afluente", (11090, 4980)),
                              "el afluente que el plano de 1772 dibuja en el Anauco, en el cauce de 1936 por lo mismo"),
    "caroata-poniente": (None, "afluente", [(6560, 5640), (6700, 5690), (6960, 5690)], ("caroata", "afluente", (7061, 5745)),
                         "el agua de 1936 que llega de Catia sigue hasta el Caroata; el plano de 1772 no la dibuja"),
}
# Dónde desemboca cada cauce del plano: su último punto se lleva al eje del que lo recibe.
DESEMBOCA = {"caroata": "guaire", "padrones": "caroata", "padrones-afluente": "padrones", "anauco": "catuche",
             "catuche": "guaire", "guaire-afluente-oeste": "guaire"}
SUR_DE_LA_CAJA = 10260  # al sur del Guaire el plano de 1772 no dibuja agua: el fondo de 1936 queda como está
# El curso de 1936, fuera del marco, de ríos que en 1772 van por el plano: no se dibujan dos veces (px del mosaico).
MISMO_RIO_EN_1936 = {
    "guaire": [(7560, 9900), (7560, 10260), (8250, 10260), (8250, 9900)],          # la vuelta al sur del marco
    "anauco": [(11700, 7800), (12150, 8790), (12290, 8790), (12290, 8640), (11850, 7800)],  # su tramo final
}


def mascara_de_agua(rgb):
    """255 donde el plano pinta agua: verde, sin la orilla negra; cierra los huecos de la aguada."""
    h, s, v = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    verde = ((h > 27) & (h < 95) & (s > 28) & (v > 70)).astype(np.uint8)
    return cv2.morphologyEx(verde, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))


def al_centro(lejos, guia, radio=7):
    """La guía, corrida al punto más hondo de la franja que tenga a `radio` px."""
    x, y = guia
    x0, y0 = max(0, x - radio), max(0, y - radio)
    ventana = lejos[y0:y + radio + 1, x0:x + radio + 1]
    j, i = np.unravel_index(int(ventana.argmax()), ventana.shape)
    return (x0 + int(i), y0 + int(j)) if ventana[j, i] > 0 else (x, y)


def por_el_centro(agua, guias):
    """El camino por el centro de la franja que pasa por las guías: [[x, y]], suavizado. Los extremos no se corren."""
    lejos = cv2.distanceTransform(agua, cv2.DIST_L2, 5)
    guias = [guias[0], *(al_centro(lejos, g) for g in guias[1:-1]), guias[-1]]
    costo = 1.0 / (0.25 + np.minimum(lejos, 7.0)) ** 2
    camino = []
    for (x0, y0), (x1, y1) in zip(guias, guias[1:]):
        filas, _ = route_through_array(costo, (y0, x0), (y1, x1), fully_connected=True, geometric=True)
        camino += [(x, y) for y, x in filas][1 if camino else 0:]
    return suavizar(np.array(camino, float))


def suavizar(p, radio=5):
    """Media móvil que deja quietos los extremos."""
    n = len(p)
    r = np.minimum(np.minimum(np.arange(n), np.arange(n)[::-1]), radio)
    ac = np.vstack([np.zeros(2), np.cumsum(p, axis=0)])
    i = np.arange(n)
    return (ac[i + r + 1] - ac[i - r]) / (2 * r + 1)[:, None]


def franja(puntos, ancho_m, metro):
    return LineString(puntos).buffer(ancho_m / 2 / metro, quad_segs=6)


def anillos(geometria):
    """[[contorno, ...huecos]] en px enteros de medio píxel, sin cerrar."""
    partes = geometria.geoms if isinstance(geometria, MultiPolygon) else [geometria]
    coords = lambda a: [[round(x, 1), round(y, 1)] for x, y in a.coords[:-1]]
    return [[coords(p.exterior), *(coords(h) for h in p.interiors)] for p in partes if not p.is_empty]


def por_1936(agua36, guias, margen=60):
    """El camino por el agua de 1936 que pasa por las guías, salvando sus huecos (rótulos, puentes, trazos)."""
    g = np.array(guias)
    x0, y0 = np.maximum(g.min(axis=0) - margen, 0)
    x1, y1 = g.max(axis=0) + margen
    agua = agua36[y0:y1, x0:x1].astype(np.uint8)
    costo = 1.0 / (0.3 + np.minimum(cv2.distanceTransform(agua, cv2.DIST_L2, 5), 6.0))
    camino = []
    for (xa, ya), (xb, yb) in zip(guias, guias[1:]):
        filas, _ = route_through_array(costo, (ya - y0, xa - x0), (yb - y0, xb - x0), fully_connected=True, geometric=True)
        camino += [(x + x0, y + y0) for y, x in filas][1 if camino else 0:]
    return suavizar(np.array(camino, float), radio=15)


def indice_cercano(eje, punto):
    return int(np.argmin(np.hypot(*(eje - punto).T)))


def cercano(eje, punto):
    return eje[indice_cercano(eje, punto)]


def enlazar(enlace, ejes, empalme):
    """El enlace hasta su cauce, y los ejes con ese cauce recortado en el empalme (si no es un afluente)."""
    destino, extremo, punto = empalme
    eje = ejes[destino]
    k = indice_cercano(eje, punto)
    unido = np.vstack([eje[k], enlace] if extremo == "final" else [enlace, eje[k]])
    recortado = {"principio": eje[k:], "final": eje[:k + 1], "afluente": eje}[extremo]
    return unido, {**ejes, destino: recortado}


def marco_en_1936(calce, marco, n=40):
    """El marco del plano llevado al mosaico: el polígono de lo que el plano de 1772 cubre."""
    x0, y0, x1, y1 = marco
    esquinas = np.array([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], float)
    t = np.linspace(0, 1, n, endpoint=False)[:, None]
    borde = np.vstack([(1 - t) * a + t * b for a, b in zip(esquinas, np.roll(esquinas, -1, axis=0))])
    return Polygon(np.column_stack(calce.a_1936(borde[:, 0], borde[:, 1])))


def cruces_de_calles(tramos, lechos, puentes, metro):
    """Dónde un tramo de calle corta un lecho, y con qué respaldo: el puente que dibuja el plano o ninguno."""
    cruces = []
    for t in tramos:
        eje = LineString(t["puntos"])
        for cauce, lecho in lechos.items():
            corte = eje.intersection(lecho)
            for parte in getattr(corte, "geoms", [corte]):
                if parte.is_empty:
                    continue
                x, y = parte.interpolate(0.5, normalized=True).coords[0]
                puente = next((p["id"] for p in puentes if np.hypot(p["x"] - x, p["y"] - y) * metro <= CERCA_DE_PUENTE_M), None)
                cruces.append({"tramo": t["tramo"], "cauce": cauce, "x": round(x, 1), "y": round(y, 1),
                               "largo_m": round(parte.length * metro, 1), "puente": puente})
    return cruces


def unir(geometrias, simplificar_px=0.6):
    return unary_union(geometrias).simplify(simplificar_px)


def referencia(rgb, agua36, config, tramos, metro):
    """El contenido de 1772-cauces.json. Todo en px del mosaico de 1936; nada de esto escribe en disco."""
    calce = Calce.ajustar(config["gcps"], metro, config["suavizado"])
    al_mosaico = lambda p: np.column_stack(calce.a_1936(*np.array(p, float).T))
    agua = mascara_de_agua(rgb)
    cauces = []
    for ident, (nombre, clase, guias) in GUIAS.items():
        eje = al_mosaico(por_el_centro(agua, guias))
        cauces.append({"id": ident, "nombre": nombre, "clase": clase, "procedencia": "plano de 1772", "eje": eje})
    ejes = {c["id"]: c["eje"] for c in cauces}
    for ident, (nombre, clase, guias, empalme, motivo) in ENLACES.items():
        eje, ejes = enlazar(por_1936(agua36, guias), ejes, empalme)
        ejes[ident] = eje
        cauces.append({"id": ident, "nombre": nombre, "clase": clase, "procedencia": "inferido", "motivo": motivo})
    for ident, destino in DESEMBOCA.items():
        ejes[ident] = np.vstack([ejes[ident], cercano(ejes[destino], ejes[ident][-1])])
    cauces = [{**c, "eje": ejes[c["id"]]} for c in cauces]
    lechos = {c["id"]: franja(c["eje"], LECHO_M[c["clase"]], metro) for c in cauces}
    laguna = Polygon(al_mosaico(LAGUNA))
    puentes = []
    for k, (cauce, punto, lectura) in enumerate(PUENTES, 1):
        x, y = al_mosaico([punto])[0]
        puentes.append({"id": f"puente-1772-{k}", "cauce": cauce, "original": list(punto), "x": round(float(x), 1),
                        "y": round(float(y), 1), "lectura": lectura})
    zona = marco_en_1936(calce, config["marco"])
    zona = unary_union([zona, *map(Polygon, MISMO_RIO_EN_1936.values())]).intersection(box(0, 0, agua36.shape[1], SUR_DE_LA_CAJA))
    caja = caja_de(zona, lechos.values(), MARGEN_CAJA_M / metro, SUR_DE_LA_CAJA)
    todo = unir([*lechos.values(), laguna])
    simple = lambda e: [[round(x, 1), round(y, 1)] for x, y in LineString(e).simplify(0.6).coords]
    return {
        "alcance": "El agua de 1772 en el sitio (#977): el curso, del plano de 1772 calzado; el ancho, inferido. "
                   "Generado por tools/geo/cauces_1772.py; método y límites en docs/cauces-1772.md. Px del mosaico de 1936.",
        "fuente": "fuentes/mapas/1772-pares-agi-exato-mapa/ficha.json",
        "huella_calce": config["huella"],
        "residuos_m": config["residuos_m"],
        "metro": metro,
        "lecho_m": LECHO_M,
        "margen_orilla_m": MARGEN_ORILLA_M,
        "caja": caja,
        "zona": anillos(zona.simplify(1.0))[0][0],
        "cauces": [{**{k: v for k, v in c.items() if k != "eje"}, "lecho_m": LECHO_M[c["clase"]], "eje": simple(c["eje"])} for c in cauces],
        "laguna": [[round(x, 1), round(y, 1)] for x, y in laguna.exterior.coords[:-1]],
        "puentes": puentes,
        "cruces": cruces_de_calles([t for t in tramos if t["medible"]], lechos, puentes, metro),
        "lecho": anillos(todo),
        "reserva": anillos(unir([todo.buffer(MARGEN_ORILLA_M / metro, quad_segs=4)])),
        "agua_1936": anillos_de_mascara(agua36, caja, zona),
    }


def caja_de(zona, lechos, margen, sur):
    """La caja del agua, [x0, y0, x1, y1] en px: la zona y los lechos enteros con su margen; al sur, el límite fijo."""
    x0, y0, x1, _ = unary_union([zona, *lechos]).bounds
    return [max(0, int(x0 - margen)), max(0, int(y0 - margen)), int(x1 + margen), int(sur)]


def anillos_de_mascara(agua36, caja, zona):
    """El agua de 1936 que queda en la caja por fuera de la zona del plano de 1772: el fondo de siempre, en polígonos."""
    x0, y0, x1, y1 = caja
    recorte = agua36[y0:y1, x0:x1].astype(np.uint8)
    contornos, _ = cv2.findContours(recorte, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    # medio píxel de aire: findContours pasa por los centros
    piezas = [Polygon(c[:, 0, :] + [x0 + 0.5, y0 + 0.5]).buffer(0.5) for c in contornos if len(c) >= 4]
    fuera = unary_union(piezas).difference(zona).simplify(1.5)
    return [a for a in anillos(fuera) if Polygon(a[0]).area >= 40]


def escribir(ruta, datos):
    """Una línea por cauce, cruce y polígono: los diffs se leen."""
    lineas = []
    for k, v in datos.items():
        if isinstance(v, list) and v and isinstance(v[0], (dict, list)) and k not in ("laguna", "zona"):
            filas = ",\n".join("  " + json.dumps(f, ensure_ascii=False, separators=(",", ":")) for f in v)
            lineas.append(f" {json.dumps(k)}: [\n{filas}\n ]")
        else:
            lineas.append(f" {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}")
    ruta.write_text("{\n" + ",\n".join(lineas) + "\n}\n", encoding="utf-8")


def main():
    from PIL import Image
    Image.MAX_IMAGE_PIXELS = None
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--raiz", type=Path, default=Path("."))
    raiz = ap.parse_args().raiz
    ruta_calce = raiz / f"tools/geo/gcp/calce-{CARPETA}.json"
    config = json.loads(ruta_calce.read_text(encoding="utf-8"))
    calles = json.loads((raiz / "tools/geo/referencias/1772-calles-1936.json").read_text(encoding="utf-8"))
    config = {**config, "huella": huella_calce(config["gcps"], config["suavizado"])}
    metro = json.loads((raiz / "fuentes/derivados/1936/mosaico.json").read_text(encoding="utf-8"))["metro"]
    rgb = np.array(Image.open(raiz / f"fuentes/mapas/{CARPETA}/original.jpg").convert("RGB"))
    agua36 = np.array(Image.open(raiz / "fuentes/derivados/1936/segmentacion/mosaico/clases-costura.png")) == CLASE_AGUA
    datos = referencia(rgb, agua36, config, calles["tramos"], metro)
    salida = raiz / "tools/geo/referencias/1772-cauces.json"
    escribir(salida, datos)
    con = sum(1 for c in datos["cruces"] if c["puente"])
    print(f"{len(datos['cauces'])} cauces, {len(datos['lecho'])} cuerpos de agua, {len(datos['cruces'])} cruces de calle ({con} con puente dibujado) → {salida}")


if __name__ == "__main__":
    main()
