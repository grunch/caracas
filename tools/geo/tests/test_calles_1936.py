"""Las calles que el plano de 1936 dibuja y la red de hoy no trae, corregidas a mano solo en la red de 1936 (#269)."""
import json
from pathlib import Path

import pytest
from shapely.geometry import LineString, Point

from tools.geo.calles_1936 import con_calles_1936
from tools.geo.caras import Red

METRO = .5   # metros por píxel del mosaico de 1936

# Un rectángulo de 200 × 100 px partido por una calle norte–sur en x = 100: dos cuadras.
BORDE = [[[0, 0], [100, 0]], [[100, 0], [200, 0]], [[200, 0], [200, 100]],
         [[200, 100], [100, 100]], [[100, 100], [0, 100]], [[0, 100], [0, 0]], [[100, 0], [100, 100]]]


def red(lineas=BORDE, **extra):
    return [dict(linea=[list(p) for p in l], en1936=True, nueva=False, **extra) for l in lineas]


def referencia(calles=(), fuera=()):
    return {'calles': list(calles), 'fuera': list(fuera)}


def test_una_calle_del_plano_parte_la_cuadra_de_1936_y_no_la_de_1772():
    # Arrange: una calle este–oeste de la cuadra del oeste, de la fachada x = 0 a la calle x = 100
    calle = {'id': 'norte', 'linea': [[0, 40], [100, 40]]}

    # Act
    tramos = con_calles_1936(red(), referencia([calle]), METRO)

    # Assert
    assert len(Red(red()).caras36) == 2
    assert len(Red(tramos).caras36) == 3
    assert len(Red(tramos).caras72) == 2
    nuevos = [t for t in tramos if t.get('calle1936') == 'norte']
    assert len(nuevos) == 1 and nuevos[0]['en1936'] and not nuevos[0]['nueva']


def test_los_extremos_se_anudan_al_tramo_mas_cercano_partiendolo():
    # Arrange: los extremos caen a 1 m (2 px) de las calles x = 0 y x = 100
    calle = {'id': 'norte', 'linea': [[2, 40], [98, 40]]}

    # Act
    tramos = con_calles_1936(red(), referencia([calle]), METRO)

    # Assert: la calle llega a x = 0 y x = 100, y los dos tramos que toca quedan partidos ahí
    nueva = next(t for t in tramos if t.get('calle1936'))
    assert nueva['linea'][0] == [0, 40] and nueva['linea'][-1] == [100, 40]
    extremos = [tuple(p) for t in tramos for p in (t['linea'][0], t['linea'][-1])]
    assert extremos.count((0, 40)) == 3 and extremos.count((100, 40)) == 3
    assert len(tramos) == len(BORDE) + 3


def test_un_extremo_lejos_de_toda_calle_de_1936_no_inventa_una_union():
    calle = {'id': 'suelta', 'linea': [[20, 40], [100, 40]]}   # x = 20 está a 10 m de la fachada

    with pytest.raises(ValueError, match='suelta'):
        con_calles_1936(red(), referencia([calle]), METRO)


def test_un_extremo_no_se_anuda_a_un_tramo_que_no_estaba_en_1936():
    lineas = red()
    lineas[5] = {**lineas[5], 'en1936': False}   # el borde oeste es de hoy
    calle = {'id': 'norte', 'linea': [[0, 40], [100, 40]]}

    with pytest.raises(ValueError, match='norte'):
        con_calles_1936(lineas, referencia([calle]), METRO)


def test_la_calle_que_cruza_un_tramo_de_1936_lo_parte_en_el_cruce():
    # Arrange: la calle cruza de borde a borde, sobre la calle x = 100
    calle = {'id': 'larga', 'linea': [[0, 40], [200, 40]]}

    # Act
    tramos = con_calles_1936(red(), referencia([calle]), METRO)

    # Assert: dos piezas de la calle nueva, anudadas en (100, 40), y cuatro cuadras
    piezas = [t for t in tramos if t.get('calle1936') == 'larga']
    assert len(piezas) == 2
    assert {tuple(p['linea'][-1]) for p in piezas} | {tuple(p['linea'][0]) for p in piezas} >= {(100, 40)}
    assert len(Red(tramos).caras36) == 4
    assert len(Red(tramos).caras72) == 2


def test_el_cabo_corto_que_deja_el_cruce_sale_de_1936():
    # Arrange: un tramo de 1936 que muere 6 px (3 m) al norte de la calle nueva (un sendero de hoy)
    lineas = red() + red([[[150, 34], [150, 80]]])
    calle = {'id': 'norte', 'linea': [[100, 40], [200, 40]]}

    # Act
    tramos = con_calles_1936(lineas, referencia([calle]), METRO)

    # Assert: el cabo de 3 m sale de la red de 1936; el resto del sendero sigue
    cabo = next(t for t in tramos if [150, 34] in (t['linea'][0], t['linea'][-1]))
    resto = next(t for t in tramos if [150, 80] in (t['linea'][0], t['linea'][-1]))
    assert not cabo['en1936'] and cabo['fuera1936'] == 'norte:cabo'
    assert resto['en1936'] and LineString(resto['linea']).length == pytest.approx(40)


