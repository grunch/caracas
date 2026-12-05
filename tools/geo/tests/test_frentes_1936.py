"""Los frentes de 1936: donde el plano de 1936 dibuja la cuadra edificada hasta su fachada y la manzana heredada
se queda atrás, lo que falta hasta la fachada es una manzana del plano (#269, paso 3)."""
import numpy as np
from shapely.geometry import Polygon, box

from frentes_1936 import edificado_de, frentes
from manzanas_modernas import preparar

CARA = box(0, 0, 100, 60)  # la cuadra entre cuatro ejes de 1936, a 1 m por píxel


def datos(hs, nace=5):
    return {'vertices': [v for p in hs for xy in list(p.exterior.coords)[:-1] for v in xy],
            'techos': [[i*4, 4, 1, 0, 0] for i in range(len(hs))], 'vida': [[nace, 0] for _ in hs]}


def heredada(p, ident='U1772-0001'):
    return {'id': ident, 'poligono': [list(v) for v in p.exterior.coords[:-1]],
            'huecos': [[list(v) for v in h.coords[:-1]] for h in p.interiors]}


def todo_edificado(g):
    return g


def plano(forma, clase=3, costura=None):
    """edificado_de sobre un ráster de clases de `forma` con todo en `clase` y, si se da, la costura marcada."""
    clases = np.full(forma, clase, np.uint8)
    mascara = np.zeros(forma, np.uint8)
    if costura is not None:
        mascara[costura] = 255
    return edificado_de(clases, mascara)


def ref(p, ident='M5-0000'):
    return {'id': ident, 'poligono': [list(v) for v in p.exterior.coords[:-1]], 'huecos': [], 'estado': 'extraida',
            'ocupacion': 'edificada'}


def test_la_heredada_detras_de_la_fachada_gana_un_frente_hasta_ella():
    # el plano dibuja casas hasta 3 m de los ejes; la heredada se queda 12 m detrás de la fachada sur
    casas = datos([box(3, 3, 97, 57)])
    vieja = heredada(box(3, 15, 97, 57))
    r = preparar(casas, [vieja], [], [CARA], 5, 1, edificado=todo_edificado)
    (frente,) = r['manzanas']
    assert frente['id'] == 'M5-0000-F0'
    limite = Polygon(frente['limite'])
    # pegada a la heredada (sin la calle de 6 m que separa la expansión del tejido viejo), con su retiro de 1 m
    assert limite.bounds == (4, 4, 96, 14)
    (cobertura,) = r['cobertura']
    assert (cobertura['estado'], cobertura['frentes']) == ('heredada', ['M5-0000-F0'])


def test_sin_el_plano_de_1936_no_hay_frentes():
    casas = datos([box(3, 3, 97, 57)])
    vieja = heredada(box(3, 15, 97, 57))
    assert preparar(casas, [vieja], [], [CARA], 5, 1)['manzanas'] == []
    # en 1911 tampoco: la regla es del plano de 1936
    casas_1911 = datos([box(3, 3, 97, 57)], nace=4)
    assert preparar(casas_1911, [vieja], [], [CARA], 4, 1, edificado=todo_edificado)['manzanas'] == []


def test_solo_sobre_lo_que_el_plano_dibuja_edificado():
    casas = datos([box(3, 3, 97, 57)])
    vieja = heredada(box(3, 15, 97, 57))
    # el plano dibuja calle (o plaza) delante de la heredada: no hay frente
    sin_casas = plano((60, 100), clase=1)
    assert preparar(casas, [vieja], [], [CARA], 5, 1, edificado=sin_casas)['manzanas'] == []


def test_la_costura_de_las_hojas_no_es_dato():
    casas = datos([box(3, 3, 97, 57)])
    vieja = heredada(box(3, 15, 97, 57))
    # la franja reconstruida al coser las dos hojas del plano no dice si ahí hay casas
    cosido = plano((60, 100), costura=(slice(None), slice(None)))
    assert preparar(casas, [vieja], [], [CARA], 5, 1, edificado=cosido)['manzanas'] == []
    # fuera de la costura, sí
    medio = plano((60, 100), costura=(slice(None), slice(0, 50)))
    (frente,) = preparar(casas, [vieja], [], [CARA], 5, 1, edificado=medio)['manzanas']
    assert Polygon(frente['limite']).bounds[0] >= 50


def test_el_frente_tiene_que_llegar_a_la_calle():
    # un patio dentro de la heredada no es un frente: no da a ninguna calle de 1936
    casas = datos([box(3, 3, 97, 57)])
    con_patio = Polygon(box(3, 3, 97, 57).exterior.coords, [list(box(40, 20, 60, 40).exterior.coords)])
    r = preparar(casas, [heredada(con_patio)], [], [CARA], 5, 1, edificado=todo_edificado)
    assert r['manzanas'] == []


