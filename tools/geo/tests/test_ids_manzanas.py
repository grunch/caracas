"""Ids de manzana estables (#269): salen de la geometría, no de la posición en una lista.

El id de una manzana siembra sus casas y sus árboles. Mientras el id era un índice (el menor índice de sus casas en la
lista de la ciudad, `V1772-<n>`, o el orden de norte a sur de las envolventes, `M<época>-<n>`), un cambio en un punto
de la ciudad corría los ids de toda la ciudad y la re-sembraba entera (#758: 157 ids en 1772, 4.042 en 1936 y 6.438 en
1946). Estos tests insertan casas o calles en un punto y comprueban que los ids lejos de ahí no cambian.
"""
from shapely.geometry import box

from ids_manzanas import ancla, ids_estables
from manzanas_completas import completar
from manzanas_modernas import referencias


def huellas(hs):
    return {'vertices': [v for p in hs for xy in list(p.exterior.coords)[:-1] for v in xy],
            'techos': [[i*4, 4, 1, 0, 0] for i in range(len(hs))], 'vida': [[1, 2] for _ in hs]}


def con_vida(hs, nace):
    d = huellas(hs)
    return {**d, 'vida': [[nace, 0] for _ in hs]}


def ids_por_bbox(ms):
    return {tuple(round(v) for v in box(*_bbox(m['poligono'])).bounds): m['id'] for m in ms}


def _bbox(anillo):
    xs, ys = [p[0] for p in anillo], [p[1] for p in anillo]
    return min(xs), min(ys), max(xs), max(ys)


# Arrange compartido: cuatro cuadras de 1772 en fila, lejos unas de otras
CUADRAS = [box(x, 1000, x+60, 1060) for x in (1000, 1200, 1400, 1600)]


def test_el_ancla_es_la_esquina_suroeste_de_la_caja_en_pixeles_enteros():
    # Arrange
    g = box(1234.4, 567.6, 1300, 600)

    # Act
    x, y = ancla(g)

    # Assert
    assert (x, y) == (1234, 568)


def test_los_ids_no_dependen_del_orden_de_la_lista():
    # Arrange
    gs = [box(10, 10, 20, 20), box(100, 5, 120, 30), box(300, 300, 310, 320)]

    # Act
    directo = ids_estables(gs, 'M5')
    al_reves = ids_estables(gs[::-1], 'M5')[::-1]

    # Assert
    assert directo == al_reves
    assert directo == ['M5-00010-00010', 'M5-00100-00005', 'M5-00300-00300']


def test_dos_anclas_iguales_se_desempatan_por_la_geometria_y_no_por_el_orden():
    # Arrange: dos envolventes con la misma esquina suroeste redondeada
    a, b = box(10, 10, 20, 20), box(10.2, 10.1, 40, 15)

    # Act
    ab = ids_estables([a, b], 'M5')
    ba = ids_estables([b, a], 'M5')[::-1]

    # Assert
    assert ab == ba
    assert len(set(ab)) == 2
    assert all(i.startswith('M5-00010-00010') for i in ab)


def test_una_coordenada_negativa_da_un_id_legible():
    # Act
    (i,) = ids_estables([box(-12, 5, 3, 9)], 'M6')

    # Assert
    assert i == 'M6-m00012-00005'


def test_insertar_casas_al_principio_de_la_lista_no_cambia_los_ids_de_1772_lejos_de_ahi():
    # Arrange: la misma ciudad, y otra con casas nuevas en una cuadra nueva al principio de la lista (vectorizar suma
    # casas en un punto y corre todos los índices que siguen, como en #758)
    antes = completar(huellas(CUADRAS), {'manzanas': []}, [], .5)
    nuevas = [box(3000, 3000, 3020, 3020), box(3020, 3000, 3040, 3020)]
    despues = completar(huellas(nuevas + CUADRAS), {'manzanas': []}, [], .5)

    # Act
    ids_antes, ids_despues = ids_por_bbox(antes['manzanas']), ids_por_bbox(despues['manzanas'])

    # Assert: las cuatro cuadras de siempre conservan su id; solo entra la nueva
    assert len(ids_antes) == 4
    assert all(ids_despues[k] == v for k, v in ids_antes.items())
    assert len(ids_despues) == 5


def test_sumar_una_casa_a_una_cuadra_solo_cambia_el_id_de_esa_cuadra_si_corre_su_esquina():
    # Arrange: una casa más en la segunda cuadra, al este (no corre su esquina suroeste)
    antes = completar(huellas(CUADRAS), {'manzanas': []}, [], .5)
    casa = box(1260, 1000, 1270, 1060)
    despues = completar(huellas(CUADRAS[:1] + [casa] + CUADRAS[1:]), {'manzanas': []}, [], .5)

    # Act
    ids_antes = sorted(m['id'] for m in antes['manzanas'])
    ids_despues = sorted(m['id'] for m in despues['manzanas'])

    # Assert
    assert ids_antes == ids_despues


def test_una_envolvente_nueva_al_norte_no_corre_los_ids_de_las_que_siguen_en_1936():
    # Arrange: cuatro caras con una envolvente cada una; después, una casa nueva en una cara nueva al norte de todas
    # (con ids por orden de norte a sur, todas las demás corrían un lugar)
    caras = [box(i*60, 100, i*60+50, 150) for i in range(4)]
    hs = [box(i*60+5, 105, i*60+45, 145) for i in range(4)]
    antes = referencias(con_vida(hs, 1), 5, caras, 1)
    despues = referencias(con_vida([box(5, 5, 45, 45)] + hs, 1), 5, [box(0, 0, 50, 50)] + caras, 1)

    # Act
    ids_antes, ids_despues = ids_por_bbox(antes), ids_por_bbox(despues)

    # Assert
    assert len(ids_antes) == 4
    assert all(ids_despues[k] == v for k, v in ids_antes.items())
    assert len(ids_despues) == 5


def test_partir_una_cara_con_una_calle_nueva_solo_cambia_las_envolventes_de_esa_cara():
    # Arrange: una calle nueva parte la primera cara en dos (la red de 1936 gana una cara y corre los índices de caras)
    caras = [box(i*60, 0, i*60+50, 50) for i in range(4)]
    hs = [box(5, 5, 20, 45), box(30, 5, 45, 45)] + [box(i*60+5, 5, i*60+45, 45) for i in range(1, 4)]
    antes = referencias(con_vida(hs, 1), 5, caras, 1)
    partidas = [box(0, 0, 24, 50), box(26, 0, 50, 50)] + caras[1:]
    despues = referencias(con_vida(hs, 1), 5, partidas, 1)

    # Act
    ids_antes, ids_despues = ids_por_bbox(antes), ids_por_bbox(despues)

    # Assert: las tres caras de más allá conservan id y forma
    lejos = {k: v for k, v in ids_antes.items() if k[0] >= 60}
    assert len(lejos) == 3
    assert all(ids_despues.get(k) == v for k, v in lejos.items())
