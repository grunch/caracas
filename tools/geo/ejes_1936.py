"""El eje de 1936 de cada tramo: dónde corre la calle del plano de 1936 respecto del eje de hoy (#269).

La red de calles del generador es la de hoy (OpenStreetMap, tools/geo/caras.py): un tramo «estaba en 1936» si su
eje cae a menos de 3 m de calle del plano, y desde ese eje se reserva la calzada. tools/geo/vectorizar.py deja
libre una banda de ±(RETIRO_MINIMO_M + medio píxel) alrededor de cada eje de 1936, aunque el plano dibuje casas
ahí. Donde una avenida posterior se ensanchó hacia un lado, su eje de hoy corre sobre la fachada de la calle que
la precedió, y la reserva se come las casas de ese lado (docs/vialidad-1936-ejes.md).

Este módulo mide, en cada tramo, la calle libre del plano (de fachada a fachada: lo que no es casa, patio ni
edificio público) en perfiles perpendiculares al eje, y arma la red con esos ejes centrados (`centrar`), sin
romper sus nudos. El paso calles-nuevas (tools/geo/calles_nuevas.py) usa `ejes_de_1936`, así que tramos.json ya sale
con los ejes centrados; la línea de comandos mide qué borra la reserva con la red que recibe y con la centrada
(`casas_en_reserva`): sobre un tramos.json anterior a ese paso, la red de hoy.

Uso: ejes_1936.py <clases-costura.png> <tramos.json> <salida.json> [--metro 0.5]
       [--descomponer <ciudad-1936.json> <manzanas-1936-informe.json> <manzanas-1946-informe.json>]
"""
import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import cv2
import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

sys.path.insert(0, str(Path(__file__).resolve().parent))

from caras import RETIRO_MINIMO_M, caras_de  # noqa: E402

LLENO = (2, 3, 4)            # patio, edificado y edificio público (tools/geo/vectorizar.py: CLASE): la fachada
BORRABLE = (2, 3)            # lo que la reserva quita de verdad: vectorizar.py arma antes los techos públicos enteros
ALCANCE_M = 20.0             # hasta dónde se busca la fachada a cada lado del eje
PASO_M = 2.0                 # un perfil cada tanto a lo largo del tramo
PUNTA_M = 8.0                # sin las esquinas: ahí el perfil cruza la otra calle
ANCHO_MINIMO_M = 4.0         # lo libre más angosto es un hueco entre casas, no la calle
ANCHO_MAXIMO_M = 30.0
CERCA_DEL_EJE_M = 6.0        # la calle libre tiene que tocar el eje o quedar a esta distancia
MUESTRAS_MINIMAS = 5
FRACCION_MINIMA = 0.6        # parte de los perfiles del tramo que tienen que dar con la calle
DISPERSION_MAXIMA_M = 1.5    # desvío absoluto mediano de los perfiles respecto de su mediana
DESVIO_MINIMO_M = 1.0        # por debajo, el eje de hoy ya está centrado (el error del calce es de ese orden)
DESVIO_MAXIMO_M = 8.0        # por encima, la calle del perfil no es la del tramo


def tramo_libre(lleno, metro):
    """(centro, ancho) en metros de la calle libre del perfil más cercana al eje, o None.

    `lleno`: el perfil perpendicular (bool), de -ALCANCE_M a +ALCANCE_M; su punto del medio es el eje. Una calle
    libre necesita casas a los dos lados dentro del perfil, entre ANCHO_MINIMO_M y ANCHO_MAXIMO_M de ancho y
    tocar el eje o quedar a menos de CERCA_DEL_EJE_M."""
    lleno = np.asarray(lleno, bool)
    medio = (len(lleno) - 1) / 2
    mejor = None
    k = 0
    while k < len(lleno):
        if lleno[k]:
            k += 1
            continue
        fin = k
        while fin < len(lleno) and not lleno[fin]:
            fin += 1
        if k > 0 and fin < len(lleno):
            a, b = (k - medio) * metro, (fin - 1 - medio) * metro
            ancho = (fin - k) * metro
            distancia = 0.0 if a <= 0 <= b else min(abs(a), abs(b))
            if ANCHO_MINIMO_M <= ancho <= ANCHO_MAXIMO_M and distancia <= CERCA_DEL_EJE_M and (mejor is None or distancia < mejor[0]):
                mejor = (distancia, (a + b) / 2, ancho)
        k = fin
    return None if mejor is None else (mejor[1], mejor[2])


