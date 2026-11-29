import pytest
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
    # Assert: no cambia el contorno; solo viaja la reserva del hito
    [m] = r['manzanas']
    assert m['limite'] == ms[0]['limite'] and [res['id'] for res in m['reservas']] == ['iglesia']
    assert r['recortes'] == [] and r['solares'][0]['sumadoM2'] == 0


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
    # Assert: A tiene la mayor parte y solo gana la reserva (lo que sobra del recinto es calzada); B pierde la suya
    ids = {m['id']: m for m in r['manzanas']}
    assert list(ids) == ['A', 'B'] and ids['A']['limite'] == ms[0]['limite']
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
    assert ajustar(ms, hs) == {'manzanas': [], 'recortes': [], 'devueltos': [], 'solares': [], 'ocupados': []}


def test_no_muta_la_entrada():
    from copy import deepcopy
    limite = [[0, 0], [200, 0], [200, 60], [160, 60], [160, 120], [200, 120], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite}, manzana('B', 212, 0)]
    hs = [hito('casa', cuadro(120, 60, 100, 60))]
    antes = deepcopy(ms)
    ajustar(ms, hs)
    assert ms == antes


# --- revisión de #404 (M1–M4, L1, L2) ---

def test_una_manzana_ya_partida_que_se_vuelve_a_partir_no_repite_el_id():
    # Arrange: en una época anterior B ya dejó la parte B-R1; en esta otro hito vuelve a partir a B
    ms = [manzana('A', 0, 0), manzana('B', 212, 0), manzana('B-R1', 500, 0, 40, 40)]
    hs = [hito('convento', cuadro(40, 40, 120, 120), suprime=[cuadro(250, -10, 40, 220)])]
    r = ajustar(ms, hs)
    ids = [m['id'] for m in r['manzanas']]
    assert 'B-R2' in ids and ids.count('B-R1') == 0
    assert len(ids) == len(set(ids))


def test_id_libre_salta_los_usados():
    from solar_hitos import id_libre
    assert id_libre('B', {'B', 'B-R1', 'B-R3'}) == 'B-R2'
    assert id_libre('B', {'B'}) == 'B-R1'


def test_la_franja_vuelve_a_su_manzana_cuando_el_hito_ya_no_esta():
    # Arrange: en 1911 el circo recortó 10 × 50 m de B; en 1946 el circo ya no está
    ms = [manzana('B', 212, 0)]
    b_recortada = {**ms[0], 'limite': cuadro(232, 0, 180, 200), 'areaM2': 180*200*METRO*METRO}
    hs = [hito('circo', cuadro(100, 40, 132, 100), nace=4, muere=6)]
    previo = {'manzana': 'B', 'hito': 'circo', 'poligono': cuadro(212, 0, 20, 200), 'areaM2': 20*200*METRO*METRO, 'epoca': 4}
    # Act: en 1936 sigue; en 1946 vuelve
    sigue = ajustar_al_solar([b_recortada], hs, 5, METRO, recortes_previos=[previo])
    vuelve = ajustar_al_solar([b_recortada], hs, 6, METRO, recortes_previos=[previo])
    # Assert
    assert sigue['recortes'] == [previo] and sigue['devueltos'] == [] and sigue['manzanas'] == []
    assert vuelve['devueltos'] == [{**previo, 'vuelveA': 'B'}] and vuelve['recortes'] == []
    [m] = vuelve['manzanas']
    assert m['id'] == 'B' and abs(m['areaM2'] - 100*100) < 1e-6


def test_la_franja_de_una_manzana_que_ya_no_existe_se_registra_como_devuelta_sin_manzana():
    hs = [hito('circo', cuadro(100, 40, 132, 100), nace=4, muere=6)]
    previo = {'manzana': 'Z', 'hito': 'circo', 'poligono': cuadro(212, 0, 20, 200), 'areaM2': 1000, 'epoca': 4}
    r = ajustar_al_solar([manzana('B', 212, 0)], hs, 6, METRO, recortes_previos=[previo])
    assert r['devueltos'] == [{**previo, 'manzana': None}] and r['manzanas'] == []


def test_el_solar_encajado_con_una_junta_de_medio_metro_entra_y_suma():
    # Arrange: la muesca deja 1 px (0,5 m) entre el solar y la manzana por los tres lados
    limite = [[0, 0], [200, 0], [200, 59], [159, 59], [159, 121], [200, 121], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite}]
    hs = [hito('casa', cuadro(160, 60, 40, 60))]
    r = ajustar(ms, hs)
    [m] = r['manzanas']
    assert r['solares'][0]['manzana'] == 'M' and r['solares'][0]['sumadoM2'] > 40*60*METRO*METRO*.99
    assert m['areaM2'] > (200*200 - 41*62)*METRO*METRO  # la junta se cerró
    assert r['ocupados'] == []


