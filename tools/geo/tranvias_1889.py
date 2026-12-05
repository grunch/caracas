"""Las líneas de tranvía de caballos del plano de Mestre de 1889 (#274), leídas sobre su trazo y punto negro.

Uso: .venv/bin/python tools/geo/tranvias_1889.py
Lee el plano calzado (fuentes/derivados/1889/calzado.tif) y las manzanas de 1889 (el informe de retiro,
fuentes/derivados/retiro1889/manzanas-1889-informe.json). Escribe:
- en src/hitos/datos/tranvias-vias-1889.js, el bloque `LECTURAS` (JSON): los ejes de las líneas, en píxeles del mosaico;
- docs/tranvias-1889-georreferencia.json: el método, las guías, cuánto se corrió cada tramo y lo que pisa.

El plano no tiene signo de tranvía en su leyenda. Por las calles corre una línea negra de trazo y punto, en el medio de la
calzada, que no está en la leyenda; se toma por la red de caballos porque (docs/rieles-evidencia.md, docs/evidencias):
pasa frente al edificio 40, «Tranvías Bolívar»; llega a las dos estaciones (la del ferrocarril de La Guaira y la del
Central), como las líneas del Tranvía Bolívar según Morrison; sale al oeste hacia Palo Grande y al sur hacia el Puente de
Hierro, como el Tranvía Caracas; y sube a La Pastora en el zigzag Jesuitas–Altagracia–Caja de Agua que Cilento describe
para el tranvía de La Pastora. Es una inferencia: queda marcada así en el hito.

Los pasos:
1. GUIAS: una polilínea por línea, leída a ojo en el plano calzado sobre recortes con rejilla (±10 px). Cada una pasa por
   las esquinas donde la línea dobla; los cruces y las T se cierran en el paso 3.
2. Cada tramo de la guía se corre hacia el trazo y punto: se muestrea el negro del plano en rectas paralelas al tramo,
   a cada desplazamiento entre -RADIO_PX y +RADIO_PX, y se elige la recta que corta más veces entre negro y papel (el trazo
   y punto corta cada pocos píxeles; el borde de la calle es continuo y las letras, ralas). Si ninguna recta tiene un
   trazo y punto, el tramo queda en la guía (pasa bajo la línea roja de las parroquias, que lo tapa). Las rectas
   corridas se cruzan en cada esquina.
3. Las puntas que quedan a menos de UNION_PX de otra línea se pegan a ella (las T y las esquinas compartidas).
4. Despeje (specs/13), con las mismas reglas que tools/geo/tranvias_1911.py: el vértice que cae dentro de una manzana de
   1889, o a menos de la holgura de su borde, se corre hasta 8 m hacia la calle; si está más adentro, el eje se corta.
   Donde la calle de las manzanas es más angosta que el lecho, el despeje corre los vértices a un lado y al otro: esos
   dientes se quitan (sin_retrocesos) y lo que el eje pisa queda medido.
"""
import json
import math
import re
from pathlib import Path

import tranvias_1911 as t11

RAIZ = Path(__file__).resolve().parents[2]
CALZADO = RAIZ / 'fuentes/derivados/1889/calzado.tif'
INFORME = RAIZ / 'fuentes/derivados/retiro1889/manzanas-1889-informe.json'
VIAS_JS = RAIZ / 'src/hitos/datos/tranvias-vias-1889.js'
DOSSIER = RAIZ / 'docs/tranvias-1889-georreferencia.json'

METRO = t11.METRO
RECORTE = (5853, 2729, 15838, 10555)  # el calzado en el mosaico (fuentes/derivados/1889/calzado.json)
RADIO_PX = 20  # hasta dónde se busca el trazo a cada lado de la guía (la guía se leyó a ±10 px)
MARGEN_PX = 10  # lo que no se mira en cada punta del tramo: ahí se cruza el trazo de la otra calle
COBERTURA_MINIMA = 0.15  # la parte del tramo que la recta debe cubrir de trazo para correr la guía
RAYA_LARGO, RAYA_ANCHO, RAYA_AREA = (9, 45), 6, 9  # px: la raya del trazo y punto
PUNTO_LADO, PUNTO_AREA = 7, 4  # px: el punto
PIEZA_MAXIMA = 50  # px: una mancha más grande no es ni raya ni punto
VECINDAD_PX, ALINEADO_PX, GIRO_MAXIMO, HUECO_PX = 80, 3, 15, (3, 22)  # cómo se encadenan dos rayas (encadenar)
PASADAS = 3
NOMBRES_DE_MASCARA = ('trazo', 'rojo')
UNION_PX = 20
CASI_PARALELOS = math.sin(math.radians(10))
ESQUINA_MAXIMA_PX = 15
COSENO_RETROCESO = -0.3  # un giro de más de unos 107°: el eje vuelve sobre sí mismo

