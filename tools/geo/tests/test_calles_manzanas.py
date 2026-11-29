import pytest
from shapely.geometry import Polygon
from calles_manzanas import partir_por_calles, casas_sobre_franjas, PARTE_MINIMA_M2
from hitos_manzanas import ROCE

METRO = .5  # 100 m = 200 px


def cuadro(x, y, ancho, alto):
    return [[x, y], [x+ancho, y], [x+ancho, y+alto], [x, y+alto]]


def manzana(id, x, y, ancho=200, alto=200, **extra):
    c = cuadro(x, y, ancho, alto)
    return {'id': id, 'poligono': c, 'limite': c, 'huecos': [], 'areaM2': ancho*alto*METRO*METRO, 'reservas': [], **extra}


def calle(x, y, ancho, alto, huecos=()):
    """Un núcleo de calzada como los de nucleosDeCalzada: {poligono, huecos}."""
    return {'poligono': cuadro(x, y, ancho, alto), 'huecos': list(huecos)}


def partir(ms, cs):
    return partir_por_calles(ms, cs, METRO)


def test_la_calle_que_cruza_la_manzana_la_parte_y_la_parte_mayor_conserva_el_id():
    # Arrange: un núcleo de 8 px (4 m) cruza A de arriba abajo y la deja en 120 px y 72 px de ancho
    ms = [manzana('A', 0, 0)]
    # Act
    r = partir(ms, [calle(120, -10, 8, 220)])
    # Assert: dos manzanas, ninguna pisa la calzada; la franja queda registrada
    ids = {m['id']: m for m in r['manzanas']}
    assert set(ids) == {'A', 'A-R1'}
    assert ids['A-R1']['recortadaDe'] == 'A' and 'recortadaDe' not in ids['A']
    mayor, menor = Polygon(ids['A']['limite']), Polygon(ids['A-R1']['limite'])
    nucleo = Polygon(cuadro(120, -10, 8, 220))
    assert mayor.area > menor.area and not mayor.intersects(nucleo.buffer(-1e-6)) and not menor.intersects(nucleo.buffer(-1e-6))
    assert abs(ids['A']['areaM2'] - 120*200*METRO*METRO) < 1e-6 and abs(ids['A-R1']['areaM2'] - 72*200*METRO*METRO) < 1e-6
    [franja] = r['aperturas']
    assert franja['manzana'] == 'A' and abs(franja['areaM2'] - 8*200*METRO*METRO) < 1e-6


def test_la_parte_nueva_lleva_su_propio_rectangulo():
    ms = [manzana('A', 0, 0)]
    r = partir(ms, [calle(120, -10, 8, 220)])
    parte = next(m for m in r['manzanas'] if m['id'] == 'A-R1')
    assert Polygon(parte['poligono']).buffer(1e-6).covers(Polygon(parte['limite']))
    assert abs(Polygon(parte['poligono']).area - Polygon(parte['limite']).area) < 1e-6


def test_la_calle_que_solo_roza_el_borde_no_cambia_nada():
    # el núcleo pisa 6 px del borde de A (600 m²) sin partirla: es el calce del plano viejo, no una calle que la cruce
    ms = [manzana('A', 0, 0)]
    r = partir(ms, [calle(194, -10, 8, 220)])
    assert r == {'manzanas': [], 'aperturas': []}


def test_una_manzana_que_no_toca_ninguna_calle_no_aparece():
    ms = [manzana('A', 0, 0), manzana('B', 300, 0)]
    r = partir(ms, [calle(120, -10, 8, 220)])
    assert {m['id'] for m in r['manzanas']} == {'A', 'A-R1'}


def test_una_astilla_no_es_una_parte():
    # la calle deja a la derecha 18×20 px (90 m²): menos que PARTE_MINIMA_M2 (la astilla del Palacio Arzobispal medía 38 m²)
    assert PARTE_MINIMA_M2 == 100
    ms = [manzana('A', 0, 0, 200+8+18, 20)]
    assert partir(ms, [calle(200, -10, 8, 40)]) == {'manzanas': [], 'aperturas': []}


def test_el_resto_menor_que_el_minimo_se_va_con_la_franja():
    # Arrange: dos calles; entre ellas queda un resto de 4×100 px, una tira angosta
    ms = [manzana('A', 0, 0, 300, 100)]
    r = partir(ms, [calle(100, -10, 8, 120), calle(112, -10, 8, 120)])
    # Assert: quedan las dos partes grandes; el resto entre las calles es parte de lo abierto
    ids = {m['id'] for m in r['manzanas']}
    assert ids == {'A', 'A-R1'}
    assert abs(sum(a['areaM2'] for a in r['aperturas']) - (8+4+8)*100*METRO*METRO) < 1e-6


def test_tres_partes_llevan_sufijos_seguidos_y_no_repiten_un_id_usado():
    ms = [manzana('A', 0, 0, 400, 200), manzana('A-R1', 600, 0)]
    r = partir(ms, [calle(100, -10, 8, 220), calle(250, -10, 8, 220)])
    assert {m['id'] for m in r['manzanas']} == {'A', 'A-R2', 'A-R3'}