def _perfil(lleno, punto, normal, metro):
    alcance = int(round(ALCANCE_M / metro))
    k = np.arange(-alcance, alcance + 1)
    px = np.round(punto[0] + normal[0] * k).astype(int)
    py = np.round(punto[1] + normal[1] * k).astype(int)
    alto, ancho = lleno.shape
    if px.min() < 0 or py.min() < 0 or px.max() >= ancho or py.max() >= alto:
        return None
    return lleno[py, px]


def es_corto(linea, metro):
    """El tramo no se deja medir: sin las dos esquinas (`PUNTA_M`) no le queda lugar para un perfil."""
    return LineString(np.asarray(linea, float)).length * metro < 2 * PUNTA_M + PASO_M


def medir_tramo(linea, lleno, metro):
    """{desvio_m, dispersion_m, ancho_m, muestras, perfiles} de un tramo contra el plano, o None si no se deja medir.

    `desvio_m`: dónde está el centro de la calle libre, sobre la normal (-ty, tx) del sentido del tramo (en píxeles
    con y hacia abajo: a la derecha de quien recorre el tramo). `ancho_m`: de fachada a fachada."""
    if es_corto(linea, metro):
        return None
    eje = LineString(np.asarray(linea, float))
    largo_m = eje.length * metro
    lleno = np.asarray(lleno, bool)
    distancias = np.arange(PUNTA_M, largo_m - PUNTA_M + 1e-9, PASO_M) / metro
    centros, anchos = [], []
    for d in distancias:
        p, q, r = eje.interpolate(d), eje.interpolate(min(eje.length, d + 1)), eje.interpolate(max(0.0, d - 1))
        t = np.array([q.x - r.x, q.y - r.y])
        norma = float(np.hypot(*t))
        if norma == 0:
            continue
        t /= norma
        perfil = _perfil(lleno, (p.x, p.y), (-t[1], t[0]), metro)
        libre = None if perfil is None else tramo_libre(perfil, metro)
        if libre is not None:
            centros.append(libre[0])
            anchos.append(libre[1])
    if len(centros) < max(MUESTRAS_MINIMAS, FRACCION_MINIMA * len(distancias)):
        return None
    centros = np.asarray(centros)
    mediana = float(np.median(centros))
    return {'desvio_m': mediana, 'dispersion_m': float(np.median(np.abs(centros - mediana))),
            'ancho_m': float(np.median(anchos)), 'muestras': len(centros), 'perfiles': len(distancias)}


def es_fiable(medida):
    """El desvío se corrige: la medida es estable y el eje de hoy está corrido más que el error del calce."""
    return (medida is not None and medida['dispersion_m'] <= DISPERSION_MAXIMA_M
            and DESVIO_MINIMO_M <= abs(medida['desvio_m']) <= DESVIO_MAXIMO_M)


def _normal(a, b):
    t = np.asarray(b, float) - np.asarray(a, float)
    t /= np.hypot(*t)
    return np.array([-t[1], t[0]])


def _normales_de_vertices(linea):
    puntos = np.asarray(linea, float)
    lados = [_normal(a, b) for a, b in zip(puntos, puntos[1:])]
    normales = [lados[0]] + [(m + n) / max(np.hypot(*(m + n)), 1e-9) for m, n in zip(lados, lados[1:])] + [lados[-1]]
    return np.asarray(normales)


def _clave(p):
    return (round(float(p[0]), 1), round(float(p[1]), 1))


