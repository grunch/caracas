"""Los trazados de los parques de #265 y del Monumento a Carabobo de El Paraíso (#266), leídos en los planos calzados.

Uso: .venv/bin/python tools/geo/parques_trazado.py [--vista carpeta]
Escribe src/hitos/datos/parques-trazado.js: por pieza y por plano, los polígonos (en píxeles del mosaico de 1936) de
cada clase de suelo, y en docs/parques-georreferencia.json (clave «generado») las áreas, los conteos y los
corrimientos. Con --vista deja una imagen por plano con lo extraído encima, para revisarlo a ojo.

Parque Carabobo (1889, 1911 y 1936): los canteros son el verde de cada plano (Mestre, Razetti, DCN), cerrado para
tapar las letras y las líneas que los cruzan; los cuatro recuadros rojos de 1911 (los bustos que la leyenda de 1911
pone en la plaza Z) quedan dentro del cantero que los rodea. Cada plano se lleva al centro de los canteros de 1936
con una traslación (el sitio no se movió: 1889 cae a 3,3 m y 1911 a pocos metros, dentro del error de sus calces) y
se recorta con el cuadro del hito (src/hitos/datos/parques.js). Los caminos son el cuadro menos los canteros.

Los Caobos (1936): los caminos que el plano dibuja con doble línea. Se buscan las líneas rectas del plano (trazos
oscuros que contienen un segmento de 20 m: los árboles y las letras no), y lo libre entre ellas que es angosto como un
camino (no cabe un disco de 5,5 m de radio) es camino; lo ancho es prado. Se recorta con la parte del parque que se
dibuja (PARQUE_CAOBOS), sin la avenida que lo cruza ni el pabellón, y se suman a mano dos cruces redondos que el
filtro de ancho no ve. Ningún parterre: el plano no los dibuja.

Plazas Petión y Camilo Torres con el Monumento a Carabobo (1936): los jardines son el verde del plano; cada plaza es
el rectángulo leído a ojo de su borde (PLAZAS_PETION_TORRES) menos la redoma, y sus caminos, la plaza menos los
jardines. El pedestal es el cuadrado girado que el plano dibuja en el centro de la redoma (PEDESTAL_INDIA).
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from shapely.affinity import affine_transform
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from skimage.measure import find_contours
from skimage.morphology import closing, disk, opening, remove_small_holes, remove_small_objects

Image.MAX_IMAGE_PIXELS = None
RAIZ = Path(__file__).resolve().parents[2]
SALIDA = RAIZ / 'src/hitos/datos/parques-trazado.js'
DOSSIER = RAIZ / 'docs/parques-georreferencia.json'
# las manzanas que levantan casas en 1936 y 1946 (specs/13, R13): ningún camino del suelo va sobre ellas
MANZANAS = [RAIZ / f'fuentes/derivados/retiro{anio}/manzanas-{anio}-informe.json' for anio in (1936, 1946)]
METRO = 0.5
SIMPLIFICAR_PX = 1.5  # 0,75 m: el trazado va en el JS de los hitos, así que se guarda liviano
MIN_PIEZA_PX = 16  # 4 m²: lo que queda menor no se dibuja

# --- Parque Carabobo: el marco de src/hitos/datos/parques.js (centro de los canteros de 1936 y eje del lado largo) ---
CENTRO_CARABOBO = (11086.4, 7809.0)
EJE_CARABOBO = (0.9821, 0.1882)
CANTEROS_CARABOBO_M = (107.0, 100.6)  # el rectángulo mínimo del verde del plano de 1936
CUADRO_CARABOBO_M = (115.0, 108.6)  # los canteros más 4 m de vuelta por lado
RECORTE_CARABOBO = (10930, 7660, 11250, 7965)

# El verde de los canteros en cada plano (RGB). Calibrado mirando las vistas de --vista; ver docs/issue-265-parques.md.
def verde_1936(r, g, b):
    return (g > 200) & (g - b > 40) & (g - r > 12)


def verde_1911(r, g, b):
    # el oliva de los canteros de Razetti: más claro que la línea negra, más verde que el papel crema
    return (g - b > 36) & (g > 130) & (r < 205)


def rojo_1911(r, g, b):
    return (r > 150) & (r - g > 70) & (r - b > 70)


def verde_1889(r, g, b):
    return (g > r + 4) & (g > b + 15) & (g > 165) & (r < 215)


# --- Los Caobos (1936): los caminos de doble línea, leídos por su forma (ver caminos_caobos) ---
RECORTE_CAOBOS = (12700, 8000, 14650, 8800)
# la parte del parque que se dibuja, leída a ojo: de Bellas Artes al cruce del triángulo (x = 13830), y del borde
# de las casas al norte hasta el Guaire al sur. Al este de ese cruce el plano dibuja la avenida de doble calzada con
# su camellón («Ave. de Los Caobos») y unos caminos que sus líneas rotas no dejan leer: no se dibujan.
PARQUE_CAOBOS = [(12780, 8060), (13640, 8090), (13830, 8120), (13830, 8660), (13300, 8690), (12780, 8640),
                 (12760, 8560), (12780, 8280)]
# la avenida que cruza el parque de oeste a este (el plano de 1946 la rotula «Avenida Los Caobos» y el de 1936
# «Ave. de Los Caobos» más al este): es calle, no camino; su eje, leído a ojo, y su media calzada con las líneas
AVENIDA_CAOBOS = ([(12780, 8071), (12825, 8081), (13325, 8237), (13700, 8329), (13850, 8366)], 16)
# el pabellón del sur (el edificio con patio del plano): su contorno no es un camino
PABELLON_CAOBOS = [(13000, 8620), (13150, 8620), (13150, 8720), (13000, 8720)]
# los cruces redondos (más anchos que un camino, así que el filtro de ancho no los ve): centro y radio en píxeles
CRUCES_CAOBOS = [(13256, 8319, 20), (12775, 8552, 16)]
LARGO_LINEA_PX = 41  # una línea del plano es un trazo oscuro recto de al menos 20 m: los árboles y las letras no lo son
RADIO_CAMINO_PX = 11  # lo libre que no contiene un disco de 11 px (5,5 m de radio) es un camino; lo demás, prado

# --- Plazas Petión y Camilo Torres (1936): las esquinas de cada plaza (norte, este, sur, oeste), leídas a ojo con
# rejilla de 10 px; la leyenda de Razetti de 1911 pone la F (Petión) al noroeste de la redoma y la E (Camilo Torres)
# al sureste. La redoma del medio, por donde pasa la avenida, no es plaza: se le quita a las dos.
PLAZAS_PETION_TORRES = {
    'petion': [(5299.1, 10376.4), (5427.7, 10514.0), (5325.5, 10618.6), (5193.6, 10480.0)],
    'camilo_torres': [(5442.7, 10536.8), (5579.1, 10666.4), (5474.5, 10768.6), (5347.3, 10626.4)],
}
REDOMA_INDIA = (5384.8, 10571.2, 42)  # centro y radio (21 m) del claro redondo entre las dos plazas
# el cuadrado girado que el plano de 1936 dibuja en el centro de la redoma (de punta a punta, 8,8 m)
PEDESTAL_INDIA = [(5384.8, 10562.4), (5393.6, 10571.2), (5384.8, 10580.0), (5376.0, 10571.2)]
RECORTE_INDIA = (5180, 10360, 5600, 10780)


def leer(anio, recorte):
    """El recorte (píxeles del mosaico) del plano de ese año: el mosaico en 1936, el calzado en los demás."""
    if anio == 1936:
        im, (x0, y0) = Image.open(RAIZ / 'fuentes/derivados/1936/mosaico.tif'), (0, 0)
    else:
        info = json.loads((RAIZ / f'fuentes/derivados/{anio}/calzado.json').read_text())
        im, (x0, y0) = Image.open(RAIZ / f'fuentes/derivados/{anio}/calzado.tif'), info['recorte'][:2]
    x1, y1, x2, y2 = recorte
    return np.asarray(im.convert('RGB').crop((x1 - x0, y1 - y0, x2 - x0, y2 - y0))).astype(int)


def regiones(mascara, recorte):
    """La región (píxeles del mosaico) de una máscara booleana, con sus huecos."""
    x1, y1 = recorte[:2]
    anillos = [Polygon([(x1 + c - 1, y1 + f - 1) for f, c in cont])
               for cont in find_contours(np.pad(mascara, 1).astype(float), 0.5)]
    anillos = [a.buffer(0) for a in anillos if len(a.exterior.coords) >= 4]
    union = None
    for a in sorted(anillos, key=lambda p: -p.area):
        union = a if union is None else union.symmetric_difference(a)
    return union if union is not None else Polygon()


def rectangulo(centro, eje, ancho_m, fondo_m):
    """El rectángulo de ancho (a lo largo del eje) por fondo, en píxeles del mosaico."""
    (cx, cy), (ux, uy) = centro, eje
    n = (ux * ux + uy * uy) ** 0.5
    ux, uy = ux / n, uy / n
    a, b = ancho_m / 2 / METRO, fondo_m / 2 / METRO
    return Polygon([(cx + sa * a * ux - sb * b * uy, cy + sa * a * uy + sb * b * ux)
                    for sa, sb in [(-1, -1), (1, -1), (1, 1), (-1, 1)]])


def canteros_carabobo(anio):
    a = leer(anio, RECORTE_CARABOBO)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    verde = {1936: verde_1936, 1911: verde_1911, 1889: verde_1889}[anio](r, g, b)
    if anio == 1911:
        verde |= rojo_1911(r, g, b)
    # cerrar tapa las letras y el punteado; las líneas negras entre cantero y camino no se tapan (más de 2 px)
    verde = closing(verde, disk(2))
    verde = remove_small_holes(verde, max_size=400)
    verde = remove_small_objects(opening(verde, disk(1)), max_size=200)
    cuadro = rectangulo(CENTRO_CARABOBO, EJE_CARABOBO, *CUADRO_CARABOBO_M)
    # solo lo que cae cerca del cuadro (el verde de un patio vecino no cuenta)
    leido = regiones(verde, RECORTE_CARABOBO).intersection(cuadro.buffer(10)).buffer(0)
    ajuste, medidas = ajustar_a_canteros(leido)
    canteros = affine_transform(leido, ajuste).intersection(cuadro).buffer(0)
    caminos = cuadro.difference(canteros).buffer(0)
    return a, leido, {'canteros': canteros, 'caminos': caminos}, medidas


def ajustar_a_canteros(leido):
    """La afinidad que lleva el rectángulo mínimo de los canteros leídos al de 1936 (mismo centro, eje y lados).

    El sitio no cambió: lo que difiere de un plano a otro (el centro, unos metros; los lados, hasta un 10 %) es
    error de dibujo y de calce, así que se conserva el reparto interior de cada plano y se le da el cuadro de 1936."""
    xs, ys = leido.minimum_rotated_rectangle.exterior.coords.xy
    c = leido.minimum_rotated_rectangle.centroid
    l1 = np.array([xs[1] - xs[0], ys[1] - ys[0]])
    l2 = np.array([xs[2] - xs[1], ys[2] - ys[1]])
    eje = np.array(EJE_CARABOBO) / np.hypot(*EJE_CARABOBO)
    # el lado del rectángulo que va con el eje (el ancho, 107 m) y el otro (el fondo, 100,6 m)
    largo, corto = (l1, l2) if abs(l1 @ eje) / np.linalg.norm(l1) > abs(l2 @ eje) / np.linalg.norm(l2) else (l2, l1)
    u = largo / np.linalg.norm(largo) * np.sign(largo @ eje)
    v = np.array([-u[1], u[0]])
    w = np.array([-eje[1], eje[0]])
    sa = CANTEROS_CARABOBO_M[0] / (np.linalg.norm(largo) * METRO)
    sb = CANTEROS_CARABOBO_M[1] / (np.linalg.norm(corto) * METRO)
    # p' = C36 + eje·sa·(u·(p − c)) + w·sb·(v·(p − c))
    m = np.outer(eje, u) * sa + np.outer(w, v) * sb
    t = np.array(CENTRO_CARABOBO) - m @ np.array([c.x, c.y])
    giro = float(np.degrees(np.arctan2(u[1], u[0]) - np.arctan2(eje[1], eje[0])))
    return [m[0, 0], m[0, 1], m[1, 0], m[1, 1], t[0], t[1]], {
        'centroLeidoPx': [round(c.x, 1), round(c.y, 1)],
        'corrimientoM': [round((CENTRO_CARABOBO[0] - c.x) * METRO, 2), round((CENTRO_CARABOBO[1] - c.y) * METRO, 2)],
        'canterosLeidosM': [round(float(np.linalg.norm(largo)) * METRO, 1), round(float(np.linalg.norm(corto)) * METRO, 1)],
        'escala': [round(float(sa), 3), round(float(sb), 3)], 'giroGrados': round(giro, 2)}


def lineas_rectas(oscuro, largo=LARGO_LINEA_PX):
    """Los trazos oscuros que contienen un segmento recto de `largo` píxeles en alguna dirección (cada 3°)."""
    import cv2
    lin = np.zeros_like(oscuro)
    c = largo // 2
    for ang in np.arange(0, 180, 3):
        k = np.zeros((largo, largo), np.uint8)
        dx, dy = np.cos(np.radians(ang)) * c, np.sin(np.radians(ang)) * c
        cv2.line(k, (int(round(c - dx)), int(round(c - dy))), (int(round(c + dx)), int(round(c + dy))), 1, 1)
        lin |= cv2.morphologyEx(oscuro, cv2.MORPH_OPEN, k)
    return cv2.dilate(lin, np.ones((3, 3), np.uint8)) > 0


def caminos_caobos():
    """Los caminos de Los Caobos en 1936: lo libre entre las líneas rectas del plano que es angosto como un camino."""
    import cv2
    a = leer(1936, RECORTE_CAOBOS)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    oscuro = ((r + g + b) < 480) & (np.abs(r - g) < 45) & (np.abs(g - b) < 60)
    oscuro = cv2.dilate(oscuro.astype(np.uint8), np.ones((2, 2), np.uint8))
    libre = ~lineas_rectas(oscuro)
    angosto = libre & ~opening(libre, disk(RADIO_CAMINO_PX))
    angosto = remove_small_objects(angosto, max_size=400)
    # cerrar une los tramos a través de los cruces sin cruzar una línea del plano
    caminos = remove_small_objects(libre & closing(angosto, disk(RADIO_CAMINO_PX)), max_size=400)
    region = regiones(caminos, RECORTE_CAOBOS)
    cruces = unary_union([Point(x, y).buffer(radio) for x, y, radio in CRUCES_CAOBOS]) \
        if CRUCES_CAOBOS else Polygon()
    avenida = LineString(AVENIDA_CAOBOS[0]).buffer(AVENIDA_CAOBOS[1])
    region = (unary_union([region, cruces]).intersection(Polygon(PARQUE_CAOBOS)).difference(Polygon(PABELLON_CAOBOS))
              .difference(avenida).difference(manzanas()))
    return a, region.buffer(0)


def manzanas():
    """La unión de las manzanas de 1936 y 1946 de los informes de retiro (su límite, o su polígono si no lo tiene)."""
    poligonos = []
    for ruta in MANZANAS:
        for m in json.loads(ruta.read_text())['manzanas']:
            poligonos.append(Polygon(m.get('limite') or m['poligono']).buffer(0))
    return unary_union(poligonos)


def plazas_india():
    """Las dos plazas gemelas de 1936 (jardines y caminos) y el pedestal entre ellas."""
    a = leer(1936, RECORTE_INDIA)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    verde = remove_small_objects(opening(closing(verde_1936(r, g, b), disk(1)), disk(1)), max_size=40)
    redoma = Point(REDOMA_INDIA[:2]).buffer(REDOMA_INDIA[2])
    plazas = unary_union([Polygon(p) for p in PLAZAS_PETION_TORRES.values()]).difference(redoma)
    jardines = regiones(verde, RECORTE_INDIA).intersection(plazas).buffer(0)
    caminos = plazas.difference(jardines).buffer(0)
    pedestal = Polygon(PEDESTAL_INDIA)
    return a, {'plazas': plazas, 'jardines': jardines, 'caminos': caminos, 'pedestal': pedestal}


def anillos(geom, simplificar=SIMPLIFICAR_PX, decimales=0):
    """Cada polígono de la región como [contorno, ...huecos], cada anillo plano [x0, y0, x1, y1…] en píxeles del mosaico
    (enteros: medio metro; el pedestal, con un decimal)."""
    geom = geom.simplify(simplificar).buffer(0)
    partes = geom.geoms if hasattr(geom, 'geoms') else [geom]
    redondo = (lambda v: round(v)) if decimales == 0 else (lambda v: round(v, decimales))
    plano = lambda r: [v for x, y in list(r.coords)[:-1] for v in (redondo(x), redondo(y))]
    return [[plano(p.exterior), *[plano(h) for h in p.interiors if Polygon(h).area >= MIN_PIEZA_PX]]
            for p in partes if p.geom_type == 'Polygon' and p.area >= MIN_PIEZA_PX]


def area_m2(capa):
    total = 0.0
    for c in capa:
        par = lambda r: list(zip(r[::2], r[1::2]))
        total += Polygon(par(c[0]), [par(h) for h in c[1:]]).area
    return round(total * METRO ** 2)


def vista(a, recorte, capas, ruta):
    im = Image.fromarray(a.astype(np.uint8)).convert('RGBA')
    capa = Image.new('RGBA', im.size)
    d = ImageDraw.Draw(capa)
    colores = {'canteros': (0, 160, 0, 110), 'jardines': (0, 160, 0, 110), 'caminos': (255, 0, 0, 90),
               'pedestal': (0, 0, 255, 160)}
    x1, y1 = recorte[:2]
    for nombre, geom in capas.items():
        partes = geom.geoms if hasattr(geom, 'geoms') else [geom]
        for p in partes:
            if p.is_empty or p.geom_type != 'Polygon':
                continue
            d.polygon([(x - x1, y - y1) for x, y in p.exterior.coords], fill=colores[nombre], outline=(0, 0, 0, 160))
            for h in p.interiors:
                d.polygon([(x - x1, y - y1) for x, y in h.coords], fill=(255, 255, 255, 60), outline=(0, 0, 0, 160))
    Image.alpha_composite(im, capa).convert('RGB').resize((im.width * 2, im.height * 2)).save(ruta)


# Lo que va al sitio: los caminos de Carabobo y de las plazas de La India no se guardan, porque son el resto del cuadro
# (o de la plaza): el sitio pone una losa de tierra entera y los canteros encima (src/hitos/datos/parques.js), y el
# archivo pesa la mitad. Sus áreas sí quedan en el dossier.
SE_GUARDAN = ('canteros',)


def main():
    carpeta = Path(sys.argv[sys.argv.index('--vista') + 1]) if '--vista' in sys.argv else None
    if carpeta:
        carpeta.mkdir(parents=True, exist_ok=True)
    salida, generado = {}, {}
    for anio in (1889, 1911, 1936):
        a, leido, capas, medidas = canteros_carabobo(anio)
        leidas = {k: anillos(v) for k, v in capas.items()}
        salida[f'CARABOBO_{anio}'] = {k: leidas[k] for k in SE_GUARDAN}
        generado[f'carabobo_{anio}'] = {**medidas, 'areasM2': {k: area_m2(v) for k, v in leidas.items()}}
        if carpeta:
            vista(a, RECORTE_CARABOBO, {'canteros': leido}, carpeta / f'carabobo-{anio}-leido.png')
            vista(leer(1936, RECORTE_CARABOBO), RECORTE_CARABOBO, capas, carpeta / f'carabobo-{anio}-sobre-1936.png')
    a, caminos = caminos_caobos()
    salida['CAOBOS_1936'] = {'caminos': anillos(caminos)}
    generado['caobos_1936'] = {'areasM2': {'caminos': area_m2(salida['CAOBOS_1936']['caminos'])}}
    if carpeta:
        vista(a, RECORTE_CAOBOS, {'caminos': caminos}, carpeta / 'caobos-1936.png')
    a, capas = plazas_india()
    leidas = {k: anillos(v, 0.1, 1) if k == 'pedestal' else anillos(v) for k, v in capas.items()}
    salida['INDIA_1936'] = {k: v for k, v in leidas.items() if k != 'caminos'}
    generado['india_1936'] = {'areasM2': {k: area_m2(v) for k, v in leidas.items() if k != 'plazas'}}
    if carpeta:
        capas = {k: v for k, v in capas.items() if k != 'plazas'}
        vista(a, RECORTE_INDIA, capas, carpeta / 'india-1936.png')
    escribir(salida, generado)


def en_diferencias(capa):
    """Cada anillo con su primer vértice entero y los demás como diferencia con el de dos lugares antes (x con x, y con y)."""
    return [[[v if i < 2 else round(v - anillo[i - 2], 1) for i, v in enumerate(anillo)] for anillo in poligono]
            for poligono in capa]


def escribir(salida, generado):
    cuerpo = ''.join(f'  {pieza}: Object.freeze({{\n' + ''.join(f'    {clase}: capa({json.dumps(en_diferencias(capa), separators=(",", ":"))}),\n'
                                                                for clase, capa in capas.items()) + '  }),\n'
                     for pieza, capas in salida.items())
    SALIDA.write_text(
        '// Generado por tools/geo/parques_trazado.py: no editar a mano. Los trazados de los parques de #265 y de las\n'
        '// plazas del Monumento a Carabobo de El Paraíso (#266), por plano: cada clase de suelo como lista de polígonos\n'
        '// [contorno, ...huecos], cada anillo plano [x0, y0, x1, y1…] en píxeles del mosaico de 1936. Cifras y método en\n'
        '// docs/parques-georreferencia.json (clave «generado»). En el archivo, cada vértice va como diferencia con el anterior\n'
        '// (pesa la mitad comprimido); TRAZADOS los trae ya en píxeles.\n'
        'const absolutos = (anillo) => {\n'
        '  const s = [...anillo]\n'
        '  for (let i = 2; i < s.length; i++) s[i] = Math.round((s[i] + s[i - 2]) * 10) / 10\n'
        '  return s\n'
        '}\n'
        'const capa = (poligonos) => Object.freeze(poligonos.map((p) => Object.freeze(p.map(absolutos))))\n'
        f'export const TRAZADOS = Object.freeze({{\n{cuerpo}}})\n')
    # la clave «generado» va al final del dossier, una línea por pieza; el resto del archivo queda como está
    texto = DOSSIER.read_text().rstrip()
    corte = texto.find(',\n  "generado": {')
    texto = (texto[:corte] if corte >= 0 else texto[:-1].rstrip()) + ',\n  "generado": {\n' + ',\n'.join(
        f'    {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in generado.items()) + '\n  }\n}\n'
    json.loads(texto)
    DOSSIER.write_text(texto)
    print(json.dumps(generado, ensure_ascii=False))


if __name__ == '__main__':
    main()
