"""Las dos calzadas de hoy sobre una sola calle de 1936: un solo eje en la red de 1936 (#269, paso 2).

La red del generador es la de hoy (OpenStreetMap, tools/geo/caras.py). Donde una avenida de hoy tiene dos calzadas
(la Sucre, la San Martín, buena parte de las del centro) y las dos caen sobre la misma calle del plano de 1936, la
red de 1936 tenía dos ejes: la reserva de calzada de tools/geo/vectorizar.py se ponía dos veces, entre las dos
calzadas quedaba una cara angosta (una cuadra de nada) y el paso 1 (tools/geo/ejes_1936.py) no podía centrar
ninguna de las dos sin dejar un cruce sin nudo.

`una_calzada` reconoce el par (`pares_de_calzadas`: dos tramos paralelos, a menos de SEPARACION_MAXIMA_M, con calle
del plano entre los dos) y deja un solo eje, por el medio de las dos calzadas: la otra calzada y las uniones entre
las dos salen de la red de 1936 (`en1936` falso, `gemela1936`; siguen en la red de hoy), y las calles que llegaban
a la calzada que sale llegan ahora al eje que queda. Después, ejes_de_1936 lleva ese eje al centro de la calle del
plano, como a los demás. Un par que dejaría un cruce sin nudo, una cara nueva o una cuadra perdida o fundida con
otra queda como estaba.
"""
import sys
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, MultiLineString, Point
from shapely.ops import substring
from shapely.strtree import STRtree

sys.path.insert(0, str(Path(__file__).resolve().parent))

from ejes_1936 import LLENO, cruces_sin_nudo  # noqa: E402

CALLE_DEL_PLANO = (0, 1)        # entre las dos calzadas: calle (o lo que la segmentación no sabe, como un rótulo)
SEPARACION_MINIMA_M = 2.0       # más cerca, es la misma línea (dos tramos que siguen uno al otro)
SEPARACION_MAXIMA_M = 20.0      # más lejos, son dos calles
PARALELAS_COS = np.cos(np.radians(20))
PASO_M = 2.0                    # una muestra cada tanto a lo largo de cada calzada
SOLAPE_MINIMO_M = 12.0          # cuánto tienen que correr juntas para ser un par
EMPAREJADA_MINIMA = 0.4         # parte de su largo que al menos una de las dos corre junto a otra calzada (si no, es
                                # una calle que dobla y corre un trecho junto a la avenida: un ramal, no su calzada)
FUERA_DE_CALLE_MAXIMO = 0.25    # parte de lo que hay entre las dos que puede no ser calle del plano
CASAS_ENTRE_M = 2.0             # una fila de casas así de ancha entre las dos: son dos calles
EN_LA_FACHADA_M = 3.0           # cuánto puede caer cada eje de hoy dentro de las casas (tools/geo/caras.py: CERCA_DE_CALLE_M)
RESTO_MINIMO_M = 15.0           # lo que una calzada corre sola más allá del par sigue siendo calle
VENTANA_DE_SUAVIZADO = 7        # muestras: el corrimiento al medio de las dos calzadas, suavizado
ANCHO_DE_CUADRA_M = 18.0        # una cara más ancha (2·área/perímetro) es una cuadra, no la franja entre dos calzadas
CERCO_DE_CUADRAS_M = 150.0      # alrededor de lo que cambia, dónde se comprueba que ninguna cuadra se pierda
NUDO_CERCANO_M = 6.0            # una calle que se alarga hasta el eje llega a su nudo si lo tiene así de cerca


def _muestras(linea, paso_px):
    """[(s, punto, tangente)] cada `paso_px` a lo largo de la línea, con las dos puntas."""
    largo = linea.length
    if largo == 0:
        return []
    n = max(2, int(np.ceil(largo / paso_px)) + 1)
    salida = []
    for s in np.linspace(0, largo, n):
        p, q, r = linea.interpolate(min(largo, s + 1)), linea.interpolate(s), linea.interpolate(max(0.0, s - 1))
        t = np.array([p.x - r.x, p.y - r.y])
        salida.append((float(s), np.array([q.x, q.y]), t / max(np.hypot(*t), 1e-9)))
    return salida


def _tangente(linea, s):
    p, r = linea.interpolate(min(linea.length, s + 1)), linea.interpolate(max(0.0, s - 1))
    t = np.array([p.x - r.x, p.y - r.y])
    return t / max(np.hypot(*t), 1e-9)