# Las guías: px del mosaico, leídos a ojo sobre el plano calzado (recortes con rejilla de 50 px).
GUIAS = {
    # De la estación del ferrocarril de La Guaira por Caño Amarillo, Solís, Muñoz y Padre Sierra (bajo la línea roja de
    # las parroquias), Monjas y Gradillas, la calle de San Jacinto, Dr. Paul, Salvador de León y Socarras hasta Miguelacho;
    # sube por Norte 13 hasta la Cruz y sale al este por la Alcabala, frente al edificio 40 («Tranvías Bolívar»), hasta la
    # estación del Ferrocarril Central.
    'estaciones': [
        (6990, 6593), (7100, 6603), (7200, 6620), (7300, 6640), (7380, 6678), (7440, 6700), (7500, 6705),
        (7600, 6690), (7700, 6703), (7800, 6727), (8000, 6765), (8100, 6788), (8300, 6825), (8500, 6858),
        (8605, 6872), (8700, 6885), (8835, 6905), (8950, 6930), (9058, 6955), (9299, 7003), (9600, 7069),
        (9800, 7112), (10000, 7151), (10200, 7195), (10400, 7245), (10630, 7311), (10810, 7347), (11010, 7380),
        (11022, 7230), (11027, 7106), (11080, 7118), (11260, 7131), (11395, 7152), (11575, 7207), (11800, 7275),
        (12025, 7317), (12100, 7335), (12250, 7387), (12400, 7447), (12550, 7477), (12775, 7515), (13000, 7557),
        (13052, 7567),
    ],
    # Del borde oeste de la hoja (hacia Palo Grande) por Cruz de la Vega, Guarataro, Farines, Jesús, Angelitos, Puerto
    # Escondido y Redentor; sube por la calle del Comercio hasta Conde y sigue por la Avenida, al norte de la plaza,
    # hasta la Cruz.
    'oeste': [
        (5860, 8312), (6043, 8345), (6223, 8360), (6373, 8340), (6453, 8300), (6753, 8190), (6853, 8160),
        (6990, 8128), (7112, 8087), (7262, 7975), (7450, 7825), (7575, 7750), (7700, 7775), (7825, 7806),
        (7950, 7837), (8075, 7865), (8200, 7888), (8330, 7905), (8385, 7900), (8400, 7800), (8425, 7650),
        (8455, 7550), (8485, 7400), (8515, 7200), (8549, 7120), (8571, 7015), (8590, 6925), (8605, 6872),
        (8609, 6737), (8622, 6677), (8725, 6681), (8830, 6700), (8902, 6722), (8998, 6738), (9078, 6758),
        (9150, 6766), (9270, 6782), (9365, 6810), (9530, 6837), (9600, 6854), (9800, 6893), (10000, 6931),
        (10150, 6975), (10300, 6999), (10450, 7019), (10630, 7041), (10747, 7073), (10900, 7100), (11027, 7106),
    ],
    # De Gradillas por el este de la plaza y la Avenida Norte hasta Jesuitas; al oeste hasta Altagracia, al norte hasta
    # Caja de Agua, en diagonal hasta el Guanábano y al oeste por Amadores hasta La Pastora.
    'la-pastora': [
        (9058, 6955), (9068, 6870), (9080, 6757), (9111, 6700), (9138, 6500), (9174, 6300), (9185, 6225),
        (9108, 6216), (9018, 6201), (8856, 6170), (8771, 6140), (8793, 5900), (8815, 5700), (8831, 5550),
        (8838, 5470), (8694, 5353), (8617, 5290), (8551, 5265), (8430, 5227), (8320, 5210), (8210, 5188),
        (8144, 5183),
    ],
    # De Monjas al sur por San Francisco, Pajaritos y la Palma hasta Miraclelos; al este hasta Velásquez, al sur hasta
    # Santa Rosalía, al este hasta Pinto, al sur hasta Gobernador, al este hasta Muerto y al sur por Peláez hasta
    # Regeneración, junto al puente del Puente de Hierro.
    'puente-de-hierro': [
        (8835, 6905), (8841, 6947), (8822, 7075), (8804, 7165), (8765, 7400), (8725, 7500), (8705, 7650),
        (8660, 7850), (8648, 7983), (8750, 7995), (8850, 8040), (9000, 8065), (9115, 8090), (9110, 8200),
        (9090, 8300), (9075, 8425), (9250, 8460), (9298, 8470), (9295, 8550), (9280, 8650), (9262, 8750),
        (9400, 8775), (9480, 8795), (9522, 8812), (9526, 8844), (9506, 9020), (9482, 9148), (9455, 9280),
    ],
    # De la Cruz al norte por Norte 13, junto a la plaza de la Candelaria: un tramo corto (unos 50 m) en el que el trazo
    # termina sin llegar a la esquina siguiente.
    'la-cruz-norte': [(11030, 7105), (11043, 7005)],
}