def test_el_solar_que_solo_toca_por_una_esquina_a_menos_de_un_metro_no_queda_como_dueno_sin_sumar():
    # Arrange: contacto a menos de 1 m pero la unión no lo pega (toca de punta): nadie es dueño, queda ocupado
    ms = [manzana('M', 0, 0)]
    hs = [hito('ermita', [[201, 201], [241, 201], [241, 241], [201, 241]])]
    r = ajustar(ms, hs)
    assert r['solares'][0]['manzana'] is None and len(r['ocupados']) == 1
    assert all(not (m['id'] == 'M' and m['areaM2'] != 2500) for m in r['manzanas'])


@pytest.mark.parametrize('ancho,duena', [(98, None), (100, 'A'), (102, 'A')])
def test_borde_de_la_mitad_del_recinto(ancho, duena):
    # El recinto mide 200 px de ancho; `ancho` px caen en A (0..200) y el resto en la calle (sin B): 49/50/51 %
    import pytest as _p
    ms = [manzana('A', 0, 0)]
    hs = [hito('h', cuadro(200-ancho, 50, 200, 40))]
    r = ajustar(ms, hs, calzada=[cuadro(200, -10, 400, 220)])
    assert r['solares'][0]['manzana'] == duena


@pytest.mark.parametrize('largo_px,recorta', [(9, False), (10, True), (11, True)])
def test_borde_de_la_franja_minima(largo_px, recorta):
    # franja de 10 px × largo_px px = 2,5 m² × largo_px: 22,5 / 25 / 27,5 m² contra FRANJA_MINIMA_M2 = 25
    assert FRANJA_MINIMA_M2 == 25
    ms = [manzana('A', 0, 0), manzana('B', 212, 0)]
    hs = [hito('h', cuadro(100, 40, 122, largo_px))]  # 100..222: entra 10 px en B
    r = ajustar(ms, hs, calzada=[cuadro(200, -10, 12, 220)])
    assert (r['solares'][0]['recortadas'] == ['B']) is recorta


@pytest.mark.parametrize('alto,entra', [(46, False), (42, True)])
def test_borde_del_perimetro_encajado(alto, entra):
    # Arrange: muesca de 40 px de boca y 20 de fondo; el solar mide `alto` px hacia afuera y 40 de ancho: el contacto es
    # 40 + 2·20 (más los 2 px de CONTACTO_M en cada lado: 84) de un perímetro de 2·(40 + alto): 48,8 % con 46 (vecino, queda
    # ocupado) y 51,2 % con 42 (entra)
    limite = [[0, 0], [200, 0], [200, 60], [180, 60], [180, 100], [200, 100], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite}]
    hs = [hito('casa', cuadro(180, 60, alto, 40))]
    r = ajustar(ms, hs)
    assert (r['solares'][0]['manzana'] == 'M') is entra
    assert (r['solares'][0]['sumadoM2'] > 0) is entra and (len(r['ocupados']) == 1) is (not entra)


def test_el_resto_menor_que_el_minimo_tambien_se_va_como_recorte():
    # Arrange: la reserva del hito cruza B (400 × 40 px) por el medio y deja, además de dos partes grandes, una tira de
    # 2 px (20 m²) en el borde este: la tira no es manzana, y se registra como recorte para que sus casas mueran
    ms = [manzana('A', 0, 0), manzana('B', 212, 0, 400, 40)]
    hs = [hito('iglesia', cuadro(40, 40, 60, 60), suprime=[cuadro(250, -10, 160, 60), cuadro(604, -10, 6, 60)])]
    r = ajustar(ms, hs)
    partes = [m for m in r['manzanas'] if (m.get('recortadaDe') or m['id']) == 'B']
    assert [m['id'] for m in partes] == ['B', 'B-R1']
    assert abs(partes[0]['areaM2'] - 194*40*METRO*METRO) < 1e-6 and abs(partes[1]['areaM2'] - 38*40*METRO*METRO) < 1e-6
    areas = sorted(round(x['areaM2'], 2) for x in r['recortes'] if x['manzana'] == 'B')
    assert areas == [20.0, 60.0, 1600.0]


def test_la_duena_recibe_la_reserva_aunque_su_contorno_no_cambie():
    ms = [manzana('M', 0, 0)]
    hs = [hito('iglesia', cuadro(20, 20, 60, 80))]
    r = ajustar(ms, hs)
    [m] = r['manzanas']
    assert m['id'] == 'M' and m['limite'] == ms[0]['limite'] and any(res['id'] == 'iglesia' for res in m['reservas'])
    assert r['solares'] == [{'hito': 'iglesia', 'manzana': 'M', 'sumadoM2': 0, 'recortadas': []}]