def _corridas(valores):
    """[(valor, largo)]: las corridas de valores iguales seguidos."""
    salida = []
    for v in valores:
        if salida and salida[-1][0] == v:
            salida[-1][1] += 1
        else:
            salida.append([v, 1])
    return [(v, n) for v, n in salida]


def _fuera_de_calle(clases, a, b, metro):
    """Qué parte de lo que hay entre a y b, sin las puntas, no es calle del plano; 1 si no es una sola calle.

    Cada eje de hoy puede caer hasta EN_LA_FACHADA_M dentro de las casas de su lado (las puntas no cuentan), pero
    entre los dos tiene que haber calle, sin una fila de casas de por medio (CASAS_ENTRE_M de casa, patio o edificio
    seguidos: son dos calles)."""
    largo = float(np.hypot(*(b - a)))
    n = max(2, int(largo) + 1)
    xs = np.round(np.linspace(a[0], b[0], n)).astype(int)
    ys = np.round(np.linspace(a[1], b[1], n)).astype(int)
    alto, ancho = clases.shape
    if xs.min() < 0 or ys.min() < 0 or xs.max() >= ancho or ys.max() >= alto:
        return 1.0
    valores = clases[ys, xs]
    calle = np.isin(valores, CALLE_DEL_PLANO)
    if not calle.any():
        return 1.0
    paso_m = largo / (n - 1) * metro
    primera, ultima = int(np.argmax(calle)), n - 1 - int(np.argmax(calle[::-1]))
    if primera * paso_m > EN_LA_FACHADA_M or (n - 1 - ultima) * paso_m > EN_LA_FACHADA_M:
        return 1.0
    medio = valores[primera:ultima + 1]
    if any(v and k * paso_m >= CASAS_ENTRE_M for v, k in _corridas(np.isin(medio, LLENO))):
        return 1.0
    return float(np.mean(~np.isin(medio, CALLE_DEL_PLANO)))


def _candidatos(tramos):
    return [k for k, t in enumerate(tramos) if t['en1936'] and not t.get('verificada') and len(t['linea']) >= 2]


def _emparejadas(tramos, clases, metro):
    """{k: [(s, j, punto de j)]}: para cada muestra de cada tramo candidato, la otra calzada que tiene enfrente."""
    clases = np.asarray(clases)
    indices = _candidatos(tramos)
    lineas = {k: LineString(tramos[k]['linea']) for k in indices}
    arbol = STRtree([lineas[k] for k in indices])
    minima, maxima, paso = SEPARACION_MINIMA_M / metro, SEPARACION_MAXIMA_M / metro, PASO_M / metro
    salida = {}
    for k in indices:
        for s, p, t in _muestras(lineas[k], paso):
            punto, mejor = Point(p), None
            for i in arbol.query(punto.buffer(maxima)):
                j = indices[int(i)]
                if j == k:
                    continue
                otra = lineas[j]
                d = otra.distance(punto)
                if not minima <= d <= maxima or (mejor is not None and d >= mejor[0]):
                    continue
                sj = otra.project(punto)
                if sj <= 0.5 or sj >= otra.length - 0.5:      # enfrente, no más allá de su punta
                    continue
                if abs(float(np.dot(t, _tangente(otra, sj)))) < PARALELAS_COS:
                    continue
                q = otra.interpolate(sj)
                if _fuera_de_calle(clases, p, np.array([q.x, q.y]), metro) > FUERA_DE_CALLE_MAXIMO:
                    continue
                mejor = (d, j, np.array([q.x, q.y]))
            if mejor is not None:
                salida.setdefault(k, []).append((s, mejor[1], mejor[2]))
    return salida


