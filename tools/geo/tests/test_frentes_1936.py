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


# --- #559, revisión del dueño: solo franjas de fachada, en lotes, y sin la fila vieja detrás ---

from shapely.geometry import LineString  # noqa: E402
from shapely.ops import unary_union  # noqa: E402

from frentes_1936 import AREA_MAXIMA_M2, FONDO_MAXIMO_M, HASTA_EL_EJE_M, LOTE_M, casas_tras_frentes, lotes_de  # noqa: E402

CALLE_SUR = LineString([(-10, 0), (110, 0)])


def test_el_frente_es_una_franja_de_fachada_y_no_rellena_la_cuadra():
    # la heredada a 35 m de la calle: el frente llega solo hasta el fondo de una fila de casas
    vieja = box(3, 35, 97, 57)
    (frente,) = frentes([ref(box(3, 3, 97, 57))], [vieja], [], [CALLE_SUR], todo_edificado, [], 5, 1)
    x0, y0, x1, y1 = Polygon(frente['limite']).bounds
    assert (x0, x1) == (3, 97)
    assert y1 <= HASTA_EL_EJE_M + FONDO_MAXIMO_M + 1e-9
    assert len(frente['lotes']) == round(94 / LOTE_M)


def test_entre_dos_heredadas_el_frente_entra_solo_el_fondo_de_una_casa():
    # una L: la franja de la calle y un brazo de 45 m que se mete entre dos heredadas; del brazo solo entra el lote
    # de una casa del plano, y el frente es la suma de sus lotes
    viejas = [box(3, 12, 40, 57), box(52, 12, 97, 57)]
    (frente,) = frentes([ref(box(3, 3, 97, 57))], viejas, [], [CALLE_SUR], todo_edificado, [], 5, 1)
    limite = Polygon(frente['limite'])
    assert limite.bounds[3] <= HASTA_EL_EJE_M + FONDO_MAXIMO_M + 1e-6
    assert limite.symmetric_difference(unary_union([Polygon(l) for l in frente['lotes']])).area < 1e-6


def test_cada_lote_llega_a_la_fachada_de_la_heredada_que_tiene_detras():
    # la heredada está escalonada: a 18 m de la calle en la mitad oeste y a 10 m en la este
    viejas = [box(3, 18, 50, 57), box(50, 10, 97, 57)]
    (frente,) = frentes([ref(box(3, 3, 97, 57))], viejas, [], [CALLE_SUR], todo_edificado, [], 5, 1)
    fondos = {round(l[0][0]): round(max(v[1] for v in l)) for l in frente['lotes']}
    assert all(f == 18 for x, f in fondos.items() if x < 40)
    assert all(f == 10 for x, f in fondos.items() if x > 50)


def test_lo_edificado_entre_dos_heredadas_no_es_un_frente():
    # el hueco de 12 m entre dos heredadas que llegan a la calle es más hondo que ancho: no es una fila sobre la calle
    a, b = box(3, 3, 44, 57), box(56, 3, 97, 57)
    assert frentes([ref(box(3, 3, 97, 57))], [a, b], [], [CALLE_SUR], todo_edificado, [], 5, 1) == []


def test_un_frente_mayor_que_el_maximo_no_entra():
    # 400 m de calle con 14 m de fondo pasan de AREA_MAXIMA_M2
    largo = AREA_MAXIMA_M2 / 14 + 20
    vieja = box(0, 17, largo, 40)
    eje = LineString([(-10, 0), (largo + 10, 0)])
    assert frentes([ref(box(0, 3, largo, 40))], [vieja], [], [eje], todo_edificado, [], 5, 1) == []


def test_los_lotes_del_frente_dan_a_la_calle():
    franja = box(3, 3, 63, 15)
    lotes = lotes_de(franja, [CALLE_SUR], 1)
    assert len(lotes) == round(60 / LOTE_M)  # 60 m de calle en lotes del frente de una casa del plano
    for l in lotes:
        p = Polygon(l)
        assert p.within(franja.buffer(1e-6))
        # el primer lado del lote es la fachada: el que mira a la calle
        (ax, ay), (bx, by) = l[0], l[1]
        assert ay == by == 3
        assert abs(bx - ax) >= 10