def test_un_tramo_que_el_plano_no_dibuja_sale_de_1936_pero_sigue_en_1772():
    # Arrange: la calle x = 100 no está en el plano de 1936
    fuera = {'id': 'sendero', 'extremos': [[101, 1], [99, 99]]}

    # Act
    tramos = con_calles_1936(red(), referencia(fuera=[fuera]), METRO)

    # Assert
    quitado = next(t for t in tramos if t['linea'] == [[100, 0], [100, 100]])
    assert not quitado['en1936'] and quitado['fuera1936'] == 'sendero'
    assert len(Red(tramos).caras36) == 1
    assert len(Red(tramos).caras72) == 2


def test_un_tramo_fuera_que_no_se_encuentra_es_un_error():
    with pytest.raises(ValueError, match='perdido'):
        con_calles_1936(red(), referencia(fuera=[{'id': 'perdido', 'extremos': [[50, 50], [60, 60]]}]), METRO)


def test_no_cambia_la_red_que_recibe():
    tramos = red()
    copia = json.loads(json.dumps(tramos))

    con_calles_1936(tramos, referencia([{'id': 'n', 'linea': [[0, 40], [100, 40]]}],
                                       [{'id': 's', 'extremos': [[200, 0], [200, 100]]}]), METRO)

    assert tramos == copia


def test_sin_correcciones_la_red_sale_igual():
    assert con_calles_1936(red(), referencia(), METRO) == red()


def test_la_referencia_del_repo_tiene_evidencia_y_geometria():
    datos = json.loads((Path(__file__).resolve().parents[1] / 'referencias' / '1936-calles.json').read_text())

    assert datos['nota'] and datos['calles'] and datos['fuera']
    ids = [c['id'] for c in datos['calles'] + datos['fuera']]
    assert len(ids) == len(set(ids))
    for c in datos['calles']:
        assert len(c['linea']) >= 2 and c['evidencia'] and c['motivo']
    for f in datos['fuera']:
        assert len(f['extremos']) == 2 and f['evidencia'] and f['motivo']


def test_centrar_mueve_el_nudo_compartido_y_los_vertices_interiores_sin_mutar_la_red():
    antes = red([[[0, 0], [5, 0], [10, 0]], [[10, 0], [10, 20]], [[10, 0], [20, 0]]])
    lectura = {'centrar': [{'id': 'prueba', 'vertices': [[[5, 0], [5, 2]], [[10, 0], [10, 3]]]}]}
    despues = con_calles_1936(antes, lectura, METRO)
    assert despues[0]['linea'] == [[0, 0], [5, 2], [10, 3]]
    assert despues[1]['linea'][0] == despues[2]['linea'][0] == [10, 3]
    assert antes[0]['linea'] == [[0, 0], [5, 0], [10, 0]]


def test_centrar_avisa_si_cambia_el_eje_que_se_leyo_en_el_plano():
    with pytest.raises(ValueError, match='sin-nudo'):
        con_calles_1936(red(), {'centrar': [{'id': 'sin-nudo', 'vertices': [[[21, 10], [14, 10]]]}]}, METRO)


def test_el_empalme_preserva_el_trazado_vecino_y_exige_el_segmento_de_la_lectura():
    antes = red([[[0, 0], [5, 0], [10, 0]]])
    ajuste = {'id': 'cruce', 'vertices': [[[10, 0], [10, 1]]], 'empalmes': [[[5, 0], [10, 0], [8, 0]]]}
    despues = con_calles_1936(antes, {'centrar': [ajuste]}, METRO)
    assert despues[0]['linea'] == [[0, 0], [5, 0], [8, 0], [10, 1]]
    with pytest.raises(ValueError, match='Empalme ausente'):
        con_calles_1936(red([[[0, 0], [10, 0]]]), {'centrar': [ajuste]}, METRO)


def test_centrar_en_1936_conserva_las_caras_de_1772():
    ajuste = {'id': 'cruce', 'vertices': [[[100, 0], [108, 0]], [[100, 100], [108, 100]]]}
    antes, despues = Red(red()), Red(con_calles_1936(red(), {'centrar': [ajuste]}, METRO))
    assert sorted(p.area for p in despues.caras36) == [9200, 10800]
    assert [p.wkt for p in antes.caras72] == [p.wkt for p in despues.caras72]


def test_la_sucre_de_las_tinajitas_corre_entre_las_dos_lineas_del_plano_de_1936():
    """El eje de hoy corría de 5 a 9 m al norte: su reserva se comía el frente de la manzana (#275, #269)."""
    referencia = json.loads((Path(__file__).resolve().parents[1] / 'referencias' / '1936-calles.json').read_text())
    [lectura] = [c for c in referencia['centrar'] if c['id'] == 'sucre-las-tinajitas']
    antes = [{'linea': [v[0] for v in lectura['vertices']], 'en1936': True, 'nueva': False}]
    [t] = con_calles_1936(antes, {'centrar': [lectura]}, .5)
    eje = LineString(t['linea'])
    # el medio entre las dos líneas de fachada del plano, perfil a perfil (docs/las-tinajitas-275.md)
    for medio in [(6253, 5350), (6311.5, 5381), (6379, 5426.6), (6408, 5451), (6453.4, 5486), (6480.5, 5508),
                  (6523.7, 5541), (6552.5, 5555.5), (6601, 5561)]:
        assert eje.distance(Point(medio)) * .5 <= 1, medio
    assert max(LineString(antes[0]['linea']).distance(Point(p)) for p in t['linea']) * .5 > 5