def test_el_terreno_que_encierra_un_circuito_de_calles_no_es_calzada():
    # un núcleo en anillo alrededor de la manzana (su hueco la contiene): no la toca
    ms = [manzana('A', 0, 0)]
    r = partir(ms, [calle(-20, -20, 240, 240, huecos=[cuadro(-10, -10, 220, 220)])])
    assert r == {'manzanas': [], 'aperturas': []}


def test_una_manzana_ya_partida_no_vuelve_a_partirse():
    # idempotencia: 1946 hereda las partes de 1936 y la misma calle ya no las cruza
    ms = [manzana('A', 0, 0)]
    cs = [calle(120, -10, 8, 220)]
    primera = partir(ms, cs)
    segunda = partir(primera['manzanas'], cs)
    assert segunda == {'manzanas': [], 'aperturas': []}


def test_no_modifica_la_entrada():
    from copy import deepcopy
    ms = [manzana('A', 0, 0)]
    cs = [calle(120, -10, 8, 220)]
    antes = deepcopy((ms, cs))
    partir(ms, cs)
    assert (ms, cs) == antes


def test_las_manzanas_que_levanto_el_propio_plano_no_se_parten():
    # las de 1936 (`M5-…`) salen de las casas del plano: una calle sin salida que entra en ellas no las parte en 1946
    ms = [manzana('M5-0001-A0', 0, 0), manzana('U1772-0001', 300, 0)]
    cs = [calle(120, -10, 8, 220), calle(420, -10, 8, 220)]
    r = partir_por_calles(ms, cs, METRO, salvo=['M5-0001-A0'])
    assert {m['id'] for m in r['manzanas']} == {'U1772-0001', 'U1772-0001-R1'}
    assert {a['manzana'] for a in r['aperturas']} == {'U1772-0001'}


# --- las casas atravesadas en la calle (decisión del responsable, 29-11-2026) ---

@pytest.mark.parametrize('dentro_px,muere', [(9, False), (10, True), (11, True)])
def test_muere_la_casa_con_un_decimo_o_mas_de_su_huella_sobre_la_franja(dentro_px, muere):
    # Arrange: una casa de 100×20 px con dentro_px de su largo sobre la franja: 9 % / 10 % / 11 % contra ROCE = 0,1
    assert ROCE == .1
    franja = cuadro(100, 0, 20, 200)
    casa = cuadro(dentro_px, 50, 100, 20)   # de x=dentro_px a x=100+dentro_px: entra dentro_px en la franja
    lejos = cuadro(300, 50, 100, 20)
    # Act
    r = casas_sobre_franjas([[7, casa], [8, lejos]], [franja])
    # Assert
    assert r == ([7] if muere else [])


def test_sin_franjas_o_sin_casas_no_muere_ninguna():
    assert casas_sobre_franjas([[1, cuadro(0, 0, 10, 10)]], []) == []
    assert casas_sobre_franjas([], [cuadro(0, 0, 10, 10)]) == []


def test_una_huella_degenerada_no_rompe_la_medida():
    assert casas_sobre_franjas([[1, [[0, 0], [10, 0], [20, 0]]]], [cuadro(0, -5, 30, 10)]) == []


@pytest.mark.parametrize('ancho_px,parte', [(48, False), (52, True)])
def test_una_tira_mas_angosta_que_el_error_del_calce_no_es_una_parte(ancho_px, parte):
    # Arrange: la calle corre junto al borde corrido de la cuadra y deja una tira de ancho_px×200 px (24 m y 26 m de
    # ancho, 2.400 y 2.600 m²): mide más de 100 m² solo por larga. Contra ANCHO_MINIMO_M = 25
    from calles_manzanas import ANCHO_MINIMO_M
    assert ANCHO_MINIMO_M == 25
    ms = [manzana('A', 0, 0, 200+8+ancho_px, 200)]
    r = partir(ms, [calle(200, -10, 8, 220)])
    assert bool(r['manzanas']) is parte


# --- hilo de Codex en #423 ---

def test_la_franja_en_anillo_conserva_su_hueco_y_no_mata_las_casas_de_la_manzana_de_adentro():
    # Arrange: un circuito de calles dentro de una cuadra grande deja una manzana adentro y otra alrededor
    ms = [manzana('A', 0, 0, 400, 400)]
    anillo = calle(100, 100, 200, 200, huecos=[cuadro(108, 108, 184, 184)])
    # Act
    r = partir(ms, [anillo])
    # Assert: dos partes, y la franja guarda como hueco la manzana de adentro
    assert {m['id'] for m in r['manzanas']} == {'A', 'A-R1'}
    [franja] = r['aperturas']
    assert abs(franja['areaM2'] - (200*200 - 184*184)*METRO*METRO) < 1e-6
    assert len(franja['huecos']) == 1
    adentro, sobre_la_calle = cuadro(180, 180, 40, 20), cuadro(96, 180, 40, 20)
    assert casas_sobre_franjas([[1, adentro], [2, sobre_la_calle]], r['aperturas']) == [2]
