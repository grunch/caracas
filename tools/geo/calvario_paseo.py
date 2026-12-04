"""El paseo de El Calvario (#436) leído en los planos calzados: caminos, explanada, jardines y escalinata.

Uso: .venv/bin/python tools/geo/calvario_paseo.py [--vista carpeta]
Escribe src/hitos/datos/calvario-paseo-trazado.js: los polígonos (en píxeles del mosaico de 1936) de cada clase de
suelo, y en docs/calvario-paseo-georreferencia.json (clave «generado») el calce local, las áreas y los conteos. Con --vista deja
una imagen por plano con lo extraído encima, para revisarlo a ojo.

Método (plano de Mestre de 1889): los caminos y la explanada son el papel crema entre las dos líneas negras de su
borde, sobre el sombreado pardo del cerro. Se clasifica el crema por color, se abre con un disco de 3 px (lo que no
cabe en él es el claro entre dos rayas del sombreado, no un camino) y se recorta con el contorno del cerro leído a
ojo (sin las calles del pie ni las manzanas). Los jardines son el verde del plano. La escalinata es el abanico
rayado al este, leído a ojo. El cerro está mal calzado en 1889: todo se lleva al mosaico con una semejanza ajustada
a cuatro puntos del cerro (CONTROLES_1889) y se recorta lo que cae en la capilla o en una manzana de 1889. Cada
región se simplifica (1 m) y se guarda como polígonos; el sitio los parte en triángulos de 12 m como máximo
(src/hitos/datos/calvario-paseo.js), que van a prismas que siguen el terreno.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from shapely import constrained_delaunay_triangles, segmentize
from shapely.geometry import MultiPolygon, Polygon, shape
from shapely.affinity import affine_transform
from shapely.ops import unary_union
from skimage.measure import find_contours, label
from skimage.morphology import disk, opening, remove_small_objects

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
SIMPLIFICAR_PX = 2  # 1 m: el trazado va en el JS que se baja al abrir, así que se guarda liviano
MIN_AREA_PX = 400
MIN_PIEZA_PX = 16  # 4 m²: lo que queda menor después de recortar no se dibuja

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


def anillos(geom):
    """Cada polígono de la región como [contorno, ...huecos], cada anillo plano [x0, y0, x1, y1…] en píxeles enteros."""
    geom = geom.simplify(SIMPLIFICAR_PX).buffer(0)
    partes = geom.geoms if hasattr(geom, 'geoms') else [geom]
    plano = lambda r: [v for x, y in list(r.coords)[:-1] for v in (round(x), round(y))]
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


def main():
    a, leidas, geoms, calce = paseo_1889()
    capas = {k: anillos(v) for k, v in geoms.items()}
    areas = {k: round(sum(Polygon(c[0:1] and list(zip(c[0][::2], c[0][1::2])),
                                  [list(zip(h[::2], h[1::2])) for h in c[1:]]).area for c in v) * METRO ** 2)
             for k, v in capas.items()}
    cuerpo = ',\n'.join(f'  {k}: {json.dumps(v, separators=(",", ":"))}' for k, v in capas.items())
    SALIDA.write_text(
        '// Generado por tools/geo/calvario_paseo.py: no editar a mano. El paseo de El Calvario en el plano de 1889\n'
        '// (#436), llevado al mosaico de 1936 con el calce local del cerro: por clase de suelo, cada polígono como\n'
        '// [contorno, ...huecos], cada anillo plano [x0, y0, x1, y1…] en píxeles del mosaico. Cifras y método en\n'
        '// docs/calvario-paseo-georreferencia.json.\n'
        f'export const PASEO_1889 = Object.freeze({{\n{cuerpo},\n}})\n')
    dossier = json.loads(DOSSIER.read_text()) if DOSSIER.exists() else {}
    dossier['generado'] = {'1889': {'calceLocal': calce, 'areasM2': areas,
                                   'poligonos': {k: len(v) for k, v in capas.items()},
                                   'vertices': {k: sum(len(r) // 2 for c in v for r in c) for k, v in capas.items()}}}
    DOSSIER.write_text(json.dumps(dossier, ensure_ascii=False, indent=1) + '\n')
    print(dossier['generado'])
    if '--vista' in sys.argv:
        carpeta = Path(sys.argv[sys.argv.index('--vista') + 1])
        carpeta.mkdir(parents=True, exist_ok=True)
        vista(a, RECORTE_1889, {k: triangulos(v) for k, v in leidas.items()}, carpeta / 'paseo-1889.png')


if __name__ == '__main__':
    main()