def clasificar(largo, ancho, area):
    """'raya', 'punto' o None, según la forma de una mancha negra (px). La raya del trazo y punto mide unos 25 × 3 px y
    el punto unos 4 × 4; un borde de calle es mucho más largo y una letra, más ancha o torcida."""
    if RAYA_LARGO[0] <= largo <= RAYA_LARGO[1] and ancho <= RAYA_ANCHO and area >= RAYA_AREA:
        return 'raya'
    if largo <= PUNTO_LADO and ancho <= PUNTO_LADO and area >= PUNTO_AREA:
        return 'punto'
    return None


def _componentes(negro):
    """Las manchas negras (8 vecinos) que caben en PIEZA_MAXIMA px: (etiquetas, piezas). Cada pieza, un dict con su
    etiqueta, centro (cx, cy), dirección (dx, dy) de su eje mayor, largo y ancho sobre sus ejes, área y tipo."""
    import numpy as np
    from scipy import ndimage as ndi
    etiquetas, _ = ndi.label(negro, structure=np.ones((3, 3), bool))
    piezas = []
    for k, sl in enumerate(ndi.find_objects(etiquetas), start=1):
        if sl is None or sl[0].stop - sl[0].start > PIEZA_MAXIMA or sl[1].stop - sl[1].start > PIEZA_MAXIMA:
            continue
        f, c = np.nonzero(etiquetas[sl] == k)
        f, c = f + sl[0].start, c + sl[1].start
        cx, cy = float(c.mean()), float(f.mean())
        dx, dy = 1.0, 0.0
        if len(c) >= 3 and (np.ptp(c) or np.ptp(f)):
            _, v = np.linalg.eigh(np.cov(np.vstack([c - cx, f - cy])))
            dx, dy = float(v[0, 1]), float(v[1, 1])
        largo = float(np.ptp((c - cx) * dx + (f - cy) * dy)) + 1
        ancho = float(np.ptp(-(c - cx) * dy + (f - cy) * dx)) + 1
        piezas.append({'etiqueta': k, 'cx': cx, 'cy': cy, 'dx': dx, 'dy': dy, 'largo': round(largo, 6),
                       'ancho': round(ancho, 6), 'area': int(len(c)), 'tipo': clasificar(largo, ancho, len(c))})
    return etiquetas, piezas


def piezas_de(negro):
    """Las manchas negras chicas del plano, medidas y clasificadas (ver _componentes)."""
    return _componentes(negro)[1]