def _seguir_puntas(antes, despues):
    """Los vértices de `antes` corridos como sus puntas en `despues`, repartido según el largo recorrido."""
    tramo = np.r_[0.0, np.cumsum(np.hypot(*np.diff(antes, axis=0).T))]
    t = (tramo / tramo[-1])[:, None] if tramo[-1] > 0 else np.zeros((len(antes), 1))
    return antes + (1 - t) * (despues[0] - antes[0]) + t * (despues[-1] - antes[-1])


def centrar(tramos, desvios, metro, sin_voto=frozenset()):
    """Los tramos con el eje de 1936: los de `desvios` ({índice: metros sobre su normal}) corridos en paralelo, y
    cada nudo donde se cruzan los ejes corridos de sus tramos (los demás tramos lo dejan sobre su eje).

    Los de `sin_voto` (los que no se dejan medir por cortos: su desvío no es cero, no se sabe) no deciden dónde va el
    nudo; lo siguen, y sus vértices se corren con sus puntas. Si votaran, el nudo quedaría entre el eje corrido y el de
    hoy, y el tramo corrido tendría un quiebre en la punta (#269, el nudo de Candilito: el nudo se corría 3,1 m y el
    tramo 6,25 m).

    Copia los tramos (no muta la entrada), anota `desvio1936_m` en los corridos y no toca los `verificada` ni sus
    nudos: el tramo corrido que llega a uno de ellos conserva ahí su punta."""
    desvios = {k: float(v) for k, v in desvios.items() if not tramos[k].get('verificada')}
    if not desvios:
        return [dict(t) for t in tramos]
    llegan = {}
    for k, t in enumerate(tramos):
        linea = np.asarray(t['linea'], float)
        llegan.setdefault(_clave(linea[0]), []).append((k, _normal(linea[0], linea[1])))
        llegan.setdefault(_clave(linea[-1]), []).append((k, _normal(linea[-2], linea[-1])))
    # el nudo de un tramo verificado es geometría documentada: no se mueve
    fijos = {c for c, incidentes in llegan.items() if any(tramos[k].get('verificada') for k, _ in incidentes)}
    tope = 2 * max(abs(v) for v in desvios.values()) / metro
    nudos = {}
    for clave, incidentes in llegan.items():
        corridos = [(n, desvios.get(k, 0.0) / metro) for k, n in incidentes if k not in sin_voto]
        if clave in fijos or not any(k in desvios for k, _ in incidentes):
            continue
        a = np.asarray([n for n, _ in corridos])
        b = np.asarray([s for _, s in corridos])
        movida = np.linalg.lstsq(a, b, rcond=1e-3)[0]
        if not np.isfinite(movida).all() or np.hypot(*movida) > tope:
            movida = np.mean([n * s for n, s in corridos], axis=0)
        nudos[clave] = np.asarray(clave) + movida
    salida = []
    for k, t in enumerate(tramos):
        linea = np.asarray(t['linea'], float)
        if k in desvios:
            linea = linea + _normales_de_vertices(linea) * desvios[k] / metro
        for i in (0, -1):
            clave = _clave(t['linea'][i])
            if clave in nudos:
                linea[i] = nudos[clave]
            elif clave in fijos:
                linea[i] = t['linea'][i]
        if k in sin_voto and len(linea) > 2:
            linea = _seguir_puntas(np.asarray(t['linea'], float), linea)
        nuevo = {**t, 'linea': [[round(float(x), 1), round(float(y), 1)] for x, y in linea]}
        if k in desvios:
            nuevo['desvio1936_m'] = round(desvios[k], 2)
        salida.append(nuevo)
    return salida


