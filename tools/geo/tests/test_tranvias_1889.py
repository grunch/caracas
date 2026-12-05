"""Tests de tools/geo/tranvias_1889.py: las piezas puras (sin el plano ni las manzanas)."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import numpy as np  # noqa: E402

import tranvias_1889 as t  # noqa: E402


def plano_de_prueba():
    """Un papel de 60 × 300 px con el borde continuo de una calle en la fila 10, un trazo y punto en la fila 22
    (rayas de 20 px, huecos de 5 y un punto de 3) y una mancha suelta (una letra)."""
    negro = np.zeros((60, 300), bool)
    negro[10, 5:295] = True
    negro[11, 5:295] = True
    x = 10
    while x + 20 < 290:
        negro[21:24, x:x + 20] = True  # la raya
        negro[21:24, x + 25:x + 28] = True  # el punto
        x += 33
    negro[40:52, 100:108] = True  # una letra
    return negro


def test_clasificar_separa_rayas_puntos_y_lo_demas():
    assert t.clasificar(largo=20, ancho=3, area=60) == 'raya'
    assert t.clasificar(largo=3, ancho=3, area=9) == 'punto'
    assert t.clasificar(largo=290, ancho=2, area=580) is None  # un borde de calle
    assert t.clasificar(largo=20, ancho=12, area=200) is None  # una mancha ancha
    assert t.clasificar(largo=2, ancho=1, area=2) is None  # polvo


def test_piezas_de_mide_cada_componente():
    piezas = t.piezas_de(plano_de_prueba())
    rayas = [p for p in piezas if p['tipo'] == 'raya']
    puntos = [p for p in piezas if p['tipo'] == 'punto']
    assert len(rayas) == 8 and len(puntos) == 8
    assert all(abs(p['cy'] - 22) < 0.01 and abs(abs(p['dx']) - 1) < 1e-6 for p in rayas)
    assert all(19 <= p['largo'] <= 21 and p['ancho'] == 3 for p in rayas)


def test_encadenar_toma_solo_las_rayas_alineadas_con_un_punto_entre_ellas():
    piezas = t.piezas_de(plano_de_prueba())
    elegidas = t.encadenar(piezas)
    assert {piezas[i]['tipo'] for i in elegidas} == {'raya', 'punto'}
    assert all(abs(piezas[i]['cy'] - 22) < 0.01 for i in elegidas)  # ni el borde ni la letra
    assert len(elegidas) == 8 + 7  # el último punto no queda entre dos rayas


def test_encadenar_no_toma_rayas_sin_punto_entre_ellas():
    negro = np.zeros((30, 200), bool)
    for x in range(10, 180, 30):
        negro[10:13, x:x + 20] = True  # una línea de trazos, sin puntos
    piezas = t.piezas_de(negro)
    assert t.encadenar(piezas) == set()


def test_mascara_de_trazo_deja_solo_el_trazo_y_punto():
    m = t.mascara_de_trazo(plano_de_prueba())
    filas = set(np.nonzero(m)[0])
    assert filas == {21, 22, 23}


def test_mejor_recta_encuentra_el_trazo_aunque_la_guia_este_corrida_y_torcida():
    m = t.mascara_de_trazo(plano_de_prueba())
    # la guía va de (10, 16) a (290, 28): corrida y torcida respecto del trazo, que va por la fila 22
    s0, s1 = t.mejor_recta(m, (0, 0), ((10, 16), (290, 28)), radio=10, margen=5)
    ux, uy = t._unitario((10, 16), (290, 28))
    y0 = 16 + ux * s0
    y1 = 28 + ux * s1
    assert abs(y0 - 22) <= 1 and abs(y1 - 22) <= 1


def test_mejor_recta_sin_trazo_devuelve_none():
    assert t.mejor_recta(np.zeros((60, 300), bool), (0, 0), ((10, 20), (290, 20)), radio=5, margen=5) is None


def test_desplazar_corre_cada_tramo_y_cruza_las_rectas_en_las_esquinas():
    # una L: hacia +x y luego hacia +y; el primer tramo se corre +2 (hacia +y), el segundo +3 (hacia -x)
    guia = [(0, 0), (100, 0), (100, 100)]
    nuevo = t.desplazar(guia, [2, 3])
    assert nuevo[0] == (0, 2)
    assert nuevo[1] == (97, 2)
    assert nuevo[2] == (97, 100)


def test_desplazar_acepta_un_corrimiento_distinto_en_cada_punta():
    # un tramo hacia +x corrido 0 en su inicio y 4 en su final (hacia +y)
    assert t.desplazar([(0, 0), (100, 0)], [(0, 4)]) == [(0, 0), (100, 4)]


def test_desplazar_sin_ajuste_deja_el_tramo_como_esta_y_promedia_si_son_casi_paralelos():
    assert t.desplazar([(0, 0), (100, 0), (200, 0)], [None, None]) == [(0, 0), (100, 0), (200, 0)]
    nuevo = t.desplazar([(0, 0), (100, 0), (200, 1)], [2, 4])
    assert math.isclose(nuevo[1][1], 3, abs_tol=0.05)  # casi rectos: el quiebre se corre el promedio


def test_pegar_extremos_lleva_la_punta_suelta_a_la_otra_linea():
    tronco = [(0, 0), (200, 0)]
    rama = [(100, 6), (100, 100)]  # su punta queda a 6 px del tronco: la T se cierra
    lejos = [(400, 30), (400, 100)]  # a más del máximo de cualquier otra: queda como está
    salida = t.pegar_extremos([tronco, rama, lejos], maximo=10)
    assert salida[0] == tronco
    assert salida[1][0] == (100, 0)
    assert salida[1][1] == (100, 100)
    assert salida[2] == lejos


def test_pegar_extremos_no_muta_la_entrada():
    lineas = [[(0, 0), (200, 0)], [(100, 6), (100, 100)]]
    t.pegar_extremos(lineas, maximo=10)
    assert lineas[1][0] == (100, 6)


def test_guias_validas():
    assert len(t.GUIAS) >= 4
    for nombre, guia in t.GUIAS.items():
        assert len(guia) >= 2, nombre
        assert all(t.RECORTE[0] <= x <= t.RECORTE[2] and t.RECORTE[1] <= y <= t.RECORTE[3] for x, y in guia), nombre
        assert all(math.dist(a, b) > 0 for a, b in zip(guia, guia[1:])), nombre


def test_ajustar_guia_centra_en_varias_pasadas_el_trazo_que_la_primera_solo_roza():
    m = t.mascara_de_trazo(plano_de_prueba())
    # la guía va por la fila 43, a 21 px del centro del trazo (fila 22): con radio 20, la primera pasada solo lo roza
    # con el borde y queda corrida; la segunda la centra
    guia = [(10, 43), (150, 43), (290, 43)]
    una, _ = t.ajustar_guia(guia, [m], (0, 0), radio=20, pasadas=1)
    assert all(22.9 <= y <= 24 for _, y in una)
    nueva, registro = t.ajustar_guia(guia, [m], (0, 0), radio=20, pasadas=3)
    assert all(abs(y - 22) <= 0.6 for _, y in nueva)
    assert registro[0] == 'trazo' and registro[1] == 'trazo'


def test_ajustar_guia_usa_la_segunda_mascara_donde_la_primera_no_tiene_trazo():
    vacia = np.zeros((60, 300), bool)
    roja = np.zeros((60, 300), bool)
    roja[30:32, 5:295] = True  # la línea roja de las parroquias, que tapa el trazo negro
    nueva, registro = t.ajustar_guia([(10, 25), (290, 25)], [vacia, roja], (0, 0), radio=10, pasadas=2)
    assert all(abs(y - 30.5) <= 1 for _, y in nueva)
    assert registro == ['rojo']


def test_ajustar_guia_sin_nada_deja_la_guia():
    vacia = np.zeros((60, 300), bool)
    nueva, registro = t.ajustar_guia([(10, 25), (290, 25)], [vacia, vacia], (0, 0), radio=10, pasadas=2)
    assert nueva == [(10, 25), (290, 25)]
    assert registro == [None]


def test_desplazar_no_lleva_la_esquina_lejos_cuando_las_rectas_se_cruzan_casi_de_refilon():
    # dos tramos a 12° (más que CASI_PARALELOS) corridos distinto: el cruce de las rectas cae a más de 100 px de la
    # esquina; se usa el promedio de las dos puntas
    a = math.radians(12)
    guia = [(0, 0), (100, 0), (100 + 100 * math.cos(a), 100 * math.sin(a))]
    nuevo = t.desplazar(guia, [(0, 0), (20, 20)])
    assert math.dist(nuevo[1], (100, 0)) < 15


def test_sin_retrocesos_quita_los_dientes_del_despeje_y_conserva_las_esquinas():
    # el despeje, en una calle más angosta que el lecho, deja dientes: vértices que van y vuelven
    linea = [(0, 0), (10, 0), (13, 6), (16, 0), (30, 0), (30, 20)]
    assert t.sin_retrocesos(linea) == [(0, 0), (10, 0), (16, 0), (30, 0), (30, 20)]
    # una esquina en ángulo recto no es un retroceso
    assert t.sin_retrocesos([(0, 0), (10, 0), (10, 10)]) == [(0, 0), (10, 0), (10, 10)]
    # quitar un diente puede dejar otro: se repite hasta que no queda ninguno
    serrucho = [(0, 0), (3, 5), (6, 0), (9, 5), (12, 0), (40, 0)]
    salida = t.sin_retrocesos(serrucho)
    assert salida[0] == (0, 0) and salida[-1] == (40, 0)
    assert all(y == 0 for _, y in salida)
