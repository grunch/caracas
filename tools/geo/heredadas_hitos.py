"""Las casas que una época hereda no entran en el recinto de un hito que nace después que ellas (#491; specs/13, R13).

Una casa generada en 1772 o en 1843 se hereda tal cual en las épocas siguientes. Si un hito nace después sobre parte
de su lote y el visor no la suprime (pisa menos de un cuarto de la zona del hito: src/hitos/suprimir.js), la casa
queda atravesada en el hito. Acá se le quita lo que cae en el recinto del hito (planta y reserva), como el recorte
de una casa con el límite de su manzana (manzanas_completas.recortar_y_arbolar): el trozo mayor sin patios
interiores, si mide al menos AREA_MINIMA_M2. Quién se recorta lo decide tools/heredadas-hitos-lib.mjs.

Lógica pura sobre JSON, sin efectos. La entrada no se modifica."""
import json
import sys
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

# Menos que esto en común no es una casa dentro del hito: es el borde de la planta sobre el de la casa, por la precisión
# de Float32 del pak. El mismo umbral que la puerta de #466 (AREA_MINIMA_M2 de tools/techos-bajo-hitos-lib.mjs): con
# el metro cuadrado de hitos_manzanas.ROCE_M2, que es el calce de una manzana, una casa de 5 m² heredada de 1843
# quedaba con 0,71 m² de techo dentro del Circo de Puente Nuevo en 1889 y la puerta la contaba.
ROCE_M2 = .01
AREA_MINIMA_M2 = 3  # como recortar_y_arbolar: un resto menor no es una casa
# Lo que del recorte queda más angosto que 2 × PUNTA_M (una punta metida en la rendija entre dos piezas del recinto)
# no es casa: el techo que levanta el visor (src/ciudad.js) une esa punta con el resto y cruza el hito. Cine Hollywood
# en 1946: una punta de 0,3 m de ancho dejaba 8,56 m² de techo dentro de la planta (#767).
PUNTA_M = .5
QUITA_M = .05  # la apertura que mueve el borde menos que esto no quitó una punta: es ruido de coma flotante


def _partes(g):
    if g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [p for q in getattr(g, 'geoms', []) for p in _partes(q)]


def _sin_repetidos(p, tolerancia=1e-6):
    """El polígono sin los vértices que repiten al anterior (a menos de `tolerancia` px): la apertura los deja donde
    estaba la punta."""
    vs = []
    for v in p.exterior.coords[:-1]:
        if not vs or abs(v[0]-vs[-1][0]) > tolerancia or abs(v[1]-vs[-1][1]) > tolerancia:
            vs.append(v)
    while len(vs) > 1 and abs(vs[0][0]-vs[-1][0]) <= tolerancia and abs(vs[0][1]-vs[-1][1]) <= tolerancia:
        vs.pop()
    return Polygon(vs)


def recortar(huella, recintos, metro):
    """{igual, huella}: la huella sin lo que cae en los recintos. `igual` si lo común es menor que ROCE_M2 (la huella
    vuelve tal cual); `huella` None si no queda un trozo útil. El anillo conserva el sentido de la huella."""
    m2 = metro*metro
    casa = Polygon(huella).buffer(0)
    recinto = unary_union([Polygon(r).buffer(0) for r in recintos])
    if casa.intersection(recinto).area*m2 < ROCE_M2:
        return {'igual': True, 'huella': huella}
    utiles = lambda g: [p for p in _partes(g) if p.area*m2 >= AREA_MINIMA_M2 and not p.interiors]
    enteros = utiles(casa.difference(recinto))
    if not enteros:
        return {'igual': False, 'huella': None}
    # la apertura se mide solo sobre lo que conserva el filtro de área: una astilla descartada con punta no cuenta
    # (CodeRabbit en #767)
    resto = unary_union(enteros)
    # apertura: se encoge y se vuelve a estirar con inglete (las esquinas rectas quedan), y nunca pasa del resto
    sin_puntas = resto.buffer(-PUNTA_M/metro, join_style=2).buffer(PUNTA_M/metro, join_style=2).intersection(resto)
    # si la apertura no quita nada, el resto tal cual: la apertura reescribe el anillo (vértices, punto de partida) y
    # el techo del visor sobre una huella cóncava depende de él (Teatro Ávila en 1946, #767)
    # (por distancia y no por área: la punta del Cine Hollywood es una aguja de área nula)
    quita = resto.hausdorff_distance(sin_puntas)*metro >= QUITA_M
    # una casa que entera es más angosta que la apertura (las de 1 m de 1843) no es una punta: se recorta sin abrir
    trozos = (quita and [_sin_repetidos(p) for p in utiles(sin_puntas)]) or enteros
    if not trozos:
        return {'igual': False, 'huella': None}
    trozo = orient(max(trozos, key=lambda p: p.area), sign=1 if Polygon(huella).exterior.is_ccw else -1)
    return {'igual': False, 'huella': [list(v) for v in trozo.exterior.coords[:-1]]}


def recortar_casas(casas, metro):
    """[{i, igual, huella}] de [{i, huella, recintos}]."""
    return [{'i': c['i'], **recortar(c['huella'], c['recintos'], metro)} for c in casas]


if __name__ == '__main__':
    entrada = json.load(sys.stdin)
    json.dump(recortar_casas(entrada['casas'], entrada['metro']), sys.stdout, separators=(',', ':'))
