"""Tests de tools/geo/ferrocarriles_1889.py: las piezas puras (sin el plano) y las guías leídas a mano."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import numpy as np  # noqa: E402
import pytest  # noqa: E402

import ferrocarriles_1889 as f  # noqa: E402
from ferrocarriles_manzanas import VIAS_JS, leer_lecturas  # noqa: E402


def papel(alto=80, ancho=200):
    """Un papel claro (RGB) de `alto` × `ancho` px."""
    return np.full((alto, ancho, 3), (240, 225, 190), np.uint8)


def test_oscuridad_toma_lo_negro_y_deja_fuera_el_color():
    rgb = papel(20, 30)
    rgb[5, 5] = (0, 0, 0)  # tinta negra
    rgb[5, 20] = (150, 90, 60)  # el sombreado marrón del relieve
    rgb[15, 20] = (70, 130, 180)  # el azul de un río
    crudo = f.oscuridad(rgb, ventana=1)
    assert crudo[5, 5] == 255
    assert crudo[5, 20] < 110 and crudo[15, 20] < 80
    assert crudo[0, 0] == 15  # el papel: 255 menos su canal más claro
    promediado = f.oscuridad(rgb, ventana=3)
    assert promediado[5, 5] == pytest.approx((255 + 8 * 15) / 9, abs=1)


def test_corredor_marca_lo_que_queda_cerca_de_las_guias():
    mascara = f.corredor((50, 100), [(10, 10), (90, 10), (90, 40)], radio=4)
    assert mascara[10, 50] and mascara[13, 50] and mascara[25, 92]
    assert not mascara[20, 50] and not mascara[40, 10]


def test_camino_sigue_la_banda_oscura_y_no_la_recta():
    rgb = papel()
    rgb[60:64, 10:190] = 0  # la vía: una banda negra abajo
    rgb[10:64, 10:14] = 0  # baja desde la izquierda
    rgb[10:64, 186:190] = 0  # y sube a la derecha
    oscuro = f.oscuridad(rgb, ventana=3)
    mascara = np.ones(oscuro.shape, bool)
    camino = f.camino(oscuro, mascara, (12, 12), (188, 12))
    assert camino[0] == (12, 12) and camino[-1] == (188, 12)
    medio = [p for p in camino if 50 <= p[0] <= 150]
    assert medio and all(60 <= y <= 64 for _, y in medio)  # va por la banda, no por la recta y = 12


def test_camino_no_sale_del_corredor():
    rgb = papel()
    rgb[60:64, :] = 0  # una banda oscura fuera del corredor
    oscuro = f.oscuridad(rgb, ventana=3)
    mascara = f.corredor(oscuro.shape, [(5, 20), (195, 20)], radio=6)
    camino = f.camino(oscuro, mascara, (5, 20), (195, 20))
    assert all(14 <= y <= 26 for _, y in camino)


def test_suavizar_respeta_las_puntas_y_quita_el_diente():
    puntos = [(x, 0) for x in range(20)]
    puntos[10] = (10, 6)
    suave = f.suavizar(puntos, ventana=5)
    assert suave[0] == (0, 0) and suave[-1] == (19, 0)
    assert len(suave) == len(puntos)
    assert max(abs(y) for _, y in suave) < 2


def test_lectura_devuelve_px_del_mosaico_simplificados():
    rgb = papel()
    rgb[38:42, 10:190] = 0
    origen = (1000, 2000)  # el recorte empieza ahí en el mosaico
    via = f.lectura(rgb, origen, [(1010, 2040), (1189, 2040)], radio=8)
    assert via[0] == [1010, 2040] and via[-1] == [1189, 2040]
    assert len(via) <= 4  # una recta queda en pocos vértices
    assert all(isinstance(c, int) for p in via for c in p)
    assert all(abs(y - 2040) <= 2 for _, y in via)


def test_el_bloque_de_lecturas_se_lee_como_json():
    lecturas = {'la-guaira': [[[1, 2], [3, 4]]], 'el-valle': [[[5, 6], [7, 8], [9, 10]]]}
    texto = f.modulo_js(lecturas)
    assert leer_lecturas(texto) == lecturas
    assert 'export const VIAS_1889' in texto


# Las guías: lo que se leyó a mano y lo que dicen de ellas los patios de src/hitos/datos/ferrocarriles-vias.js.
PATIOS = leer_lecturas(VIAS_JS.read_text())


def puntas(vias):
    return [tuple(p) for v in vias for p in (v[0], v[-1])]


def test_las_guias_caen_dentro_del_plano_calzado_de_1889():
    x0, y0, x1, y1 = f.RECORTE
    for nombre, tramos in f.GUIAS.items():
        for tramo in tramos:
            assert len(tramo['guias']) >= 2, nombre
            assert all(x0 <= x <= x1 and y0 <= y <= y1 for x, y in tramo['guias']), nombre


def test_cada_linea_empalma_con_la_punta_de_su_patio_de_1889():
    empalmes = {('la-guaira', 0): 'la-guaira', ('gran-ferrocarril', 0): 'la-guaira', ('central', 0): 'central'}
    for (linea, i), patio in empalmes.items():
        punta = tuple(f.GUIAS[linea][i]['guias'][0])
        assert punta in puntas(PATIOS[patio]['1889']), linea


def test_el_tunel_parte_la_linea_del_gran_ferrocarril_en_sus_dos_bocas():
    norte, sur = f.GUIAS['gran-ferrocarril']
    assert tuple(norte['guias'][-1]) == f.TUNEL['bocaNorte']
    assert tuple(sur['guias'][0]) == f.TUNEL['bocaSur']
    largo_m = math.dist(f.TUNEL['bocaNorte'], f.TUNEL['bocaSur']) * f.METRO
    assert 150 < largo_m < 300  # en el dibujo; las fuentes escritas dan 240 m (1891) y 285 m (1913)


def test_el_tunel_queda_fuera_de_todas_las_guias():
    (ax, ay), (bx, by) = f.TUNEL['bocaNorte'], f.TUNEL['bocaSur']
    for tramos in f.GUIAS.values():
        for tramo in tramos:
            for x, y in tramo['guias'][1:-1]:  # las puntas pueden ser las bocas
                assert not (min(ax, bx) + 5 < x < max(ax, bx) - 5 and min(ay, by) + 5 < y < max(ay, by) - 5)
