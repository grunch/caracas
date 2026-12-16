"""Las líneas de tranvía eléctrico del plano de Razetti de 1911 (#274), leídas por color.

Uso: .venv/bin/python tools/geo/tranvias_1911.py
Lee el plano calzado (fuentes/derivados/1911/calzado.tif) y las manzanas de 1911 (el informe de retiro,
fuentes/derivados/retiro1911/manzanas-1911-informe.json). Escribe:
- en src/hitos/datos/tranvias-vias.js, el bloque `LECTURAS` (JSON): los ejes de las líneas, en píxeles del mosaico;
- en docs/tranvias-georreferencia.json, las claves «generado» (cifras de cada paso) y «cortes» (dónde el eje se corta
  porque el modelo de 1911 tiene una manzana donde el plano dibuja la línea). El resto del dossier queda como está.

La leyenda del plano dice «Tranvías Eléctricos» junto a una línea roja continua. Los pasos:
1. Máscara del rojo (R alto, G y B bajos). El rojo también rellena los edificios públicos: se quita lo grueso con una
   apertura de LADO_GRUESO px (la línea mide unos 10 px de ancho; un edificio, mucho más).
2. Se cierra la máscara, se adelgaza a un esqueleto y se descarta lo que no llega a COMPONENTE_MINIMA px de extensión.
3. El esqueleto se parte en ramas de nodo a nodo; se descartan las ramas que caen enteras en ZONAS_DE_DESCARTE
   (interiores de edificios rojos, revisados a ojo), las que corren enteras a menos de MEDIO_ANCHO_PX de un puente
   bajo una letra (PUENTES_BAJO_LETRA: el puente ya es la lectura de ese tramo, y lo de al lado es el borde de la
   letra) y los
   espolones de menos de ESPOLON_MAXIMO_M con una punta suelta.
4. Las ramas se simplifican (Douglas–Peucker, 1,5 px) y se agregan los PUENTES: los huecos donde la línea pasa bajo
   una letra o pegada a un edificio rojo, leídos a mano sobre el plano. Las puntas sueltas a menos de UNION_PX de otra
   se unen, sin repetir un tramo que ya existe; las líneas repetidas (también las invertidas) se quitan.
5. Despeje (specs/13): la línea va por la calle, pero el calce del plano (residuo medio de 6,9 m) y las manzanas de
   1911, heredadas de planos anteriores, no siempre dejan la calle donde la dibuja Razetti. El vértice que cae dentro
   de una manzana, o a menos de HOLGURA_M de su borde, se corre al borde más HOLGURA_M si está a menos de
   MAXIMO_DENTRO_M; si está más adentro, el eje se corta ahí. Un corte de menos de CORTE_MINIMO_M no se hace: el eje
   queda como se leyó y lo que pisa se mide.
"""
import json
import math
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CALZADO = RAIZ / 'fuentes/derivados/1911/calzado.tif'
INFORME = RAIZ / 'fuentes/derivados/retiro1911/manzanas-1911-informe.json'
VIAS_JS = RAIZ / 'src/hitos/datos/tranvias-vias.js'
DOSSIER = RAIZ / 'docs/tranvias-georreferencia.json'

METRO = 0.5  # metros por píxel del mosaico de 1936
LADO_GRUESO = 19  # px: la apertura que separa los edificios rojos de la línea (de unos 10 px)
CIERRE = 9  # px: el cierre que junta la línea cortada por un trazo negro
FILA_MAXIMA = 8500  # px del calzado: de ahí abajo están las tablas rojas de la leyenda
COMPONENTE_MINIMA = 150  # px de extensión: lo más chico es una letra o un borde de edificio
ESPOLON_MAXIMO_M = 12
EPS_PX = 1.5
MEDIO_ANCHO_PX = 5  # la mitad de la línea roja (unos 10 px): una rama tan cerca de un puente es la misma línea
UNION_PX = 45
HOLGURA_M = 1.25  # el medio ancho del lecho (0,75 m, src/hitos/datos/tranvias.js) y medio metro más
MAXIMO_DENTRO_M = 8
CORTE_MINIMO_M = 15
PASO_PX = 3

