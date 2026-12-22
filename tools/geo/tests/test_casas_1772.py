"""Las casas de 1772 después del recorte (#975, #976, #974): sin alas en cuña, sin restos y solo donde el plano edifica."""
from copy import deepcopy

import numpy as np
from shapely.geometry import Point

from casas_1772 import depurar, es_resto, leer_relieve, quitar_cunas, quitar_enterradas, sobre_edificado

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


def test_la_casa_se_apoya_en_la_media_de_sus_vertices_como_en_el_visor():
    # muchos vértices adelante bajan el apoyo aunque el centro del área no se mueva (src/ciudad.js, centroDelAnillo)
    densa = [[x, 0] for x in range(0, 21)]+[[20, 30], [0, 30]]
    assert tipos(quitar_enterradas(casa(RECTA), METRO, cuesta(.1))) == [FRENTE, LATERAL_IZQ, LATERAL_DER]
    assert tipos(quitar_enterradas(casa(densa), METRO, cuesta(.1))) == [FRENTE, PATIO, PATIO]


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
    assert cuenta == {'restos': 1, 'alasEnCuna': 1, 'sinEdificar': 0, 'alasEnterradas': 0}


def test_una_manzana_parcial_pierde_las_casas_fuera_de_lo_edificado():
    plano = np.zeros((40, 80), bool)
    plano[:, :25] = True
    casas = [casa(RECTA), casa([[50, 0], [70, 0], [70, 30], [50, 30]])]
    assert len(depurar(casas, METRO, edificado=plano)[0]) == 1
    assert len(depurar(casas, METRO)[0]) == 2


def cuesta(por_metro):
    """Un terreno que sube hacia el fondo de la casa."""
    return lambda x, y: y*por_metro


def test_en_terreno_suave_no_se_quita_ningun_ala():
    assert quitar_enterradas(casa(RECTA), METRO, cuesta(.05)) == casa(RECTA)


def test_el_ala_que_el_terreno_taparia_queda_de_patio():
    # el terreno sube 3 m del centro al fondo: pasa el alero bajo de las alas (2,3 m)
    assert tipos(quitar_enterradas(casa(RECTA), METRO, cuesta(.2))) == [FRENTE, PATIO, PATIO]


def test_solo_cuenta_el_terreno_bajo_lo_que_queda_del_ala():
    # la casa recortada a 18 m de fondo conserva su marco de 30: el terreno de más atrás ya no es suyo
    recortada = casa([[0, 0], [20, 0], [20, 18], [0, 18]])
    assert tipos(quitar_enterradas(recortada, METRO, cuesta(.18))) == [FRENTE, LATERAL_IZQ, LATERAL_DER]
    assert tipos(quitar_enterradas(recortada, METRO, cuesta(.3))) == [FRENTE, PATIO, PATIO]


def test_una_loma_en_medio_del_ala_tambien_la_entierra():
    # el terreno solo sube dentro del ala izquierda, lejos de sus esquinas
    loma = lambda x, y: 4 if 1 < x < 4 and 15 < y < 20 else 0
    assert sorted(tipos(quitar_enterradas(casa(RECTA), METRO, loma))) == [PATIO, FRENTE, LATERAL_DER]


def test_el_ala_se_mide_hasta_donde_la_dibuja_el_visor():
    # el lote sigue 6 m más atrás que el marco: el visor estira las alas hasta ahí
    larga = casa([[0, 0], [20, 0], [20, 36], [0, 36]])
    escalon = lambda x, y: 4 if y > 32 else 0
    assert tipos(quitar_enterradas(larga, METRO, escalon)) == [FRENTE, PATIO, PATIO]


def test_la_crujia_del_frente_no_se_quita_por_enterrada():
    assert FRENTE in tipos(quitar_enterradas(casa(RECTA), METRO, cuesta(-1)))


def test_depurar_cuenta_las_alas_enterradas():
    casas, cuenta = depurar([casa(RECTA)], METRO, None, cuesta(.2))
    assert cuenta['alasEnterradas'] == 2 and tipos(casas[0]) == [FRENTE, PATIO, PATIO]


def test_el_relieve_se_lee_bilineal_como_en_el_visor(tmp_path):
    archivo = tmp_path/'relieve.bin'
    archivo.write_bytes(np.array([2, 1, 100, 200], '<u2').tobytes())  # 2 × 1 celdas: 10 m y 20 m
    altura = leer_relieve(archivo, 20, 10, exageracion=1)
    assert [altura(x, 5) for x in (0, 5, 10, 15, 20)] == [10, 10, 15, 20, 20]


def test_lo_vedado_junta_la_calle_y_el_agua():
    """Una casa no se levanta sobre una quebrada (#977): el agua se recorta como la calle, con sus islas libres."""
    from manzanas_completas import vedado
    lecho = [[[0, 0], [100, 0], [100, 40], [0, 40]], [[40, 10], [60, 10], [60, 30], [40, 30]]]
    v = vedado([[[200, 0], [200, 100]]], 8, [lecho], 0.5)
    assert v.contains(Point(10, 20)) and v.contains(Point(205, 50))
    assert not v.contains(Point(50, 20)) and not v.contains(Point(220, 50))
    assert vedado(None, None, [], 0.5) is None
