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
