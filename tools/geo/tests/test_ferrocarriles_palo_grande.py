"""Tests de tools/geo/ferrocarriles_palo_grande.py: las piezas puras (sin los planos)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import numpy as np  # noqa: E402
import pytest  # noqa: E402

import ferrocarriles_palo_grande as p  # noqa: E402


def test_las_cuatro_instalaciones_de_1891_con_sus_medidas():
    medidas = {i['id']: (i['largo_m'], i['ancho_m']) for i in p.INSTALACIONES_1891}
    assert medidas == {'taller': (34, 20), 'almacen': (30, 10), 'cobertizo-locomotoras': (30, 16),
                       'almacen-mercancias': (100, 18)}


def test_desvio_es_el_mayor_de_los_dos_lados_y_no_importa_el_orden():
    assert p.desvio((30, 16), (30, 16)) == 0
    assert p.desvio((27, 17), (30, 16)) == pytest.approx(0.1)
    assert p.desvio((16, 30), (30, 16)) == 0  # largo y ancho se ordenan antes de comparar
    assert p.desvio((50, 16), (30, 16)) == pytest.approx(2 / 3)


@pytest.mark.parametrize('d, esperado', [
    (0.0, 'candidato'), (0.15, 'candidato'), (0.151, 'parecido'), (0.25, 'parecido'), (0.26, None)])
def test_veredicto_por_umbral(d, esperado):
    assert p.veredicto(d) == esperado


def test_manchas_mide_un_rectangulo_en_metros_con_el_contorno():
    m = np.zeros((200, 300), bool)
    m[50:80, 40:240] = True  # 200 × 30 px de relleno = 100 × 15 m a 0,5 m por píxel
    [r] = p.manchas(m, (1000, 2000), contorno_m=3)
    assert r['centro'] == [1140, 2065]
    assert r['largo_m'] == pytest.approx(103, abs=1)  # el relleno más el contorno, medio a cada lado
    assert r['ancho_m'] == pytest.approx(18, abs=1)
    assert r['relleno'] == pytest.approx(1, abs=0.05)


def test_manchas_descarta_lo_chico():
    m = np.zeros((100, 100), bool)
    m[10:20, 10:20] = True  # 25 m²
    assert p.manchas(m, (0, 0), contorno_m=0, minimo_m2=50) == []


def test_emparejar_solo_toma_manchas_rectangulares():
    manchas = [
        dict(centro=[1, 1], largo_m=27, ancho_m=17, relleno=0.9),
        dict(centro=[2, 2], largo_m=30, ancho_m=16, relleno=0.5),  # una L: no es un galpón rectangular
        dict(centro=[3, 3], largo_m=84, ancho_m=19.5, relleno=0.85),
    ]
    r = p.emparejar(manchas, p.INSTALACIONES_1891)
    cob = r['cobertizo-locomotoras']
    assert [c['centro'] for c in cob] == [[1, 1]]
    assert cob[0]['veredicto'] == 'candidato'
    grande = r['almacen-mercancias']
    assert [c['centro'] for c in grande] == [[3, 3]]
    assert grande[0]['veredicto'] == 'parecido'
    assert r['almacen'] == []  # 27 × 17 no se parece a 30 × 10


def test_emparejar_ordena_por_desvio():
    manchas = [dict(centro=[1, 1], largo_m=38, ancho_m=21, relleno=0.9),
               dict(centro=[2, 2], largo_m=34, ancho_m=20, relleno=0.9)]
    assert [c['centro'] for c in p.emparejar(manchas, p.INSTALACIONES_1891)['taller']] == [[2, 2], [1, 1]]


@pytest.mark.parametrize('filas, columnas', [(slice(20, 40), slice(10, 190)), (slice(10, 190), slice(20, 40))])
def test_el_angulo_corresponde_al_largo_y_redibuja_la_misma_caja(filas, columnas):
    import cv2
    m = np.zeros((200, 200), bool)
    m[filas, columnas] = True
    [r] = p.manchas(m, (0, 0), contorno_m=0)
    caja = cv2.boxPoints((tuple(r['centro']), (r['largo_m'] / p.METRO, r['ancho_m'] / p.METRO), r['angulo']))
    x0, y0 = caja.min(0)
    x1, y1 = caja.max(0)
    # la caja redibujada cubre el rectángulo que se midió, no el girado 90°
    assert abs((x1 - x0) - (columnas.stop - columnas.start)) <= 2
    assert abs((y1 - y0) - (filas.stop - filas.start)) <= 2
