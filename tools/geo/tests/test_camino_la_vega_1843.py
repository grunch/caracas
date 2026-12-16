"""El camino de La Vega del plano de 1843 queda libre en la referencia de manzanas (#270).

El plano de Jesurún dibuja el camino que lleva la + («id. de la Vega») como una banda blanca entre dos líneas, que sale
de la cuadrícula de San Juan junto a la manzana 113 y va al oeste-suroeste hasta el marco. El censo de 1843 dibujó las
manzanas de los dos lados (U1843-0306 al norte; U1843-0308, U1843-0310 y U1843-0318 al sur) con un mismo borde, puesto
sobre la banda: en la referencia el camino no tenía ancho y las manzanas lo tapaban. La revisión
`specs/auditoria-1843/revision-dudosas/camino-la-vega-1843.json` lleva cada borde a la línea que el plano dibuja.
"""
import json
import sys
from pathlib import Path

import numpy as np
from shapely.geometry import Point, Polygon

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from referencia_1843 import EDIFICABLES, construir  # noqa: E402

RAIZ = Path(__file__).resolve().parents[3]
AUD = RAIZ / 'specs/auditoria-1843'
REFERENCIA = RAIZ / 'tools/geo/referencias/1843-manzanas.json'
GCP = RAIZ / 'tools/geo/gcp/calce-1843-nypl-jesurun-facsimil-muller-stapler.json'

# El medio de la banda blanca del camino, en píxeles del facsímil (fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler):
# un perfil cada 3 px, perpendicular al borde que el censo ponía sobre el camino, entre el primer píxel oscuro
# (gris < 150, suavizado gaussiano de 3 px) a cada lado. Se descartan los perfiles con una banda de menos de 3,5 px o de
# más de 10 (una mancha, la boca de una calle), o cuyo medio se aparta más de 2 px de la mediana de sus ocho vecinos.
# De los 151 que quedan, uno de cada dos (docs/caminos-1843.md).
CENTROS = [
    (1953.1, 3699.6), (1968.4, 3697.1), (1977.2, 3699.0), (1983.1, 3700.8), (1989.1, 3701.4), (1991.9, 3700.6),
    (1997.2, 3697.6), (2011.1, 3691.9), (2016.7, 3689.8), (2036.7, 3683.2), (2042.6, 3682.0), (2048.6, 3680.9),
    (2054.5, 3679.5), (2063.0, 3678.2), (2069.0, 3677.0), (2075.0, 3677.3), (2081.0, 3676.2), (2089.9, 3675.7),
    (2095.9, 3674.8), (2104.9, 3675.3), (2111.0, 3676.1), (2117.0, 3676.4), (2132.3, 3677.7), (2138.4, 3677.7),
    (2144.4, 3677.1), (2150.4, 3676.6), (2156.3, 3675.8), (2162.2, 3674.7), (2168.4, 3674.9), (2174.1, 3673.2),
    (2183.1, 3672.1), (2197.7, 3668.8), (2203.4, 3666.5), (2209.2, 3664.5), (2215.0, 3663.2), (2220.8, 3661.1),
    (2226.6, 3659.6), (2232.3, 3657.6), (2238.1, 3655.6), (2247.4, 3651.7), (2256.0, 3648.7), (2264.0, 3644.6),
    (2270.0, 3643.1), (2275.2, 3640.2), (2280.5, 3637.4), (2288.6, 3633.5), (2294.1, 3630.9), (2299.4, 3628.2),
    (2304.6, 3625.2), (2310.1, 3622.6), (2317.6, 3617.6), (2322.8, 3614.6), (2328.0, 3611.7), (2332.8, 3607.8),
    (2337.9, 3604.6), (2342.8, 3601.1), (2350.6, 3596.6), (2355.6, 3593.1), (2371.7, 3585.1), (2379.4, 3578.7),
    (2384.5, 3575.3), (2389.1, 3571.4), (2393.9, 3567.7), (2398.3, 3563.7), (2402.8, 3559.6), (2407.4, 3555.7),
    (2411.8, 3551.6), (2416.0, 3547.4), (2420.4, 3543.3), (2424.7, 3539.1), (2428.9, 3534.9), (2433.2, 3530.6),
    (2436.9, 3525.8), (2440.9, 3521.4), (2445.2, 3517.2), (2449.4, 3512.9),
]
NORTE = 'U1843-0306'
SUR = ('U1843-0308', 'U1843-0310', 'U1843-0318')
# Medio ancho de la banda más angosta que se midió (3,5 px), menos medio píxel de tolerancia del borde
ORILLA_MIN_PX = 1.25


def _json(ruta):
    return json.loads(ruta.read_text(encoding='utf-8'))


def _referencia():
    return {u['id']: u for u in _json(REFERENCIA)['unidades']}


def _edificables(ref):
    return {i: u for i, u in ref.items() if u['estado'] == 'aprobada' and u['ocupacion'] in EDIFICABLES}


def test_ninguna_manzana_de_la_referencia_tapa_el_medio_del_camino():
    for i, u in _edificables(_referencia()).items():
        figura = Polygon(u['poligono_px'])
        dentro = [c for c in CENTROS if figura.contains(Point(c))]
        assert not dentro, f'{i} tapa el camino en {dentro[:3]}'


