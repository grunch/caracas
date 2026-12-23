import pytest
from shapely.geometry import Polygon
from plazas_manzanas import abrir_plazas
from solar_hitos import FRANJA_MINIMA_M2

METRO = .5  # 100 m = 200 px


def cuadro(x, y, ancho, alto):
    return [[x, y], [x+ancho, y], [x+ancho, y+alto], [x, y+alto]]


def manzana(id, x, y, ancho=200, alto=200, **extra):
    c = cuadro(x, y, ancho, alto)
    return {'id': id, 'poligono': c, 'limite': c, 'huecos': [], 'areaM2': ancho*alto*METRO*METRO, 'reservas': [], **extra}


def plaza(id, x, y, ancho, alto):
    return {'id': id, 'poligono': cuadro(x, y, ancho, alto)}


def abrir(ms, ps):
    return abrir_plazas(ms, ps, METRO)


def test_la_plaza_abre_la_manzana_que_pisa_y_queda_registrada():
    # Arrange: la plaza pisa 60×100 px (750 m²) de la esquina de A
    ms = [manzana('A', 0, 0)]
    ps = [plaza('P', -40, 0, 100, 100)]
    # Act
    r = abrir(ms, ps)
    # Assert: A pierde el pedazo bajo la plaza; la apertura dice cuánto y de quién
    [a] = r['manzanas']
    assert a['id'] == 'A'
    q = Polygon(a['limite'], a['huecos'])
    assert not q.intersects(Polygon(ps[0]['poligono']).buffer(-1e-6))
    assert abs(q.area*METRO*METRO - (10000 - 30*50)) < 1e-6
    assert abs(a['areaM2'] - (10000 - 30*50)) < 1e-6
    [ap] = r['aperturas']
    assert ap['manzana'] == 'A' and ap['plaza'] == 'P' and abs(ap['areaM2'] - 30*50) < 1e-6


def test_una_manzana_que_no_toca_ninguna_plaza_no_aparece_en_la_salida():
    ms = [manzana('A', 0, 0), manzana('B', 300, 0)]
    r = abrir(ms, [plaza('P', -40, 0, 100, 100)])
    assert [m['id'] for m in r['manzanas']] == ['A']


@pytest.mark.parametrize('ancho_px,abre', [(9, False), (10, True), (11, True)])
def test_borde_del_roce_minimo(ancho_px, abre):
    # roce de ancho_px×10 px = 2,5 m² × ancho_px: 22,5 / 25 / 27,5 m² contra FRANJA_MINIMA_M2 = 25
    assert FRANJA_MINIMA_M2 == 25
    ms = [manzana('A', 0, 0)]
    r = abrir(ms, [plaza('P', ancho_px-40, 0, 40, 10)])
    assert bool(r['aperturas']) is abre
    assert bool(r['manzanas']) is abre


def test_si_la_plaza_parte_la_manzana_la_parte_mayor_conserva_el_id():
    # Arrange: una franja vertical de 20 px parte A en 120 px y 60 px de ancho
    ms = [manzana('A', 0, 0)]
    r = abrir(ms, [plaza('P', 120, -10, 20, 220)])
    # Assert
    ids = {m['id']: m for m in r['manzanas']}
    assert set(ids) == {'A', 'A-R1'}
    assert ids['A-R1']['recortadaDe'] == 'A'
    mayor, menor = Polygon(ids['A']['limite']), Polygon(ids['A-R1']['limite'])
    assert mayor.area > menor.area
    assert abs((mayor.area+menor.area)*METRO*METRO - (10000 - 20*200*METRO*METRO)) < 1e-6


def test_el_sufijo_no_repite_un_id_ya_usado():
    ms = [manzana('A', 0, 0), manzana('A-R1', 300, 0)]
    r = abrir(ms, [plaza('P', 120, -10, 20, 220)])
    assert {m['id'] for m in r['manzanas']} == {'A', 'A-R2'}


def test_un_resto_menor_que_la_franja_minima_se_va_con_la_apertura():
    # Arrange: la plaza deja a la derecha un resto de 2×40 px (20 m²), menos que FRANJA_MINIMA_M2
    ms = [manzana('A', 0, 0, 200, 40)]
    r = abrir(ms, [plaza('P', 100, -10, 98, 60)])
    # Assert: queda solo la parte izquierda; el resto chico es parte de lo abierto
    [a] = r['manzanas']
    assert a['id'] == 'A' and abs(a['areaM2'] - 100*40*METRO*METRO) < 1e-6
    assert abs(sum(ap['areaM2'] for ap in r['aperturas']) - (98+2)*40*METRO*METRO) < 1e-6


