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