def pares_de_calzadas(tramos, clases, metro, emparejadas=None):
    """[(i, j)] con i < j: los tramos de 1936 que son las dos calzadas de una misma calle del plano (corren paralelas
    al menos SOLAPE_MINIMO_M, cada una frente a la otra, a menos de SEPARACION_MAXIMA_M y con calle entre las dos, y
    al menos una de las dos corre emparejada en EMPAREJADA_MINIMA de su largo)."""
    emparejadas = _emparejadas(tramos, clases, metro) if emparejadas is None else emparejadas
    minimo = SOLAPE_MINIMO_M / PASO_M
    cuenta = {}
    for k, muestras in emparejadas.items():
        for _, j, _ in muestras:
            cuenta[(k, j)] = cuenta.get((k, j), 0) + 1
    pares = {(min(k, j), max(k, j)) for (k, j), n in cuenta.items() if n >= minimo and cuenta.get((j, k), 0) >= minimo}
    socias = {}
    for i, j in pares:
        socias.setdefault(i, set()).add(j)
        socias.setdefault(j, set()).add(i)
    paso_px = PASO_M / metro

    def emparejada(k):
        largo = LineString(tramos[k]['linea']).length
        return sum(1 for _, j, _ in emparejadas[k] if j in socias[k]) * paso_px / max(largo, 1e-9)

    return sorted((i, j) for i, j in pares if max(emparejada(i), emparejada(j)) >= EMPAREJADA_MINIMA)


def _componentes(pares, tramos):
    """[({tramo: lado}, ok)]: los pares unidos en avenidas. Dos calzadas de un par van a lados distintos; dos tramos de pares
    que siguen uno al otro (comparten una punta y van en la misma dirección) son la misma calzada. Una avenida donde
    eso no cierra (tres calzadas que se emparejan entre sí) va con `ok` falso: se prueba por partes. → [(lados, ok)]"""
    otro_lado, mismo_lado = {}, {}
    for i, j in pares:
        otro_lado.setdefault(i, set()).add(j)
        otro_lado.setdefault(j, set()).add(i)
    puntas = {}
    for k in otro_lado:
        linea = np.asarray(tramos[k]['linea'], float)
        for i, d in ((0, linea[1] - linea[0]), (-1, linea[-1] - linea[-2])):
            puntas.setdefault(_clave(linea[i]), []).append((k, d / max(np.hypot(*d), 1e-9)))
    for llegan in puntas.values():
        for k, u in llegan:
            # la calzada sigue en el único tramo de pares que sale de su punta en la misma dirección (si son dos, la
            # avenida se abre en dos y no se sabe cuál sigue)
            siguen = [j for j, v in llegan if j != k and j not in otro_lado[k] and abs(float(np.dot(u, v))) >= PARALELAS_COS]
            if len(siguen) == 1:
                mismo_lado.setdefault(k, set()).add(siguen[0])
                mismo_lado.setdefault(siguen[0], set()).add(k)
    vistos, salida = set(), []
    for inicio in sorted(otro_lado):
        if inicio in vistos:
            continue
        lado, cola, ok = {inicio: 0}, [inicio], True
        while cola:
            k = cola.pop()
            for v, cambia in [(v, 1) for v in otro_lado[k]] + [(v, 0) for v in mismo_lado.get(k, ())]:
                if v not in lado:
                    lado[v] = lado[k] ^ cambia
                    cola.append(v)
                elif lado[v] != lado[k] ^ cambia:
                    ok = False
        vistos |= set(lado)
        salida.append((lado, ok))
    return salida


def _clave(p):
    return (round(float(p[0]), 1), round(float(p[1]), 1))


def _intervalo(emparejadas, k, otros):
    """(desde, hasta) en px a lo largo de k: lo que corre frente a alguno de `otros`."""
    s = [m[0] for m in emparejadas.get(k, []) if m[1] in otros]
    return (min(s), max(s)) if s else None


def _al_medio(linea, frente, clases, metro):
    """La línea, en lo que corre frente a `frente` (la otra calzada) con calle del plano entre las dos, llevada al
    medio de las dos. Entre la primera y la última muestra que dan con la otra calzada el corrimiento se interpola
    donde una muestra no da (un rótulo, una esquina) y se suaviza (mediana de VENTANA_DE_SUAVIZADO muestras): el eje
    no queda con dientes."""
    eje = LineString(linea)
    puntos, corrimientos, validos = [], [], []
    for _, p, _ in _muestras(eje, PASO_M / metro):
        q = frente.interpolate(frente.project(Point(p)))
        q = np.array([q.x, q.y])
        d = float(np.hypot(*(q - p))) * metro
        puntos.append(p)
        corrimientos.append((q - p) / 2)
        validos.append(SEPARACION_MINIMA_M <= d <= SEPARACION_MAXIMA_M and _fuera_de_calle(clases, p, q, metro) <= FUERA_DE_CALLE_MAXIMO)
    indices = np.flatnonzero(validos)
    if len(indices) == 0:
        return [list(map(float, c)) for c in linea]
    corrimientos = np.asarray(corrimientos)
    tramo = np.arange(indices[0], indices[-1] + 1)
    interpolados = np.zeros_like(corrimientos)
    for c in (0, 1):
        interpolados[tramo, c] = np.interp(tramo, indices, corrimientos[indices, c])
    medio = VENTANA_DE_SUAVIZADO // 2
    suaves = np.asarray([np.median(interpolados[max(0, i - medio):i + medio + 1], axis=0) for i in range(len(interpolados))])
    nuevos = np.asarray(puntos) + suaves
    return [[round(float(x), 1), round(float(y), 1)] for x, y in LineString(nuevos).simplify(1.0).coords]


