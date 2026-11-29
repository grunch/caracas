from solar_hitos import ajustar_al_solar, FRANJA_MINIMA_M2

METRO = .5  # 100 m = 200 px


def cuadro(x, y, ancho, alto):
    return [[x, y], [x+ancho, y], [x+ancho, y+alto], [x, y+alto]]


def manzana(id, x, y, ancho=200, alto=200, **extra):
    c = cuadro(x, y, ancho, alto)
    return {'id': id, 'poligono': c, 'limite': c, 'huecos': [], 'areaM2': ancho*alto*METRO*METRO, 'reservas': [], **extra}


def hito(id, *plantas, nace=1, muere=0, suprime=None):
    return {'id': id, 'nace': nace, 'muere': muere, 'planta': list(plantas), 'suprime': suprime or []}


def ajustar(ms, hs, **kw):
    return ajustar_al_solar(ms, hs, 1, METRO, **kw)


def area(p):
    from shapely.geometry import Polygon
    return Polygon(p).area*METRO*METRO


def test_sin_hitos_no_cambia_nada():
    ms = [manzana('M', 0, 0)]
    r = ajustar(ms, [])
    assert r['manzanas'] == [] and r['recortes'] == [] and r['ocupados'] == []


def test_el_hito_que_cabe_dentro_no_toca_su_manzana():
    # Arrange: una iglesia de 30 × 40 m en una manzana de 100 × 100 m (chico, R13)
    ms = [manzana('M', 0, 0)]
    hs = [hito('iglesia', cuadro(20, 20, 60, 80))]
    # Act
    r = ajustar(ms, hs)
    # Assert
    assert r['manzanas'] == [] and r['recortes'] == []


def test_la_muesca_del_solar_se_suma_a_la_manzana_que_tiene_la_mayor_parte():
    # Arrange: la envolvente dejó afuera la mitad del solar (una muesca en el borde este)
    limite = [[0, 0], [200, 0], [200, 60], [160, 60], [160, 120], [200, 120], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite}]
    hs = [hito('casa', cuadro(120, 60, 80, 60))]  # 40 × 30 m: 50 % dentro de la manzana
    # Act
    r = ajustar(ms, hs)
    # Assert: una sola manzana ajustada, con el solar entero adentro y la reserva del hito
    [m] = r['manzanas']
    assert m['id'] == 'M' and abs(area(m['limite']) - 100*100) < 1e-6
    assert m['limite'] and m['areaM2'] == area(m['limite'])
    assert any(res['id'] == 'casa' for res in m['reservas'])
    assert r['recortes'] == [] and r['ocupados'] == []
    assert r['solares'] == [{'hito': 'casa', 'manzana': 'M', 'sumadoM2': 40*60*METRO*METRO, 'recortadas': []}]


def test_el_solar_nunca_entra_en_la_calzada():
    limite = [[0, 0], [200, 0], [200, 60], [160, 60], [160, 120], [200, 120], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite}]
    hs = [hito('casa', cuadro(120, 60, 90, 60))]  # se sale 5 m hacia la calle
    calzada = [cuadro(204, -10, 20, 220)]
    r = ajustar(ms, hs, calzada=calzada)
    [m] = r['manzanas']
    from shapely.geometry import Polygon
    assert not Polygon(m['limite']).intersects(Polygon(calzada[0]).buffer(-1e-6))
    assert Polygon(m['limite']).bounds[2] <= 204 + 1e-6


def test_la_otra_manzana_pierde_la_franja_bajo_el_recinto_y_sus_casas_mueren_ahi():
    # Arrange: dos manzanas separadas por una calle de 6 m; el hito está en la primera y pisa 20 px de la segunda
    ms = [manzana('A', 0, 0), manzana('B', 212, 0)]
    hs = [hito('cuartel', cuadro(100, 40, 132, 100))]  # 232 > 212: entra 20 px (10 m) en B
    # Act
    r = ajustar(ms, hs, calzada=[cuadro(200, -10, 12, 220)])
    # Assert: A tiene la mayor parte y no cambia (lo que sobra del recinto es calzada); B pierde la suya
    ids = {m['id']: m for m in r['manzanas']}
    assert list(ids) == ['B']
    from shapely.geometry import Polygon
    b = Polygon(ids['B']['limite'])
    assert not b.intersects(Polygon(hs[0]['planta'][0]).buffer(-1e-6))
    assert abs(b.area*METRO*METRO - (100*100 - 10*50)) < 1e-6
    [rec] = r['recortes']
    assert rec['manzana'] == 'B' and rec['hito'] == 'cuartel' and abs(rec['areaM2'] - 10*50) < 1e-6
    assert r['solares'][0]['recortadas'] == ['B']


def test_la_franja_menor_que_el_minimo_es_ruido_de_calce_y_no_se_recorta():
    ms = [manzana('A', 0, 0), manzana('B', 212, 0)]
    hs = [hito('cuartel', cuadro(100, 40, 116, 10))]  # entra 4 px (2 m) en B: 2 × 5 m = 10 m² < FRANJA_MINIMA_M2
    assert 10 < FRANJA_MINIMA_M2
    r = ajustar(ms, hs)
    assert r['recortes'] == [] and all(m['id'] != 'B' for m in r['manzanas'])


