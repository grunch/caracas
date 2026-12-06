"""Las dos calzadas de hoy sobre una sola calle de 1936: un solo eje en la red de 1936 (#269, paso 2)."""
import numpy as np
import pytest
from shapely.geometry import LineString, Point

import calzadas_1936 as cz
import ejes_1936 as ej
from caras import caras_de

METRO = 0.5
CALLE, CASA = 1, 3


def tramo(*puntos, en1936=True, **resto):
    return {'linea': [list(map(float, p)) for p in puntos], 'en1936': en1936, 'nueva': False, **resto}


def plano(forma=(400, 800)):
    """Un plano lleno de casas, con las calles que se le abran."""
    return np.full(forma, CASA, np.uint8)


def abrir(clases, x0, y0, x1, y1):
    clases[y0:y1, x0:x1] = CALLE
    return clases


def avenida(separacion_px=20, centro_y=200):
    """Una avenida de hoy de dos calzadas (y = centro ∓ separación/2) sobre una calle de 1936 de 12 m, con tres
    calles que la cruzan (x = 100, 300, 700: la calle de un lado, la que une las dos calzadas y la del otro), una
    que llega solo a la calzada sur (x = 500) y dos calles que cierran las cuadras (y = 20 y 380)."""
    n, s = centro_y - separacion_px / 2, centro_y + separacion_px / 2
    clases = plano()
    abrir(clases, 0, centro_y - 12, 800, centro_y + 12)                  # la calle de 1936: 24 px = 12 m
    for x in (100, 300, 500, 700):
        abrir(clases, x - 8, 0, x + 8, 400)
    for y in (20, 380):
        abrir(clases, 0, y - 8, 800, y + 8)
    tramos = [
        tramo((100, n), (300, n)), tramo((300, n), (700, n)),                               # calzada norte
        tramo((100, s), (300, s)), tramo((300, s), (500, s)), tramo((500, s), (700, s)),    # calzada sur
    ]
    for x in (100, 300, 700):
        tramos += [tramo((x, 20), (x, n)), tramo((x, n), (x, s)), tramo((x, s), (x, 380))]
    tramos.append(tramo((500, s), (500, 380)))
    tramos += [tramo((100, 20), (300, 20)), tramo((300, 20), (700, 20)),
               tramo((100, 380), (300, 380)), tramo((300, 380), (500, 380)), tramo((500, 380), (700, 380))]
    return tramos, clases


def de_1936(tramos):
    return [t for t in tramos if t['en1936']]


def puntas(tramos):
    return {tuple(np.round(t['linea'][i], 1)) for t in tramos for i in (0, -1)}


# --- el par ---------------------------------------------------------------------------------------------------

def test_reconoce_las_dos_calzadas_de_una_avenida():
    tramos, clases = avenida()
    pares = cz.pares_de_calzadas(tramos, clases, METRO)
    assert {frozenset(p) for p in pares} == {frozenset({0, 2}), frozenset({1, 3}), frozenset({1, 4})}


def test_dos_calles_con_casas_en_el_medio_no_son_un_par():
    tramos, clases = avenida()
    clases[198:203, :] = CASA            # una fila de casas entre las dos: son dos calles del plano
    assert cz.pares_de_calzadas(tramos, clases, METRO) == []


def test_dos_calles_con_una_plaza_en_el_medio_no_son_un_par():
    tramos, clases = avenida()
    clases[193:208, :] = 5               # verde: una plaza o un jardín entre las dos
    assert cz.pares_de_calzadas(tramos, clases, METRO) == []


def test_las_calzadas_muy_separadas_no_son_un_par():
    tramos, clases = avenida(separacion_px=2 * cz.SEPARACION_MAXIMA_M / METRO + 10)
    abrir(clases, 0, 120, 800, 280)
    assert cz.pares_de_calzadas(tramos, clases, METRO) == []


def test_los_tramos_verificados_no_se_emparejan():
    tramos, clases = avenida()
    tramos[2] = {**tramos[2], 'verificada': 'calle-x'}
    assert frozenset({0, 2}) not in {frozenset(p) for p in cz.pares_de_calzadas(tramos, clases, METRO)}


# --- un solo eje --------------------------------------------------------------------------------------------

