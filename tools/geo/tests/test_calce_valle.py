"""Contraste local de puntos de control, sin escribir los calces publicados."""
from copy import deepcopy

import pytest

from tools.geo.calce_valle import ensayar


def test_el_ensayo_informa_el_residuo_y_no_cambia_la_red_original():
    puntos = [{'px': x, 'py': y, 'x36': x, 'y36': y} for x in range(0, 41, 20) for y in range(0, 41, 20)]
    copia = deepcopy(puntos)
    r = ensayar(puntos, [(10, 10, 12, 10)], [[10, 10]], 0)
    assert r['antes']['n'] == 9
    assert r['despues']['n'] == 10
    assert r['residuos_m'][0] == pytest.approx(1, abs=1e-5)
    assert r['estimaciones'][0] == pytest.approx([12, 10])
    assert puntos == copia
