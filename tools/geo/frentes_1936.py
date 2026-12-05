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

No se pega a la heredada con la calle de 6 m que separa la expansión del tejido viejo: el plano dibuja ahí casas,
no calle. Lógica pura sobre geometrías; la entrada no se modifica."""
import numpy as np
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree

from manzanas_completas import anillo, partes

CLASES_EDIFICADAS = (2, 3, 4)  # tools/geo/segmentar_clases.py: PATIO, EDIFICADO, EDIFICIO_PUBLICO
HASTA_EL_EJE_M = 3.5            # la reserva de vectorizar.py (±3,5 m) y el retiro de cara (3 m): hasta ahí llega el plano
TOLERANCIA_M = 1                # holgura para «toca la heredada» y «llega a la calle»
FONDO_MINIMO_M = 4              # fondo medio de un frente: menos es el calce (la medida vale ±1 m)
AREA_MINIMA_M2 = 25
NUCLEO_M = 2                    # tools/solar-hitos.mjs, NUCLEO_DE_CALZADA_M / 2: la calzada que ninguna calle deja de tener
ABERTURA_M = 1                  # las astillas de menos de 2 m de ancho entre la heredada y la casa no cuentan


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
        if resto.is_empty:
            continue
        resto = resto.intersection(edificado(resto))
        abierto = ABERTURA_M / metro
        resto = resto.buffer(-abierto, join_style=2).buffer(abierto, join_style=2).intersection(p).difference(tomado).difference(nucleo)
        n = 0
        for q in partes(resto):
            if q.area * m2 < AREA_MINIMA_M2 or fondo_medio(q) * metro < FONDO_MINIMO_M:
                continue
            if q.distance(calle) > alcance or heredado.is_empty or q.distance(heredado) > tol:
                continue
            rect = q.minimum_rotated_rectangle
            puntos = anillo(q) if len(q.exterior.coords) == 5 and q.equals(q.convex_hull) else anillo(rect)
            if sum((puntos[1][i] - puntos[0][i]) ** 2 for i in (0, 1)) < sum((puntos[2][i] - puntos[1][i]) ** 2 for i in (0, 1)):
                puntos = puntos[1:] + puntos[:1]
            salida.append({'id': f"{r['id']}-F{n}", 'referencia': r['id'], 'poligono': puntos, 'limite': anillo(q),
                           'huecos': [[list(v) for v in h.coords[:-1]] for h in q.interiors], 'areaM2': q.area * m2,
                           'procedencia': f'frente del plano de 1936 delante de la manzana heredada (época {epoca})',
                           'reservas': [{'id': nombre, 'poligono': anillo(h)} for nombre, h in reservas if h.intersects(q)]})
            emitidos.append(q)
            n += 1
    return salida