def test_una_manzana_toda_bajo_la_plaza_se_retira():
    ms = [manzana('A', 0, 0, 40, 40)]
    r = abrir(ms, [plaza('P', -10, -10, 60, 60)])
    [a] = r['manzanas']
    assert a['id'] == 'A' and a['retiradaPorRecorte'] is True
    [ap] = r['aperturas']
    assert abs(ap['areaM2'] - 40*40*METRO*METRO) < 1e-6


def test_dos_plazas_sobre_la_misma_manzana_abren_cada_una_lo_suyo():
    ms = [manzana('A', 0, 0)]
    r = abrir(ms, [plaza('P1', -40, 0, 80, 100), plaza('P2', 160, 100, 80, 100)])
    [a] = r['manzanas']
    q = Polygon(a['limite'], a['huecos'])
    assert abs(q.area*METRO*METRO - (10000 - 20*50 - 20*50)) < 1e-6
    assert sorted(ap['plaza'] for ap in r['aperturas']) == ['P1', 'P2']


def test_no_modifica_la_entrada():
    from copy import deepcopy
    ms = [manzana('A', 0, 0)]
    ps = [plaza('P', -40, 0, 100, 100)]
    antes = deepcopy((ms, ps))
    abrir(ms, ps)
    assert (ms, ps) == antes


@pytest.mark.parametrize('lado_modelo,abre', [(150, True), (160, False)])
def test_una_plaza_que_ya_tiene_modelo_no_abre_nada(lado_modelo, abre):
    # Arrange: la unidad de la referencia (220×220 px, con sus calles) roza A; el claro modelado de la plaza
    # (la Plaza Mayor, que R13 y `completar` ya tratan) cubre lado²/220² de ella: 46 % / 53 % contra MODELADA = 0,5
    ms = [manzana('A', 200, 0)]
    ps = [plaza('P', 0, 0, 220, 220)]
    r = abrir_plazas(ms, ps, METRO, modeladas=[cuadro(10, 10, lado_modelo, lado_modelo)])
    assert bool(r['aperturas']) is abre


# --- revisión de #412 ---

def test_el_recinto_de_un_hito_en_pie_no_es_plaza_y_sigue_unido_a_su_cuadra():
    # Arrange: la plaza cubre la esquina de A y, por el calce, también el recinto de la iglesia que está en esa
    # esquina; entre el recinto y el resto de la cuadra la plaza deja una junta de 10 px (5 m)
    ms = [manzana('A', 0, 0)]
    ps = [plaza('P', -20, -20, 140, 120)]       # hasta x=120, y=100
    iglesia = cuadro(40, 30, 60, 60)            # hasta x=100, y=90
    # Act
    r = abrir_plazas(ms, ps, METRO, recintos=[iglesia])
    # Assert: una sola manzana, con el recinto entero y unido (la junta se cierra); el resto de la plaza se abre
    [a] = r['manzanas']
    q = Polygon(a['limite'], a['huecos'])
    assert a['id'] == 'A' and q.buffer(1e-6).covers(Polygon(iglesia))
    assert not q.contains(Polygon(cuadro(5, 5, 20, 20)))          # la plaza, lejos de la iglesia, abierta
    assert q.covers(Polygon(cuadro(45, 91, 50, 8)))               # la junta de 5 m entre la iglesia y la cuadra
    assert all(not Polygon(ap['poligono']).intersects(Polygon(iglesia).buffer(-1e-6)) for ap in r['aperturas'])


def test_un_recinto_lejos_de_su_cuadra_queda_como_parte_suelta():
    # la junta mide 40 px (20 m), más que JUNTA_M: no se cierra y el recinto queda como parte `-R1` (R13 la mide sola)
    from plazas_manzanas import JUNTA_M
    assert JUNTA_M == 6
    ms = [manzana('A', 0, 0)]
    r = abrir_plazas(ms, [plaza('P', -20, -20, 180, 150)], METRO, recintos=[cuadro(40, 30, 60, 60)])
    assert {m['id'] for m in r['manzanas']} == {'A', 'A-R1'}


