"""Los frentes de 1936: la cuadra que el plano de 1936 dibuja edificada hasta la fachada, delante de una manzana
heredada que se quedó atrás (#269, paso 3 de `docs/vialidad-1936-ejes.md`).

Las manzanas heredadas (`U1772-…`, `V1772-…`, `U1843-…`, `M1889-…`, `M4-…`) llegan a 1936 con la forma que les
dio su plano. Donde el plano de 1936 dibuja la fachada más adelante, la envolvente de sus casas (la referencia
`M5-…` de la cara, `manzanas_modernas.referencias`) cubre casi toda la heredada y `seleccionar_ampliacion` la da
por heredada entera: entre la heredada y la calle quedaba una franja sin manzana, y la calle del sitio salía de 6 a
20 m más ancha que la del plano (la Urdaneta, la Fuerzas Armadas, la Baralt).

Lo que esa referencia deja fuera de toda manzana se vuelve una manzana del plano (`<referencia>-F<k>`), con sus
casas, si:

- está sobre lo que el plano de 1936 dibuja edificado (casa, patio o edificio: `edificado_de`), fuera de la franja
  que se reconstruyó al coser sus dos hojas, donde el plano no dice nada;
- toca lo ya ocupado (la heredada) y llega a la calle: queda a menos de `HASTA_EL_EJE_M` + `TOLERANCIA_M` de un eje
  de 1936, que es hasta donde llegan las casas del plano tras la reserva de `vectorizar.py` y la envolvente de una
  cara. Nunca entra en el núcleo de calzada (`NUCLEO_M` a cada lado del eje). Se mide contra los ejes y no contra las caras porque buena parte de la
  red de 1936 no cierra caras (la Urdaneta frente a Santa Bárbara): ahí la envolvente es la de las casas contiguas;
- tiene al menos `FONDO_MINIMO_M` de fondo medio: menos es el calce del plano viejo, no una fila de casas.

Y es una franja de fachada sobre la calle, no un relleno (revisión del dueño en #559): llega desde el eje hasta la
fachada de la heredada (la mediana de la distancia de su borde al eje) y nunca más hondo que `FONDO_MAXIMO_M`
desde la reserva; es más larga que honda, regular (sus lotes sobre la calle la cubren en `FORMA_MINIMA`) y de `AREA_MAXIMA_M2` como mucho. Lo
edificado entre dos heredadas, o detrás de la franja, queda fuera. Se reparte en lotes de `LOTE_M` de frente, una
casa por lote (`casasDeFila`), y la casa de la heredada que mira al frente y entra en él se recorta hasta donde
termina la franja, o se retira si no le queda fondo (`casas_tras_frentes`, decisión del dueño en #574):
si no, quedan dos filas pegadas.

No se pega a la heredada con la calle de 6 m que separa la expansión del tejido viejo: el plano dibuja ahí casas,
no calle. Lógica pura sobre geometrías; la entrada no se modifica."""
import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import nearest_points, unary_union
from shapely.strtree import STRtree

from manzanas_completas import anillo, partes

