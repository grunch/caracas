"""Las vías de ferrocarril que el plano de Razetti de 1911 dibuja fuera de los patios (#273).

Uso: .venv/bin/python tools/geo/ferrocarriles_1911.py
Lee el plano calzado (fuentes/derivados/1911/calzado.tif) y escribe:
- src/hitos/datos/ferrocarriles-vias-1911.js, con el bloque `LECTURAS` (JSON): por línea, sus vías en px del mosaico;
- en docs/ferrocarriles-georreferencia.json, la clave «lineas1911»: el método, las guías, el corredor y el túnel.
Lo que pisan de las manzanas de 1911 lo mide después tools/geo/ferrocarriles_manzanas.py.

La leyenda del plano da el signo «Ferrocarriles»: una línea negra gruesa con trazos blancos por dentro. Fuera de los
patios lo llevan:
- «la-guaira»: del norte del patio de la «Estación Caracas» al noroeste y al oeste, por debajo de Agua Salud, hasta
  donde el plano deja de dibujar, junto al rótulo «F. L. G. C.» (Ferrocarril La Guaira–Caracas);
- «gran-ferrocarril»: del sur del mismo patio hasta una barra al pie de El Calvario (el plano no dibuja el túnel); de
  otra barra al sur del cerro, por Luzón, Brisas, La Cruz y Pueblo Nuevo, hasta el este del patio de la «Est. Palo Gr.»;
  y del oeste de ese patio, junto al Matadero y con el rótulo «G. F. V.» (Gran Ferrocarril de Venezuela), al suroeste
  hasta donde el signo termina;
- «central»: del este de la «Estación del F. C.» (las dos casas rojas de la estación) al este, por la calle, hasta
  donde el signo termina.

El método es el de tools/geo/ferrocarriles_1889.py: guías leídas a ojo con rejilla de 25 a 50 px, el camino de menor
costo por lo oscuro del plano dentro de un corredor alrededor de ellas, suavizado y simplificado. Aquí las vías corren
junto a calles, ríos y quebradas dibujados con líneas negras a 10 o 15 px: las guías van más juntas y el corredor es más
angosto que en 1889.
"""
import json
import math
from pathlib import Path

from PIL import Image

from ferrocarriles_1889 import MARGEN_PX, METRO, bloque_lecturas, lectura
from ferrocarriles_1889 import caja_de as caja_en
from ferrocarriles_1889 import leer_recorte as recorte_en

RAIZ = Path(__file__).resolve().parents[2]
CALZADO = RAIZ / 'fuentes/derivados/1911/calzado.tif'
VIAS_JS = RAIZ / 'src/hitos/datos/ferrocarriles-vias-1911.js'
DOSSIER = RAIZ / 'docs/ferrocarriles-georreferencia.json'

RECORTE = (1900, 2353, 16387, 13458)  # el calzado en el mosaico (fuentes/derivados/1911/calzado.json)
RADIO_PX = 8  # px: hay otras líneas negras a 10 o 15 px de la vía

# Las bocas del túnel de El Calvario: donde el signo termina al sur del patio, en una barra, y donde vuelve a empezar con
# otra barra al sur del cerro (px del mosaico, leídos a ojo con rejilla de 25 px). El plano no dibuja nada entre ellas.
TUNEL = {'bocaNorte': (6880, 6850), 'bocaSur': (7045, 7378)}
INICIO_1936 = (7042, 7410)  # donde el plano de 1936 empieza a dibujar la vía, al pie de El Calvario (#538)

