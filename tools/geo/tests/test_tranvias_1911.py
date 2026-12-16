"""Tests de tools/geo/tranvias_1911.py: las piezas puras (sin el plano ni las manzanas)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from shapely.geometry import Polygon  # noqa: E402

import tranvias_1911 as t  # noqa: E402


def test_douglas_peucker_quita_los_puntos_alineados_y_conserva_el_quiebre():
    puntos = [(0, 0), (1, 0.2), (2, 0), (3, 0), (3, 1), (3, 2)]
    assert t.douglas_peucker(puntos, 0.5) == [(0, 0), (3, 0), (3, 2)]
    assert t.douglas_peucker(puntos, 0.1) == [(0, 0), (1, 0.2), (3, 0), (3, 2)]  # (2, 0) queda a 0,09
    assert t.douglas_peucker([(0, 0), (5, 5)], 1) == [(0, 0), (5, 5)]


def test_ramas_de_esqueleto_parte_en_el_cruce():
    # una T: el brazo horizontal de (5, 0) a (5, 10) y el vertical de (0, 5) a (4, 5)
    pixeles = {(5, c) for c in range(11)} | {(f, 5) for f in range(5)}
    ramas = t.ramas_de_esqueleto(pixeles)
    largas = [r for r in ramas if len(r) > 2]
    # tres brazos, de cada punta suelta al cruce
    assert sorted(r[0] if r[0] in {(0, 5), (5, 0), (5, 10)} else r[-1] for r in largas) == [(0, 5), (5, 0), (5, 10)]
    # en 8 vecinos el cruce son varios píxeles con tres o más vecinos: entre ellos quedan ramas de un paso (las une
    # unir_puntas), todas a menos de dos píxeles del cruce
    for r in ramas:
        if len(r) <= 2:
            assert all(abs(f - 5) <= 1 and abs(c - 5) <= 1 for f, c in r)


def test_ramas_de_esqueleto_ignora_un_anillo_sin_nodos():
    anillo = {(0, 1), (1, 0), (1, 2), (2, 1)}
    assert t.ramas_de_esqueleto(anillo) == []


def test_descartar_quita_lo_que_cae_en_una_zona_y_los_espolones():
    tronco = [(0, 0), (100, 0)]
    sigue = [(100, 0), (200, 0)]
    espolon = [(100, 0), (100, 10)]  # 5 m, punta suelta, nace en un cruce de tres
    edificio = [(500, 500), (510, 505)]
    lineas = t.descartar([tronco, sigue, espolon, edificio], zonas=[[490, 490, 520, 520]])
    assert lineas == [tronco, sigue]


def test_descartar_no_quita_la_ultima_pieza_de_una_linea():
    linea = [(0, 0), (100, 0)]
    punta = [(100, 0), (110, 0)]  # corta y con punta suelta, pero el otro extremo no es un cruce
    assert t.descartar([linea, punta], zonas=[]) == [linea, punta]


def test_unir_puntas_une_las_cercanas_una_sola_vez():
    a, b, c = [(0, 0), (100, 0)], [(130, 0), (200, 0)], [(500, 0), (600, 0)]
    unidas = t.unir_puntas([a, b, c], maximo=45)
    assert unidas[:3] == [a, b, c]
    assert unidas[3:] == [[(100, 0), (130, 0)]]


def test_despejar_corre_el_eje_que_roza_una_manzana_y_corta_el_que_la_cruza():
    manzana = Polygon([(0, 10), (400, 10), (400, 200), (0, 200)])
    # pasa a 1 px (0,5 m) del borde norte: se corre al borde más la holgura (2,5 px), y se escribe en píxeles enteros
    roza = [(0, 9), (400, 9)]
    lineas, cortes, corridos = t.despejar([roza], [manzana])
    assert cortes == [] and corridos > 0
    assert all(abs(y - 7.5) <= 0.5 for _, y in lineas[0])
    # cruza la manzana de norte a sur: lo que está a más de 8 m (16 px) dentro se corta
    cruza = [(200, -50), (200, 260)]
    lineas, cortes, _ = t.despejar([cruza], [manzana])
    assert len(lineas) == 2 and len(cortes) == 1
    assert cortes[0][2] >= 15


def test_despejar_no_hace_cortes_cortos():
    # una manzana angosta (10 px = 5 m): no hay punto a más de 8 m dentro, y el eje que la cruza no se corta
    manzana = Polygon([(100, -100), (110, -100), (110, 100), (100, 100)])
    lineas, cortes, _ = t.despejar([[(0, 0), (300, 0)]], [manzana])
    assert cortes == []
    assert len(lineas) == 1


def test_unir_puntas_no_repite_un_puente_entre_puntas_ya_unidas():
    # tres ramas llegan a (0, 0) y dos a (30, 0); una rama corta ya va de (0, 0) a (30, 0) (como un puente de PUENTES)
    corta = [(0, 0), (30, 0)]
    oeste, sur, norte, este = [(-100, 0), (0, 0)], [(0, -100), (0, 0)], [(30, 100), (30, 0)], [(30, 0), (130, 0)]
    unidas = t.unir_puntas([corta, oeste, sur, norte, este], maximo=45)
    # cada punta de oeste/sur/norte/este tiene a 30 px la otra punta de la corta: ese tramo ya existe, no se agrega
    assert unidas == [corta, oeste, sur, norte, este]


def test_unir_puntas_agrega_cada_puente_una_vez_aunque_lleguen_varias_ramas():
    oeste, sur = [(-100, 0), (0, 0)], [(0, -100), (0, 0)]
    este, norte = [(30, 0), (130, 0)], [(30, 100), (30, 0)]
    unidas = t.unir_puntas([oeste, sur, este, norte], maximo=45)
    assert unidas[4:] == [[(0, 0), (30, 0)]]


def test_sin_duplicados_quita_las_repetidas_y_las_invertidas_y_conserva_el_orden():
    a, b = [(0, 0), (10, 0), (20, 5)], [(5, 5), (6, 6)]
    lineas = [a, b, list(a), list(reversed(a)), [(6, 6), (5, 5)], [(0, 0), (10, 0)]]
    assert t.sin_duplicados(lineas) == [a, b, [(0, 0), (10, 0)]]
    # con coordenadas numpy y tuplas mezcladas
    import numpy as np
    assert t.sin_duplicados([[(np.int64(1), np.int64(2)), (3, 4)], [(3, 4), (1, 2)]]) == [[(1, 2), (3, 4)]]


def test_descartar_quita_las_ramas_que_repiten_un_puente():
    # #274: bajo la «R» de CATEDRAL el puente leído a mano va de (9311, 7011) a (9365, 7024); el esqueleto rodeó la
    # letra y dejó una rama paralela a menos de 3 px que, unida a la vía, hacía un nodo de tres ramales falso
    puente = [(9311, 7011), (9365, 7024)]
    rodea = [(9329, 7013), (9347, 7022), (9364, 7024)]
    lejos = [(9329, 7030), (9364, 7040)]  # a más de medio ancho de la línea: otra calle
    tronco = [(9046, 6944), (9311, 7011)]  # llega a la punta del puente, pero corre fuera de él
    assert t.descartar([tronco, rodea, lejos], zonas=[], puentes=[puente]) == [tronco, lejos]


def test_descartar_sin_puentes_conserva_las_ramas_paralelas():
    rodea = [(9329, 7013), (9347, 7022), (9364, 7024)]
    assert t.descartar([[(0, 0), (100, 0)], rodea], zonas=[]) == [[(0, 0), (100, 0)], rodea]


def test_la_zona_de_la_estacion_cubre_el_relleno_rojo_del_edificio_y_no_la_linea():
    # #274: el relleno rojo del edificio de la Estación del F.C. (Central) ocupa x 13279–13385, y 7693–7742 en el
    # mosaico (componente del rojo del plano calzado); las ramas del esqueleto que dejaba dentro (13277–13339,
    # 7693–7720) hacían un nodo de tres ramales falso. La línea llega por el sur (y ≥ 7745) y no cae entera en la zona.
    estacion = [z for z in t.ZONAS_DE_DESCARTE if z[0] <= 13300 <= z[2] and z[1] <= 7715 <= z[3]]
    assert len(estacion) == 1
    edificio = [[13285, 7693], [13292, 7710], [13277, 7720], [13339, 7708], [13309, 7714]]
    assert t.dentro_de(estacion[0], edificio)
    assert t.dentro_de(estacion[0], [[13279, 7693], [13385, 7742]])
    assert not t.dentro_de(estacion[0], [[13298, 7746], [13302, 7749], [13319, 7750]])


def test_solo_los_puentes_bajo_una_letra_descartan_las_ramas_de_al_lado():
    # junto al puente de Monjas, las ramas del esqueleto son la línea misma: quitarlas cambia las uniones del nodo
    assert t.BAJO_LA_R in t.PUENTES_BAJO_LETRA and t.BAJO_LA_O in t.PUENTES_BAJO_LETRA
    assert all(p in t.PUENTES for p in t.PUENTES_BAJO_LETRA)
    assert len(t.PUENTES_BAJO_LETRA) == 2
