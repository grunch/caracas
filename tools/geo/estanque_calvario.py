"""El estanque del acueducto en El Calvario (#596), leído en los planos de 1889, 1911, 1936 y 1946.

Uso: .venv/bin/python tools/geo/estanque_calvario.py [--vista carpeta]
Escribe src/hitos/datos/estanque-calvario-trazado.js (por plano, los polígonos del estanque en píxeles del mosaico de
1936) y la clave «generado» de docs/estanque-calvario-georreferencia.json (áreas, vértices, lo recortado). Con
--vista deja una imagen por plano con el contorno encima, para revisarlo a ojo.

Método:
- 1889 (Mestre) y 1911 (Razetti): el contorno de su dibujo (las líneas azules de 1889, el relleno azul verdoso con
  borde negro de 1911), leído a ojo sobre el plano calzado con una rejilla de 10 m (CONTORNO_1889, CONTORNO_1911), y
  llevado al mosaico con el calce local del cerro de El Calvario (tools/geo/calvario_paseo.py: una semejanza en 1889 y
  una afín en 1911, ajustadas a la capilla, el pie del Viaducto Unión, la escalinata y la punta este del estanque).
- 1936 (DCN): lo azul del mosaico dentro de la ventana del estanque (VENTANA_1936), cerrado con un disco de 6 px y con
  los huecos rellenos: el plano dibuja el estanque con líneas azules paralelas.
- 1946 (DCN, el plano de 1950): el contorno de líneas grises con agua azul, leído a ojo sobre el original remuestreado
  al mosaico con su calce (CONTORNO_1946).
Lo que cae en una manzana del modelo de la época o en el paseo de esa época (calvario-paseo-trazado.js) se recorta.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_fill_holes
from shapely.affinity import affine_transform
from shapely.geometry import MultiPolygon, Polygon
from shapely.ops import unary_union
from skimage.measure import label
from skimage.morphology import closing, disk

sys.path.insert(0, str(Path(__file__).resolve().parent))
import calvario_paseo as cp  # noqa: E402

RAIZ = cp.RAIZ
SALIDA = RAIZ / 'src/hitos/datos/estanque-calvario-trazado.js'
DOSSIER = RAIZ / 'docs/estanque-calvario-georreferencia.json'
PASEO = RAIZ / 'src/hitos/datos/calvario-paseo-trazado.js'
METRO = cp.METRO

# Leídos a ojo, en píxeles del calzado de cada plano (un píxel (i, j) del calzado de 1889 es el (5853 + i, 2729 + j)
# del mosaico; el de 1911, el (1900 + i, 2353 + j)). Desde la punta oeste, por el borde norte, la punta este, el
# borde de afuera del brazo suroeste, su remate, y de vuelta por adentro.
CONTORNO_1889 = [(6839, 7118), (6845, 7109), (6862, 7106), (6900, 7122), (6940, 7136), (6980, 7130), (7001, 7122),
                 (7019, 7141), (6985, 7155), (6940, 7179), (6900, 7202), (6840, 7240), (6790, 7270), (6784, 7264),
                 (6855, 7220), (6910, 7188), (6930, 7165), (6920, 7152), (6880, 7146), (6855, 7144), (6841, 7130)]
CONTORNO_1911 = [(6502, 7282), (6560, 7260), (6635, 7272), (6725, 7220), (6780, 7225), (6900, 7237), (6950, 7217),
                 (6965, 7230), (6960, 7245), (6915, 7295), (6860, 7355), (6810, 7390), (6798, 7400), (6795, 7380),
                 (6850, 7335), (6895, 7285), (6890, 7262), (6780, 7252), (6725, 7245), (6640, 7297), (6560, 7287),
                 (6502, 7317)]
# En píxeles del mosaico (el original de 1946 remuestreado con su calce, como en calvario_paseo.leer_1946).
CONTORNO_1946 = [(6500, 7234), (6572, 7216), (6640, 7240), (6775, 7181), (6800, 7190), (6898, 7245), (6975, 7220),
                 (6980, 7242), (6762, 7370), (6754, 7358), (6902, 7258), (6800, 7200), (6780, 7195), (6754, 7196),
                 (6640, 7255), (6575, 7230), (6505, 7252)]
# La caja del estanque en el mosaico de 1936: fuera de ella, lo azul es la quebrada que baja al Caroata.
VENTANA_1936 = (6470, 7180, 6975, 7395)
RECORTE_VISTA = (6450, 7060, 7060, 7420)


def calce_1889():
    p, calce = cp.calce_local(cp.CONTROLES_1889)
    a, b, tx, ty = p
    return [a, -b, b, a, tx, ty], calce


def calce_1911():
    p, calce = cp.calce_local_afin(cp.CONTROLES_1911)
    a, b, c, d, e, f = p
    return [a, b, d, e, c, f], calce


def agua_1936(ventana=VENTANA_1936):
    """Lo azul del mosaico dentro de la ventana, cerrado y relleno: la pieza más grande, como polígono del mosaico."""
    x1, y1, x2, y2 = ventana
    a = np.asarray(Image.open(RAIZ / 'fuentes/derivados/1936/mosaico.tif').crop(ventana).convert('RGB')).astype(int)
    return pieza_mayor(mascara_azul(a), (x1, y1))


def mascara_azul(a):
    """Los píxeles azules del plano DCN (las líneas del agua): azul sobre rojo y no menos que el verde."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return binary_fill_holes(closing((b > r + 12) & (b >= g - 5), disk(6)))


