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


def test_la_afin_recupera_una_transformacion_exacta():
    from calvario_paseo import ajustar_afin, aplicar_afin
    real = (1.05, 0.03, -500.0, -0.04, 0.87, 1200.0)
    puntos = [(0, 0), (100, 0), (0, 50), (70, 80), (30, 10)]
    assert ajustar_afin([(p, aplicar_afin(real, *p)) for p in puntos]) == pytest.approx(real)


def test_el_calce_local_de_1911_es_una_afin_porque_la_semejanza_deja_los_puntos_lejos():
    from calvario_paseo import CONTROLES_1911, calce_local_afin
    _, cifras = calce_local_afin(CONTROLES_1911)
    assert set(cifras['residuosM']) == set(CONTROLES_1911)
    assert max(cifras['residuosM'].values()) < 7
    assert min(cifras['semejanzaResiduosM'].values()) > 9
    # sin corregir, la capilla se corría casi 25 m
    assert cifras['sinCorregirM']['capilla'] > 24
    # dejando uno fuera, la afín de los otros tres se mide en el que falta: estable cerca (capilla, viaducto) y no en
    # los extremos (escalinata, estanque); el dossier y los textos lo dicen
    loo = cifras['dejandoUnoFueraM']
    assert set(loo) == set(CONTROLES_1911)
    assert loo['capilla'] < 15 and loo['viaducto'] < 15
    assert loo['escalinata'] > 100 and loo['estanque'] > 100


def test_anillos_sin_simplificar_lleva_a_la_rejilla_sin_vertices_repetidos_ni_pellizcos():
    # dos vértices a menos de medio píxel: al redondear caen en el mismo
    casi = Polygon([(0, 0), (10.2, 0), (10.4, 0.1), (20, 0), (20, 20), (0, 20)])
    [[contorno]] = anillos(casi, simplificar=False)
    puntos = list(zip(contorno[::2], contorno[1::2]))
    assert all(p != puntos[i - 1] for i, p in enumerate(puntos))
    assert Polygon(puntos).is_valid
    assert Polygon(puntos).area == pytest.approx(400, abs=2)


def test_mascara_de_marca_los_pixeles_del_poligono_en_el_recorte():
    from calvario_paseo import mascara_de
    m = mascara_de([(110, 210), (120, 210), (120, 220), (110, 220)], (100, 200, 140, 240), (40, 40))
    assert m.sum() == pytest.approx(100, abs=25)
    assert m[15, 15] and not m[0, 0]