def test_se_retira_la_fila_vieja_que_queda_detras_del_frente():
    # dos casas de la heredada: una con la fachada sobre el borde sur (detrás del frente) y otra sobre el oeste
    detras = box(10, 16, 25, 30)
    costado = box(4, 32, 16, 47)
    datos = {'vertices': [v for p in (detras, costado) for xy in list(p.exterior.coords)[:-1] for v in xy],
             'techos': [[0, 4, 1, 0, 0], [4, 4, 1, 0, 0]], 'vida': [[1, 5], [1, 5]], 'paletas': [3, 3],
             # marco: índice, origen, eje de la fachada, frente, fondo (px)
             'marcos': [[0, 10, 16, 1, 0, 15, 14, 1, 4], [1, 4, 47, 0, -1, 15, 12, 1, 4]]}
    frente = box(3, 3, 97, 14)
    assert casas_tras_frentes(datos, [frente], 5, 1) == [0]


def test_una_franja_sobre_una_calle_que_dobla_es_un_frente_con_sus_lotes_a_lo_largo():
    # la calle dobla 90°: la franja en L delante de la heredada sigue siendo una fila de casas sobre la calle
    eje = LineString([(-10, 0), (60, 0), (60, -70)])
    # por dentro de la vuelta: la franja corre por y = -3…-14 y por x = 46…57, y la heredada queda detrás
    vieja = box(-10, -70, 46, -14)
    p = box(-7, -70, 57, -3)
    (frente,) = frentes([ref(p)], [vieja], [], [eje], todo_edificado, [], 5, 1)
    lotes = frente['lotes']
    assert len(lotes) >= 8
    for l in lotes:
        # cada lote tiene la fachada sobre el eje: su primer lado a 3 m de la calle
        medio = LineString(l[:2]).interpolate(.5, normalized=True)
        assert abs(eje.distance(medio) - 3) < 1e-6


def test_un_lote_sin_fondo_para_una_casa_no_cuenta():
    # la franja se adelgaza a 1,5 m en sus últimos 24 m: ahí no cabe una casa
    from frentes_1936 import FONDO_MINIMO_M
    q = Polygon([(3, 3), (63, 3), (63, 4.5), (39, 4.5), (39, 15), (3, 15)])
    lotes = lotes_de(q, [CALLE_SUR], 1)
    assert lotes
    for l in lotes:
        assert abs(l[3][1] - l[0][1]) >= FONDO_MINIMO_M
    assert max(v[0] for l in lotes for v in l) <= 39 + 1e-9


def test_la_fila_vieja_retirada_del_frente_tambien_sale_pero_no_la_de_mas_adentro():
    # la heredada tiene sus casas a 8 m de su borde (un antejardín): esa fila mira al frente igual; otra casa con la
    # fachada a 15 m (detrás de un patio) no es la fila de la calle
    from frentes_1936 import FILA_M
    retirada = box(10, 22, 25, 34)
    adentro = box(30, 29, 45, 40)
    datos = {'vertices': [v for p in (retirada, adentro) for xy in list(p.exterior.coords)[:-1] for v in xy],
             'techos': [[0, 4, 1, 0, 0], [4, 4, 1, 0, 0]], 'vida': [[1, 5], [1, 5]], 'paletas': [3, 3],
             'marcos': [[0, 10, 22, 1, 0, 15, 12, 1, 4], [1, 30, 29, 1, 0, 15, 11, 1, 4]]}
    frente = box(3, 3, 97, 14)
    assert 8 < FILA_M < 15
    assert casas_tras_frentes(datos, [frente], 5, 1) == [0]


def test_la_casa_de_enfrente_no_es_la_fila_vieja():
    # la casa mira a una calle de 8 m (eje en y = 18) y el frente está en la otra acera: no se retira
    enfrente = box(10, 22, 25, 34)
    datos = {'vertices': [v for xy in list(enfrente.exterior.coords)[:-1] for v in xy],
             'techos': [[0, 4, 1, 0, 0]], 'vida': [[1, 5]], 'paletas': [3],
             'marcos': [[0, 10, 22, 1, 0, 15, 12, 1, 4]]}
    frente = box(3, 3, 97, 14)
    assert casas_tras_frentes(datos, [frente], 5, 1, ejes=[LineString([(-10, 18), (110, 18)])]) == []


def test_un_frente_que_tras_el_retiro_no_da_lotes_no_entra():
    # 5,5 m de fondo: tras el retiro de 1 m le quedan 3,5, menos que una casa
    casas = datos([box(3, 3, 97, 57)])
    vieja = heredada(box(3, 8.5, 97, 57))
    assert preparar(casas, [vieja], [], [CARA], 5, 1, edificado=todo_edificado)['manzanas'] == []