def encadenar(piezas):
    """Los índices de las piezas que forman trazo y punto: dos rayas alineadas (la misma dirección, a menos de
    ALINEADO_PX de la recta de la otra), con un hueco de HUECO_PX entre sus puntas y un punto en el medio, sobre esa
    recta. Una línea de trazos sin puntos, una letra o el sombreado de un cerro no forman cadena."""
    from scipy.spatial import cKDTree
    if not piezas:
        return set()
    centros = [(p['cx'], p['cy']) for p in piezas]
    arbol = cKDTree(centros)
    cos_max = math.cos(math.radians(GIRO_MAXIMO))
    elegidas = set()
    for a, pa in enumerate(piezas):
        if pa['tipo'] != 'raya':
            continue
        d = (pa['dx'], pa['dy'])
        for b in arbol.query_ball_point(centros[a], VECINDAD_PX):
            pb = piezas[b]
            if b <= a or pb['tipo'] != 'raya' or abs(pb['dx'] * d[0] + pb['dy'] * d[1]) < cos_max:
                continue
            vx, vy = pb['cx'] - pa['cx'], pb['cy'] - pa['cy']
            if abs(-vx * d[1] + vy * d[0]) > ALINEADO_PX:
                continue
            hueco = abs(vx * d[0] + vy * d[1]) - (pa['largo'] + pb['largo']) / 2
            if not HUECO_PX[0] <= hueco <= HUECO_PX[1]:
                continue
            medio = ((pa['cx'] + pb['cx']) / 2, (pa['cy'] + pb['cy']) / 2)
            for c in arbol.query_ball_point(medio, hueco / 2 + ALINEADO_PX):
                pc = piezas[c]
                if pc['tipo'] == 'punto' and abs(-(pc['cx'] - pa['cx']) * d[1] + (pc['cy'] - pa['cy']) * d[0]) <= ALINEADO_PX:
                    elegidas |= {a, b, c}
    return elegidas


def mascara_de_trazo(negro):
    """Solo los píxeles del trazo y punto (las piezas que encadenar elige)."""
    import numpy as np
    etiquetas, piezas = _componentes(negro)
    elegidas = [piezas[i]['etiqueta'] for i in encadenar(piezas)]
    return np.isin(etiquetas, elegidas) if elegidas else np.zeros(negro.shape, bool)


def _unitario(a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy)
    return dx / n, dy / n


def mejor_recta(mascara, origen, tramo, radio=RADIO_PX, margen=MARGEN_PX):
    """La recta que más trazo cubre cerca del tramo: (s0, s1), lo que se corre su inicio y su final hacia la normal
    izquierda (-uy, ux), cada uno entre -radio y +radio px; o None si ninguna cubre COBERTURA_MINIMA del tramo. Cubre un
    paso si hay trazo a un píxel o menos de la recta. Si varias cubren lo mismo (el trazo tiene grosor), el centro de
    todas ellas."""
    import numpy as np
    a, b = tramo
    ux, uy = _unitario(a, b)
    nx, ny = -uy, ux
    largo = math.dist(a, b)
    k = np.arange(int(margen), int(largo - margen) + 1)
    if len(k) == 0:
        return None
    s = np.arange(-radio, radio + 1)
    s0, s1, kk = np.meshgrid(s, s, k, indexing='ij')
    corr = s0 + (s1 - s0) * kk / largo
    filas, columnas = mascara.shape
    cubre = np.zeros(corr.shape, bool)
    for banda in (-1, 0, 1):
        x = np.rint(a[0] + ux * kk + nx * (corr + banda) - origen[0]).astype(int)
        y = np.rint(a[1] + uy * kk + ny * (corr + banda) - origen[1]).astype(int)
        dentro = (x >= 0) & (x < columnas) & (y >= 0) & (y < filas)
        cubre |= dentro & mascara[np.clip(y, 0, filas - 1), np.clip(x, 0, columnas - 1)]
    cobertura = cubre.mean(axis=2)
    mejor = cobertura.max()
    if mejor < COBERTURA_MINIMA:
        return None
    i, j = np.nonzero(cobertura == mejor)
    return round(float(s[i].mean()), 2), round(float(s[j].mean()), 2)


