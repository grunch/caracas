import numpy as np
import pytest

from tools.geo.calles_nuevas import corrimiento_local, llevar

METRO = 1.0   # la grilla reducida de las épocas: 1 m por píxel


def damero(ancho=400, alto=400, cuadra=100, calle=10, corrida=(0, 0)):
    """Una red de calles (True) en damero, corrida `corrida` píxeles."""
    m = np.zeros((alto, ancho), bool)
    for c in range(corrida[0] % cuadra, ancho, cuadra):
        m[:, c:c + calle] = True
    for f in range(corrida[1] % cuadra, alto, cuadra):
        m[f:f + calle, :] = True
    return m


def test_el_corrimiento_local_lleva_las_calles_viejas_a_las_de_1936():
    calles36 = damero(800, 800)
    viejas = damero(800, 800, corrida=(17, -12))   # todo el plano viejo corrido (17, −12) m
    cx, cy = corrimiento_local(calles36, viejas, np.ones(calles36.shape, bool), METRO)
    adentro = (slice(200, 600), slice(200, 600))
    assert np.median(cx[adentro]) == pytest.approx(-17, abs=1.5)
    assert np.median(cy[adentro]) == pytest.approx(12, abs=1.5)
    corregidas = llevar(viejas, cx, cy)
    assert (corregidas[adentro] == calles36[adentro]).mean() > 0.97


def test_los_tramos_de_1936_salen_con_el_eje_en_el_centro_de_la_calle_del_plano():
    # #269: el eje de hoy corre 4 m al norte de una calle de 10 m del plano de 1936 (centrada en y=200, 0,5 m/px)
    from tools.geo.calles_nuevas import ejes_de_1936
    clases = np.full((400, 600), 3, np.uint8)
    clases[190:210, :] = 1
    tramos = [{'linea': [[0, 192], [600, 192]], 'en1936': True, 'nueva': False},
              {'linea': [[0, 60], [600, 60]], 'en1936': False, 'nueva': False}]
    salida = ejes_de_1936(tramos, clases, 0.5)
    assert [y for _, y in salida[0]['linea']] == pytest.approx([200, 200], abs=1)
    assert salida[0]['desvio1936_m'] == pytest.approx(4, abs=0.5)
    assert salida[1] == tramos[1]
    assert tramos[0]['linea'] == [[0, 192], [600, 192]]