def test_un_frente_angosto_no_es_manzana():
    # la heredada a 2 m de la fachada: es el calce, no una fila de casas que falte
    casas = datos([box(3, 3, 97, 57)])
    vieja = heredada(box(3, 5, 97, 57))
    assert preparar(casas, [vieja], [], [CARA], 5, 1, edificado=todo_edificado)['manzanas'] == []


def test_no_pisa_otra_manzana_ni_lo_ya_ampliado():
    vieja = box(3, 15, 97, 57)
    otra = box(60, 3, 97, 15)  # otra heredada ya llega a la fachada en la mitad este
    piezas = frentes([ref(box(3, 3, 97, 57))], [vieja, otra], [], [CARA.exterior], todo_edificado, [], 5, 1)
    (frente,) = piezas
    p = Polygon(frente['limite'])
    assert p.bounds == (3, 3, 60, 15)
    assert p.intersection(otra).area == 0


def test_la_reserva_de_un_hito_viaja_con_el_frente():
    casas = datos([box(3, 3, 97, 57)])
    vieja = heredada(box(3, 15, 97, 57))
    hito = {'id': 'kiosco', 'nace': 5, 'planta': [[[20, 5], [26, 5], [26, 11], [20, 11]]]}
    (frente,) = preparar(casas, [vieja], [hito], [CARA], 5, 1, edificado=todo_edificado)['manzanas']
    assert [r['id'] for r in frente['reservas']] == ['kiosco']


def test_edificado_de_lee_las_clases_de_casa_patio_y_edificio():
    clases = np.zeros((10, 30), np.uint8)
    clases[:, 0:10] = 3   # EDIFICADO
    clases[:, 10:20] = 5  # VERDE: una plaza
    clases[:, 20:30] = 2  # PATIO
    leer = edificado_de(clases, np.zeros_like(clases))
    g = leer(box(0, 0, 30, 10))
    assert abs(g.area - 200) < 1e-6
    assert g.intersection(box(10, 0, 20, 10)).area == 0


def test_fuera_de_las_caras_se_mide_contra_el_eje():
    # buena parte de la red de 1936 no cierra caras (la Urdaneta frente a Santa Bárbara): las casas contiguas del
    # plano arman la envolvente y el frente llega a la calle si queda a 3,5 m (más la holgura) de un eje
    from shapely.geometry import LineString
    casas = datos([box(3, 3.5, 97, 57)])
    vieja = heredada(box(3, 15, 97, 57))
    eje = LineString([(-10, 0), (110, 0)])
    (frente,) = preparar(casas, [vieja], [], [], 5, 1, edificado=todo_edificado, ejes=[eje])['manzanas']
    assert Polygon(frente['limite']).bounds == (4, 4.5, 96, 14)
    # sin ningún eje cerca no hay calle a la que dar
    lejos = LineString([(-10, -30), (110, -30)])
    assert preparar(casas, [vieja], [], [], 5, 1, edificado=todo_edificado, ejes=[lejos])['manzanas'] == []


def test_nunca_entra_en_el_nucleo_de_calzada():
    # donde el eje no se pudo centrar, lo edificado del plano llega hasta él: el frente se queda a 2 m (el núcleo de
    # calzada, nucleosDeCalzada), más su retiro de 1 m
    from shapely.geometry import LineString
    casas = datos([box(3, .5, 97, 57)])
    vieja = heredada(box(3, 15, 97, 57))
    eje = LineString([(-10, 0), (110, 0)])
    (frente,) = preparar(casas, [vieja], [], [], 5, 1, edificado=todo_edificado, ejes=[eje])['manzanas']
    assert Polygon(frente['limite']).bounds[1] == 3


def test_dos_referencias_que_se_pisan_no_dan_dos_frentes_encima():
    # una envolvente suelta puede pisar la de una cara (manzanas_modernas.sin_la_tinta): si las dos quedan como
    # heredadas, el segundo frente no se dibuja sobre el primero (Codex en #559)
    vieja = box(3, 15, 97, 57)
    piezas = frentes([ref(box(3, 3, 97, 57), 'M5-0000'), ref(box(3, 3, 60, 57), 'M5-0001')], [vieja], [],
                     [CARA.exterior], todo_edificado, [], 5, 1)
    assert [p['id'] for p in piezas] == ['M5-0000-F0']
    assert Polygon(piezas[0]['limite']).bounds == (3, 3, 97, 15)
