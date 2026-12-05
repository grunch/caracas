"""Las vías de ferrocarril que el plano de Mestre de 1889 dibuja fuera de los patios (#273).

Uso: .venv/bin/python tools/geo/ferrocarriles_1889.py
Lee el plano calzado (fuentes/derivados/1889/calzado.tif) y escribe:
- src/hitos/datos/ferrocarriles-vias-1889.js, con el bloque `LECTURAS` (JSON): por línea, sus vías en px del mosaico;
- en docs/ferrocarriles-georreferencia.json, la clave «lineas1889»: el método, las guías, el corredor y el túnel.
Lo que pisan de las manzanas de 1889 lo mide después tools/geo/ferrocarriles_manzanas.py.

El texto «Datos generales» del plano dice: «De la ciudad parten cuatro líneas férreas que van á la Guayra, Petare
(Ferrocarril central), Antímano (Gran Ferrocarril de Venezuela), y El Valle». Las cuatro llevan el mismo signo, el trazo
ajedrezado negro y blanco de «Ferrocarril La Guaira a Caracas»:
- «la-guaira»: del patio de la «Estación» al noroeste, junto al río Caroata, hasta donde el signo termina con la flecha
  «La Guayra»;
- «gran-ferrocarril»: del sur del mismo patio a la boca norte del túnel bajo el Paseo El Calvario (el plano lo dibuja con
  dos líneas finas de trazos) y, de la boca sur, por la Pedrera de San Felipe y El Guarataro hasta el borde del calzado;
- «central»: del patio de la «Estación» del Central al este hasta donde termina el signo, junto a «Ferrocarril Central
  Petare →»;
- «el-valle»: de la «Estación del Ferrocarril del Valle», junto al Puente de Hierro, al sur y al oeste hasta el marco.

Los pasos:
1. GUIAS: una polilínea por vía, leída a ojo sobre recortes del plano calzado con rejilla de 50 px. Las que salen de un
   patio empiezan en la punta de su vía de 1889 (src/hitos/datos/ferrocarriles-vias.js).
2. La oscuridad del plano: 255 menos el canal más claro de cada píxel (deja fuera el sombreado marrón del relieve y el
   azul de los ríos), promediada en VENTANA × VENTANA px para que el ajedrezado sea una banda pareja.
3. El camino de menor costo entre la primera y la última guía, dentro de un corredor de `radio` px alrededor de las
   guías, con costo 1 + (255 − oscuridad)² / 255 por píxel: va por la banda negra del signo.
4. El camino se suaviza con una media de SUAVIZADO px y se simplifica a SIMPLIFICACION_PX (Douglas–Peucker).
"""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import uniform_filter
from skimage.graph import route_through_array

from tranvias_1911 import douglas_peucker

RAIZ = Path(__file__).resolve().parents[2]
CALZADO = RAIZ / 'fuentes/derivados/1889/calzado.tif'
VIAS_JS = RAIZ / 'src/hitos/datos/ferrocarriles-vias-1889.js'
DOSSIER = RAIZ / 'docs/ferrocarriles-georreferencia.json'

METRO = 0.5
RECORTE = (5853, 2729, 15838, 10555)  # el calzado en el mosaico (fuentes/derivados/1889/calzado.json)
VENTANA = 11  # px: el signo mide unos 10 px de ancho, con cuadros de 6 a 10 px: más que un cuadro
SUAVIZADO = 25
SIMPLIFICACION_PX = 1.0
RADIO_PX = 14
MARGEN_PX = 40  # lo que se lee de más alrededor de las guías

# Las bocas del túnel de El Calvario: donde el signo ajedrezado termina con una barra y siguen las dos líneas finas de
# trazos que cruzan el Paseo El Calvario (px del mosaico, leídos a ojo con rejilla de 100 px).
TUNEL = {'bocaNorte': (6890, 6975), 'bocaSur': (7135, 7276)}
INICIO_1936 = (7042, 7410)  # donde el plano de 1936 empieza a dibujar la vía, al pie de El Calvario (#538)

# Las guías: px del mosaico, leídos a ojo sobre el plano calzado.
GUIAS = {
    'la-guaira': [{'guias': [(6948, 5900), (6900, 5873), (6800, 5845), (6700, 5823), (6600, 5800), (6478, 5767)]}],
    'gran-ferrocarril': [
        {'guias': [(6780, 6760), (6808, 6800), (6850, 6900), TUNEL['bocaNorte']]},
        {'guias': [TUNEL['bocaSur'], (7150, 7350), (7138, 7450), (7120, 7500), (7050, 7560), (6995, 7600), (6900, 7635),
                   (6800, 7675), (6700, 7730), (6653, 7800), (6603, 7880), (6553, 7930), (6493, 7950), (6403, 7947),
                   (6303, 7933), (6203, 7925), (6153, 7935), (6103, 7960), (6053, 7995), (6003, 8040), (5953, 8065),
                   (5855, 8075)], 'radio': 18},
    ],
    'central': [{'guias': [(13950, 7678), (14100, 7704), (14200, 7722), (14317, 7742)]}],
    'el-valle': [{'guias': [(9295, 9662), (9282, 9800), (9262, 9930), (9230, 9985), (9170, 10003), (9000, 10012),
                            (8778, 10042)]}],
}


