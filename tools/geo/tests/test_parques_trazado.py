"""Los trazados de #265 y #266 (tools/geo/parques_trazado.py): el ajuste al cuadro de 1936 y lo que se guarda."""
import sys
from pathlib import Path

import numpy as np
import pytest
from shapely.affinity import affine_transform
from shapely.geometry import Point, Polygon

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from parques_trazado import (  # noqa: E402
    CANTEROS_CARABOBO_M, CENTRO_CARABOBO, EJE_CARABOBO, METRO, PLAZAS_PETION_TORRES, REDOMA_INDIA, PEDESTAL_INDIA,
    ajustar_a_canteros, anillos, area_m2, en_diferencias, lineas_rectas, rectangulo)


def lados_m(geom):
    xs, ys = geom.minimum_rotated_rectangle.exterior.coords.xy
    return sorted([np.hypot(xs[1] - xs[0], ys[1] - ys[0]) * METRO, np.hypot(xs[2] - xs[1], ys[2] - ys[1]) * METRO])


def test_el_rectangulo_tiene_el_ancho_sobre_el_eje_y_el_fondo_a_su_derecha():
    r = rectangulo((100, 200), (1, 0), 20, 10)  # 40 × 20 px
    assert r.bounds == pytest.approx((80, 190, 120, 210))
    girado = rectangulo(CENTRO_CARABOBO, EJE_CARABOBO, *CANTEROS_CARABOBO_M)
    assert lados_m(girado) == pytest.approx(sorted(CANTEROS_CARABOBO_M))


@pytest.mark.parametrize('escala,giro,corrimiento', [((0.9, 1.1), 3.0, (12, -7)), ((1.2, 0.95), -2.0, (-5, 9))])
def test_el_ajuste_lleva_cualquier_cuadro_leido_al_de_los_canteros_de_1936(escala, giro, corrimiento):
    # un plano que dibuja la plaza más ancha o más chica, girada y corrida: el ajuste la deja en el cuadro de 1936
    base = rectangulo(CENTRO_CARABOBO, EJE_CARABOBO, CANTEROS_CARABOBO_M[0] * escala[0], CANTEROS_CARABOBO_M[1] * escala[1])
    g = np.radians(giro)
    cx, cy = CENTRO_CARABOBO
    m = [np.cos(g), -np.sin(g), np.sin(g), np.cos(g)]
    leido = affine_transform(base, [*m, cx - m[0] * cx - m[1] * cy + corrimiento[0], cy - m[2] * cx - m[3] * cy + corrimiento[1]])
    ajuste, medidas = ajustar_a_canteros(leido)
    llevado = affine_transform(leido, ajuste)
    objetivo = rectangulo(CENTRO_CARABOBO, EJE_CARABOBO, *CANTEROS_CARABOBO_M)
    assert llevado.symmetric_difference(objetivo).area * METRO ** 2 < 1
    assert medidas['giroGrados'] == pytest.approx(giro, abs=0.01)
    assert medidas['escala'] == pytest.approx([1 / escala[0], 1 / escala[1]], abs=1e-3)


def test_anillos_guarda_enteros_salvo_que_se_pidan_decimales_y_area_m2_descuenta_los_huecos():
    con_hueco = Polygon([(0, 0), (100, 0), (100, 100), (0, 100)], [[(40, 40), (60, 40), (60, 60), (40, 60)]])
    capa = anillos(con_hueco)
    assert len(capa) == 1 and len(capa[0]) == 2
    assert all(isinstance(v, int) for anillo in capa[0] for v in anillo)
    assert area_m2(capa) == (100 * 100 - 20 * 20) * METRO ** 2
    fino = anillos(Polygon(PEDESTAL_INDIA), 0.1, 1)
    assert any(isinstance(v, float) and v != int(v) for v in fino[0][0])


def test_las_lineas_rectas_quedan_y_los_puntos_sueltos_no():
    oscuro = np.zeros((120, 120), np.uint8)
    oscuro[60, 10:110] = 1  # una línea de 100 px
    oscuro[20:24, 20:24] = 1  # un árbol: un manchón chico
    lin = lineas_rectas(oscuro)
    assert lin[60, 60] and not lin[21, 21]


def test_las_plazas_gemelas_quedan_a_los_lados_de_la_redoma_y_el_pedestal_en_su_centro():
    pedestal = Polygon(PEDESTAL_INDIA)
    assert pedestal.centroid.distance(Point(REDOMA_INDIA[:2])) * METRO < 1
    petion, torres = (Polygon(p) for p in PLAZAS_PETION_TORRES.values())
    assert petion.centroid.y < REDOMA_INDIA[1] < torres.centroid.y  # una al noroeste y otra al sureste
    assert not petion.intersects(torres)
    for plaza in (petion, torres):
        assert 4000 < plaza.area * METRO ** 2 < 8000


def test_las_diferencias_se_deshacen_sumando_y_conservan_el_decimal():
    capa = [[[100, 200, 103, 198, 90.5, 201.2], [1, 2, 3, 4, 5, 6]]]
    dif = en_diferencias(capa)
    assert dif == [[[100, 200, 3, -2, -12.5, 3.2], [1, 2, 2, 2, 2, 2]]]
    for original, codificado in zip(capa[0], dif[0]):
        s = list(codificado)
        for i in range(2, len(s)):
            s[i] = round(s[i] + s[i - 2], 1)
        assert s == original
