from shapely.geometry import Polygon
from heredadas_hitos import recortar, recortar_casas, AREA_MINIMA_M2, ROCE_M2

METRO = .5  # 1 px = 0,5 m


def cuadro(x, y, ancho, alto):
    return [[x, y], [x+ancho, y], [x+ancho, y+alto], [x, y+alto]]


def area(p):
    return Polygon(p).area


def test_quita_de_la_huella_lo_que_cae_en_el_recinto():
    # Arrange: la casa (40 × 40 px) asoma 4 px dentro de la plaza
    huella, plaza = cuadro(64, 0, 40, 40), cuadro(100, 0, 100, 100)
    # Act
    r = recortar(huella, [plaza], METRO)
    # Assert
    assert r['igual'] is False
    assert abs(area(r['huella']) - 36*40) < 1e-6
    assert Polygon(r['huella']).intersection(Polygon(plaza)).area < 1e-9


def test_varios_recintos_se_quitan_juntos():
    huella = cuadro(64, 0, 40, 40)
    r = recortar(huella, [cuadro(100, 0, 100, 100), cuadro(0, 30, 200, 100)], METRO)
    assert abs(area(r['huella']) - 36*30) < 1e-6


def test_la_que_apenas_roza_queda_igual():
    # menos de ROCE_M2 en común es el calce, no una casa dentro del hito
    lado = (ROCE_M2/2)**.5/METRO  # medio metro cuadrado
    huella = cuadro(0, 0, 40, 40)
    r = recortar(huella, [cuadro(40-lado, 0, 100, lado)], METRO)
    assert r == {'igual': True, 'huella': huella}


def test_la_que_entra_menos_de_un_metro_cuadrado_tambien_se_recorta():
    # Arrange: como la casa de 5 m² heredada de 1843 que en 1889 entraba 0,71 m² en el Circo de Puente Nuevo. Para la
    # puerta de #466 (tools/techos-bajo-hitos-lib.mjs, AREA_MINIMA_M2 = 0,01 m²) eso es techo dentro del hito, no calce
    huella, recinto = cuadro(0, 0, 2, 10), cuadro(2-.284, 0, 100, 10)  # 2 × 10 px = 5 m²; 0,284 × 10 px = 0,71 m²
    # Act
    r = recortar(huella, [recinto], METRO)
    # Assert
    assert r['igual'] is False
    assert abs(area(r['huella'])*METRO*METRO - (5 - .71)) < 1e-6
    assert Polygon(r['huella']).intersection(Polygon(recinto)).area < 1e-9


def test_sin_resto_util_la_casa_se_va():
    # lo que queda fuera del recinto mide menos que AREA_MINIMA_M2
    ancho = AREA_MINIMA_M2/2/(40*METRO*METRO)  # una tira de 40 px de largo y la mitad del área mínima
    r = recortar(cuadro(0, 0, 40, 40), [cuadro(ancho, -10, 100, 100)], METRO)
    assert r == {'igual': False, 'huella': None}


def test_si_el_recinto_la_parte_queda_el_trozo_mayor():
    r = recortar(cuadro(0, 0, 100, 20), [cuadro(30, -10, 10, 40)], METRO)
    assert abs(area(r['huella']) - 60*20) < 1e-6
    assert min(x for x, _ in r['huella']) >= 40 - 1e-9


def test_el_anillo_sale_antihorario_y_sin_repetir_el_primer_vertice():
    r = recortar(cuadro(64, 0, 40, 40), [cuadro(100, 0, 100, 100)], METRO)
    assert r['huella'][0] != r['huella'][-1]
    p = Polygon(r['huella'])
    assert p.exterior.is_ccw is Polygon(cuadro(64, 0, 40, 40)).exterior.is_ccw


def test_recortar_casas_conserva_el_indice_y_no_toca_la_entrada():
    casas = [{'i': 7, 'huella': cuadro(64, 0, 40, 40), 'recintos': [cuadro(100, 0, 100, 100)]}]
    antes = [dict(c) for c in casas]
    r = recortar_casas(casas, METRO)
    assert casas == antes
    assert [c['i'] for c in r] == [7]
    assert r[0]['igual'] is False