def oscuridad(rgb, ventana=VENTANA):
    """255 menos el canal más claro de cada píxel, promediado en `ventana` × `ventana` px (float)."""
    crudo = 255.0 - rgb.max(axis=2).astype(float)
    return uniform_filter(crudo, size=ventana, mode='nearest') if ventana > 1 else crudo


def corredor(forma, guias, radio=RADIO_PX):
    """La máscara (alto, ancho) de lo que queda a `radio` px o menos de la polilínea `guias` (x, y del recorte)."""
    im = Image.new('1', (forma[1], forma[0]), 0)
    d = ImageDraw.Draw(im)
    d.line([tuple(p) for p in guias], fill=1, width=2 * radio + 1, joint='curve')
    for x, y in guias:
        d.ellipse((x - radio, y - radio, x + radio, y + radio), fill=1)
    return np.array(im, bool)


def camino(oscuro, mascara, inicio, fin):
    """El camino de menor costo (x, y) de `inicio` a `fin` por lo oscuro, sin salir de la máscara."""
    costo = 1.0 + (255.0 - oscuro) ** 2 / 255.0
    costo = np.where(mascara, costo, -1.0)  # route_through_array no pasa por costos negativos
    ruta, _ = route_through_array(costo, (inicio[1], inicio[0]), (fin[1], fin[0]), fully_connected=True, geometric=True)
    return [(int(c), int(r)) for r, c in ruta]


def suavizar(puntos, ventana=SUAVIZADO):
    """La media móvil de `ventana` puntos; las puntas quedan donde están."""
    if len(puntos) <= 2 or ventana <= 1:
        return list(puntos)
    medio = ventana // 2
    salida = [puntos[0]]
    for i in range(1, len(puntos) - 1):
        k = min(medio, i, len(puntos) - 1 - i)
        trozo = puntos[i - k:i + k + 1]
        salida.append((sum(p[0] for p in trozo) / len(trozo), sum(p[1] for p in trozo) / len(trozo)))
    return salida + [puntos[-1]]


def lectura(rgb, origen, guias, radio=RADIO_PX):
    """La vía (px enteros del mosaico) que sigue el signo de `rgb` (un recorte que empieza en `origen`) entre guías."""
    ox, oy = origen
    locales = [(x - ox, y - oy) for x, y in guias]
    oscuro = oscuridad(rgb)
    ruta = camino(oscuro, corredor(oscuro.shape, locales, radio), locales[0], locales[-1])
    simple = douglas_peucker(suavizar(ruta), SIMPLIFICACION_PX)
    via = [[round(x + ox), round(y + oy)] for x, y in simple]
    return [p for i, p in enumerate(via) if i == 0 or p != via[i - 1]]


def bloque_lecturas(lecturas):
    """El cuerpo del bloque `LECTURAS`: por línea, sus vías, una por renglón (JSON)."""
    lineas = []
    for i, (nombre, vias) in enumerate(lecturas.items()):
        cuerpo = ',\n'.join('    ' + json.dumps(v, separators=(',', ':')) for v in vias)
        lineas.append(f'  {json.dumps(nombre)}: [\n{cuerpo}\n  ]' + (',' if i < len(lecturas) - 1 else ''))
    return '\n'.join(lineas)


def modulo_js(lecturas):
    """El módulo src/hitos/datos/ferrocarriles-vias-1889.js con el bloque `LECTURAS` (una vía por renglón)."""
    bloque = bloque_lecturas(lecturas)
    return f'''/**
 * Las vías de ferrocarril que el plano de Mestre de 1889 dibuja fuera de los patios (#273), en píxeles del mosaico de
 * 1936: «la-guaira» (al noroeste, hacia La Guaira), «gran-ferrocarril» (del patio de Caño Amarillo al túnel de El
 * Calvario y, desde su boca sur, por El Guarataro hacia Antímano: dos vías, una a cada lado del túnel), «central» (al
 * este, hacia Petare) y «el-valle» (de la estación del Ferrocarril del Valle, junto al Puente de Hierro). Las escribe
 * tools/geo/ferrocarriles_1889.py, que sigue el trazo ajedrezado del plano calzado entre guías leídas a mano (método y
 * guías: docs/ferrocarriles-georreferencia.json, «lineas1889»). No le agregues comentarios dentro del bloque: el script
 * lo reescribe y tools/geo/ferrocarriles_manzanas.py lo lee como JSON.
 */
const LECTURAS = {{
{bloque}
}} // fin de las lecturas

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/** Por línea, la lista de vías: cada una [[x, y], …] en píxeles del mosaico. */
export const VIAS_1889 = congelar(LECTURAS)
'''