def _alargar(linea, en_punta, destino):
    """La línea con la punta `en_punta` (0 o -1) llevada a `destino`: la punta se mueve (si se agregara un tramo,
    dos calles que llegaban al mismo nudo compartirían ese tramo nuevo)."""
    linea = [list(p) for p in linea]
    destino = [round(float(destino[0]), 1), round(float(destino[1]), 1)]
    if en_punta == 0:
        return _sin_repetidos([destino] + linea[1:])
    return _sin_repetidos(linea[:-1] + [destino])


def _partir(linea, puntos):
    """La línea partida en esos puntos (ya sobre ella), de su comienzo a su fin."""
    eje = LineString(linea)
    cortes = sorted({round(eje.project(Point(p)), 3) for p in puntos if 0.5 < eje.project(Point(p)) < eje.length - 0.5})
    if not cortes:
        return [linea]
    bordes = [0.0, *cortes, eje.length]
    piezas = []
    for a, b in zip(bordes, bordes[1:]):
        coords = [list(map(float, c)) for c in substring(eje, a, b).coords]
        piezas.append(coords)
    # las puntas de cada pieza, exactas: las de la línea y los puntos de corte tal cual
    exactos = {round(eje.project(Point(p)), 3): [round(float(p[0]), 1), round(float(p[1]), 1)] for p in puntos}
    for n, pieza in enumerate(piezas):
        if n > 0:
            pieza[0] = exactos.get(cortes[n - 1], pieza[0])
        if n < len(piezas) - 1:
            pieza[-1] = exactos.get(cortes[n], pieza[-1])
    piezas[0][0], piezas[-1][-1] = list(linea[0]), list(linea[-1])
    return piezas


def _cociente_emparejado(emparejadas, tramos, lado, componente, metro):
    """Qué parte del largo de las calzadas de ese lado corre frente a la otra."""
    largo = sum(LineString(tramos[k]['linea']).length for k in lado)
    otros = set(componente) - set(lado)
    pareado = sum(len([m for m in emparejadas.get(k, []) if m[1] in otros]) * PASO_M / metro for k in lado)
    return min(1.0, pareado / max(largo, 1e-9))


def _sobre_la_calle(emparejadas, tramos, lado, otros, clases):
    """Qué parte de las muestras del lado que corren frente al otro cae sobre la calle del plano."""
    alto, ancho = clases.shape
    dentro = []
    for k in lado:
        eje = LineString(tramos[k]['linea'])
        for s, j, _ in emparejadas.get(k, []):
            if j in otros:
                p = eje.interpolate(s)
                x, y = int(round(p.x)), int(round(p.y))
                dentro.append(0 <= x < ancho and 0 <= y < alto and clases[y, x] in CALLE_DEL_PLANO)
    return float(np.mean(dentro)) if dentro else 0.0


def _elegir_lado(emparejadas, tramos, componente, clases, metro):
    """El lado que queda: el que corre sobre la calle del plano (el otro, ensanchado después, suele ir sobre las casas
    de un lado); si empatan, el que corre entero frente al otro (la calzada que se aparta es la de después); después,
    el más largo y el del tramo de menor índice."""
    lados = [[k for k, l in componente.items() if l == n] for n in (0, 1)]
    otros = lambda lado: set(componente) - set(lado)
    clave = lambda lado: (-round(_sobre_la_calle(emparejadas, tramos, lado, otros(lado), clases), 1),
                          -round(_cociente_emparejado(emparejadas, tramos, lado, componente, metro), 2),
                          -round(sum(LineString(tramos[k]['linea']).length for k in lado)), min(lado))
    queda = min(lados, key=clave)
    return queda, [k for k in componente if k not in queda]


