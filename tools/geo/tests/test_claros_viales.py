"""Los claros de claros-viales.json sobre las manzanas que tapaban el camino (#270). Va aquí y no en Vitest porque la
geometría es de Python; lo que cada claro cubre y en qué época rige está en tests/unit/claros-viales.test.js."""
import json
from pathlib import Path
from shapely.geometry import LineString, Point, Polygon
from plazas_manzanas import abrir_plazas

METRO = .5
CLAROS = json.loads((Path(__file__).parents[1]/'referencias/claros-viales.json').read_text())['claros']


def vias(epoca):
    def contorno(c):
        if 'poligono' in c:
            return c['poligono']
        franja = LineString(c['eje']).buffer(c['ancho_m']/2/METRO, cap_style='flat', join_style='mitre')
        return [list(p) for p in franja.exterior.coords[:-1]]
    return [{'id': c['id'], 'poligono': contorno(c), 'via': True} for c in CLAROS if epoca in c['epocas']]


def manzana(id, limite):
    return {'id': id, 'poligono': limite, 'limite': limite, 'huecos': [], 'areaM2': 0, 'reservas': []}


def test_el_camino_de_la_vega_abre_las_dos_heredadas_de_1772_aunque_pise_menos_de_un_decimo_de_la_larga():
    # las dos envolventes del plano de 1772, simplificadas: la del norte apenas mete la punta en el camino
    larga = manzana('V1772-06449-08089-0-0', [[6468, 8118], [6493, 8093], [6526, 8275], [6474, 8461], [6452, 8459], [6496, 8290]])
    otra = manzana('V1772-06557-08312-0-0', [[6560, 8400], [6700, 8315], [6809, 8330], [6796, 8369], [6627, 8394], [6588, 8501], [6560, 8498]])
    lejos = manzana('A', [[7000, 8000], [7100, 8000], [7100, 8100], [7000, 8100]])
    r = abrir_plazas([larga, otra, lejos], vias(2), METRO)
    assert {a['manzana'] for a in r['aperturas']} == {larga['id'], otra['id']}
    for p in [(6476, 8454), (6586, 8401), (6646, 8361)]:
        assert not any(Polygon(m['limite'], m['huecos']).contains(Point(p)) for m in r['manzanas']), p
    assert 'A' not in {m['id'] for m in r['manzanas']}  # solo vuelven las que cambian


def test_la_manzana_u1843_0011_se_va_entera_en_1889_y_su_vecina_no_se_toca():
    sobra = manzana('U1843-0011-A0', [[7891, 4135], [7869, 4317], [7808, 4307], [7832, 4126]])
    vecina = manzana('U1843-0012-A0', [[7947, 4147], [7977, 4338], [7885, 4320], [7902, 4138]])
    r = abrir_plazas([sobra, vecina], vias(3), METRO)
    [m] = r['manzanas']  # solo vuelve la que cambia
    assert m['id'] == sobra['id'] and m['retiradaPorRecorte'] is True
    assert {a['manzana'] for a in r['aperturas']} == {sobra['id']}


def test_las_calles_del_tranvia_de_1936_abren_la_manzana_heredada_que_las_tapa_y_no_rigen_antes():
    # una manzana de 60 m a caballo de cada calle: el claro la abre en 1936 y 1946 (#274)
    calles = {'puente-trinidad': (9303, 5655), 'panteon': (9372, 5265), 'las-pelaez-regeneracion': (9472, 9185),
              'puerto-escondido-los-angelitos': (7690, 7760), 'los-angelitos-jesus': (7300, 7936), 'jesus': (7158, 8060),
              'jesus-la-garita': (7131, 8216), 'guanabano-amadores': (8440, 5236), 'plaza-la-pastora-sur': (8110, 5022), 'la-pastora-torrero': (8024, 4739),
              'templo-la-pastora': (8072, 4872),
              'negro-primero-la-natividad': (7666, 4549)}
    for id, (x, y) in calles.items():
        assert not any(v['id'] == id for e in (1, 2, 3, 4) for v in vias(e)), id
        m = manzana('A', [[x-60, y-60], [x+60, y-60], [x+60, y+60], [x-60, y+60]])
        for epoca in (5, 6):
            r = abrir_plazas([m], [v for v in vias(epoca) if v['id'] == id], METRO)
            assert {a['manzana'] for a in r['aperturas']} == {'A'}, id
            assert not any(Polygon(q['limite'], q['huecos']).contains(Point(x, y)) for q in r['manzanas']), id