# interiores de edificios rojos que el esqueleto confunde con línea (cajas en px del mosaico, revisadas a ojo)
ZONAS_DE_DESCARTE = [
    [8760, 6450, 8910, 6590],  # los edificios 6, 9, 15, 19 y 22 de la leyenda, frente a Mijares y Carmelitas
    [8515, 7172, 8580, 7210],  # el edificio 24, al sur del Capitolio
    # el edificio de la Estación del F.C. (Central): su relleno rojo es el componente de x 13279–13385, y 7693–7742
    # (#274; la caja anterior, 13285–13325 por 7705–7749,5, dejaba fuera ramas que hacían un nodo de tres ramales).
    # La línea llega por el sur y no cae entera en la caja
    [13277, 7691, 13387, 7749.5],
]
# huecos de la línea leídos a mano sobre el plano calzado (px del mosaico)
BAJO_LA_O = [[7521, 4528], [7600, 4545], [7713, 4566]]  # La Pastora: la línea pasa bajo la «O» de LA PASTORA
BAJO_LA_R = [[9311, 7011], [9365, 7024]]  # bajo la «R» de CATEDRAL
PUENTES = [
    BAJO_LA_O,
    [[8584, 6879], [8590, 6857], [8607, 6848], [8660, 6848], [8730, 6860], [8800, 6874], [8842, 6885], [8893, 6900]],  # Monjas, junto al Capitolio
    [[8860, 6900], [8850, 6888]],  # la llegada de la calle Sur 2 a la de Monjas
    BAJO_LA_R,
    [[9556, 7090], [9549, 7150], [9543, 7208]],  # Chorro, pegada al edificio 43
]
# los puentes donde la línea pasa bajo una letra: el esqueleto rodea la letra y deja ramas junto al puente que repiten la
# línea (#274: bajo la «R», un nodo de tres ramales falso). En los otros, las ramas de al lado son la línea misma
# (Monjas, Chorro) y se quedan
PUENTES_BAJO_LETRA = [BAJO_LA_O, BAJO_LA_R]
DESPLAZAMIENTO_1911 = (1900, 2353)  # el recorte del calzado en el mosaico (fuentes/derivados/1911/calzado.json)


def largo_px(linea):
    return sum(math.dist(a, b) for a, b in zip(linea, linea[1:]))


def douglas_peucker(puntos, eps):
    """La polilínea simplificada: ningún punto quitado queda a más de `eps` de la nueva."""
    if len(puntos) < 3:
        return [tuple(p) for p in puntos]
    (ax, ay), (bx, by) = puntos[0], puntos[-1]
    dx, dy = bx - ax, by - ay
    n = math.hypot(dx, dy)
    dist = [abs(dx * (y - ay) - dy * (x - ax)) / n if n else math.hypot(x - ax, y - ay) for x, y in puntos]
    i = max(range(len(dist)), key=dist.__getitem__)
    if dist[i] <= eps:
        return [tuple(puntos[0]), tuple(puntos[-1])]
    return douglas_peucker(puntos[:i + 1], eps)[:-1] + douglas_peucker(puntos[i:], eps)


VECINOS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def ramas_de_esqueleto(pixeles):
    """Las ramas de un esqueleto (conjunto de (fila, columna)), de nodo a nodo: cada una, lista de (fila, columna).
    Un nodo es un píxel con un vecino (punta) o con tres o más (cruce). Un anillo sin nodos no se devuelve."""
    pixeles = set(pixeles)
    vec = {p: [(p[0] + a, p[1] + b) for a, b in VECINOS if (p[0] + a, p[1] + b) in pixeles] for p in pixeles}
    es_nodo = {p: len(v) != 2 for p, v in vec.items()}
    vistos, ramas = set(), []
    for p in sorted(pixeles):
        if not es_nodo[p]:
            continue
        for q in vec[p]:
            if (p, q) in vistos:
                continue
            camino, previo, actual = [p, q], p, q
            vistos.add((p, q))
            while not es_nodo[actual]:
                sig = [r for r in vec[actual] if r != previo]
                if not sig:
                    break
                previo, actual = actual, sig[0]
                camino.append(actual)
            vistos.add((actual, previo))
            ramas.append(camino)
    return ramas


def dentro_de(caja, linea):
    x0, y0, x1, y1 = caja
    return all(x0 <= x <= x1 and y0 <= y <= y1 for x, y in linea)


def _a_tramo(p, a, b):
    """La distancia de p al tramo a–b."""
    (x, y), (ax, ay), (bx, by) = p, a, b
    largo2 = (bx - ax) ** 2 + (by - ay) ** 2
    t = max(0.0, min(1.0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / largo2)) if largo2 else 0.0
    return math.dist(p, (ax + (bx - ax) * t, ay + (by - ay) * t))


def junto_a(linea, puente, medio_ancho=MEDIO_ANCHO_PX):
    """Si la línea corre entera a menos de `medio_ancho` px del puente (cada vértice, cerca de alguno de sus tramos)."""
    return all(min(_a_tramo(p, a, b) for a, b in zip(puente, puente[1:])) <= medio_ancho for p in linea)