def test_las_manzanas_de_los_dos_lados_quedan_a_la_orilla_de_la_banda():
    ref = _referencia()
    for i in (NORTE, *SUR):
        assert ref[i]['estado'] == 'aprobada' and ref[i]['procedencia'] == 'revision', i
        d = min(Polygon(ref[i]['poligono_px']).distance(Point(c)) for c in CENTROS)
        assert d >= ORILLA_MIN_PX, f'{i}: {d:.2f} px'


def test_entre_el_norte_y_el_sur_queda_la_banda_entera_en_cada_perfil():
    ref = _referencia()
    norte = Polygon(ref[NORTE]['poligono_px'])
    sur = [Polygon(ref[i]['poligono_px']) for i in SUR]
    for c in CENTROS:
        p = Point(c)
        ancho = norte.distance(p) + min(s.distance(p) for s in sur)
        assert ancho >= 2 * ORILLA_MIN_PX, f'{c}: {ancho:.2f} px'


def test_la_revision_solo_mueve_el_borde_del_camino():
    """Los demás lados de cada manzana siguen donde los puso el censo."""
    censo = {u['id']: u for u in _json(AUD / 'censo.json')['unidades']}
    ref = _referencia()
    quedan = {'U1843-0306': [[1950, 3605], [2060, 3607], [2170, 3588], [2284, 3548], [2400, 3462]],
              'U1843-0308': [[2376, 3738], [2132, 3740]],
              'U1843-0310': [[2124, 3740], [2080, 3743], [1950, 3757]],
              'U1843-0318': [[2495, 3505], [2495, 3617], [2381, 3617]]}
    for i, vertices in quedan.items():
        assert all(v in censo[i]['poligono_px'] for v in vertices), i
        assert all(v in ref[i]['poligono_px'] for v in vertices), i


# Cada extremo del borde medido es la intersección de la línea del camino con el lado contiguo, que no cambia: el lado
# va del vértice que queda (el primero) hacia el vértice del censo que se movió (el segundo), y el extremo nuevo es
# el vecino del primero en el polígono revisado. CodeRabbit en #784: en la esquina noreste de U1843-0306 y de
# U1843-0318 el extremo era el último perfil medido, a 1,06 y 3,42 px de ese lado, así que el lado giraba.
LADOS_CONTIGUOS = {
    'U1843-0306': [([2400, 3462], [2450, 3512]), ([1950, 3605], [1950, 3700])],
    'U1843-0308': [([2132, 3740], [2132, 3676]), ([2376, 3738], [2376, 3586])],
    'U1843-0310': [([1950, 3757], [1950, 3703]), ([2124, 3740], [2124, 3678])],
    'U1843-0318': [([2495, 3505], [2450, 3512]), ([2381, 3617], [2381, 3586])],
}
# Los vértices se guardan redondeados a 0,1 px: el error de redondeo llega a 0,07 px
SOBRE_EL_LADO_PX = 0.1


def _a_la_recta(p, a, b):
    (px, py), (ax, ay), (bx, by) = p, a, b
    return abs((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5


def test_cada_extremo_del_borde_cae_sobre_el_lado_contiguo_del_censo():
    censo = {u['id']: u for u in _json(AUD / 'censo.json')['unidades']}
    ref = _referencia()
    lejos = []
    for i, lados in LADOS_CONTIGUOS.items():
        pol = ref[i]['poligono_px']
        for queda, movido in lados:
            original = censo[i]['poligono_px']
            # el lado es un lado del censo: sus dos vértices son vecinos en el polígono original
            assert (original.index(queda) - original.index(movido)) % len(original) in (1, len(original) - 1), i
            k = pol.index(queda)
            # el extremo nuevo: el vecino del vértice que queda que no es un vértice del censo
            nuevo = [v for v in (pol[k - 1], pol[(k + 1) % len(pol)]) if v not in censo[i]['poligono_px']]
            assert len(nuevo) == 1, f'{i} {queda}'
            d = _a_la_recta(nuevo[0], queda, movido)
            if d > SOBRE_EL_LADO_PX:
                lejos.append(f'{i}: {nuevo[0]} a {d:.2f} px del lado {queda}–{movido}')
    assert not lejos, '; '.join(lejos)


def test_la_referencia_guardada_es_la_que_sale_del_censo_y_las_revisiones():
    censo = _json(AUD / 'censo.json')
    revisiones = [r for p in sorted((AUD / 'revision-dudosas').glob('*.json')) for r in _json(p)['revisiones']]
    nueva = {u['id']: u for u in construir(censo, revisiones, lambda x, y: (np.asarray(x), np.asarray(y)))['unidades']}
    for i, u in _referencia().items():
        assert nueva[i]['poligono_px'] == u['poligono_px'], i


def test_en_el_mosaico_ninguna_manzana_tapa_el_camino():
    """La misma prueba con los polígonos ya proyectados con el calce de 1843 (los que lee el generador)."""
    from calce import Calce
    cfg = _json(GCP)
    calce = Calce.ajustar(cfg['gcps'], 0.5, cfg.get('suavizado', 0.0))
    x, y = calce.a_1936(np.array([c[0] for c in CENTROS], float), np.array([c[1] for c in CENTROS], float))
    centros = [Point(a, b) for a, b in zip(x, y)]
    for i, u in _edificables(_referencia()).items():
        figura = Polygon(u['poligono'])
        assert not any(figura.contains(p) for p in centros), i
