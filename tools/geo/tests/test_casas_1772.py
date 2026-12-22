"""Las casas de 1772 después del recorte (#975, #976, #974): sin alas en cuña, sin restos y solo donde el plano edifica."""
from copy import deepcopy

import numpy as np

from casas_1772 import depurar, es_resto, quitar_cunas, sobre_edificado

METRO = 1
PATIO, FRENTE, LATERAL_IZQ, LATERAL_DER = 0, 2, 4, 5  # src/alas.js ALA


def casa(huella, ancho=20, fondo=30, alas=None):
    return {'huella': huella, 'marco': [0, 0, 1, 0, ancho, fondo, 0, 6], 'semilla': 1,
            'alas': alas or [[FRENTE, 0, 0, ancho, 6], [LATERAL_IZQ, 0, 6, 5, fondo], [LATERAL_DER, ancho-5, 6, ancho, fondo]]}


RECTA = [[0, 0], [20, 0], [20, 30], [0, 30]]
# el lindero derecho se cierra hacia adentro: corta el ala derecha en punta
OBLICUA = [[0, 0], [20, 0], [13, 30], [0, 30]]


def tipos(c):
    return [a[0] for a in c['alas']]


def test_una_casa_recta_conserva_sus_alas():
    assert tipos(quitar_cunas(casa(RECTA), METRO)) == [FRENTE, LATERAL_IZQ, LATERAL_DER]


def test_el_ala_que_el_lindero_corta_en_punta_queda_de_patio():
    assert tipos(quitar_cunas(casa(OBLICUA), METRO)) == [FRENTE, LATERAL_IZQ, PATIO]


def test_el_patio_de_al_lado_crece_sobre_el_ala_que_se_quita():
    alas = [[FRENTE, 0, 0, 20, 6], [LATERAL_IZQ, 0, 6, 5, 30], [LATERAL_DER, 15, 6, 20, 30], [PATIO, 5, 6, 15, 30]]
    assert quitar_cunas(casa(OBLICUA, alas=alas), METRO)['alas'] == [alas[0], alas[1], [PATIO, 5, 6, 20, 30]]


def test_ningun_suelo_de_la_casa_queda_sin_ala():
    alas = [[FRENTE, 0, 0, 20, 6], [LATERAL_IZQ, 0, 6, 5, 30], [LATERAL_DER, 15, 6, 20, 30], [8, 5, 25, 15, 30], [PATIO, 5, 6, 15, 25]]
    area = lambda c: sum((a[3]-a[1])*(a[4]-a[2]) for a in c['alas'])
    c = casa(OBLICUA, alas=alas)
    assert area(quitar_cunas(c, METRO)) == area(c) == 600


def test_la_crujia_del_frente_nunca_se_quita():
    assert FRENTE in tipos(quitar_cunas(casa([[0, 0], [20, 0], [0, 5]]), METRO))


def test_un_lindero_apenas_oblicuo_conserva_el_ala():
    assert LATERAL_DER in tipos(quitar_cunas(casa([[0, 0], [20, 0], [19, 30], [0, 30]]), METRO))


def test_un_resto_es_chico_o_no_tiene_fondo():
    assert es_resto(casa([[0, 0], [5, 0], [5, 6], [0, 6]]), METRO)
    assert es_resto(casa([[0, 0], [30, 0], [30, 3], [0, 3]]), METRO)
    assert not es_resto(casa(RECTA), METRO)


def test_solo_quedan_las_casas_donde_el_plano_edifica():
    plano = np.zeros((40, 80), bool)
    plano[:, :25] = True
    lejos = casa([[50, 0], [70, 0], [70, 30], [50, 30]])
    assert sobre_edificado(casa(RECTA), plano)
    assert not sobre_edificado(lejos, plano)


def test_depurar_no_toca_su_entrada_y_cuenta_lo_que_quita():
    casas = [casa(OBLICUA), casa([[0, 0], [5, 0], [5, 6], [0, 6]])]
    antes = deepcopy(casas)
    quedan, cuenta = depurar(casas, METRO)
    assert casas == antes
    assert len(quedan) == 1
    assert cuenta == {'restos': 1, 'alasEnCuna': 1, 'sinEdificar': 0}


def test_una_manzana_parcial_pierde_las_casas_fuera_de_lo_edificado():
    plano = np.zeros((40, 80), bool)
    plano[:, :25] = True
    casas = [casa(RECTA), casa([[50, 0], [70, 0], [70, 30], [50, 30]])]
    assert len(depurar(casas, METRO, edificado=plano)[0]) == 1
    assert len(depurar(casas, METRO)[0]) == 2