def descartar(lineas, zonas=ZONAS_DE_DESCARTE, espolon_px=ESPOLON_MAXIMO_M / METRO, tolerancia=3, puentes=()):
    """Quita las líneas que caen enteras en una zona de descarte, las que repiten un puente (corren enteras a su lado)
    y los espolones: líneas cortas con una punta suelta y la otra en un cruce (tres o más puntas a menos de
    `tolerancia` px)."""
    lineas = [l for l in lineas if not any(dentro_de(z, l) for z in zonas) and not any(junto_a(l, p) for p in puentes)]
    puntas = [p for l in lineas for p in (l[0], l[-1])]
    grado = lambda p: sum(1 for q in puntas if math.dist(p, q) <= tolerancia)
    return [l for l in lineas if not (largo_px(l) < espolon_px and sorted((grado(l[0]), grado(l[-1]))) [0] == 1 and max(grado(l[0]), grado(l[-1])) >= 3)]


def _punto(p):
    return tuple(float(c) for c in p)


def _tramo(p, q):
    """La clave de un tramo sin sentido: el mismo par de puntos en cualquier orden."""
    return frozenset((_punto(p), _punto(q)))


def unir_puntas(lineas, maximo=UNION_PX):
    """Une cada punta con la punta más cercana de otra línea si están a menos de `maximo` px (y a más de cero).
    No repite un puente: si esas dos puntas ya son los extremos de una línea, o ya se unieron desde otra rama que
    llega al mismo punto, no se agrega otro."""
    puntas = [(i, l[k]) for i, l in enumerate(lineas) for k in (0, -1)]
    hechos = {_tramo(l[0], l[-1]) for l in lineas}
    extra = []
    for i, p in puntas:
        cand = [(math.dist(p, q), q) for j, q in puntas if j != i and 0 < math.dist(p, q) < maximo]
        if not cand:
            continue
        _, q = min(cand)
        if _tramo(p, q) not in hechos:
            hechos.add(_tramo(p, q))
            extra.append([tuple(p), tuple(q)])
    return lineas + extra


def sin_duplicados(lineas):
    """Las líneas sin repetir: una línea y la misma recorrida al revés cuentan como una. Conserva la primera."""
    vistas, salida = set(), []
    for linea in lineas:
        ida = tuple(_punto(p) for p in linea)
        clave = min(ida, ida[::-1])
        if clave not in vistas:
            vistas.add(clave)
            salida.append(linea)
    return salida


def densificar(linea, paso=PASO_PX):
    salida = [tuple(linea[0])]
    for a, b in zip(linea, linea[1:]):
        n = max(1, int(math.dist(a, b) / paso))
        salida += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(1, n + 1)]
    return salida


def despejar(lineas, manzanas, holgura_m=HOLGURA_M, maximo_m=MAXIMO_DENTRO_M, corte_minimo_m=CORTE_MINIMO_M):
    """Saca los ejes de las manzanas (polígonos shapely en px). Devuelve (líneas, cortes, corridos): los cortes son
    [desde, hasta, metros]; corridos, cuántos vértices densificados se movieron."""
    from shapely.geometry import LineString, Point
    from shapely.ops import nearest_points, unary_union
    union = unary_union(manzanas)
    borde = union.boundary
    holgura, maximo = holgura_m / METRO, maximo_m / METRO

    def accion(p):
        punto = Point(p)
        adentro, d = union.contains(punto), borde.distance(punto)
        if not adentro and d >= holgura:
            return p
        if adentro and d > maximo:
            return None
        q = nearest_points(borde, punto)[0]
        vx, vy = p[0] - q.x, p[1] - q.y
        n = math.hypot(vx, vy) or 1
        signo = -1 if adentro else 1
        nuevo = (q.x + signo * vx / n * holgura, q.y + signo * vy / n * holgura)
        if union.contains(Point(nuevo)) or borde.distance(Point(nuevo)) < holgura * 0.9:
            return None  # una calle más angosta que el lecho: no hay dónde ponerlo
        return nuevo

    salida, cortes, corridos = [], [], 0
    for linea in lineas:
        d = densificar(linea)
        a = [accion(p) for p in d]
        i = 0
        while i < len(a):
            if a[i] is not None:
                i += 1
                continue
            j = i
            while j < len(a) and a[j] is None:
                j += 1
            metros = (j - i) * PASO_PX * METRO
            if metros < corte_minimo_m:
                a[i:j] = d[i:j]
            else:
                cortes.append([[round(c) for c in d[i]], [round(c) for c in d[j - 1]], round(metros)])
            i = j
        corridos += sum(1 for p, q in zip(d, a) if q is not None and q != p)
        tramo = []
        for q in a + [None]:
            if q is not None:
                tramo.append(q)
                continue
            if len(tramo) > 1:
                s = LineString(tramo).simplify(1.0)
                if s.length * METRO >= 6:
                    salida.append([[round(x), round(y)] for x, y in s.coords])
            tramo = []
    return salida, cortes, corridos