def test_deja_un_solo_eje_entre_las_dos_calzadas():
    tramos, clases = avenida()
    salida = cz.una_calzada(tramos, clases, METRO)
    gemelas = [t for t in salida if t.get('gemela1936')]
    # una calzada entera y las tres uniones entre las dos dejan de estar en 1936; siguen en la red de hoy
    assert all(not t['en1936'] for t in gemelas)
    assert len(gemelas) in (2 + 3, 3 + 3)
    # el eje que queda va por el medio de las dos calzadas
    avenida_1936 = [t for t in de_1936(salida) if abs(t['linea'][0][1] - t['linea'][-1][1]) < 1 and 50 < t['linea'][0][1] < 350]
    assert avenida_1936 and all(p[1] == pytest.approx(200, abs=0.5) for t in avenida_1936 for p in t['linea'])


def test_la_red_de_1936_sigue_anudada_y_pierde_solo_las_caras_del_medio():
    tramos, clases = avenida()
    salida = cz.una_calzada(tramos, clases, METRO)
    assert ej.cruces_sin_nudo(salida) == []
    # antes: 2 cuadras al norte, 2 franjas entre las calzadas y 3 cuadras al sur
    assert len(caras_de([t['linea'] for t in de_1936(tramos)])) == 7
    caras = caras_de([t['linea'] for t in de_1936(salida)])
    assert len(caras) == 5
    assert all(c.area * METRO ** 2 > 1000 for c in caras)


def test_la_calle_que_llega_a_una_sola_calzada_llega_al_eje():
    tramos, clases = avenida()
    salida = cz.una_calzada(tramos, clases, METRO)
    llega = next(t for t in de_1936(salida) if t['linea'][-1] == [500.0, 380.0] and t['linea'][0][0] == 500.0)
    assert llega['linea'][0] == pytest.approx([500, 200], abs=0.5)
    assert tuple(np.round(llega['linea'][0], 1)) in puntas([t for t in de_1936(salida) if t is not llega])


def test_no_muta_la_entrada():
    tramos, clases = avenida()
    copia = [dict(t, linea=[list(p) for p in t['linea']]) for t in tramos]
    cz.una_calzada(tramos, clases, METRO)
    assert tramos == copia


def test_sin_pares_devuelve_la_misma_red():
    tramos, clases = avenida()
    clases[198:203, :] = CASA
    assert cz.una_calzada(tramos, clases, METRO) == tramos


def test_despues_el_eje_se_centra_en_la_calle_del_plano():
    # la calle de 1936 (de y = 188 a 236) tiene su centro 6 m al sur del medio de las dos calzadas: el eje que queda
    # se corre a ella
    tramos, clases = avenida()
    clases[:] = plano()
    abrir(clases, 0, 188, 800, 236)
    for x in (100, 300, 500, 700):
        abrir(clases, x - 8, 0, x + 8, 400)
    for y in (20, 380):
        abrir(clases, 0, y - 8, 800, y + 8)
    salida = ej.ejes_de_1936(cz.una_calzada(tramos, clases, METRO), clases, METRO)
    medio = [t for t in de_1936(salida) if 'desvio1936_m' in t and abs(t['linea'][0][1] - t['linea'][-1][1]) < 1]
    assert medio and all(p[1] == pytest.approx(212, abs=1.5) for t in medio for p in t['linea'][1:-1] or t['linea'])


# --- una calzada que se aparta: el par es solo una parte del tramo ------------------------------------------

def avenida_que_se_abre():
    """La calzada sur (x de 100 a 700) va por la calle de 1936; la norte nace en x = 400 (donde llega una calle del
    norte) y corre a 10 m. Al oeste de x = 400 la calzada sur es la calle; al este, las dos comparten la calle."""
    clases = plano()
    abrir(clases, 0, 198, 400, 222)
    abrir(clases, 400, 178, 800, 222)
    abrir(clases, 392, 0, 408, 200)
    abrir(clases, 692, 0, 708, 400)
    tramos = [tramo((100, 210), (700, 210)), tramo((400, 190), (700, 190)), tramo((400, 20), (400, 190)),
              tramo((700, 20), (700, 190)), tramo((700, 190), (700, 210)), tramo((700, 210), (700, 380))]
    return tramos, clases


def test_la_parte_que_no_tiene_par_sigue_en_1936_y_se_une_al_nudo():
    tramos, clases = avenida_que_se_abre()
    salida = cz.una_calzada(tramos, clases, METRO)
    en36 = de_1936(salida)
    # al oeste de x = 400 sigue habiendo calle de 1936
    oeste = [t for t in en36 if min(p[0] for p in t['linea']) < 150]
    assert len(oeste) == 1
    # y llega al nudo de la calle del norte, que es el del eje que queda
    fin = oeste[0]['linea'][-1]
    assert fin[0] == pytest.approx(400, abs=3)
    norte = next(t for t in en36 if t['linea'][0] == [400.0, 20.0])
    assert fin == pytest.approx(norte['linea'][-1], abs=0.01)
    # al este queda un solo eje
    assert sum(1 for t in en36 if min(p[0] for p in t['linea']) >= 399 and abs(t['linea'][0][1] - t['linea'][-1][1]) < 3) == 1
    assert ej.cruces_sin_nudo(salida) == []


