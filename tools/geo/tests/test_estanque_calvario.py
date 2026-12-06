"""El estanque del acueducto en El Calvario (#596): lectura del paseo, recorte y llevada al mosaico."""
import sys
from pathlib import Path

import numpy as np
import pytest
from shapely.geometry import Polygon

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from estanque_calvario import (  # noqa: E402
    CONTORNO_1889, CONTORNO_1911, CONTORNO_1946, calce_1889, calce_1911, leer_paseo, pieza_mayor, recortar,
)
from calvario_paseo import CONTROLES_1889, CONTROLES_1911, aplicar, aplicar_afin, calce_local, calce_local_afin  # noqa: E402
from shapely.affinity import affine_transform  # noqa: E402


def test_lee_el_paseo_de_un_trazado_en_diferencias():
    texto = ('export const PASEO_1889 = Object.freeze({\n'
             '  caminos: capa([[[0,0,10,0,0,10,-10,0]]]),\n'
             '  jardines: capa([]),\n'
             '})\n')
    paseo = leer_paseo(texto)
    assert set(paseo) == {'1889'}
    assert paseo['1889'].area == pytest.approx(100)


def test_lee_el_paseo_real_de_las_cuatro_epocas():
    texto = (Path(__file__).resolve().parents[3] / 'src/hitos/datos/calvario-paseo-trazado.js').read_text()
    paseo = leer_paseo(texto)
    assert set(paseo) == {'1889', '1911', '1936', '1946'}
    assert all(p.area > 0 for p in paseo.values())


def test_recortar_quita_lo_ajeno_y_dice_cuanto_en_m2():
    cuadro = Polygon([(0, 0), (20, 0), (20, 20), (0, 20)])
    ajena = Polygon([(10, 0), (30, 0), (30, 20), (10, 20)])
    libre, recortado = recortar(cuadro, ajena)
    assert libre.area == pytest.approx(200)
    assert recortado == pytest.approx(50)  # 200 px de 0,5 m
    assert recortar(cuadro, Polygon())[1] == 0


def test_pieza_mayor_se_queda_con_la_region_mas_grande():
    m = np.zeros((40, 40), bool)
    m[2:6, 2:6] = True
    m[10:30, 10:30] = True
    p = pieza_mayor(m, (100, 200))
    assert p.area == pytest.approx(400, rel=0.05)
    assert p.bounds[0] == pytest.approx(110, abs=1)
    assert pieza_mayor(np.zeros((5, 5), bool), (0, 0)).is_empty


def test_los_contornos_se_llevan_con_el_mismo_calce_que_el_paseo():
    m89, _ = calce_1889()
    m11, _ = calce_1911()
    p89, _ = calce_local(CONTROLES_1889)
    p11, _ = calce_local_afin(CONTROLES_1911)
    x, y = CONTORNO_1889[7]  # la punta este, que es el control «estanque»
    llevado = affine_transform(Polygon(CONTORNO_1889), m89)
    assert any(np.hypot(a - b, c - d) < 1e-6 for (a, c) in llevado.exterior.coords for (b, d) in [aplicar(p89, x, y)])
    x, y = CONTORNO_1911[0]
    llevado = affine_transform(Polygon(CONTORNO_1911), m11)
    assert any(np.hypot(a - b, c - d) < 1e-6 for (a, c) in llevado.exterior.coords for (b, d) in [aplicar_afin(p11, x, y)])


def test_la_punta_este_leida_en_1889_es_el_control_del_calce():
    assert np.hypot(*np.subtract(CONTORNO_1889[7], CONTROLES_1889['estanque'][0])) <= 1.5


def test_los_contornos_leidos_son_poligonos_validos():
    for c in (CONTORNO_1889, CONTORNO_1911, CONTORNO_1946):
        assert Polygon(c).is_valid