def cruces_sin_nudo(tramos, tolerancia_px=0.5):
    """[(i, j)]: los pares de tramos de 1936 que se tocan lejos de una punta de alguno de los dos (la red deja de
    estar anudada)."""
    indices = [k for k, t in enumerate(tramos) if t['en1936']]
    lineas = [LineString(tramos[k]['linea']) for k in indices]
    arbol, salida = STRtree(lineas), []
    for i, a in enumerate(lineas):
        for j in arbol.query(a):
            if j <= i or not a.intersects(lineas[j]):
                continue
            b = lineas[j]
            en_punta = lambda p, l: min(Point(l.coords[0]).distance(p), Point(l.coords[-1]).distance(p)) <= tolerancia_px
            corte = a.intersection(b)
            partes = getattr(corte, 'geoms', [corte])
            # anudado es en la punta de los dos tramos: la punta de uno en el medio del otro es una T sin nudo
            if any(p.geom_type != 'Point' or not (en_punta(p, a) and en_punta(p, b)) for p in partes):
                salida.append((indices[i], indices[int(j)]))
    return salida


def _corridos_que_lo_mueven(tramos, desvios):
    """{k: tramos corridos que mueven alguna punta de k} (él mismo, si está corrido, y los que comparten un nudo)."""
    por_nudo = {}
    for k, t in enumerate(tramos):
        for c in (t['linea'][0], t['linea'][-1]):
            por_nudo.setdefault(_clave(c), set()).add(k)
    return {k: {v for c in (t['linea'][0], t['linea'][-1]) for v in por_nudo[_clave(c)] if v in desvios}
            for k, t in enumerate(tramos)}


def nudos_fundidos(entrada, salida, tolerancia_px=0.5):
    """{tramos}: los que tienen una punta que en `salida` cae sobre la de otro nudo de `entrada` (dos nudos distintos
    que, corridos, quedan en el mismo punto: la red se cierra donde no se cerraba y gana una cara)."""
    from scipy.spatial import cKDTree
    puntas = [(k, _clave(t['linea'][i])) for k, t in enumerate(entrada) for i in (0, -1)]
    def pares(red):
        puntos = np.asarray([red[k]['linea'][0 if n % 2 == 0 else -1] for n, (k, _) in enumerate(puntas)], float)
        return {(a, b) for a, b in cKDTree(puntos).query_pairs(tolerancia_px) if puntas[a][1] != puntas[b][1]}
    nuevos = pares(salida) - pares(entrada)
    return {puntas[n][0] for par in nuevos for n in par}


def _que_se_cruzan_a_si_mismos(entrada, salida):
    """{tramos}: los que en `salida` se cruzan a sí mismos y en `entrada` no (un cabo sin voto que sigue sus puntas
    puede doblarse sobre sí: `cruces_sin_nudo` solo mira pares de tramos distintos)."""
    return {k for k, (a, b) in enumerate(zip(entrada, salida))
            if a['linea'] != b['linea'] and len(b['linea']) > 2
            and not LineString(b['linea']).is_simple and LineString(a['linea']).is_simple}


def centrar_sin_cruces(tramos, desvios, metro, sin_voto=frozenset()):
    """(tramos centrados, índices que no se corrieron): como `centrar`, pero el tramo corrido que deja la red con
    un cruce sin nudo (las dos calzadas de una avenida de hoy sobre una sola calle de 1936), con dos nudos fundidos
    en uno (`nudos_fundidos`) o con un tramo que se cruza a sí mismo, por él mismo o por el nudo que mueve, vuelve a su
    eje de hoy. Cada vuelta descarta al
    menos uno: termina, y la red que devuelve no tiene cruces ni nudos fundidos que no estuvieran ya en la red de hoy."""
    desvios, descartados = dict(desvios), []
    previos = set(cruces_sin_nudo(tramos))
    while True:
        salida = centrar(tramos, desvios, metro, sin_voto)
        mueven = _corridos_que_lo_mueven(tramos, desvios)
        tocados = ({k for par in set(cruces_sin_nudo(salida)) - previos for k in par} | nudos_fundidos(tramos, salida)
                   | _que_se_cruzan_a_si_mismos(tramos, salida))
        culpables = sorted({v for k in tocados for v in mueven[k]})
        if not culpables:
            return salida, sorted(descartados)
        descartados += culpables
        desvios = {k: v for k, v in desvios.items() if k not in culpables}


