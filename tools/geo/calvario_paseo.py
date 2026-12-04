"""El paseo de El Calvario (#436) leído en los planos calzados: caminos, explanada, jardines y escalinata.

Uso: .venv/bin/python tools/geo/calvario_paseo.py [--vista carpeta]
Escribe src/hitos/datos/calvario-paseo-trazado.js: por plano (1889, 1911, 1936 y 1946), los polígonos (en píxeles del
mosaico de 1936) de cada clase de suelo, y en docs/calvario-paseo-georreferencia.json (clave «generado») el calce
local, las áreas y los conteos. Con --vista deja una imagen por plano con lo extraído encima, para revisarlo a ojo.

Método (plano de Mestre de 1889): los caminos y la explanada son el papel crema entre las dos líneas negras de su
borde, sobre el sombreado pardo del cerro. Se clasifica el crema por color, se abre con un disco de 3 px (lo que no
cabe en él es el claro entre dos rayas del sombreado, no un camino) y se recorta con el contorno del cerro leído a
ojo (sin las calles del pie ni las manzanas). Los jardines son el verde del plano. La escalinata es el abanico
rayado al este, leído a ojo. El cerro está mal calzado en 1889: todo se lleva al mosaico con una semejanza ajustada
a cuatro puntos del cerro (CONTROLES_1889) y se recorta lo que cae en la capilla o en una manzana de 1889. Cada
región se simplifica (1 m) y se guarda como polígonos; el sitio los parte en triángulos de 16 m de lado como máximo
(src/hitos/datos/trazado-suelo.js), que van a una losa que sigue el terreno.

Plano de Razetti de 1911: los caminos y la explanada son el papel sin el rayado oliva del cerro (menos del 12 % de
rayado en 7 × 7 px, sin las líneas negras ni el azul del estanque), abierto con un disco de 2 px y recortado con el
contorno del cerro leído a ojo. Una banda oliva lisa cruza el cerro de oeste a este y tapa el papel: dentro de ella
(BANDA_1911, leída a ojo) se rellena lo que tiene camino a menos de 35 px arriba y abajo en la misma columna, sin las
líneas negras. La escalinata es el abanico de arcos del este, leído a ojo. El cerro también está corrido en 1911
(la capilla, 25 m): se lleva al mosaico con una afín ajustada a los mismos cuatro puntos (CONTROLES_1911), porque una
semejanza los deja a 9–14 m.

Plano DCN de 1936 (el mosaico): no se leen caminos (ver LIMITES); los jardines son su verde, y las escalinatas, el
abanico rayado del este («Escalinatas») y los dos rayados chicos al este de los jardines, leídos a ojo.

Plano DCN de 1946 (el original, remuestreado al mosaico con su calce de 40 puntos, tools/geo/mapa_1946.py): los
caminos son lo blanco entre las líneas grises sobre el amarillo rayado del parque, leído como lo que tiene menos
amarillo que su entorno (12 puntos bajo el percentil 75 en 41 × 41 px). La escalinata es el abanico del este, a ojo.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from shapely import constrained_delaunay_triangles, segmentize, set_precision
from shapely.geometry import MultiPolygon, Polygon, shape
from shapely.affinity import affine_transform
from shapely.ops import unary_union
from skimage.measure import find_contours, label
from skimage.morphology import closing, disk, opening, remove_small_holes, remove_small_objects

Image.MAX_IMAGE_PIXELS = None
RAIZ = Path(__file__).resolve().parents[2]
SALIDA = RAIZ / 'src/hitos/datos/calvario-paseo-trazado.js'
DOSSIER = RAIZ / 'docs/calvario-paseo-georreferencia.json'
METRO = 0.5

# --- 1889: el recorte (píxeles del mosaico) y el contorno del cerro, leído a ojo sobre el calzado ---
RECORTE_1889 = (6800, 6600, 7900, 7350)
CERRO_1889 = [(6895, 6785), (7360, 6788), (7450, 6812), (7600, 6778), (7670, 6778), (7685, 6945), (7785, 7030),
              (7785, 7080), (7680, 7080), (7580, 7160), (7560, 7330), (6895, 7330), (6895, 7160), (6980, 7070),
              (6895, 7020)]
# el abanico de la escalinata (#436): borde exterior, de la punta norte al pie; lectura a ojo con rejilla de 20 px
ESCALINATA_1889 = [(7721, 6955), (7740, 6967), (7756, 6984), (7767, 7004), (7773, 7030), (7745, 7032), (7718, 7036),
                   (7693, 7041), (7700, 7010), (7711, 6980)]
# un píxel de cada claro del sombreado que el crema confunde con un camino (separados de ellos por la línea negra)
CLAROS_1889 = [(6917, 6796), (6952, 6794), (7052, 6812), (6966, 6858), (6898, 6959), (7563, 7270), (7170, 7260),
               (7022, 7265)]
# el sombreado ralo junto al estanque, pegado al extremo oeste de la explanada
FRANJA_ESTANQUE_1889 = [(6890, 7100), (7000, 7090), (7040, 7160), (6960, 7240), (6890, 7245)]
# el recinto de la capilla de Lourdes (src/hitos/datos/calvario.js: rectanguloPx(capilla, 19,5, 14,5, 8,75, 0)): el paseo no
# la pisa; el plano de 1889 la pone unos 25 m más al norte, y el mapa usa la planta de 1936 en todas las épocas
def _recinto_capilla():
    (x, y), (ux, uy) = (7366.4, 6944.4), (0.191, -0.982)
    n = (ux * ux + uy * uy) ** 0.5
    ux, uy = ux / n, uy / n
    esquinas = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    return [(x + ((8.75 + sa * 9.75) * ux - (sb * 7.25) * uy) / METRO, y + ((8.75 + sa * 9.75) * uy + (sb * 7.25) * ux) / METRO)
            for sa, sb in esquinas]


RECINTO_CAPILLA = _recinto_capilla()


def _rectangulo(centro, eje, ancho, fondo):
    """El rectángulo de ancho (a lo largo del eje) por fondo, en metros, centrado en un punto del mosaico."""
    (x, y), (ux, uy) = centro, eje
    n = (ux * ux + uy * uy) ** 0.5
    ux, uy = ux / n, uy / n
    return [(x + (sa * ancho / 2 * ux - sb * fondo / 2 * uy) / METRO, y + (sa * ancho / 2 * uy + sb * fondo / 2 * ux) / METRO)
            for sa, sb in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]


# el basamento del Arco de la Federación (src/hitos/datos/calvario.js, desde 1911), con un metro de holgura
RECINTO_ARCO = _rectangulo((7568.5, 6834.7), (0.986, -0.167), 18 + 2, 6.9 + 2)

# --- 1911: el plano de Razetti; lecturas en píxeles del calzado (que son los del mosaico antes del calce local) ---
CERRO_1911 = [(6895, 6800), (7000, 6790), (7100, 6800), (7250, 6838), (7565, 6838), (7740, 6995), (7815, 7105),
              (7700, 7150), (7580, 7140), (7560, 7200), (7420, 7250), (7300, 7330), (6895, 7330)]
# el eje de la banda oliva lisa que cruza el cerro (un límite pintado, sin rótulo), y su medio ancho en px
BANDA_1911 = ([(6900, 7210), (7050, 7155), (7200, 7100), (7320, 7055), (7450, 7040), (7600, 7045), (7750, 7045),
               (7800, 7050)], 20)
PUENTE_BANDA_PX = 71  # lo que tiene camino a menos de 35 px arriba y abajo, en la misma columna
# el abanico de arcos del este (la escalinata del plano de 1889 y las «Escalinatas» del de 1936), a ojo
ESCALINATA_1911 = [(7737, 6985), (7760, 6984), (7778, 6990), (7792, 7005), (7803, 7035), (7810, 7070), (7815, 7103),
                   (7795, 7107), (7775, 7100), (7764, 7078), (7754, 7050), (7745, 7020), (7737, 6998)]
# los mismos cuatro puntos que en 1889, leídos en el calzado de 1911 y en el mosaico (con rejilla de 10 px)
CONTROLES_1911 = {
    'capilla': [(7358, 6880), (7369.6, 6928.2)],  # el templo rojo (14) de la leyenda; el centro de la planta de 1936
    'viaducto': [(7376, 6820), (7371, 6856)],  # el medio del tablero del Viaducto Unión en su pie sur
    'escalinata': [(7772, 7045), (7798, 7045)],  # el medio del abanico entre su arco de adentro y el de afuera
    'estanque': [(6969, 7245), (6963, 7250)],  # la punta este del estanque
}

# --- 1936 y 1946: el cerro del parque (lo amarillo del plano de 1946, sin las calles), en píxeles del mosaico ---
CERRO_DCN = [(6895, 6960), (6960, 6900), (7000, 6862), (7100, 6845), (7300, 6858), (7560, 6850), (7585, 6870),
             (7600, 6950), (7700, 6975), (7760, 6985), (7812, 7070), (7790, 7120), (7700, 7175), (7480, 7195),
             (7350, 7230), (7200, 7235), (7050, 7190), (6895, 7130)]
ESCALINATAS_1936 = [
    # el abanico rayado del este, rotulado «Escalinatas»: entre su arco de adentro y el de afuera
    [(7762, 7027), (7800, 6993), (7815, 7005), (7826, 7025), (7830, 7045), (7829, 7070), (7822, 7093), (7768, 7063),
     (7770, 7045)],
    # dos rayados chicos al este de los jardines, del mismo dibujo pero sin rótulo
    [(7313, 7085), (7330, 7072), (7358, 7097), (7342, 7110)],
    [(7453, 7058), (7458, 7053), (7468, 7063), (7462, 7068)],
]
ESCALINATA_1946 = [(7755, 6980), (7775, 6983), (7795, 6995), (7805, 7020), (7808, 7050), (7806, 7075), (7770, 7072),
                   (7762, 7045), (7750, 7020), (7747, 7000)]
FUENTE_1946 = 'fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn/original.tif'
SIMPLIFICAR_PX = 2  # 1 m: el trazado va en el JS que se baja al abrir, así que se guarda liviano
MIN_AREA_PX = 400
MIN_PIEZA_PX = 16  # 4 m²: lo que queda menor después de recortar no se dibuja
HUECO_PX = 200  # 50 m²: un hueco menor dentro de un camino es una letra o una mancha del papel, no se deja

# El cerro está mal calzado en 1889: el calce del plano (RMS 7,81 m en toda la ciudad) tiene pocas anclas aquí, y la
# capilla, el pie del Viaducto Unión, la escalinata y la punta del estanque caen de 15 a 63 m de donde los pone el
# plano de 1936. Se corrige con una semejanza (escala, giro y traslación) ajustada a esos cuatro puntos por mínimos
# cuadrados: cada par es [lectura sobre el calzado de 1889, lectura sobre el mosaico de 1936], en píxeles.
CONTROLES_1889 = {
    'capilla': [(7392, 6884), (7369.6, 6928.2)],  # el cuadro con cruz del templo XIII; el centro de la planta de 1936
    'viaducto': [(7406, 6818), (7385, 6840)],  # el pie sur del Viaducto Unión, leído en los dos planos
    'escalinata': [(7733, 7003), (7795, 7045)],  # el centro del abanico «Escalinata»; el de las «Escalinatas»
    'estanque': [(7018, 7140), (6961, 7253)],  # la punta este del estanque
}


def ajustar_semejanza(pares):
    """(a, b, tx, ty) de x' = a·x − b·y + tx, y' = b·x + a·y + ty por mínimos cuadrados."""
    filas, valores = [], []
    for (x, y), (X, Y) in pares:
        filas += [[x, -y, 1, 0], [y, x, 0, 1]]
        valores += [X, Y]
    return tuple(float(v) for v in np.linalg.lstsq(np.array(filas, float), np.array(valores, float), rcond=None)[0])


def aplicar(p, x, y):
    a, b, tx, ty = p
    return a * x - b * y + tx, b * x + a * y + ty


def ajustar_afin(pares):
    """(a, b, c, d, e, f) de x' = a·x + b·y + c, y' = d·x + e·y + f por mínimos cuadrados."""
    A = np.array([[x, y, 1] for (x, y), _ in pares], float)
    B = np.array([destino for _, destino in pares], float)
    m = np.linalg.lstsq(A, B, rcond=None)[0]
    return tuple(float(v) for v in (m[0, 0], m[1, 0], m[2, 0], m[0, 1], m[1, 1], m[2, 1]))


def aplicar_afin(p, x, y):
    a, b, c, d, e, f = p
    return a * x + b * y + c, d * x + e * y + f


def calce_local_afin(controles):
    """La afín, sus residuos (m), los de dejar uno fuera (la afín de los otros tres, en el que falta), cuánto se corría
    cada punto sin ella y los residuos que deja la semejanza."""
    pares = list(controles.values())
    p = ajustar_afin(pares)
    q = ajustar_semejanza(pares)
    dist = lambda u, v: float(np.hypot(u[0] - v[0], u[1] - v[1])) * METRO
    residuos = {n: round(dist(aplicar_afin(p, *de), a), 2) for n, (de, a) in controles.items()}
    semejanza = {n: round(dist(aplicar(q, *de), a), 2) for n, (de, a) in controles.items()}
    fuera = lambda n: ajustar_afin([par for m, par in controles.items() if m != n])
    loo = {n: round(dist(aplicar_afin(fuera(n), *de), a), 2) for n, (de, a) in controles.items()}
    sin = {n: round(dist(de, a), 2) for n, (de, a) in controles.items()}
    return p, {'parametros': [round(v, 6) for v in p], 'residuosM': residuos, 'dejandoUnoFueraM': loo,
               'sinCorregirM': sin, 'semejanzaResiduosM': semejanza}


def calce_local(controles):
    """La semejanza, sus residuos y los de dejar uno fuera (m), y cuánto se corría cada punto sin ella."""
    pares = list(controles.values())
    p = ajustar_semejanza(pares)
    dist = lambda u, v: float(np.hypot(u[0] - v[0], u[1] - v[1])) * METRO
    residuos, loo, sin = {}, {}, {}
    for nombre, (de, a) in controles.items():
        residuos[nombre] = round(dist(aplicar(p, *de), a), 2)
        q = ajustar_semejanza([par for n, par in controles.items() if n != nombre])
        loo[nombre] = round(dist(aplicar(q, *de), a), 2)
        sin[nombre] = round(dist(de, a), 2)
    a, b = p[:2]
    return p, {'parametros': [round(v, 6) for v in p], 'escala': round(float(np.hypot(a, b)), 4),
               'giroGrados': round(float(np.degrees(np.arctan2(b, a))), 2), 'residuosM': residuos,
               'dejandoUnoFueraM': loo, 'sinCorregirM': sin}


def leer_calzado(anio, recorte):
    info = json.loads((RAIZ / f'fuentes/derivados/{anio}/calzado.json').read_text())
    x0, y0 = info['recorte'][:2]
    im = Image.open(RAIZ / f'fuentes/derivados/{anio}/calzado.tif').convert('RGB')
    x1, y1, x2, y2 = recorte
    return np.asarray(im.crop((x1 - x0, y1 - y0, x2 - x0, y2 - y0))).astype(int)


def manzanas_de(anio):
    """Las manzanas del modelo en la época (informe del paso de retiro), como polígonos en píxeles del mosaico."""
    informe = json.loads((RAIZ / f'fuentes/derivados/retiro{anio}/manzanas-{anio}-informe.json').read_text())
    out = []
    for m in informe['manzanas']:
        borde = m.get('limite') or m['poligono']  # el límite, si lo hay, es el borde real (como en hitos_manzanas.py)
        if len(borde) >= 3:
            out.append(Polygon(borde, m.get('huecos') or []).buffer(0))
    return out


def regiones(mascara, recorte):
    """Polígonos (píxeles del mosaico) de una máscara booleana."""
    x1, y1 = recorte[:2]
    rellena = np.pad(mascara, 1)
    anillos = [Polygon([(x1 + c - 1, y1 + f - 1) for f, c in cont]) for cont in find_contours(rellena.astype(float), 0.5)]
    anillos = [a.buffer(0) for a in anillos if a.is_valid or a.buffer(0).area > 0]
    # los contornos de los huecos van dentro de los de afuera: se arma por paridad (diferencia simétrica)
    union = None
    for a in sorted(anillos, key=lambda p: -p.area):
        union = a if union is None else union.symmetric_difference(a)
    return union


def triangulos(geom):
    """Solo para la vista de revisión: los triángulos de la región, en píxeles."""
    geom = segmentize(geom.simplify(SIMPLIFICAR_PX), 12)
    partes = geom.geoms if isinstance(geom, MultiPolygon) else [geom]
    return [[list(c) for c in list(t.exterior.coords)[:3]] for p in partes if p.area >= MIN_AREA_PX
            for t in constrained_delaunay_triangles(p).geoms]


def anillos(geom, simplificar=True):
    """Cada polígono de la región como [contorno, ...huecos], cada anillo plano [x0, y0, x1, y1…] en píxeles enteros.

    Con simplificar=False la región ya viene simplificada (y recortada después, para que el borde simplificado no
    vuelva a entrar en lo recortado)."""
    # sin simplificar, se lleva antes a la rejilla del píxel (set_precision deja la geometría válida en ella): redondear
    # cada vértice por su cuenta puede pellizcar un anillo, y el triangulador del sitio pierde área con eso
    geom = geom.simplify(SIMPLIFICAR_PX).buffer(0) if simplificar else set_precision(geom.buffer(0), 1.0)
    partes = geom.geoms if hasattr(geom, 'geoms') else [geom]
    def plano(r):
        # al redondear al píxel, dos vértices seguidos pueden caer en el mismo: se deja uno (el triangulador falla con
        # vértices repetidos)
        puntos = [(round(x), round(y)) for x, y in list(r.coords)[:-1]]
        puntos = [p for i, p in enumerate(puntos) if p != puntos[i - 1]]
        return [v for p in puntos for v in p]
    return [[plano(p.exterior), *[plano(h) for h in p.interiors if Polygon(h).area >= MIN_PIEZA_PX]]
            for p in partes if p.geom_type == 'Polygon' and p.area >= MIN_PIEZA_PX]


def paseo_1889():
    a = leer_calzado(1889, RECORTE_1889)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    crema = (r > 215) & (g > 200) & (b > 160) & (r - b < 70)
    crema = remove_small_objects(opening(crema, disk(3)), max_size=MIN_AREA_PX)
    # el sombreado ralo deja claros de crema entre sus rayas, separados de los caminos por su línea negra: se
    # descartan las piezas que contienen una de las semillas leídas a ojo (y la franja junto al estanque)
    piezas = label(crema, connectivity=1)
    x1, y1 = RECORTE_1889[:2]
    for x, y in CLAROS_1889:
        crema &= piezas != piezas[y - y1, x - x1]
    verde = (g > r) & (g > 175) & (r < 215) & (b < 190)
    verde = remove_small_objects(opening(verde, disk(1)), max_size=60)
    cerro = Polygon(CERRO_1889)
    escalinata = Polygon(ESCALINATA_1889)
    jardines = regiones(verde, RECORTE_1889).intersection(cerro).buffer(0)
    caminos = (regiones(crema, RECORTE_1889).intersection(cerro).difference(Polygon(FRANJA_ESTANQUE_1889))
               .difference(escalinata).difference(jardines).buffer(0))
    # al marco de 1936 con la semejanza del cerro; después, sin pisar la capilla (que usa la planta de 1936)
    p, calce = calce_local(CONTROLES_1889)
    a_, b_, tx, ty = p
    # tampoco pisa las manzanas que el modelo levanta en 1889 (R13): lo que cae en ellas se recorta, porque el calce
    # local no es exacto y las manzanas son el dato de la época
    ajenas = unary_union([Polygon(RECINTO_CAPILLA), *manzanas_de(1889)])
    llevar = lambda g: affine_transform(g, [a_, -b_, b_, a_, tx, ty]).difference(ajenas).buffer(0)
    leidas = {'caminos': caminos, 'jardines': jardines, 'escalinata': escalinata}
    return a, leidas, {k: llevar(v) for k, v in leidas.items()}, calce


def mascara_de(poligono, recorte, forma):
    """Máscara booleana (del recorte) de un polígono en píxeles del mosaico."""
    from skimage.draw import polygon as dibujar
    x1, y1 = recorte[:2]
    m = np.zeros(forma, bool)
    xs, ys = (np.array(v) for v in zip(*poligono))
    filas, columnas = dibujar(ys - y1, xs - x1, forma)
    m[filas, columnas] = True
    return m


def leer_1946(recorte):
    """El recorte (píxeles del mosaico) del original de 1946, remuestreado con su calce (vecino más cercano)."""
    import mapa_1946  # noqa: PLC0415 (trae cv2: solo se carga para leer 1946)
    calce = mapa_1946.calibrar()
    x1, y1, x2, y2 = recorte
    xx, yy = np.meshgrid(np.arange(x1, x2, dtype=float), np.arange(y1, y2, dtype=float))
    px, py = (np.asarray(v).reshape(xx.shape) for v in calce.al_viejo(xx.ravel(), yy.ravel()))
    caja = (int(px.min()) - 2, int(py.min()) - 2, int(px.max()) + 3, int(py.max()) + 3)
    original = np.asarray(Image.open(RAIZ / FUENTE_1946).convert('RGB').crop(caja)).astype(int)
    i = np.clip(np.round(px - caja[0]).astype(int), 0, original.shape[1] - 1)
    j = np.clip(np.round(py - caja[1]).astype(int), 0, original.shape[0] - 1)
    return original[j, i]


def caminos_1911(a, recorte):
    """El papel sin rayado oliva (caminos y explanada) del plano de 1911, con los cruces de la banda rellenos."""
    from scipy.ndimage import binary_closing, uniform_filter
    r, g, b = (a[..., k].astype(float) for k in range(3))
    luz = (r + g + b) / 3
    oliva = ((r - b) > 62) & (luz > 95)
    negro = luz < 110
    papel = (uniform_filter(oliva.astype(float), 7) < 0.12) & ~negro & (r - b > 15)  # sin el azul del estanque
    papel = remove_small_objects(opening(papel, disk(2)), max_size=150)
    from shapely.geometry import LineString
    banda = mascara_de(list(LineString(BANDA_1911[0]).buffer(BANDA_1911[1], cap_style=2).exterior.coords), recorte,
                       papel.shape)
    m = PUENTE_BANDA_PX // 2 + 5
    puente = binary_closing(np.pad(papel, m), structure=np.ones((PUENTE_BANDA_PX, 1)))[m:-m, m:-m]
    trazo = luz < 85  # las líneas negras, que siguen visibles sobre la banda
    puente = closing(puente & banda & ~trazo & ~papel, disk(3)) & banda & ~trazo & ~papel
    caminos = remove_small_objects((papel | puente) & mascara_de(CERRO_1911, recorte, papel.shape), max_size=MIN_AREA_PX)
    return remove_small_holes(caminos, max_size=HUECO_PX)  # las letras de los rótulos


def caminos_1946(a, recorte):
    """Lo blanco entre las líneas del parque del plano de 1946: menos amarillo que su entorno."""
    from scipy.ndimage import percentile_filter, uniform_filter
    r, g, b = (a[..., k].astype(float) for k in range(3))
    linea = (r + g + b) / 3 < 215
    amarillo = np.where(linea, 0, (r + g) / 2 - b)
    peso = (~linea).astype(float)
    local = uniform_filter(amarillo, 7) / np.maximum(uniform_filter(peso, 7), 1e-3)
    entorno = percentile_filter(local, 75, size=41)
    blanco = (entorno - local > 12) & ~linea
    blanco = remove_small_objects(opening(blanco, disk(1)), max_size=150)
    blanco = remove_small_objects(closing(blanco, disk(2)) & ~linea, max_size=200)
    blanco = remove_small_objects(blanco & mascara_de(CERRO_DCN, recorte, blanco.shape), max_size=MIN_AREA_PX // 2)
    return remove_small_holes(blanco, max_size=HUECO_PX)


def jardines_1936(a, recorte):
    """El verde de los jardines del plano de 1936, dentro del parque."""
    r, g, b = (a[..., k].astype(int) for k in range(3))
    verde = (g > r + 15) & (g > b + 30)
    verde = remove_small_objects(closing(opening(verde, disk(1)), disk(3)), max_size=40)
    return remove_small_holes(verde, max_size=HUECO_PX) & mascara_de(CERRO_DCN, recorte, verde.shape)


def recortar(geoms, ajenas):
    """Simplifica cada capa a 1 m y le quita lo ajeno (capilla, arco, manzanas): el recorte va después."""
    return {k: g.simplify(SIMPLIFICAR_PX).buffer(0).difference(ajenas).buffer(0) for k, g in geoms.items()}


def paseo_1911():
    a = leer_calzado(1911, RECORTE_1889)
    escalinata = Polygon(ESCALINATA_1911)
    caminos = regiones(caminos_1911(a, RECORTE_1889), RECORTE_1889).difference(escalinata).buffer(0)
    p, calce = calce_local_afin(CONTROLES_1911)
    a_, b_, c_, d_, e_, f_ = p
    leidas = {'caminos': caminos, 'jardines': Polygon(), 'escalinata': escalinata}
    llevadas = {k: affine_transform(v, [a_, b_, d_, e_, c_, f_]) for k, v in leidas.items()}
    ajenas = unary_union([Polygon(RECINTO_CAPILLA), Polygon(RECINTO_ARCO), *manzanas_de(1911)])
    return a, leidas, recortar(llevadas, ajenas), calce


def paseo_1936():
    a = np.asarray(Image.open(RAIZ / 'fuentes/derivados/1936/mosaico.tif').convert('RGB').crop(RECORTE_1889)).astype(int)
    escalinatas = unary_union([Polygon(e) for e in ESCALINATAS_1936])
    jardines = regiones(jardines_1936(a, RECORTE_1889), RECORTE_1889).difference(escalinatas).buffer(0)
    leidas = {'caminos': Polygon(), 'jardines': jardines, 'escalinata': escalinatas}
    ajenas = unary_union([Polygon(RECINTO_CAPILLA), Polygon(RECINTO_ARCO), *manzanas_de(1936)])
    return a, leidas, recortar(leidas, ajenas), None


def paseo_1946():
    a = leer_1946(RECORTE_1889)
    escalinata = Polygon(ESCALINATA_1946)
    caminos = regiones(caminos_1946(a, RECORTE_1889), RECORTE_1889).difference(escalinata).buffer(0)
    leidas = {'caminos': caminos, 'jardines': Polygon(), 'escalinata': escalinata}
    ajenas = unary_union([Polygon(RECINTO_CAPILLA), Polygon(RECINTO_ARCO), *manzanas_de(1946)])
    return a, leidas, recortar(leidas, ajenas), None


def vista(a, recorte, capas, ruta):
    im = Image.fromarray(a.astype(np.uint8)).convert('RGBA')
    capa = Image.new('RGBA', im.size)
    d = ImageDraw.Draw(capa)
    colores = {'caminos': (255, 0, 0, 120), 'jardines': (0, 160, 0, 140), 'escalinata': (0, 0, 255, 140)}
    x1, y1 = recorte[:2]
    for nombre, tris in capas.items():
        for t in tris:
            d.polygon([(x - x1, y - y1) for x, y in t], fill=colores[nombre], outline=(0, 0, 0, 90))
    Image.alpha_composite(im, capa).convert('RGB').save(ruta)


def area_m2(capa):
    """Área (m²) de una capa de polígonos [contorno, ...huecos] en anillos planos de píxeles."""
    anillo = lambda r: list(zip(r[::2], r[1::2]))
    return round(sum(Polygon(anillo(c[0]), [anillo(h) for h in c[1:]]).area for c in capa) * METRO ** 2)


def en_diferencias(capa):
    """Cada anillo con sus vértices como diferencia con el anterior (el primero, absoluto): pesa la mitad comprimido."""
    return [[r[:2] + [r[i] - r[i - 2] for i in range(2, len(r))] for r in poligono] for poligono in capa]


PASEOS = {'1889': paseo_1889, '1911': paseo_1911, '1936': paseo_1936, '1946': paseo_1946}


def main():
    dossier = json.loads(DOSSIER.read_text()) if DOSSIER.exists() else {}
    generado, cuerpos, vistas = {}, [], {}
    for anio, leer in PASEOS.items():
        a, leidas, geoms, calce = leer()
        # 1889 se simplifica después de recortar (como se generó en #516); los demás ya vienen simplificados
        capas = {k: anillos(v, simplificar=anio == '1889') for k, v in geoms.items()}
        cuerpo = ',\n'.join(f'  {k}: capa({json.dumps(en_diferencias(v), separators=(",", ":"))})' for k, v in capas.items())
        cuerpos.append(f'export const PASEO_{anio} = Object.freeze({{\n{cuerpo},\n}})\n')
        generado[anio] = {**({'calceLocal': calce} if calce else {}), 'areasM2': {k: area_m2(v) for k, v in capas.items()},
                          'poligonos': {k: len(v) for k, v in capas.items()},
                          'vertices': {k: sum(len(r) // 2 for c in v for r in c) for k, v in capas.items()}}
        vistas[anio] = (a, leidas)
    SALIDA.write_text(
        '// Generado por tools/geo/calvario_paseo.py: no editar a mano. El paseo de El Calvario en los planos de 1889,\n'
        '// 1911, 1936 y 1946 (#436), llevado al mosaico de 1936 (con el calce local del cerro en 1889 y 1911): por clase\n'
        '// de suelo, cada polígono como [contorno, ...huecos], cada anillo plano [x0, y0, x1, y1…] en píxeles del\n'
        '// mosaico. Cifras y método en docs/calvario-paseo-georreferencia.json. En el archivo, cada vértice va como\n'
        '// diferencia con el anterior (pesa la mitad comprimido); PASEO_<año> los trae ya en píxeles.\n'
        'const absolutos = (anillo) => {\n'
        '  const s = [...anillo]\n'
        '  for (let i = 2; i < s.length; i++) s[i] += s[i - 2]\n'
        '  return s\n'
        '}\n'
        'const capa = (poligonos) => Object.freeze(poligonos.map((p) => Object.freeze(p.map(absolutos))))\n' + ''.join(cuerpos))
    dossier['generado'] = generado
    DOSSIER.write_text(json.dumps(dossier, ensure_ascii=False, indent=1) + '\n')
    print(json.dumps({k: v['areasM2'] for k, v in generado.items()}))
    if '--vista' in sys.argv:
        carpeta = Path(sys.argv[sys.argv.index('--vista') + 1])
        carpeta.mkdir(parents=True, exist_ok=True)
        for anio, (a, leidas) in vistas.items():
            vista(a, RECORTE_1889, {k: triangulos(v) for k, v in leidas.items() if not v.is_empty}, carpeta / f'paseo-{anio}.png')


if __name__ == '__main__':
    main()