CLASES_EDIFICADAS = (2, 3, 4)  # tools/geo/segmentar_clases.py: PATIO, EDIFICADO, EDIFICIO_PUBLICO
HASTA_EL_EJE_M = 3.5            # la reserva de vectorizar.py (±3,5 m) y el retiro de cara (3 m): hasta ahí llega el plano
TOLERANCIA_M = 1                # holgura para «toca la heredada» y «llega a la calle»
FONDO_MINIMO_M = 4              # fondo medio de un frente: menos es el calce (la medida vale ±1 m)
AREA_MINIMA_M2 = 25
NUCLEO_M = 2                    # tools/solar-hitos.mjs, NUCLEO_DE_CALZADA_M / 2: la calzada que ninguna calle deja de tener
# Medidos en el plano de 1936 (ciudad-1936.json, las 10 851 casas a menos de 5 m de un eje y a menos de 1,5 km de
# la plaza): fondo desde la fachada p25 14,5 m, p50 24,4 m; frente sobre la calle p25 11,4 m, p50 12,1 m, p75 13 m.
FONDO_MAXIMO_M = 24             # el fondo de una casa del plano (la mediana): una fila, no la cuadra
LOTE_M = 12                     # el frente de una casa del plano (la mediana)
AREA_MAXIMA_M2 = 5000           # decisión del dueño en #559: más es un relleno, no una franja
LLENO_MINIMO = .6               # lo que la franja llena del rectángulo de un lote: menos es una esquina, no una casa
FORMA_MINIMA = .7               # lo que sus lotes cubren de la franja: menos es una pieza irregular
# La fila vieja: las casas heredadas que miran a un frente tienen la fachada a 0–3 m de él o, con el antejardín de
# su manzana, a 6–11 m (las 864 que miran a uno a menos de 20 m, en la regeneración de #559); más adentro es otra fila.
FILA_M = 12
# La casa vieja que entra en la franja se recorta hasta su borde más esta holgura: el alero más largo de una casa
# (src/alas.js: 0,5 + 0,3 m), para que el de su fachada nueva no se meta en la casa del frente (specs/13, R2 y R3).
HOLGURA_M = .8
ABERTURA_M = 1                  # las astillas de menos de 2 m de ancho entre la heredada y la casa no cuentan
REJILLA = 1e-6                  # px: la rejilla con que se repite una diferencia que GEOS dio inválida (lotes_de)


def edificado_de(clases, costura):
    """La función que da, de una geometría en píxeles del mosaico, la parte que el plano dibuja edificada (los
    píxeles de CLASES_EDIFICADAS fuera de la costura), como polígono de cuadrados de píxel."""
    alto, ancho = clases.shape

    def leer(g):
        x0, y0, x1, y1 = g.bounds
        x0, y0 = max(int(np.floor(x0)), 0), max(int(np.floor(y0)), 0)
        x1, y1 = min(int(np.ceil(x1)), ancho), min(int(np.ceil(y1)), alto)
        if x1 <= x0 or y1 <= y0:
            return Polygon()
        dentro = np.isin(clases[y0:y1, x0:x1], CLASES_EDIFICADAS) & (costura[y0:y1, x0:x1] == 0)
        cajas = []
        for fila, valores in enumerate(dentro):
            cambios = np.flatnonzero(np.diff(np.concatenate(([0], valores.astype(np.int8), [0]))))
            cajas.extend(box(x0 + a, y0 + fila, x0 + b, y0 + fila + 1) for a, b in zip(cambios[::2], cambios[1::2]))
        return unary_union(cajas).intersection(g) if cajas else Polygon()

    return leer