def test_sin_duena_el_recinto_queda_como_suelo_ocupado_y_recorta_lo_que_pisa():
    # Arrange: el cuartel está casi entero sobre su propia manzana ya retirada (no está en la lista) y pisa 15 % de B
    ms = [manzana('B', 212, 0)]
    hs = [hito('cuartel', cuadro(60, 20, 190, 160))]
    retirada = cuadro(0, 0, 200, 200)
    # Act
    r = ajustar(ms, hs, ocupadas=[retirada])
    # Assert: B pierde la franja, nadie gana nada y el recinto queda registrado como ocupado
    [m] = r['manzanas']
    assert m['id'] == 'B' and abs(m['areaM2'] - (100*100 - 19*80)) < 1e-6
    assert r['solares'][0]['manzana'] is None
    assert len(r['ocupados']) == 1


def test_el_solar_encajado_en_una_muesca_entra_en_la_manzana_aunque_no_pise_nada_de_ella():
    # Arrange: la envolvente dejó afuera el solar entero (la muesca de la Casa Natal): tres de sus cuatro lados
    # dan a la manzana
    limite = [[0, 0], [200, 0], [200, 60], [160, 60], [160, 120], [200, 120], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite}]
    hs = [hito('casa', cuadro(160, 60, 40, 60))]
    r = ajustar(ms, hs)
    [m] = r['manzanas']
    assert abs(m['areaM2'] - 100*100) < 1e-6
    assert r['solares'][0]['manzana'] == 'M'


def test_el_hito_pegado_por_un_solo_lado_no_entra_y_queda_como_suelo_ocupado():
    ms = [manzana('M', 0, 0, 200, 140)]
    hs = [hito('casa', cuadro(60, 140, 40, 60))]  # toca el borde sur por un lado: es vecino, no parte de la cuadra
    r = ajustar(ms, hs)
    assert r['manzanas'] == [] and r['solares'][0]['manzana'] is None and len(r['ocupados']) == 1


def test_el_solar_encajado_que_seria_la_mayor_parte_de_la_cuadra_no_entra():
    limite = [[0, 0], [60, 0], [60, 20], [20, 20], [20, 180], [60, 180], [60, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0, 60, 200), 'limite': limite}]
    hs = [hito('cuartel', cuadro(20, 20, 200, 160))]  # encajado en la muesca, pero sería el 87 % de la cuadra
    r = ajustar(ms, hs)
    assert r['manzanas'] == [] and r['solares'][0]['manzana'] is None and len(r['ocupados']) == 1


def test_el_hito_lejos_de_toda_manzana_no_toca_nada():
    ms = [manzana('M', 0, 0)]
    hs = [hito('ermita', cuadro(1000, 1000, 40, 40))]
    r = ajustar(ms, hs)
    assert r['manzanas'] == [] and r['recortes'] == [] and r['solares'][0]['manzana'] is None


def test_el_hito_grande_es_asunto_de_r13_y_no_se_ajusta():
    ms = [manzana('M', 0, 0), manzana('B', 212, 0)]
    hs = [hito('hospital', cuadro(10, 10, 230, 180))]  # ocupa casi toda M y pisa B
    r = ajustar(ms, hs)
    assert r['manzanas'] == [] and r['recortes'] == [] and r['solares'] == []


def test_un_recorte_que_parte_la_manzana_deja_la_mayor_con_el_id_y_las_otras_con_sufijo():
    # Arrange: el convento está en A y su reserva atraviesa B de lado a lado por 250–290: la parte de 212 a 250 queda suelta
    ms = [manzana('A', 0, 0), manzana('B', 212, 0)]
    hs = [hito('convento', cuadro(40, 40, 120, 120), suprime=[cuadro(250, -10, 40, 220)])]
    r = ajustar(ms, hs)
    partes = [m for m in r['manzanas'] if m.get('recortadaDe') == 'B' or m['id'] == 'B']
    assert [m['id'] for m in partes] == ['B', 'B-R1']
    assert partes[0]['areaM2'] > partes[1]['areaM2']
    assert partes[1]['recortadaDe'] == 'B' and partes[1]['poligono']


def test_el_hito_que_no_vive_en_la_epoca_no_cuenta():
    ms = [manzana('A', 0, 0), manzana('B', 212, 0)]
    hs = [hito('cuartel', cuadro(100, 40, 132, 100), nace=3)]
    assert ajustar(ms, hs) == {'manzanas': [], 'recortes': [], 'solares': [], 'ocupados': []}


def test_no_muta_la_entrada():
    from copy import deepcopy
    limite = [[0, 0], [200, 0], [200, 60], [160, 60], [160, 120], [200, 120], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite}, manzana('B', 212, 0)]
    hs = [hito('casa', cuadro(120, 60, 100, 60))]
    antes = deepcopy(ms)
    ajustar(ms, hs)
    assert ms == antes