def leer_recorte(plano, caja, recorte=RECORTE):
    """El recorte RGB del plano calzado (que empieza en `recorte` del mosaico) para la caja (x0, y0, x1, y1) del mosaico."""
    x0, y0, x1, y1 = caja
    return np.array(plano.crop((x0 - recorte[0], y0 - recorte[1], x1 - recorte[0], y1 - recorte[1])).convert('RGB'))


def caja_de(guias, margen=MARGEN_PX, recorte=RECORTE):
    """La caja de las guías con `margen` px de más, sin salir del calzado (`recorte`, en px del mosaico)."""
    xs, ys = [p[0] for p in guias], [p[1] for p in guias]
    return (max(recorte[0], min(xs) - margen), max(recorte[1], min(ys) - margen),
            min(recorte[2], max(xs) + margen), min(recorte[3], max(ys) + margen))


def main():
    Image.MAX_IMAGE_PIXELS = None
    plano = Image.open(CALZADO)
    lecturas = {}
    for nombre, tramos in GUIAS.items():
        lecturas[nombre] = []
        for tramo in tramos:
            caja = caja_de(tramo['guias'])
            via = lectura(leer_recorte(plano, caja), caja[:2], tramo['guias'], tramo.get('radio', RADIO_PX))
            lecturas[nombre].append(via)
    VIAS_JS.write_text(modulo_js(lecturas))
    dossier = json.loads(DOSSIER.read_text())
    largo = lambda v: round(sum(math.dist(a, b) for a, b in zip(v, v[1:])) * METRO)  # noqa: E731
    dossier['lineas1889'] = {
        'que': 'Las vías que el plano de Mestre de 1889 dibuja fuera de los patios, con el trazo ajedrezado de «Ferrocarril La Guaira a Caracas»: las cuatro «líneas férreas» que su texto «Datos generales» hace partir de la ciudad (La Guaira, Petare por el Central, Antímano por el Gran Ferrocarril y El Valle). Viven solo en la época de 1889 (src/hitos/datos/ferrocarriles-lineas.js).',
        'metodo': [
            'Guías leídas a ojo sobre recortes del plano calzado con rejilla de 50 y 100 px; las que salen de un patio empiezan en la punta de su vía de 1889 (src/hitos/datos/ferrocarriles-vias.js).',
            f'Oscuridad: 255 menos el canal más claro de cada píxel (deja fuera el sombreado marrón y los ríos), promediada en {VENTANA}×{VENTANA} px.',
            f'Camino de menor costo (1 + (255 − oscuridad)² / 255 por píxel) entre la primera y la última guía, dentro de un corredor de {RADIO_PX} px (18 en el tramo largo de El Guarataro, leído a menor escala); suavizado con una media de {SUAVIZADO} px y simplificado a {SIMPLIFICACION_PX} px.',
            'Las vías quedan donde las pone el calce del plano de 1889 (7,8 m de residuo medio dejando uno fuera), como sus manzanas: no se corren al plano de 1936.',
        ],
        'guias': {n: [{'radio': t.get('radio', RADIO_PX), 'guias': [list(p) for p in t['guias']]} for t in ts] for n, ts in GUIAS.items()},
        'largoM': {n: [largo(v) for v in vs] for n, vs in lecturas.items()},
        'tunel': {
            'bocaNorte': list(TUNEL['bocaNorte']), 'bocaSur': list(TUNEL['bocaSur']),
            'largoEnElPlanoM': round(math.dist(TUNEL['bocaNorte'], TUNEL['bocaSur']) * METRO),
            'bocaSurAlInicioDe1936M': round(math.dist(TUNEL['bocaSur'], INICIO_1936) * METRO),
            'nota': 'El plano dibuja el túnel con dos líneas finas de trazos entre dos barras que cierran el signo ajedrezado, bajo el Paseo El Calvario. En el calce de 1889 las bocas quedan a esa distancia; las fuentes no cierran: 240 m en el informe del Gran Ferrocarril de 1891 (sin cotejar en el original), 285 m en The Engineer (1909) y en el Bulletin of the Pan American Union (1913), cotejados, y unos 100 m en Perri (2004), que además lo hace del Ferrocarril Central (docs/rieles-evidencia.md, «Largo del túnel de El Calvario»). El sitio no dibuja nada entre las bocas. La boca sur queda a «bocaSurAlInicioDe1936M» de donde el plano de 1936 empieza a dibujar la vía (7042, 7410): puede ser el calce o el sitio.',
        },
    }
    DOSSIER.write_text(json.dumps(dossier, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(dossier['lineas1889']['largoM'], ensure_ascii=False), dossier['lineas1889']['tunel']['largoEnElPlanoM'])


if __name__ == '__main__':
    main()