def desplazar(guia, desplazamientos):
    """La guía con cada tramo corrido su desplazamiento (px hacia la normal izquierda; None es 0). En cada quiebre, el
    cruce de las dos rectas corridas; si los tramos son casi paralelos, o el cruce cae a más de ESQUINA_MAXIMA_PX de las
    puntas corridas (dos rectas que se cortan de refilón), el promedio de las dos puntas."""
    pares = [(0, 0) if x is None else (x, x) if isinstance(x, (int, float)) else tuple(x) for x in desplazamientos]
    rectas = []  # cada tramo corrido: su inicio y su final
    for (a, b), (s0, s1) in zip(zip(guia, guia[1:]), pares):
        ux, uy = _unitario(a, b)
        rectas.append(((a[0] - uy * s0, a[1] + ux * s0), (b[0] - uy * s1, b[1] + ux * s1)))
    redondo = lambda p: (round(p[0], 2) + 0.0, round(p[1], 2) + 0.0)
    salida = [redondo(rectas[0][0])]
    for (p0, p1), (q0, q1) in zip(rectas, rectas[1:]):
        u0, u1 = _unitario(p0, p1), _unitario(q0, q1)
        cruz = u0[0] * u1[1] - u0[1] * u1[0]
        if abs(cruz) < CASI_PARALELOS:
            salida.append(redondo(((p1[0] + q0[0]) / 2, (p1[1] + q0[1]) / 2)))
            continue
        # p0 + u0·a = q0 + u1·b
        a = ((q0[0] - p0[0]) * u1[1] - (q0[1] - p0[1]) * u1[0]) / cruz
        cruce = (p0[0] + u0[0] * a, p0[1] + u0[1] * a)
        medio = ((p1[0] + q0[0]) / 2, (p1[1] + q0[1]) / 2)
        salida.append(redondo(cruce if math.dist(cruce, medio) <= ESQUINA_MAXIMA_PX else medio))
    salida.append(redondo(rectas[-1][1]))
    return salida


def ajustar_guia(guia, mascaras, origen, radio=RADIO_PX, pasadas=PASADAS):
    """La guía corrida hacia el trazo, en hasta `pasadas` vueltas (cada una parte de la anterior: un tramo que en la
    primera solo roza el trazo con el borde del radio queda centrado en la segunda). En cada tramo se prueba
    `mascaras` en orden (el trazo negro y, donde no hay, la línea roja de las parroquias que lo tapa) y vale la primera
    que tiene trazo. Devuelve (guía nueva, por tramo el nombre de la máscara que lo corrió la última vez, o None)."""
    actual = [tuple(p) for p in guia]
    registro = [None] * (len(guia) - 1)
    for _ in range(pasadas):
        desp = []
        for k, tramo in enumerate(zip(actual, actual[1:])):
            hallado = None
            for nombre, mascara in zip(NOMBRES_DE_MASCARA, mascaras):
                hallado = mejor_recta(mascara, origen, tramo, radio=radio)
                if hallado is not None:
                    registro[k] = nombre
                    break
            desp.append(hallado)
        if all(d is None or max(map(abs, d)) < 0.5 for d in desp):
            break
        actual = desplazar(actual, desp)
    return actual, registro


def pegar_extremos(lineas, maximo=UNION_PX):
    """Las líneas con cada punta que queda a menos de `maximo` px de otra línea llevada al punto más cercano de esa
    otra (cierra las T y las esquinas compartidas). No muta la entrada."""
    from shapely.geometry import LineString, Point
    salida = [list(map(tuple, l)) for l in lineas]
    for i in range(len(salida)):
        for k in (0, -1):
            p = Point(salida[i][k])
            cand = []
            for j, otra in enumerate(salida):
                if j == i:
                    continue
                geo = LineString(otra)
                cand.append((geo.distance(p), geo))
            if not cand:
                continue
            dist, geo = min(cand, key=lambda c: c[0])
            if 0 < dist <= maximo:
                q = geo.interpolate(geo.project(p))
                salida[i][k] = (round(q.x, 2) + 0.0, round(q.y, 2) + 0.0)
    return salida


def sin_retrocesos(linea, coseno=COSENO_RETROCESO):
    """La línea sin los dientes que deja el despeje en una calle más angosta que el lecho: se quita cada vértice donde
    la línea gira más de lo que dice `coseno` (vuelve sobre sí misma), hasta que no queda ninguno. Las puntas quedan."""
    salida = [tuple(p) for p in linea]
    cambio = True
    while cambio and len(salida) > 2:
        cambio = False
        for k in range(1, len(salida) - 1):
            a, p, c = salida[k - 1], salida[k], salida[k + 1]
            u, v = (p[0] - a[0], p[1] - a[1]), (c[0] - p[0], c[1] - p[1])
            n = math.hypot(*u) * math.hypot(*v)
            if n and (u[0] * v[0] + u[1] * v[1]) / n < coseno:
                del salida[k]
                cambio = True
                break
    return salida