def medir_red(tramos, clases, metro):
    """{índice: medida} de los tramos de 1936 que se dejan medir contra el plano (los verificados no se miden)."""
    lleno = np.isin(np.asarray(clases), LLENO)
    medidas = {}
    for k, t in enumerate(tramos):
        if t['en1936'] and not t.get('verificada'):
            m = medir_tramo(t['linea'], lleno, metro)
            if m is not None:
                medidas[k] = m
    return medidas


def ejes_de_1936(tramos, clases, metro):
    """Los tramos con el eje de 1936 (el paso calles-nuevas): cada tramo de 1936 cuya medida es fiable, corrido al
    centro de la calle del plano (`centrar_sin_cruces`: sin cruces nuevos y con las mismas caras). `clases` es la
    segmentación del plano de 1936 en los píxeles de los tramos; `metro`, metros por píxel. No muta la entrada.
    Los tramos de 1936 demasiado cortos para medirlos no votan en sus nudos (`centrar`)."""
    desvios = {k: m['desvio_m'] for k, m in medir_red(tramos, clases, metro).items() if es_fiable(m)}
    return centrar_sin_cruces(tramos, desvios, metro, cortos_de_1936(tramos, metro))[0]


def cortos_de_1936(tramos, metro):
    """{índices} de los tramos de 1936 sin verificar que no se dejan medir por cortos (`es_corto`)."""
    return frozenset(k for k, t in enumerate(tramos)
                     if t['en1936'] and not t.get('verificada') and es_corto(t['linea'], metro))


def banda_de_reserva(lineas, forma, metro):
    """La banda que vectorizar.py deja libre alrededor de esos ejes (su `de_1936`), como máscara."""
    banda = np.zeros(forma, np.uint8)
    grosor = max(1, int(round(2 * RETIRO_MINIMO_M / metro + 2)))
    for linea in lineas:
        cv2.polylines(banda, [np.round(np.asarray(linea, float) * 16).astype(np.int32)], False, 1, grosor, cv2.LINE_8, shift=4)
    return banda > 0


def borrable_de(clases):
    """Lo que la reserva de vectorizar.py le quita a la manzana: casas y patios (los edificios públicos no)."""
    return np.isin(np.asarray(clases), BORRABLE)


def casas_en_reserva(lineas, borrable, metro):
    """m² de casas y patios del plano (`borrable_de`) dentro de la banda que vectorizar.py deja libre alrededor de
    esos ejes."""
    borrable = np.asarray(borrable, bool)
    return float(np.count_nonzero(banda_de_reserva(lineas, borrable.shape, metro) & borrable) * metro ** 2)


def bordes(posiciones, dentro):
    """(hacia +, hacia -) en metros: la primera posición de cada lado del eje donde `dentro` es cierto (nan si no hay)."""
    posiciones, dentro = np.asarray(posiciones, float), np.asarray(dentro, bool)
    mas, menos = posiciones[(posiciones > 0) & dentro], posiciones[(posiciones < 0) & dentro]
    return (float(mas.min()) if len(mas) else float('nan'), float(-menos.max()) if len(menos) else float('nan'))


def descomponer(lados):
    """El ancho entre fachadas del plano, entre las casas del vectorizado de 1936 y entre las manzanas del sitio, y
    de dónde sale lo que el sitio deja de más: la reserva del eje (vectorizar) o la manzana (heredada o envolvente)."""
    plano, casas, manzanas = (sum(lados[k]) for k in ('plano', 'casas', 'manzanas'))
    return {'plano_m': plano, 'casas_m': casas, 'manzanas_m': manzanas, 'exceso_m': manzanas - plano,
            'por_reserva_m': casas - plano, 'por_manzana_m': manzanas - casas}