def _piezas(linea, desde, hasta):
    """[(sale?, coords)]: la calzada partida en lo que corre frente al eje (de `desde` a `hasta`, px) y lo que no."""
    eje = LineString(linea)
    cortes = [(0.0, desde, False), (desde, hasta, True), (hasta, eje.length, False)]
    piezas = [(sale, [list(map(float, c)) for c in substring(eje, a, b).coords]) for a, b, sale in cortes if b - a > 1e-6]
    piezas[0][1][0], piezas[-1][1][-1] = list(linea[0]), list(linea[-1])
    return piezas


def _sacar_calzada(salida, sale, queda, emparejadas, metro):
    """Lo que la calzada que sale corre frente al eje que queda deja la red de 1936 (`gemela1936`); lo que corre
    sola más de RESTO_MINIMO_M sigue en 1936. → (salida, líneas que salen, [(índice, punta suelta)])."""
    resto = RESTO_MINIMO_M / metro
    salen, sueltos, nuevos = [], [], []
    for k in sale:
        linea = salida[k]['linea']
        largo = LineString(linea).length
        desde, hasta = _intervalo(emparejadas, k, set(queda)) or (0.0, largo)
        desde = 0.0 if desde < resto else desde
        hasta = largo if largo - hasta < resto else hasta
        base = salida[k]
        for n, (es_par, coords) in enumerate(_piezas(linea, desde, hasta)):
            t = {**base, 'linea': coords}
            if es_par:
                t = {**t, 'en1936': False, 'gemela1936': True}
                salen.append(coords)
            indice = k if n == 0 else len(salida) + len(nuevos)
            if n == 0:
                salida[k] = t
            else:
                nuevos.append(t)
            if not es_par:
                sueltos.append((indice, -1 if n == 0 else 0))
    return salida + nuevos, salen, sueltos


def _al_medio_con_nudos(salida, queda, salen, clases, metro):
    """El eje que queda, al medio de las dos calzadas; cada nudo va a un solo lugar (el promedio de donde lo dejan
    los tramos del eje que llegan a él) y se lleva todas las calles que llegan."""
    frente = MultiLineString(salen)
    viejos = {k: salida[k]['linea'] for k in queda}
    nuevos = {k: _al_medio(viejos[k], frente, clases, metro) for k in queda}
    candidatos = {}
    for k in queda:
        for i in (0, -1):
            candidatos.setdefault(_clave(viejos[k][i]), []).append(nuevos[k][i])
    movidos = {c: [round(float(x), 1) for x in np.mean(v, axis=0)] for c, v in candidatos.items()}
    for k, t in enumerate(salida):
        linea = nuevos.get(k, t['linea'])
        antes = viejos.get(k, t['linea'])
        a, b = movidos.get(_clave(antes[0]), linea[0]), movidos.get(_clave(antes[-1]), linea[-1])
        if k in nuevos or a is not linea[0] or b is not linea[-1]:
            salida[k] = {**t, 'linea': [a, *linea[1:-1], b]}
    return salida, movidos