def leer_plano():
    """Del plano calzado, el negro (oscuro y sin color) y el rojo de la línea de las parroquias (el mismo umbral que
    tools/geo/tranvias_1911.py), con su esquina en el mosaico."""
    import numpy as np
    from PIL import Image
    Image.MAX_IMAGE_PIXELS = None
    a = np.asarray(Image.open(CALZADO).convert('RGB')).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    negro = (a.sum(axis=2) < 330) & (a.max(axis=2) - a.min(axis=2) < 60)
    rojo = (r > 140) & (r - g > 60) & (r - b > 45) & (g < 140)
    return negro, rojo, RECORTE[:2]


def manzanas_1889():
    from shapely.geometry import Polygon
    informe = json.loads(INFORME.read_text())
    return [Polygon(m.get('limite') or m['poligono']).buffer(0) for m in informe['manzanas']]


def escribir_lecturas(lineas):
    texto = VIAS_JS.read_text()
    bloque = '{\n  "1889": [\n' + ',\n'.join('    ' + json.dumps(l, separators=(',', ':')) for l in lineas) + '\n  ]\n}'
    nuevo, n = re.subn(r'const LECTURAS = \{.*?\} // fin de las lecturas', lambda _: f'const LECTURAS = {bloque} // fin de las lecturas', texto, flags=re.S)
    if n != 1:
        raise ValueError('no encuentro el bloque LECTURAS en tranvias-vias-1889.js')
    VIAS_JS.write_text(nuevo)


def main():
    from shapely.geometry import LineString
    from shapely.ops import unary_union
    negro, rojo, origen = leer_plano()
    mascaras = [mascara_de_trazo(negro), rojo]
    ajustadas, registro = [], {}
    for nombre, guia in GUIAS.items():
        nueva, registro[nombre] = ajustar_guia(guia, mascaras, origen)
        ajustadas.append(nueva)
    pegadas = pegar_extremos(ajustadas)
    manzanas = manzanas_1889()
    lineas, cortes, corridos = t11.despejar(pegadas, manzanas)
    lineas = t11.sin_duplicados([[list(p) for p in sin_retrocesos(l)] for l in lineas])
    union = unary_union(manzanas)
    eje = unary_union([LineString(l) for l in lineas])
    medio = t11.HOLGURA_M - 0.5
    tramos = [r for regs in registro.values() for r in regs]
    largo = lambda nombre: round(sum(math.dist(a, b) for g, regs in zip(ajustadas, registro.values())
                                     for (a, b), r in zip(zip(g, g[1:]), regs) if r == nombre) * METRO)
    generado = {
        'guias': len(GUIAS), 'tramos': len(tramos),
        'tramosPorElTrazo': tramos.count('trazo'), 'tramosPorElRojo': tramos.count('rojo'),
        'tramosSinAjuste': tramos.count(None),
        'largoPorElTrazoM': largo('trazo'), 'largoPorElRojoM': largo('rojo'), 'largoSinAjusteM': largo(None),
        'corrimientoMedioM': round(sum(math.dist(p, q) for g, n in zip(GUIAS.values(), ajustadas) for p, q in zip(g, n))
                                   / sum(len(g) for g in GUIAS.values()) * METRO, 1),
        'verticesCorridos': corridos, 'cortes': len(cortes), 'cortadoM': sum(c[2] for c in cortes),
        'lineas': len(lineas), 'vertices': sum(len(l) for l in lineas), 'largoM': round(eje.length * METRO),
        'ejeDentroDeManzanasM': round(eje.intersection(union).length * METRO),
        'lechoPisaManzanasM2': round(eje.buffer(medio / METRO, cap_style='flat').intersection(union).area * METRO ** 2),
    }
    escribir_lecturas(lineas)
    dossier = json.loads(DOSSIER.read_text()) if DOSSIER.exists() else {}
    dossier.pop('desplazamientos', None)
    dossier['generado'] = generado
    dossier['ajustePorTramo'] = registro
    dossier['guiasAjustadas'] = {n: [[round(x, 1), round(y, 1)] for x, y in g] for n, g in zip(GUIAS, ajustadas)}
    dossier['cortes'] = cortes
    DOSSIER.write_text(json.dumps(dossier, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(generado, ensure_ascii=False))


if __name__ == '__main__':
    main()