# Las guías: px del mosaico, leídos a ojo sobre el plano calzado. Las que salen de un patio o llegan a él empiezan o
# terminan en la punta de su vía de 1911 (src/hitos/datos/ferrocarriles-vias.js).
GUIAS = {
    'la-guaira': [{'guias': [
        (7085, 5900), (7065, 5855), (7030, 5820), (6950, 5775), (6870, 5742), (6800, 5726), (6725, 5710), (6650, 5698),
        (6575, 5688), (6530, 5675), (6500, 5650), (6470, 5622), (6425, 5595), (6375, 5565), (6300, 5527), (6250, 5505),
        (6175, 5468), (6100, 5440), (6000, 5400), (5900, 5370), (5800, 5345), (5725, 5333), (5650, 5310), (5550, 5300),
        (5450, 5285), (5350, 5275), (5250, 5276), (5150, 5292), (5100, 5296), (5000, 5288), (4900, 5296), (4850, 5305),
        (4800, 5318), (4785, 5330)]}],
    'gran-ferrocarril': [
        {'guias': [(6887, 6750), (6882, 6800), TUNEL['bocaNorte']]},
        {'guias': [
            TUNEL['bocaSur'], (7042, 7445), (7030, 7495), (7010, 7530), (6985, 7555), (6960, 7575), (6935, 7590),
            (6900, 7610), (6875, 7625), (6850, 7645), (6825, 7665), (6800, 7685), (6785, 7712), (6770, 7755),
            (6750, 7800), (6725, 7860), (6705, 7920), (6685, 7980), (6665, 8040), (6640, 8090), (6610, 8120),
            (6575, 8140), (6535, 8150), (6475, 8152), (6425, 8156), (6385, 8165), (6350, 8175), (6315, 8195),
            (6285, 8225), (6260, 8260), (6240, 8295), (6220, 8340), (6207, 8380), (6195, 8430), (6182, 8480),
            (6165, 8510), (6140, 8550), (6100, 8580), (6060, 8600), (6000, 8612), (5950, 8611), (5900, 8602),
            (5850, 8592), (5800, 8581), (5750, 8570), (5700, 8560), (5650, 8550), (5600, 8540), (5550, 8530),
            (5500, 8525), (5450, 8524), (5400, 8525), (5350, 8527), (5300, 8530)]},
        {'guias': [(4300, 8845), (4250, 8862), (4150, 8912), (4050, 8965), (3950, 9030), (3850, 9100), (3750, 9170),
                   (3650, 9242), (3575, 9297), (3450, 9375), (3350, 9440), (3250, 9505), (3150, 9580), (3075, 9637),
                   (3000, 9690), (2955, 9722)], 'radio': 12},
    ],
    'central': [{'guias': [(13690, 7766), (13850, 7780), (13950, 7805), (14050, 7827), (14150, 7850), (14225, 7875),
                           (14290, 7892)], 'radio': 10}],
}


def caja_de(guias, margen=MARGEN_PX):
    """La caja de las guías con `margen` px de más, sin salir del calzado de 1911."""
    return caja_en(guias, margen, RECORTE)


def modulo_js(lecturas):
    """El módulo src/hitos/datos/ferrocarriles-vias-1911.js con el bloque `LECTURAS` (una vía por renglón)."""
    bloque = bloque_lecturas(lecturas)
    return f'''/**
 * Las vías de ferrocarril que el plano de Razetti de 1911 dibuja fuera de los patios (#273), en píxeles del mosaico de
 * 1936: «la-guaira» (al noroeste y al oeste, por debajo de Agua Salud, hacia Catia y La Guaira), «gran-ferrocarril» (tres
 * vías: del patio de la Estación Caracas a la boca norte del túnel de El Calvario; de la boca sur por Luzón y Pueblo Nuevo
 * hasta el patio de Palo Grande; y de Palo Grande al suroeste, hacia Antímano) y «central» (del este de la estación hacia
 * Petare). Las escribe tools/geo/ferrocarriles_1911.py, que sigue el signo «Ferrocarriles» del plano calzado entre guías
 * leídas a mano (método y guías: docs/ferrocarriles-georreferencia.json, «lineas1911»). No le agregues comentarios dentro
 * del bloque: el script lo reescribe y tools/geo/ferrocarriles_manzanas.py lo lee como JSON.
 */
const LECTURAS = {{
{bloque}
}} // fin de las lecturas

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/** Por línea, la lista de vías: cada una [[x, y], …] en píxeles del mosaico. */
export const VIAS_1911 = congelar(LECTURAS)
'''