def fondo_medio(p):
    """Área sobre el lado mayor del rectángulo mínimo: el fondo medio de una franja (en píxeles)."""
    lados = list(p.minimum_rotated_rectangle.exterior.coords)
    largo = max(((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** .5 for a, b in zip(lados, lados[1:]))
    return p.area / max(largo, 1e-9)


def frentes(refs, ocupados, nuevas, ejes, edificado, hitos, epoca, metro):
    """Las manzanas de los frentes de 1936, con la forma de las de `seleccionar_ampliacion` (antes del retiro).

    `refs`: las referencias que la ampliación dio por heredadas; `ocupados`: lo que ya es manzana o suelo ocupado
    (las heredadas, sus solares); `nuevas`: lo que la ampliación de la época ya levantó; `ejes`: las líneas de los
    tramos de 1936; `edificado(g)`: la parte de g que el plano dibuja edificada (`edificado_de`)."""
    if not refs or not ejes:
        return []
    m2, tol = metro * metro, TOLERANCIA_M / metro
    tomados = [g for g in (*ocupados, *nuevas) if not g.is_empty]
    indice_tomados = STRtree(tomados) if tomados else None
    indice_ejes, alcance = STRtree(ejes), (HASTA_EL_EJE_M + TOLERANCIA_M) / metro
    reservas = [(h['id'], Polygon(p).buffer(0)) for h in hitos
                if h.get('nace', 0) <= epoca and (not h.get('muere') or h['muere'] > epoca)
                for p in (h.get('suprime') or h.get('planta', []))]
    salida, emitidos = [], []
    for r in refs:
        p = Polygon(r['poligono'], r.get('huecos', [])).buffer(0)
        cerca_ejes = [ejes[int(j)] for j in indice_ejes.query(p.buffer(alcance))]
        if p.is_empty or not cerca_ejes:
            continue  # lejos de toda calle de 1936 no hay frente
        calle = unary_union(cerca_ejes)
        nucleo = unary_union([e.buffer(NUCLEO_M / metro, cap_style='flat') for e in cerca_ejes])
        cerca = [tomados[int(j)] for j in indice_tomados.query(p.buffer(tol))] if indice_tomados is not None else []
        heredado = unary_union(cerca) if cerca else Polygon()
        # los frentes ya emitidos también ocupan (una envolvente suelta puede pisar la de una cara, Codex en #559),
        # pero el frente tiene que tocar lo que ya era manzana, no otro frente
        vecinos = [g for g in emitidos if g.intersects(p.buffer(tol))]
        tomado = unary_union([heredado, *vecinos]) if vecinos else heredado
        resto = p.difference(tomado).difference(nucleo)
        if resto.is_empty or heredado.is_empty:
            continue
        resto = resto.intersection(edificado(resto))
        abierto = ABERTURA_M / metro
        resto = resto.buffer(-abierto, join_style=2).buffer(abierto, join_style=2).intersection(p).difference(tomado).difference(nucleo)
        n = 0
        for pieza in partes(resto):
            if pieza.distance(heredado) > tol or pieza.distance(calle) > alcance:
                continue
            # la franja: del eje a la fachada de la heredada que tiene detrás, nunca más honda que una casa del plano
            hasta = fachada(pieza, heredado, calle, metro)
            if hasta is None:
                continue  # ninguna heredada detrás: lo edificado entre dos heredadas no es un frente
            banda = calle.buffer(min(hasta, HASTA_EL_EJE_M + FONDO_MAXIMO_M) / metro)
            for q in partes(pieza.intersection(banda)):
                lotes = lotes_de(q, cerca_ejes, metro)
                if not es_franja(q, lotes, metro):
                    continue
                rect = q.minimum_rotated_rectangle
                puntos = anillo(q) if len(q.exterior.coords) == 5 and q.equals(q.convex_hull) else anillo(rect)
                if sum((puntos[1][i] - puntos[0][i]) ** 2 for i in (0, 1)) < sum((puntos[2][i] - puntos[1][i]) ** 2 for i in (0, 1)):
                    puntos = puntos[1:] + puntos[:1]
                salida.append({'id': f"{r['id']}-F{n}", 'referencia': r['id'], 'poligono': puntos, 'limite': anillo(q),
                               'huecos': [[list(v) for v in h.coords[:-1]] for h in q.interiors], 'areaM2': q.area * m2,
                               'lotes': lotes,
                               'procedencia': f'frente del plano de 1936 delante de la manzana heredada (época {epoca})',
                               'reservas': [{'id': nombre, 'poligono': anillo(h)} for nombre, h in reservas if h.intersects(q)]})
                emitidos.append(q)
                n += 1
    return salida


def fachada(pieza, heredado, calle, metro):
    """La distancia (m) del eje a la fachada de la heredada que queda detrás de la pieza: la mediana de la de los
    puntos de su borde (cada metro) desde los que se sale a la calle cruzando la pieza. None si no hay ninguno."""
    cerca = heredado.boundary.intersection(pieza.buffer(TOLERANCIA_M / metro))
    lineas = [g for g in getattr(cerca, 'geoms', [cerca]) if g.length > 0]
    distancias = []
    for l in lineas:
        for t in np.arange(0, l.length + 1e-9, 1 / metro):
            v = l.interpolate(t)
            c = calle.interpolate(calle.project(v)) if calle.geom_type == 'LineString' else nearest_points(calle, v)[0]
            d = v.distance(c)
            if d == 0:
                continue
            sonda = Point(v.x + (c.x - v.x) / d * TOLERANCIA_M / metro, v.y + (c.y - v.y) / d * TOLERANCIA_M / metro)
            if pieza.contains(sonda):
                distancias.append(d)
    return float(np.percentile(distancias, 50)) * metro if distancias else None


def es_franja(q, lotes, metro):
    """Si q es una franja de fachada: con área y fondo de una fila de casas, más larga (por la calle) que honda, de no
    más de AREA_MAXIMA_M2 y regular: sus lotes sobre la calle cubren al menos FORMA_MINIMA de ella."""
    if q.is_empty or q.geom_type != 'Polygon' or not lotes:
        return False
    area = q.area * metro * metro
    largo = sum(np.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) for l in lotes) * metro
    fondo = area / largo
    if area < AREA_MINIMA_M2 or area > AREA_MAXIMA_M2 or fondo < FONDO_MINIMO_M or largo < fondo:
        return False
    return unary_union([Polygon(l) for l in lotes]).intersection(q).area >= FORMA_MINIMA * q.area


def _fondo_lleno(tramo, p0, u, nv, a, b, d0, d1, metro):
    """El fondo más hondo (≤ d1, de medio en medio metro) con el que el rectángulo del lote, desde la fachada d0, queda
    lleno de `tramo` al menos en LLENO_MINIMO, o None si no llega a FONDO_MINIMO_M."""
    paso, minimo = .5 / metro, d0 + FONDO_MINIMO_M / metro
    fondos = list(np.arange(d1 - paso, minimo - 1e-9, -paso))
    if not fondos or fondos[-1] > minimo + 1e-9:
        fondos.append(minimo)  # el último intento es siempre el fondo mínimo, aunque los pasos no caigan en él
    for d in fondos:
        rect = Polygon([p0 + u * a + nv * d0, p0 + u * b + nv * d0, p0 + u * b + nv * d, p0 + u * a + nv * d])
        if tramo.intersection(rect).area >= LLENO_MINIMO * rect.area:
            return float(d)
    return None


def lotes_de(q, ejes, metro):
    """Los lotes de la franja q, de unos LOTE_M de frente, a lo largo del eje que tiene delante (también en una calle
    que dobla): cada uno es el rectángulo de lo que q tiene entre dos perpendiculares al eje, con la fachada (el lado
    del eje) como primer lado. El que q no llena en LLENO_MINIMO (a caballo de la pierna de una L) se acorta de fondo
    hasta que la llene; los que ni así, de menos de la mitad de un lote o de menos de FONDO_MINIMO_M de fondo (ahí no
    cabe una casa), no cuentan."""
    import shapely
    hasta = (HASTA_EL_EJE_M + TOLERANCIA_M + 1) / metro
    cerca = [e for e, d in zip(ejes, shapely.distance(np.array(ejes, dtype=object), q)) if d <= hasta]
    paso, largo_max = LOTE_M / metro, (HASTA_EL_EJE_M + FONDO_MAXIMO_M + TOLERANCIA_M) / metro
    # el eje, cerca de q, en tramos rectos (simplificado a medio metro); manda el que q tiene delante más largo
    rectos = []
    for e in cerca:
        for parte in getattr(e.intersection(q.buffer(hasta)), 'geoms', [e.intersection(q.buffer(hasta))]):
            if parte.geom_type != 'LineString' or parte.length == 0:
                continue
            c = parte.simplify(.5 / metro).coords
            rectos.extend(LineString([c[i], c[i + 1]]) for i in range(len(c) - 1))
    def alcance(e):
        t = [e.project(Point(v)) for v in q.exterior.coords]
        return max(min(t), 0), min(max(t), e.length)
    rectos.sort(key=lambda e: -(alcance(e)[1] - alcance(e)[0]))
    salida, usado = [], Polygon()
    for e in rectos:
        t0, t1 = alcance(e)
        n = max(1, round((t1 - t0) / paso))
        for k in range(n):
            s0, s1 = t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n
            p0, p1 = np.array(e.interpolate(s0).coords[0]), np.array(e.interpolate(s1).coords[0])
            if np.linalg.norm(p1 - p0) < 1e-9:
                continue
            u = (p1 - p0) / np.linalg.norm(p1 - p0)
            for lado in (1, -1):
                nv = np.array([-u[1], u[0]]) * lado
                franja = Polygon([p0, p1, p1 + nv * largo_max, p0 + nv * largo_max]).intersection(q)
                tramo = franja.difference(usado)
                if not tramo.is_valid:
                    # con un lado casi igual al del lote vecino, GEOS puede dar un polígono inválido (un hueco fuera
                    # del contorno, de área negativa) y el lote se perdía: se repite sobre una rejilla fija (#269)
                    tramo = shapely.difference(franja, usado, grid_size=REJILLA)
                if tramo.area < 1e-9:
                    continue
                xy = np.array([c for g in partes(tramo) for c in g.exterior.coords]) - p0
                a, b = (xy @ u).min(), (xy @ u).max()
                d0, d1 = (xy @ nv).min(), (xy @ nv).max()
                # el rectángulo de un tramo quebrado puede volver a pisar un lote ya puesto: se acorta por ese lado
                pisado = Polygon([p0 + u * a + nv * d0, p0 + u * b + nv * d0, p0 + u * b + nv * d1, p0 + u * a + nv * d1]).intersection(usado)
                # solo lo que de verdad pisa: el lado que comparte con el lote vecino sale como un trozo de área nula,
                # y sus puntos tiraban el recorte hacia el lado equivocado (M5-07586-07513-F1, #269)
                pisados = [g for g in partes(pisado) if g.area > 1e-9]
                if pisados:
                    t = np.array([c for g in pisados for c in g.exterior.coords]) - p0
                    ts = t @ u
                    if ts.mean() < (a + b) / 2:
                        a = max(a, ts.max())
                    else:
                        b = min(b, ts.min())
                    if b <= a:
                        continue
                lote = [p0 + u * a + nv * d0, p0 + u * b + nv * d0, p0 + u * b + nv * d1, p0 + u * a + nv * d1]
                if Polygon(lote).intersection(usado).area > 1e-6:
                    continue
                if (b - a) * metro < LOTE_M / 2 or (d1 - d0) * metro < FONDO_MINIMO_M:
                    continue
                if tramo.intersection(Polygon(lote)).area < LLENO_MINIMO * Polygon(lote).area:
                    # a caballo del borde de la pierna de una L, el rectángulo llega hasta el fondo de la pierna: el
                    # lote es el de la fila sobre la calle, tan hondo como la franja lo llene (#775, Candilito)
                    d1 = _fondo_lleno(tramo, p0, u, nv, a, b, d0, d1, metro)
                    if d1 is None:
                        continue
                    lote = [p0 + u * a + nv * d0, p0 + u * b + nv * d0, p0 + u * b + nv * d1, p0 + u * a + nv * d1]
                salida.append([[float(c) for c in v] for v in lote])
                usado = usado.union(Polygon(lote))
    return salida


def casas_tras_frentes(datos, frentes_, epoca, metro, ejes=()):
    """La fila vieja de las heredadas detrás de los frentes (decisión del dueño en #574): por cada casa heredada (las
    que `integrarManzanasEpoca` copiaría) que mira a un frente (el rayo de la mitad de su fachada hacia la calle lo
    cruza a menos de FILA_M sin cruzar antes un eje de `ejes`) y entra en él más HOLGURA_M, {i, huella, lote}: la
    casa recortada hasta donde termina la franja más la holgura, con su lote (la fachada nueva como primer lado,
    mirando a la franja), o huella y lote en None si no le queda FONDO_MINIMO_M. La que no entra no se toca."""
    return sorted((c for casas in casas_por_frente(datos, frentes_, epoca, metro, ejes).values() for c in casas),
                  key=lambda c: c['i'])


def casas_por_frente(datos, frentes_, epoca, metro, ejes=()):
    """{k: casas} de `casas_tras_frentes`, por el frente k al que mira cada casa (el más cercano que cruza su rayo)."""
    if not frentes_:
        return {}
    indice = STRtree(frentes_)
    ejes = list(ejes)
    indice_ejes = STRtree(ejes) if ejes else None
    marcos = {int(m[0]): m for m in datos.get('marcos', [])}
    paletas = datos.get('paletas') or [0] * len(datos['vida'])
    holgura = HOLGURA_M / metro
    salida = {}
    for i, (n, f) in enumerate(datos['vida']):
        if not (paletas[i] > 0 and 1 <= n < epoca and f == epoca) or i not in marcos:
            continue
        _, ox, oy, eux, euy, w, d = marcos[i][:7]
        o, eu = np.array([ox, oy]), np.array([eux, euy])
        ev = np.array([-euy, eux])
        medio = o + eu * w / 2
        # de la fachada hacia la calle: si a menos de FILA_M da con un frente, la casa queda detrás de él
        rayo = LineString([medio, medio - ev * FILA_M / metro])
        candidatos = [int(j) for j in indice.query(rayo)]
        if not candidatos:
            continue
        if indice_ejes is not None:
            cruces = [rayo.project(c) for j in indice_ejes.query(rayo) for c in partes_de_punto(rayo.intersection(ejes[int(j)]))]
            if cruces and min(cruces) <= 0:
                continue
            if cruces:
                rayo = LineString([medio, rayo.interpolate(min(cruces)).coords[0]])
        tocados = [k for k in candidatos if frentes_[k].intersects(rayo)]
        if not tocados:
            continue
        k = min(tocados, key=lambda k: frentes_[k].distance(Point(medio)))
        inicio, cuantos = datos['techos'][i][:2]
        v = datos['vertices'][2 * inicio:2 * (inicio + cuantos)]
        casa = Polygon(list(zip(v[0::2], v[1::2]))).buffer(0)
        franja = frentes_[k].buffer(holgura, join_style=2)
        if not casa.intersects(franja) or casa.intersection(franja).area <= 1e-9:
            continue  # la que no entra en la franja no se toca
        # la fachada nueva: lo más hondo que la franja entra en la casa, medido desde la fachada vieja
        dentro = np.array([c for g in partes(casa.intersection(franja)) for c in g.exterior.coords])
        corte = float(((dentro - o) @ ev).max())
        resto = [g for g in partes(casa.difference(franja)) if g.area > 0]
        if (d - corte) * metro < FONDO_MINIMO_M or not resto:
            salida.setdefault(k, []).append({'i': i, 'huella': None, 'lote': None})
            continue
        huella = orient(max(resto, key=lambda g: g.area), sign=1 if Polygon(list(zip(v[0::2], v[1::2]))).exterior.is_ccw else -1)
        lote = [o + ev * corte, o + eu * w + ev * corte, o + eu * w + ev * d, o + ev * d]
        salida.setdefault(k, []).append({'i': i, 'huella': [[float(c) for c in xy] for xy in huella.exterior.coords[:-1]],
                                         'lote': [[float(c) for c in xy] for xy in lote]})
    return salida


def partes_de_punto(g):
    """Los puntos de una intersección (punto, multipunto, colección o línea: sus extremos)."""
    if g.is_empty:
        return []
    if g.geom_type == 'Point':
        return [g]
    if hasattr(g, 'geoms'):
        return [p for h in g.geoms for p in partes_de_punto(h)]
    return [Point(c) for c in g.coords]