def test_la_parte_sin_par_sigue_en_1936_aunque_venga_despues_en_el_tramo():
    # la misma avenida, con la calzada larga dibujada de este a oeste: lo que corre sola queda al final del tramo
    tramos, clases = avenida_que_se_abre()
    tramos[0] = tramo((700, 210), (100, 210))
    salida = cz.una_calzada(tramos, clases, METRO)
    oeste = [t for t in de_1936(salida) if min(p[0] for p in t['linea']) < 150]
    assert len(oeste) == 1 and not oeste[0].get('gemela1936')
    assert ej.cruces_sin_nudo(salida) == []


def test_dos_ejes_sobre_las_fachadas_de_una_calle_angosta_son_un_par():
    # cada eje de hoy cae 2 m dentro de las casas de su lado de una calle de 6 m: es una sola calle del plano
    tramos, clases = avenida()
    clases[:] = plano()
    abrir(clases, 0, 194, 800, 206)
    assert {frozenset(p) for p in cz.pares_de_calzadas(tramos, clases, METRO)} >= {frozenset({0, 2})}


def test_queda_la_calzada_que_corre_sobre_la_calle_del_plano():
    # la calzada norte de hoy va 2 m dentro de las casas (la avenida se ensanchó hacia ese lado): queda la sur, aunque
    # las dos sean igual de largas y la norte venga primero
    tramos, clases = avenida()
    clases[:] = plano()
    abrir(clases, 0, 194, 800, 216)
    for x in (100, 300, 500, 700):
        abrir(clases, x - 8, 0, x + 8, 400)
    for y in (20, 380):
        abrir(clases, 0, y - 8, 800, y + 8)
    salida = cz.una_calzada(tramos, clases, METRO)
    assert all(salida[k].get('gemela1936') for k in (0, 1))
    assert not any(salida[k].get('gemela1936') for k in (2, 3, 4))


def test_un_par_que_fundiria_dos_cuadras_no_se_aplica():
    tramos, _ = avenida()
    # sin la calle de x = 300 al sur, las dos cuadras del sur de ese lado son una
    sin_calle = [dict(t, en1936=False) if t['linea'] == [[300.0, 210.0], [300.0, 380.0]] else t for t in tramos]
    cambiados = [k for k, (a, b) in enumerate(zip(tramos, sin_calle)) if a != b]
    assert not cz._cuadras_intactas(tramos, sin_calle, cambiados, METRO)
    assert cz._cuadras_intactas(tramos, tramos, cambiados, METRO)


def test_una_calle_que_dobla_y_corre_un_trecho_junto_a_la_avenida_no_es_su_calzada():
    # la calle que llega del sur dobla al este y corre 20 m junto a la avenida (un ramal de enlace): es otra calle
    clases = plano()
    abrir(clases, 0, 188, 800, 224)
    abrir(clases, 292, 188, 308, 400)
    tramos = [tramo((100, 200), (700, 200)), tramo((300, 380), (300, 212), (340, 212))]
    assert {frozenset(p) for p in cz.pares_de_calzadas(tramos, clases, METRO)} == set()


def test_una_calle_verificada_que_llega_a_la_calzada_que_queda_no_se_mueve():
    # la calzada norte corre sobre la calle del plano y es la que queda; la calle del norte de x = 100 es un trazado
    # verificado: su punta no se corre al medio de las dos calzadas
    tramos, clases = avenida()
    clases[:] = plano()
    abrir(clases, 0, 184, 800, 206)
    for x in (100, 300, 500, 700):
        abrir(clases, x - 8, 0, x + 8, 400)
    for y in (20, 380):
        abrir(clases, 0, y - 8, 800, y + 8)
    k = next(i for i, t in enumerate(tramos) if t['linea'] == [[100.0, 20.0], [100.0, 190.0]])
    tramos[k] = {**tramos[k], 'verificada': 'calle-x'}
    salida = cz.una_calzada(tramos, clases, METRO)
    assert salida[k] == tramos[k]
