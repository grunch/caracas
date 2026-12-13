import pytest
from shapely.geometry import box

from tools.geo.ferrocarriles_manzanas import (ANCHO_LECHO_M, VIAS_1889_JS, VIAS_1911_JS, VIAS_JS, corrimiento_m, largo_m, lecho,
                                              leer_lecturas, pisadas, todas_las_lecturas)


def test_lee_el_bloque_de_lecturas_del_modulo():
    texto = 'const X = 1\nconst LECTURAS = {\n  "a": {"1936": [[[0, 0], [10, 0]]]}\n} // fin de las lecturas\n'
    assert leer_lecturas(texto) == {'a': {'1936': [[[0, 0], [10, 0]]]}}
    with pytest.raises(ValueError):
        leer_lecturas('const OTRA = {}')


def test_el_modulo_del_sitio_trae_los_tres_patios_y_las_lineas_de_1936():
    lecturas = leer_lecturas(VIAS_JS.read_text())
    assert sorted(lecturas) == ['bella-vista', 'calvario', 'catia', 'central', 'la-guaira', 'palo-grande', 'sabana-grande']
    for linea in ('bella-vista', 'calvario', 'catia', 'sabana-grande'):  # fuera de los patios solo se leyó el plano de 1936
        assert list(lecturas[linea]) == ['1936']
    assert '1889' not in lecturas['palo-grande']  # el plano de Mestre no llega a Palo Grande


def test_largo_y_lecho_de_un_tramo_recto():
    vias = [[[0, 0], [200, 0]]]  # 100 m
    assert largo_m(vias) == pytest.approx(100)
    assert lecho(vias).area * 0.25 == pytest.approx(100 * ANCHO_LECHO_M)


def test_lo_que_pisa_de_cada_manzana_con_su_fraccion():
    geom = lecho([[[0, 10], [200, 10]]])  # tira de 2,5 m (5 px) centrada en y = 10
    manzanas = [('dentro', box(50, 0, 150, 20)), ('lejos', box(0, 100, 50, 150))]
    filas = pisadas(geom, manzanas)
    assert [f['manzana'] for f in filas] == ['dentro']
    assert filas[0]['m2'] == round(50 * ANCHO_LECHO_M)  # 100 px = 50 m de largo
    assert filas[0]['deLaManzana'] == pytest.approx(50 * 2.5 / (50 * 10), abs=1e-3)


def test_corrimiento_es_la_mediana_de_la_distancia_de_los_vertices():
    referencia = [[[0, 0], [1000, 0]]]
    assert corrimiento_m([[[0, 20], [500, 20], [1000, 40]]], referencia) == 10  # 20 px = 10 m


def test_las_lineas_de_1889_fuera_de_los_patios_se_miden_aparte_de_los_patios():
    fuera = leer_lecturas(VIAS_1889_JS.read_text())
    assert sorted(fuera) == ['central', 'el-valle', 'gran-ferrocarril', 'la-guaira']
    todas = todas_las_lecturas()
    for linea, vias in fuera.items():
        assert todas[f'{linea}-fuera']['1889'] == vias  # sin pisar el patio del mismo nombre
    assert todas['la-guaira'] == leer_lecturas(VIAS_JS.read_text())['la-guaira']


def test_las_lineas_de_1911_fuera_de_los_patios_se_suman_a_las_de_1889_de_la_misma_linea():
    fuera = leer_lecturas(VIAS_1911_JS.read_text())
    assert sorted(fuera) == ['central', 'gran-ferrocarril', 'la-guaira']
    todas = todas_las_lecturas()
    for linea, vias in fuera.items():
        assert todas[f'{linea}-fuera']['1911'] == vias
        assert list(todas[f'{linea}-fuera']) == ['1889', '1911']  # en orden de plano
    assert list(todas['el-valle-fuera']) == ['1889']  # el plano de 1911 no la dibuja junto al Puente de Hierro