def _aplicar(red, componente, emparejadas, clases, metro, al_medio=True, lado=None):
    """La red con el par de calzadas del componente vuelto un solo eje, o None si no se puede (queda como estaba).
    `al_medio`: el eje que queda se lleva al medio de las dos calzadas; si no, queda donde estaba su calzada. `lado`: el
    lado que queda, si ya se eligió (para toda la avenida)."""
    if lado is None:
        queda, sale = _elegir_lado(emparejadas, red, componente, clases, metro)
    else:
        queda, sale = [k for k, l in componente.items() if l == lado], [k for k, l in componente.items() if l != lado]
    if not queda or not sale:
        return None
    maxima = SEPARACION_MAXIMA_M / metro
    salida, salen, sueltos = _sacar_calzada([dict(t) for t in red], sale, queda, emparejadas, metro)
    sueltas = {_clave(salida[k]['linea'][i]) for k, i in sueltos}
    nudos_salen = {_clave(c[i]) for c in salen for i in (0, -1)} - sueltas
    nudos_quedan_antes = {_clave(red[k]['linea'][i]) for k in queda for i in (0, -1)}
    if al_medio:
        salida, _ = _al_medio_con_nudos(salida, queda, salen, clases, metro)
    nudos_quedan = {_clave(salida[k]['linea'][i]): salida[k]['linea'][i] for k in queda for i in (0, -1)}
    nudos_quedan_antes |= set(nudos_quedan)
    # las calles que llegaban a la calzada que sale: las uniones entre las dos salen de 1936; las demás, hasta el eje
    llegadas = []
    for k, t in enumerate(salida):
        if k in queda or k in sale or not t['en1936'] or k >= len(red):
            continue
        for i in (0, -1):
            if _clave(t['linea'][i]) not in nudos_salen:
                continue
            if _clave(t['linea'][-1 - i]) in nudos_quedan_antes and LineString(t['linea']).length <= 1.5 * maxima:
                salida[k] = {**t, 'en1936': False, 'gemela1936': True}
                break
            if t.get('verificada'):
                return None
            llegadas.append((k, i))
    eje = MultiLineString([salida[k]['linea'] for k in queda])
    cortes = {}
    for k, i in llegadas + sueltos:
        if not salida[k]['en1936']:
            continue
        p = Point(salida[k]['linea'][i])
        if eje.distance(p) > maxima:
            return None
        q = eje.interpolate(eje.project(p))
        cerca = min(nudos_quedan.values(), key=lambda n: Point(n).distance(q))
        suelto = (k, i) in sueltos
        if Point(cerca).distance(q) * metro <= NUDO_CERCANO_M or (suelto and Point(cerca).distance(p) <= maxima):
            destino = list(cerca)
        else:
            destino = [round(q.x, 1), round(q.y, 1)]
        salida[k] = {**salida[k], 'linea': _alargar(salida[k]['linea'], i, destino)}
        if _clave(destino) not in nudos_quedan:
            dueño = min(queda, key=lambda j: LineString(salida[j]['linea']).distance(Point(destino)))
            cortes.setdefault(dueño, []).append(destino)
    for k, puntos in cortes.items():
        piezas = _partir(salida[k]['linea'], puntos)
        salida[k] = {**salida[k], 'linea': piezas[0]}
        salida += [{**salida[k], 'linea': p} for p in piezas[1:]]
    return salida


def _sin_repetidos(linea):
    salida = [list(linea[0])]
    for p in linea[1:]:
        if np.hypot(p[0] - salida[-1][0], p[1] - salida[-1][1]) >= 0.05:
            salida.append(list(p))
    if len(salida) == 1:
        salida.append(list(linea[-1]))
    return salida


def _limpiar(red, previa):
    """Sin puntos repetidos seguidos; un tramo de 1936 que quedó en un punto (sus dos nudos fueron a parar al mismo
    lugar) sale de 1936, como las uniones entre calzadas."""
    salida = []
    for k, t in enumerate(red):
        if k < len(previa) and t == previa[k]:
            salida.append(previa[k])
            continue
        linea = _sin_repetidos(t['linea'])
        t = {**t, 'linea': linea}
        if t['en1936'] and LineString(linea).length < 1.0:
            t = {**t, 'en1936': False, 'gemela1936': True}
        salida.append(t)
    # dos calles que, alargadas hasta el eje, quedaron en el mismo lugar (las dos mitades de una esquina): una sola
    vistas = {}
    for k, t in enumerate(salida):
        if not t['en1936']:
            continue
        firma = tuple(sorted([tuple(map(tuple, t['linea'])), tuple(map(tuple, t['linea'][::-1]))])[0])
        if firma in vistas:
            salida[k] = {**t, 'en1936': False, 'gemela1936': True}
        else:
            vistas[firma] = k
    return salida


def _cruces_cerca(red, cambiados):
    """{frozenset(par de tramos)}: los cruces sin nudo de la red de 1936 alrededor de los tramos `cambiados`."""
    if not cambiados:
        return set()
    caja = MultiLineString([red[k]['linea'] for k in cambiados]).envelope.buffer(10)
    cerca = [k for k, t in enumerate(red) if t['en1936'] and LineString(t['linea']).intersects(caja)]
    sub = [red[k] for k in cerca]
    return {frozenset((cerca[i], cerca[j])) for i, j in cruces_sin_nudo(sub)}


def _caras_cerca(red, caja):
    """Las caras de la red de 1936 alrededor de `caja`."""
    from caras import caras_de
    return caras_de([t['linea'] for t in red if t['en1936'] and LineString(t['linea']).intersects(caja)])