def leer():
    """Las vías leídas del plano calzado: por línea, una por tramo de guías."""
    Image.MAX_IMAGE_PIXELS = None
    plano = Image.open(CALZADO)
    lecturas = {}
    for nombre, tramos in GUIAS.items():
        lecturas[nombre] = []
        for tramo in tramos:
            caja = caja_de(tramo['guias'])
            rgb = recorte_en(plano, caja, RECORTE)
            lecturas[nombre].append(lectura(rgb, caja[:2], tramo['guias'], tramo.get('radio', RADIO_PX)))
    return lecturas


def main():
    lecturas = leer()
    VIAS_JS.write_text(modulo_js(lecturas))
    dossier = json.loads(DOSSIER.read_text())
    largo = lambda v: round(sum(math.dist(a, b) for a, b in zip(v, v[1:])) * METRO)  # noqa: E731
    dossier['lineas1911'] = {
        'que': 'Las vías que el plano de Razetti de 1911 dibuja fuera de los patios con el signo «Ferrocarriles» de su leyenda (una línea negra gruesa con trazos blancos por dentro): la de La Guaira («F. L. G. C.»), la del Gran Ferrocarril («G. F. V.») a los dos lados del túnel de El Calvario y al oeste de Palo Grande, y la del Central al este de su estación. Viven solo en la época de 1911 (src/hitos/datos/ferrocarriles-lineas.js).',
        'metodo': [
            'Guías leídas a ojo sobre recortes del plano calzado con rejilla de 25 y 50 px; las que salen de un patio o llegan a él empiezan o terminan en la punta de su vía de 1911 (src/hitos/datos/ferrocarriles-vias.js).',
            'Oscuridad, camino de menor costo, suavizado y simplificación: los de tools/geo/ferrocarriles_1889.py.',
            f'Corredor de {RADIO_PX} px alrededor de las guías (12 al oeste de Palo Grande y 10 en la del Central, donde la vía corre sola): calles, ríos y quebradas van en líneas negras a 10 o 15 px de la vía.',
            'Las vías quedan donde las pone el calce del plano de 1911 (6,9 m de residuo medio dejando uno fuera), como sus manzanas: no se corren al plano de 1936.',
        ],
        'guias': {n: [{'radio': t.get('radio', RADIO_PX), 'guias': [list(p) for p in t['guias']]} for t in ts] for n, ts in GUIAS.items()},
        'largoM': {n: [largo(v) for v in vs] for n, vs in lecturas.items()},
        'tunel': {
            'bocaNorte': list(TUNEL['bocaNorte']), 'bocaSur': list(TUNEL['bocaSur']),
            'largoEnElPlanoM': round(math.dist(TUNEL['bocaNorte'], TUNEL['bocaSur']) * METRO),
            'bocaSurAlInicioDe1936M': round(math.dist(TUNEL['bocaSur'], INICIO_1936) * METRO),
            'nota': 'El plano no dibuja el túnel: el signo termina en una barra al sur del patio de la Estación Caracas y vuelve a empezar en otra al sur de El Calvario. En el calce de 1911 las barras quedan a esa distancia, que no es el largo del túnel: es la recta entre las bocas. Las fuentes no cierran: 240 m en el informe del Gran Ferrocarril de 1891 (sin cotejar en el original), 285 m en The Engineer (1909) y en el Bulletin of the Pan American Union (1913), cotejados, y unos 100 m en Perri (2004), que además lo hace del Ferrocarril Central (docs/rieles-evidencia.md, «Largo del túnel de El Calvario»). El sitio no dibuja nada entre las bocas.',
        },
    }
    DOSSIER.write_text(json.dumps(dossier, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(dossier['lineas1911']['largoM'], ensure_ascii=False), dossier['lineas1911']['tunel']['largoEnElPlanoM'])


if __name__ == '__main__':
    main()