def leer_plano():
    """Las ramas del esqueleto de la línea roja, en px del mosaico."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage as ndi
    from skimage.morphology import skeletonize
    Image.MAX_IMAGE_PIXELS = None
    a = np.asarray(Image.open(CALZADO).convert('RGB')).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    rojo = (r > 140) & (r - g > 60) & (r - b > 45) & (g < 140)
    del a, r, g, b
    grueso = ndi.binary_dilation(ndi.binary_opening(rojo, structure=np.ones((LADO_GRUESO, LADO_GRUESO), bool)))
    linea = rojo & ~grueso
    linea[FILA_MAXIMA:, :] = False
    linea = ndi.binary_closing(linea, structure=np.ones((CIERRE, CIERRE), bool))
    esqueleto = skeletonize(linea)
    lab, n = ndi.label(esqueleto, structure=np.ones((3, 3)))
    seguir = np.zeros(n + 1, bool)
    for i, sl in enumerate(ndi.find_objects(lab)):
        seguir[i + 1] = max(sl[0].stop - sl[0].start, sl[1].stop - sl[1].start) >= COMPONENTE_MINIMA
    esqueleto = seguir[lab]
    ox, oy = DESPLAZAMIENTO_1911
    ramas = ramas_de_esqueleto(zip(*np.nonzero(esqueleto)))
    return [[(c + ox, f + oy) for f, c in douglas_peucker(rama, EPS_PX)] for rama in ramas if len(rama) >= 12]


def manzanas_1911():
    from shapely.geometry import Polygon
    informe = json.loads(INFORME.read_text())
    return [Polygon(m.get('limite') or m['poligono']).buffer(0) for m in informe['manzanas']]


def escribir_lecturas(lineas):
    texto = VIAS_JS.read_text()
    bloque = '{\n  "1911": [\n' + ',\n'.join('    ' + json.dumps(l, separators=(',', ':')) for l in lineas) + '\n  ]\n}'
    nuevo, n = re.subn(r'const LECTURAS = \{.*?\} // fin de las lecturas', lambda _: f'const LECTURAS = {bloque} // fin de las lecturas', texto, flags=re.S)
    if n != 1:
        raise ValueError('no encuentro el bloque LECTURAS en tranvias-vias.js')
    VIAS_JS.write_text(nuevo)


def main():
    from shapely.geometry import LineString
    from shapely.ops import unary_union
    ramas = leer_plano()
    limpias = descartar(ramas, puentes=PUENTES_BAJO_LETRA)
    unidas = sin_duplicados(unir_puntas(limpias + [[tuple(p) for p in puente] for puente in PUENTES]))
    manzanas = manzanas_1911()
    lineas, cortes, corridos = despejar(unidas, manzanas)
    lineas = sin_duplicados(lineas)  # dos tramos distintos pueden quedar iguales al correrlos y redondearlos
    union = unary_union(manzanas)
    eje = unary_union([LineString(l) for l in lineas])
    medio = HOLGURA_M - 0.5
    generado = {
        'ramasDelEsqueleto': len(ramas), 'ramasDescartadas': len(ramas) - len(limpias), 'puentes': len(PUENTES),
        'largoLeidoM': round(sum(largo_px(l) for l in unidas) * METRO),
        'verticesCorridos': corridos, 'cortes': len(cortes), 'cortadoM': sum(c[2] for c in cortes),
        'lineas': len(lineas), 'vertices': sum(len(l) for l in lineas), 'largoM': round(eje.length * METRO),
        'ejeDentroDeManzanasM': round(eje.intersection(union).length * METRO),
        'lechoPisaManzanasM2': round(eje.buffer(medio / METRO, cap_style='flat').intersection(union).area * METRO ** 2),
    }
    escribir_lecturas(lineas)
    dossier = json.loads(DOSSIER.read_text()) if DOSSIER.exists() else {}
    dossier['generado'] = generado
    dossier['cortes'] = cortes
    DOSSIER.write_text(json.dumps(dossier, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(generado, ensure_ascii=False))


if __name__ == '__main__':
    main()