# Los nueve tramos donde el sitio deja la calle predecesora más ancha que el plano de 1936 (revisión de #527,
# docs/prioridades/vialidad.md § Correcciones y revisiones pendientes): centro del tramo de hoy, px del mosaico.
NUEVE_TRAMOS = [
    ('Avenida Urdaneta', (10932, 6809)), ('Avenida Urdaneta', (7805, 6238)),
    ('Avenida Fuerzas Armadas', (10513, 5134)), ('Avenida Baralt', (7952, 8626)), ('Avenida Baralt', (8015, 8335)),
    ('Avenida Lecuna', (11740, 8645)), ('Avenida Lecuna', (11267, 8563)),
    ('Avenida Sucre', (6974, 5640)), ('Avenida Sucre', (6840, 5622)),
]
PERFIL_FINO_M = 0.25
VENTANA_M = 40.0             # lo que borra la reserva se cuenta en un cuadrado de ±40 m alrededor de cada uno
RADIO_DE_TRAMO_M = 16.0      # perfiles cada 4 m hasta esto a cada lado del centro del tramo


def _poligonos_de_techos(ciudad, centro, radio_px):
    v, salida = ciudad['vertices'], []
    antes, cede = ciudad.get('antes', ()), ciudad.get('cede', ())
    for k, t in enumerate(ciudad['techos']):
        # la casa de antes muere al abrirse su calle y la que cede, al nacer el edificio público: en 1936 no están
        if (k < len(antes) and antes[k]) or (k < len(cede) and cede[k] >= 0):
            continue
        inicio, cuantos = t[0], t[1]
        xs, ys = v[2 * inicio:2 * (inicio + cuantos):2], v[2 * inicio + 1:2 * (inicio + cuantos):2]
        if min(xs) > centro[0] + radio_px or max(xs) < centro[0] - radio_px or min(ys) > centro[1] + radio_px or max(ys) < centro[1] - radio_px:
            continue
        p = Polygon(list(zip(xs, ys))).buffer(0)
        if not p.is_empty:
            salida.append(p)
    return salida


def _poligonos_de_manzanas(informe, centro, radio_px):
    salida = []
    for m in informe['manzanas']:
        contorno = m.get('limite') or m['poligono']
        xs, ys = [c[0] for c in contorno], [c[1] for c in contorno]
        if min(xs) > centro[0] + radio_px or max(xs) < centro[0] - radio_px or min(ys) > centro[1] + radio_px or max(ys) < centro[1] - radio_px:
            continue
        p = Polygon(contorno, [h for h in (m.get('huecos') or []) if len(h) >= 3]).buffer(0)
        if not p.is_empty:
            salida.append(p)
    return salida


def _dentro(poligonos, puntos):
    if not poligonos:
        return np.zeros(len(puntos), bool)
    arbol = STRtree(poligonos)
    return np.array([any(poligonos[i].covers(Point(p)) for i in arbol.query(Point(p))) for p in puntos])


def medir_exceso(tramos, lleno, ciudad, informes, centro, metro):
    """Los anchos del plano, de las casas de 1936 y de las manzanas de cada informe en el tramo de 1936 más cercano
    a `centro`, medianas de perfiles cada 4 m; y cuánto de lo que sobra pone cada paso (descomponer)."""
    punto = Point(centro)
    tramo = min((t for t in tramos if t['en1936']), key=lambda t: LineString(t['linea']).distance(punto))
    eje = LineString(tramo['linea'])
    radio_px = 3 * ALCANCE_M / metro
    techos = _poligonos_de_techos(ciudad, centro, radio_px)
    manzanas = {anio: _poligonos_de_manzanas(inf, centro, radio_px) for anio, inf in informes.items()}
    posiciones = np.arange(-25, 25 + PERFIL_FINO_M / 2, PERFIL_FINO_M)
    filas = {k: [] for k in ('plano', 'casas', *manzanas)}
    d0 = eje.project(punto)
    for dd in np.arange(-RADIO_DE_TRAMO_M, RADIO_DE_TRAMO_M + 1e-9, 4) / metro:
        d = d0 + dd
        if d < PUNTA_M / metro or d > eje.length - PUNTA_M / metro:
            continue
        p, q, r = eje.interpolate(d), eje.interpolate(d + 1), eje.interpolate(d - 1)
        n = _normal((r.x, r.y), (q.x, q.y))
        puntos = [(p.x + n[0] * s / metro, p.y + n[1] * s / metro) for s in posiciones]
        libre = tramo_libre(np.array([lleno[int(round(y)), int(round(x))] for x, y in puntos]), PERFIL_FINO_M)
        if libre is None:
            continue
        filas['plano'].append((libre[0] + libre[1] / 2, -(libre[0] - libre[1] / 2)))
        filas['casas'].append(bordes(posiciones, _dentro(techos, puntos)))
        for anio, poligonos in manzanas.items():
            filas[anio].append(bordes(posiciones, _dentro(poligonos, puntos)))
    if not filas['plano']:
        return None
    lados = {k: tuple(float(x) for x in np.nanmedian(np.asarray(v, float), axis=0)) for k, v in filas.items()}
    salida = {'perfiles': len(filas['plano']), 'lados_m': {str(k): [round(x, 2) for x in v] for k, v in lados.items()}}
    for anio in manzanas:
        salida[str(anio)] = {k: round(v, 2) for k, v in descomponer({'plano': lados['plano'], 'casas': lados['casas'], 'manzanas': lados[anio]}).items()}
    return salida