@pytest.mark.parametrize('alto_px,abre', [(18, False), (20, True), (22, True)])
def test_el_desborde_del_calce_al_otro_lado_de_la_calle_no_abre(alto_px, abre):
    # Arrange: la plaza (200×200 px) pisa alto_px×200 px de B, la cuadra de enfrente: 9 % / 10 % / 11 % de la plaza y
    # de la manzana, contra ROCE = 0,1 (hitos_manzanas.py: menos de un décimo no se distingue del calce)
    from hitos_manzanas import ROCE
    assert ROCE == .1
    ms = [manzana('A', 0, 0), manzana('B', 0, -200+alto_px)]   # B arriba de A; se monta alto_px sobre la plaza
    ps = [plaza('P', 0, 0, 200, 200)]                  # la plaza es toda la manzana A
    r = abrir_plazas(ms, ps, METRO)
    assert ('B' in {ap['manzana'] for ap in r['aperturas']}) is abre


def test_una_manzana_chica_dentro_de_la_plaza_se_abre_aunque_sea_poco_de_la_plaza():
    # 40×40 px (400 m²) con la mitad dentro de una plaza de 10.000 m²: 2 % de la plaza, pero 50 % de la manzana
    ms = [manzana('V', 180, 0, 40, 40)]
    r = abrir_plazas(ms, [plaza('P', 0, 0, 200, 200)], METRO)
    assert [ap['manzana'] for ap in r['aperturas']] == ['V']


def test_una_plaza_sobre_varias_manzanas_abre_cada_una_y_no_las_mezcla():
    ms = [manzana('A', 0, 0), manzana('B', 220, 0)]
    r = abrir(ms, [plaza('P', 150, 0, 140, 100)])     # 50 px de A y 70 px de B
    ids = {m['id']: m for m in r['manzanas']}
    assert set(ids) == {'A', 'B'}
    assert abs(ids['A']['areaM2'] - (10000 - 25*50)) < 1e-6 and abs(ids['B']['areaM2'] - (10000 - 35*50)) < 1e-6
    assert sorted((ap['manzana'], round(ap['areaM2'])) for ap in r['aperturas']) == [('A', 1250), ('B', 1750)]


def test_abrir_dos_veces_no_cambia_nada_la_segunda():
    # idempotencia: 1889 hereda las manzanas ya abiertas de 1843
    ms = [manzana('A', 0, 0), manzana('B', 220, 0)]
    ps = [plaza('P', 150, 0, 140, 100)]
    primera = abrir(ms, ps)
    assert abrir(primera['manzanas'], ps) == {'manzanas': [], 'aperturas': []}


def test_la_parte_nueva_lleva_su_propio_rectangulo():
    ms = [manzana('A', 0, 0)]
    r = abrir(ms, [plaza('P', 120, -10, 20, 220)])
    parte = next(m for m in r['manzanas'] if m['id'] == 'A-R1')
    assert abs(Polygon(parte['poligono']).area - Polygon(parte['limite']).area) < 1e-6


def test_el_resto_chico_se_atribuye_a_la_plaza_que_lo_deja():
    # dos plazas abren A; el resto de 2×40 px queda junto a P2, no junto a P1
    ms = [manzana('A', 0, 0, 400, 40)]
    r = abrir(ms, [plaza('P1', -10, -10, 60, 60), plaza('P2', 300, -10, 98, 60)])
    resto = min(r['aperturas'], key=lambda ap: ap['areaM2'])
    assert resto['plaza'] == 'P2' and abs(resto['areaM2'] - 2*40*METRO*METRO) < 1e-6


def test_una_via_abre_la_manzana_larga_que_roza_en_menos_de_un_decimo():
    # una franja de 8×400 px sobre una manzana de 200×200: 8×100 px = 200 m², el 2 % de la manzana y un cuarto de la vía;
    # con la vía larga (4000 px) tampoco llega al décimo de la vía, y solo `via` la abre
    ms = [manzana('A', 0, 0)]
    larga = {'id': 'V', 'poligono': cuadro(-3900, 0, 4000, 8)}
    assert abrir(ms, [larga])['aperturas'] == []
    r = abrir(ms, [{**larga, 'via': True}])
    [ap] = r['aperturas']
    assert ap['manzana'] == 'A' and abs(ap['areaM2'] - 100*8*METRO*METRO) < 1e-6


def test_una_via_tampoco_abre_por_menos_del_ruido_del_calce():
    ms = [manzana('A', 0, 0)]
    assert abrir(ms, [{'id': 'V', 'poligono': cuadro(-40, 0, 49, 10), 'via': True}])['aperturas'] == []
