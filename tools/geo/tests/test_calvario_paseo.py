"""El paseo de El Calvario (#436): el calce local del cerro y los polígonos que van al sitio."""
import sys
from pathlib import Path

import pytest
from shapely.geometry import Polygon

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from calvario_paseo import CONTROLES_1889, ajustar_semejanza, aplicar, anillos, calce_local  # noqa: E402


def test_la_semejanza_recupera_escala_giro_y_traslacion_exactos():
    real = (1.1, -0.2, 30.0, -12.0)
    puntos = [(0, 0), (100, 0), (0, 50), (70, 80)]
    pares = [(p, aplicar(real, *p)) for p in puntos]
    assert ajustar_semejanza(pares) == pytest.approx(real)


def test_el_calce_local_del_cerro_deja_cada_control_a_menos_de_5_m():
    _, cifras = calce_local(CONTROLES_1889)
    assert set(cifras['residuosM']) == set(CONTROLES_1889)
    assert max(cifras['residuosM'].values()) < 5
    # sin el calce local, los controles se corrían de 15 a 63 m: por eso se corrige
    assert min(cifras['sinCorregirM'].values()) > 15
    assert 1.1 < cifras['escala'] < 1.3


def test_anillos_guarda_contorno_y_huecos_en_pixeles_enteros_y_descarta_lo_chico():
    con_hueco = Polygon([(0, 0), (100, 0), (100, 100), (0, 100)], [[(40, 40), (60, 40), (60, 60), (40, 60)]])
    migaja = Polygon([(500, 500), (502, 500), (502, 502)])
    [poligono] = anillos(con_hueco.union(migaja))
    contorno, hueco = poligono
    assert len(contorno) == 8 and len(hueco) == 8
    assert all(isinstance(v, int) for v in contorno + hueco)