def test_la_rendija_entre_dos_piezas_del_recinto_no_deja_una_punta_en_la_casa():
    # Cine Hollywood, 1946 (#767): la planta del cine son tres polígonos, y entre dos de ellos queda una rendija de
    # menos de un metro. El recorte dejaba en la casa una punta metida en esa rendija, y el techo que levanta el visor
    # sobre esa huella (src/ciudad.js) unía la punta con el resto y caía 8,56 m² dentro del cine.
    # Arrange: la casa (40 × 40 px) entra 20 px en dos piezas separadas por una rendija de 1 px (0,5 m)
    huella = cuadro(0, 0, 40, 40)
    norte, sur = cuadro(20, -10, 40, 29.5), cuadro(20, 20.5, 40, 30)
    # Act
    r = recortar(huella, [norte, sur], METRO)
    # Assert: queda la mitad oeste, sin la punta que entraba en la rendija
    casa = Polygon(r['huella'])
    assert abs(casa.area - 20*40) < 1e-6
    assert casa.bounds[2] <= 20 + 1e-9


def test_una_esquina_recta_del_recorte_no_se_redondea():
    # Arrange: la casa entra en una esquina del recinto; el resto es una L
    huella, recinto = cuadro(0, 0, 40, 40), cuadro(20, 20, 40, 40)
    # Act
    r = recortar(huella, [recinto], METRO)
    # Assert: la L conserva su área (el recorte de las puntas no come las esquinas)
    assert abs(area(r['huella']) - (40*40 - 20*20)) < 1e-6


def test_donde_estaba_la_punta_no_quedan_vertices_repetidos():
    # Arrange: la rendija del caso anterior
    huella = cuadro(0, 0, 40, 40)
    norte, sur = cuadro(20, -10, 40, 29.5), cuadro(20, 20.5, 40, 30)
    # Act
    vs = [tuple(v) for v in recortar(huella, [norte, sur], METRO)['huella']]
    # Assert
    assert len(vs) == len(set(vs))


def test_sin_puntas_que_quitar_el_anillo_sale_igual_que_sin_apertura():
    # Teatro Ávila, 1946 (#767): la apertura reescribía el anillo aunque no quitara nada (otros vértices, otro punto
    # de partida), y el techo que el visor levanta sobre una huella cóncava depende de ellos. La casa de 1772 de la
    # esquina del teatro, recortada en 1889:
    import heredadas_hitos as hh
    huella = [[8496.4, 7205.8], [8490.8, 7238.6], [8416.9, 7223.0], [8422.6, 7190.5]]
    recinto = [[8467.5, 7233.7], [8469.1, 7225.4], [8484.8, 7228.4], [8483.2, 7237.0], [8480, 7260], [8460, 7260]]
    abierta = recortar(huella, [recinto], METRO)['huella']
    punta, hh.PUNTA_M = hh.PUNTA_M, 0
    try:
        cerrada = recortar(huella, [recinto], METRO)['huella']
    finally:
        hh.PUNTA_M = punta
    assert abierta == cerrada


def test_una_aguja_sin_area_entre_dos_piezas_del_recinto_tambien_se_quita():
    # El caso real del Cine Hollywood: las dos piezas casi se tocan y la punta es una aguja de área nula, que el
    # visor igual convierte en techo
    huella = cuadro(0, 0, 40, 40)
    norte, sur = cuadro(20, -10, 40, 30 - 1e-7), cuadro(20, 20, 40, 30)
    r = recortar(huella, [norte, sur], METRO)
    assert Polygon(r['huella']).bounds[2] <= 20 + 1e-6


def test_una_astilla_descartada_con_punta_no_hace_reescribir_el_trozo_grande():
    # CodeRabbit en #767: `quita` miraba todo el resto, también las astillas que el filtro de área descarta. Una
    # astilla con punta lo ponía en verdadero y el trozo grande salía de la apertura con otro anillo, aunque a él no
    # le quitara nada. Arrange: la esquina del Teatro Ávila y un tajo que separa una astilla de menos de AREA_MINIMA_M2
    import heredadas_hitos as hh
    huella = [[8496.4, 7205.8], [8490.8, 7238.6], [8416.9, 7223.0], [8422.6, 7190.5]]
    recinto = [[8467.5, 7233.7], [8469.1, 7225.4], [8484.8, 7228.4], [8483.2, 7237.0], [8480, 7260], [8460, 7260]]
    tajo = [[8418, 7196], [8430, 7189], [8431, 7190.6], [8419, 7197.6]]
    # Act
    abierta = recortar(huella, [recinto, tajo], METRO)['huella']
    punta, hh.PUNTA_M = hh.PUNTA_M, 0
    try:
        cerrada = recortar(huella, [recinto, tajo], METRO)['huella']
    finally:
        hh.PUNTA_M = punta
    # Assert: el anillo del trozo grande es el de utiles(resto), sin apertura
    assert abierta == cerrada