# --- hilos de CodeRabbit en #404 ---

def test_la_calzada_con_hueco_no_veda_el_terreno_que_encierra():
    # Arrange: un circuito cerrado de calles alrededor de la muesca; la muesca queda dentro del hueco, no en la calzada
    limite = [[0, 0], [200, 0], [200, 60], [160, 60], [160, 120], [200, 120], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite}]
    hs = [hito('casa', cuadro(120, 60, 80, 60))]
    anillo = {'poligono': cuadro(-20, -20, 240, 240), 'huecos': [cuadro(-8, -8, 216, 216)]}  # calle de 12 px que rodea la manzana
    r = ajustar(ms, hs, calzada=[anillo])
    [m] = r['manzanas']
    assert abs(m['areaM2'] - 100*100) < 1e-6  # la muesca entera volvió a la manzana
    # el mismo anillo sin hueco (relleno) sí la vedaría
    r2 = ajustar(ms, hs, calzada=[cuadro(-20, -20, 240, 240)])
    assert r2['solares'][0]['sumadoM2'] == 0


def test_la_franja_que_ya_no_toca_a_su_manzana_vuelve_a_una_parte_suelta_o_sigue_como_recorte():
    hs = [hito('circo', cuadro(1000, 1000, 10, 10), nace=4, muere=6)]
    # Arrange: B quedó en 310..612 y la parte B-R1 en 212..250; la franja 250..260 toca a B-R1, la 300..310 toca a B
    b = manzana('B', 310, 0, 302, 40)
    parte = {**manzana('B-R1', 212, 0, 38, 40), 'recortadaDe': 'B'}
    f1 = {'manzana': 'B', 'hito': 'circo', 'poligono': cuadro(250, 0, 10, 40), 'areaM2': 100, 'epoca': 4}
    f2 = {'manzana': 'B', 'hito': 'circo', 'poligono': cuadro(300, 0, 10, 40), 'areaM2': 100, 'epoca': 4}
    f3 = {'manzana': 'B', 'hito': 'circo', 'poligono': cuadro(270, 0, 10, 40), 'areaM2': 100, 'epoca': 4}  # no toca a nadie
    # Act
    r = ajustar_al_solar([b, parte], hs, 6, METRO, recortes_previos=[f1, f2, f3])
    # Assert
    assert [(d['poligono'][0][0], d['vuelveA']) for d in r['devueltos']] == [(250, 'B-R1'), (300, 'B')]
    assert r['recortes'] == [{**f3, 'sinVolver': True}]
    ids = {m['id']: m for m in r['manzanas']}
    assert abs(ids['B']['areaM2'] - (302+10)*40*METRO*METRO) < 1e-6 and abs(ids['B-R1']['areaM2'] - (38+10)*40*METRO*METRO) < 1e-6


def test_un_hito_posterior_ve_la_manzana_ya_crecida():
    # Arrange: `a` agranda M hacia el este (encajado en una muesca); `b` cae en lo que M ganó
    limite = [[0, 0], [200, 0], [200, 40], [100, 40], [100, 80], [200, 80], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite}]
    hs = [hito('a', cuadro(100, 40, 100, 40)), hito('b', [[240, 45], [260, 45], [260, 65], [240, 65]])]
    # con `b` fuera de la manzana crecida (240..260 > 200) sigue sin dueña; lo que importa es que `a` sí la ve crecida.
    # Caso real del hilo: M crece con `a` hasta 280; `b` en 240..260 queda dentro
    limite2 = [[0, 0], [200, 0], [200, 40], [100, 40], [100, 80], [200, 80], [200, 200], [0, 200]]
    hs2 = [hito('a', cuadro(100, 40, 180, 40)), hito('b', [[240, 45], [260, 45], [260, 65], [240, 65]])]
    r = ajustar_al_solar([{**manzana('M', 0, 0), 'limite': limite2}], hs2, 1, METRO)
    por_hito = {s['hito']: s for s in r['solares']}
    assert por_hito['a']['manzana'] == 'M' and por_hito['a']['sumadoM2'] > 0
    assert por_hito['b']['manzana'] == 'M' and r['ocupados'] == []


def test_el_area_tras_el_retiro_se_actualiza_si_la_manzana_la_trae():
    limite = [[0, 0], [200, 0], [200, 60], [160, 60], [160, 120], [200, 120], [200, 200], [0, 200]]
    ms = [{**manzana('M', 0, 0), 'limite': limite, 'areaDespuesM2': 9400.0}]
    hs = [hito('casa', cuadro(120, 60, 80, 60))]
    [m] = ajustar(ms, hs)['manzanas']
    assert m['areaDespuesM2'] == m['areaM2'] == 10000.0