def pieza_mayor(mascara, origen):
    """La región conexa más grande de la máscara, como polígono (píxeles del mosaico)."""
    piezas = label(mascara, connectivity=1)
    if piezas.max() == 0:
        return Polygon()
    mayor = 1 + int(np.argmax(np.bincount(piezas.ravel())[1:]))
    return cp.regiones(piezas == mayor, origen).buffer(0)


def leer_paseo(texto):
    """Los polígonos del paseo por año, de calvario-paseo-trazado.js (anillos en diferencias, como los escribe
    calvario_paseo.py)."""
    def absolutos(anillo):
        s = list(anillo)
        for i in range(2, len(s)):
            s[i] += s[i - 2]
        return list(zip(s[0::2], s[1::2]))
    paseo = {}
    for anio, cuerpo in re.findall(r'export const PASEO_(\d{4}) = Object\.freeze\(\{\n(.*?)\n\}\)', texto, re.S):
        poligonos = []
        for capa in re.findall(r'capa\((\[.*?\])\)', cuerpo):
            for p in json.loads(capa):
                contorno, *huecos = [absolutos(r) for r in p]
                poligonos.append(Polygon(contorno, huecos).buffer(0))
        paseo[anio] = unary_union(poligonos) if poligonos else Polygon()
    return paseo


def recortar(estanque, ajenas):
    """El estanque sin lo que cae en las ajenas, y el área recortada (m²)."""
    libre = estanque.difference(ajenas).buffer(0) if not ajenas.is_empty else estanque
    return libre, round((estanque.area - libre.area) * METRO * METRO, 1)


def estanques():
    m89, calce89 = calce_1889()
    m11, calce11 = calce_1911()
    return {
        '1889': (affine_transform(Polygon(CONTORNO_1889), m89), {'calceLocal': calce89}),
        '1911': (affine_transform(Polygon(CONTORNO_1911), m11), {'calceLocal': calce11}),
        '1936': (agua_1936().simplify(cp.SIMPLIFICAR_PX), {}),
        '1946': (Polygon(CONTORNO_1946), {}),
    }


def vista(geoms, ruta):
    x1, y1, x2, y2 = RECORTE_VISTA
    base = Image.open(RAIZ / 'fuentes/derivados/1936/mosaico.tif').crop(RECORTE_VISTA).convert('RGB')
    d = ImageDraw.Draw(base)
    colores = {'1889': (200, 0, 0), '1911': (0, 140, 0), '1936': (0, 0, 220), '1946': (200, 0, 200)}
    for anio, g in geoms.items():
        for p in (g.geoms if isinstance(g, MultiPolygon) else [g]):
            d.line([(x - x1, y - y1) for x, y in p.exterior.coords], fill=colores[anio], width=2)
    base.save(ruta)


def main():
    paseo = leer_paseo(PASEO.read_text())
    dossier = json.loads(DOSSIER.read_text()) if DOSSIER.exists() else {}
    generado, cuerpos, finales = {}, [], {}
    for anio, (estanque, extra) in estanques().items():
        manzanas = unary_union(cp.manzanas_de(int(anio)))
        libre, en_manzanas = recortar(estanque, manzanas)
        libre, en_paseo = recortar(libre, paseo.get(anio, Polygon()))
        anillos = cp.anillos(libre)
        finales[anio] = libre
        cuerpos.append(f'export const ESTANQUE_{anio} = capa({json.dumps(cp.en_diferencias(anillos), separators=(",", ":"))})\n')
        generado[anio] = {**extra, 'areaM2': cp.area_m2(anillos), 'recortadoM2': {'manzanas': en_manzanas, 'paseo': en_paseo},
                          'vertices': sum(len(r) // 2 for c in anillos for r in c)}
    SALIDA.write_text(
        '// Generado por tools/geo/estanque_calvario.py: no editar a mano. El estanque del acueducto en El Calvario en\n'
        '// los planos de 1889, 1911, 1936 y 1946 (#596), en píxeles del mosaico de 1936: cada polígono como\n'
        '// [contorno, ...huecos], cada anillo plano [x0, y0, x1, y1…]. En el archivo, cada vértice va como diferencia\n'
        '// con el anterior; ESTANQUE_<año> los trae ya en píxeles. Método y cifras en docs/estanque-calvario-georreferencia.json.\n'
        'const absolutos = (anillo) => {\n'
        '  const s = [...anillo]\n'
        '  for (let i = 2; i < s.length; i++) s[i] += s[i - 2]\n'
        '  return s\n'
        '}\n'
        'const capa = (poligonos) => Object.freeze(poligonos.map((p) => Object.freeze(p.map(absolutos))))\n' + ''.join(cuerpos))
    dossier['generado'] = generado
    DOSSIER.write_text(json.dumps(dossier, ensure_ascii=False, indent=1) + '\n')
    print(json.dumps({k: (v['areaM2'], v['recortadoM2']) for k, v in generado.items()}))
    if '--vista' in sys.argv:
        vista(finales, Path(sys.argv[sys.argv.index('--vista') + 1]))


if __name__ == '__main__':
    main()