def _cuadras_intactas(red, nueva, cambiados, metro):
    """Ninguna cuadra se pierde ni se funde con otra, y no nace una cara que no estaba (una astilla entre una calle
    alargada y el eje): cada cuadra de antes sigue cubierta en su mayor parte por una cara de después que no cubre
    otra cuadra, y cada cara de después está en su mayor parte dentro de una de antes. La franja del medio de una
    avenida (una cara de menos de ANCHO_DE_CUADRA_M) sí se puede perder."""
    if not cambiados:
        return True
    caja = MultiLineString([red[k]['linea'] for k in cambiados if k < len(red)]
                           + [nueva[k]['linea'] for k in cambiados]).envelope.buffer(CERCO_DE_CUADRAS_M / metro)
    todas_antes, despues = _caras_cerca(red, caja), _caras_cerca(nueva, caja)
    antes = [c for c in todas_antes if 2 * c.area / c.length * metro >= ANCHO_DE_CUADRA_M]
    for a in antes:
        cubre = [d for d in despues if d.intersection(a).area >= 0.8 * a.area]
        if not cubre:
            return False
        if any(sum(1 for b in antes if d.intersection(b).area >= 0.5 * b.area) > 1 for d in cubre):
            return False
    return all(any(b.intersection(d).area >= 0.5 * d.area for b in todas_antes) for d in despues)


def _probar(red, componente, emparejadas, clases, metro, lado=None):
    """La red con el componente vuelto un eje, o None si deja un cruce sin nudo nuevo, cambia un trazado verificado o
    pierde o funde una cuadra. Primero con el eje al medio de
    las dos calzadas; si no, con el eje sobre la calzada que queda (ejes_de_1936 lo centra después en el plano)."""
    for al_medio in (True, False):
        nueva = _aplicar(red, componente, emparejadas, clases, metro, al_medio, lado)
        if nueva is None:
            return None
        nueva = _limpiar(nueva, red)
        cambiados = [k for k, t in enumerate(nueva) if k >= len(red) or t != red[k]]
        if any(red[k].get('verificada') for k in cambiados if k < len(red)):
            continue    # un trazado verificado (calles_historicas.completar) no se toca, tampoco su punta
        if (not _cruces_cerca(nueva, cambiados) - _cruces_cerca(red, [k for k in cambiados if k < len(red)])
                and _cuadras_intactas(red, nueva, cambiados, metro)):
            return nueva
    return None


def _partes(componente, pares):
    """Los pedazos de un componente que solo unen los pares (sin los tramos que siguen uno al otro), cada uno con sus
    dos lados."""
    vecinos = {}
    for i, j in pares:
        if i in componente and j in componente:
            vecinos.setdefault(i, set()).add(j)
            vecinos.setdefault(j, set()).add(i)
    vistos, salida = set(), []
    for inicio in sorted(vecinos):
        if inicio in vistos:
            continue
        parte, cola, ok = {inicio: componente[inicio]}, [inicio], True
        while cola:
            k = cola.pop()
            for v in vecinos[k]:
                if v not in parte:
                    parte[v] = 1 - parte[k]
                    cola.append(v)
                elif parte[v] == parte[k]:
                    ok = False
        vistos |= set(parte)
        if ok:
            salida.append(parte)
    return salida


def una_calzada(tramos, clases, metro):
    """Los tramos con un solo eje de 1936 donde hoy hay dos calzadas sobre una calle del plano (ver el módulo).

    No muta la entrada. Un par que, vuelto un eje, dejaría un cruce sin nudo nuevo, o que tocaría un tramo
    verificado, queda como estaba."""
    emparejadas = _emparejadas(tramos, clases, metro)
    pares = pares_de_calzadas(tramos, clases, metro, emparejadas)
    if not pares:
        return [dict(t) for t in tramos]
    red = [dict(t) for t in tramos]
    clases = np.asarray(clases)
    for componente, ok in _componentes(pares, tramos):
        nueva = _probar(red, componente, emparejadas, clases, metro) if ok else None
        if nueva is not None:
            red = nueva
            continue
        # una avenida que no se deja entera: cada pedazo de pares por separado (los que sí, quedan), del lado que
        # se eligió para toda la avenida si los lados cierran
        lado = componente[_elegir_lado(emparejadas, red, componente, clases, metro)[0][0]] if ok else None
        for parte in _partes(componente, pares):
            red = _probar(red, parte, emparejadas, clases, metro, lado) or red
    # un tramo de hoy que quedó en un punto (sus dos puntas fueron al mismo nudo) no es una calle
    return [t for t in red if LineString(t['linea']).length >= 0.05]