def _resumen(medidas, tramos, metro):
    fiables = {k: m for k, m in medidas.items() if es_fiable(m)}
    largo = lambda ks: round(sum(LineString(tramos[k]['linea']).length * metro for k in ks))
    umbrales = {}
    for u in (1, 2, 3, 4, 5):
        ks = [k for k, m in fiables.items() if abs(m['desvio_m']) >= u]
        umbrales[f'desde_{u}_m'] = {'tramos': len(ks), 'largo_m': largo(ks)}
    absolutos = [abs(m['desvio_m']) for m in fiables.values()]
    return {'tramos_1936': sum(1 for t in tramos if t['en1936']), 'medidos': len(medidas), 'fiables': len(fiables),
            'largo_fiables_m': largo(fiables), 'desvio_absoluto_mediano_m': float(np.median(absolutos)) if absolutos else None,
            'por_desvio': umbrales}


def _sin_nan(valor):
    """El valor con None donde había NaN o infinito (JSON no los admite)."""
    if isinstance(valor, dict):
        return {k: _sin_nan(v) for k, v in valor.items()}
    if isinstance(valor, (list, tuple)):
        return [_sin_nan(v) for v in valor]
    if isinstance(valor, float) and not math.isfinite(valor):
        return None
    return valor


def _json_compacto(informe):
    """El informe con una línea por entrada de sus listas (diffs cortos y legibles), con null donde no hay medida."""
    informe, partes = _sin_nan(informe), []
    for clave, valor in informe.items():
        if isinstance(valor, list):
            filas = ',\n'.join('  ' + json.dumps(v, ensure_ascii=False, allow_nan=False) for v in valor)
            partes.append(f' {json.dumps(clave)}: [\n{filas}\n ]')
        else:
            partes.append(f' {json.dumps(clave)}: {json.dumps(valor, ensure_ascii=False, allow_nan=False)}')
    return '{\n' + ',\n'.join(partes) + '\n}'


