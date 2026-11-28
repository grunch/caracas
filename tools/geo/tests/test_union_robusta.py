"""La unión de muchas piezas (los tejados de los hitos, triángulo a triángulo) no puede tumbar el pipeline
porque GEOS pierda un borde: `unir` da lo mismo que unary_union cuando esta funciona y, si cae con un
error de topología, repite la unión sobre una rejilla muy por debajo de lo que el pipeline mide."""
import pytest
import shapely
from shapely.errors import GEOSException
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

import union_robusta
from union_robusta import REJILLA_PX, unir

PIEZAS = [box(0, 0, 10, 10), box(5, 5, 15, 15), Polygon([[20.25, 0.125], [30.5, 0.75], [25.125, 9.5]])]


def _topologia(_):
    raise GEOSException('TopologyException: Ring edge missing at 9081.07 5885.54')


def test_si_la_union_exacta_funciona_devuelve_exactamente_eso():
    assert unir(PIEZAS).wkb == unary_union(PIEZAS).wkb


def test_acepta_un_generador_y_una_lista_vacia():
    assert unir(p for p in PIEZAS).wkb == unary_union(PIEZAS).wkb
    assert unir([]).is_empty


def test_si_geos_pierde_un_borde_une_sobre_la_rejilla_y_avisa(monkeypatch, capsys):
    monkeypatch.setattr(union_robusta, 'unary_union', _topologia)
    union = unir(PIEZAS)
    exacta = unary_union(PIEZAS)
    assert union.is_valid
    assert union.symmetric_difference(exacta).area < 1e-3
    aviso = capsys.readouterr()
    assert aviso.out == ''  # la salida estándar es el JSON del paso: el aviso va por la de errores
    assert 'rejilla' in aviso.err and 'Ring edge missing' in aviso.err


def test_la_rejilla_no_mueve_nada_que_el_pipeline_mida():
    # 1 px = 0,5 m. Lo más fino que mira el pipeline es el margen de 0,25 m de los árboles (0,5 px); un
    # doble a esta escala (hasta 18 600 px) resuelve ~4e-12 px: la rejilla queda lejos de las dos cosas.
    assert 1e-9 <= REJILLA_PX <= 1e-4
    aguja = Polygon([[9080.989, 5885.1373], [9081.0726, 5885.5427], [9081.3348, 5885.3648]])
    en_rejilla = shapely.union_all([aguja], grid_size=REJILLA_PX)
    assert en_rejilla.hausdorff_distance(aguja) <= REJILLA_PX


def test_no_tapa_los_errores_que_no_son_de_geos(monkeypatch):
    def otro(_):
        raise ValueError('otra cosa')
    monkeypatch.setattr(union_robusta, 'unary_union', otro)
    with pytest.raises(ValueError):
        unir(PIEZAS)


def test_si_tampoco_sale_sobre_la_rejilla_el_error_dice_las_dos_cosas(monkeypatch):
    monkeypatch.setattr(union_robusta, 'unary_union', _topologia)
    monkeypatch.setattr(union_robusta.shapely, 'union_all', _topologia_rejilla)
    with pytest.raises(GEOSException) as error:
        unir(PIEZAS)
    assert error.value.__cause__ is not None


def _topologia_rejilla(_, grid_size=None):
    raise GEOSException('TopologyException: en la rejilla')