def _sha256(ruta):
    return hashlib.sha256(Path(ruta).read_bytes()).hexdigest()


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('clases')
    ap.add_argument('tramos')
    ap.add_argument('salida')
    ap.add_argument('--metro', type=float, default=0.5)
    ap.add_argument('--descomponer', nargs=3, metavar=('CIUDAD_1936', 'INFORME_1936', 'INFORME_1946'))
    a = ap.parse_args(argv)
    clases = cv2.imread(a.clases, cv2.IMREAD_UNCHANGED)
    if clases is None or clases.ndim != 2:
        raise SystemExit(f'{a.clases}: se esperaba una imagen de clases de un canal')
    lleno, borrable = np.isin(clases, LLENO), borrable_de(clases)
    tramos = json.loads(Path(a.tramos).read_text())['tramos']
    medidas = medir_red(tramos, clases, a.metro)
    desvios = {k: m['desvio_m'] for k, m in medidas.items() if es_fiable(m)}
    cortos = cortos_de_1936(tramos, a.metro)
    centrados, descartados = centrar_sin_cruces(tramos, desvios, a.metro, cortos)
    de_1936 = lambda ts: [t['linea'] for t in ts if t['en1936']]
    bandas = [banda_de_reserva(de_1936(ts), lleno.shape, a.metro) for ts in (tramos, centrados)]
    informe = {
        'alcance': 'El eje de hoy de cada tramo que estaba en 1936 contra la calle libre del plano de 1936 (de fachada a fachada), '
                   'y las casas y patios del plano que la reserva de calzada de tools/geo/vectorizar.py borra con la red de hoy y con los ejes centrados. '
                   'Medición automática sobre la segmentación, sin revisión a ojo tramo por tramo; no cambia el pipeline.',
        'entradas': {'clases-costura.png': _sha256(a.clases), 'tramos.json': _sha256(a.tramos)},
        'parametros': {'alcance_m': ALCANCE_M, 'paso_m': PASO_M, 'punta_m': PUNTA_M, 'ancho_minimo_m': ANCHO_MINIMO_M,
                       'ancho_maximo_m': ANCHO_MAXIMO_M, 'cerca_del_eje_m': CERCA_DEL_EJE_M, 'fraccion_minima': FRACCION_MINIMA,
                       'dispersion_maxima_m': DISPERSION_MAXIMA_M, 'desvio_minimo_m': DESVIO_MINIMO_M, 'desvio_maximo_m': DESVIO_MAXIMO_M,
                       'reserva_m': RETIRO_MINIMO_M + a.metro},
        'resumen': {**_resumen(medidas, tramos, a.metro), 'sin_correr_por_cruces': len(descartados),
                    'cortos_sin_voto_en_el_nudo': len(cortos)},
        'reserva': {'casas_del_plano_borradas_m2': {'red_de_hoy': round(float(np.count_nonzero(bandas[0] & borrable)) * a.metro ** 2),
                                                    'ejes_centrados': round(float(np.count_nonzero(bandas[1] & borrable)) * a.metro ** 2)},
                    'caras_1936': {'red_de_hoy': len(caras_de(de_1936(tramos))), 'ejes_centrados': len(caras_de(de_1936(centrados)))}},
        'tramos': [{'centro': [round(c, 1) for c in LineString(tramos[k]['linea']).interpolate(0.5, normalized=True).coords[0]],
                    **{c: round(v, 2) if isinstance(v, float) else v for c, v in m.items()}, 'corrido': k not in descartados}
                   for k, m in sorted(medidas.items()) if es_fiable(m)],
    }
    if a.descomponer:
        ciudad = json.loads(Path(a.descomponer[0]).read_text())
        informes = {1936: json.loads(Path(a.descomponer[1]).read_text()), 1946: json.loads(Path(a.descomponer[2]).read_text())}
        informe['entradas'].update({Path(r).name: _sha256(r) for r in a.descomponer})
        r = int(VENTANA_M / a.metro)
        en_ventana = lambda banda, x, y: round(float(np.count_nonzero((banda & borrable)[y - r:y + r, x - r:x + r])) * a.metro ** 2)
        informe['nueve_tramos'] = [{'via': via, 'centro': list(centro), **(medir_exceso(tramos, lleno, ciudad, informes, centro, a.metro) or {}),
                                    'casas_del_plano_en_la_reserva_m2': {'red_de_hoy': en_ventana(bandas[0], *centro),
                                                                         'ejes_centrados': en_ventana(bandas[1], *centro)}}
                                   for via, centro in NUEVE_TRAMOS]
    Path(a.salida).parent.mkdir(parents=True, exist_ok=True)
    Path(a.salida).write_text(_json_compacto(informe) + '\n')
    print(json.dumps({'resumen': informe['resumen'], 'reserva': informe['reserva']}, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
