"""Los frentes de 1936: donde el plano de 1936 dibuja la cuadra edificada hasta su fachada y la manzana heredada
se queda atrás, lo que falta hasta la fachada es una manzana del plano (#269, paso 3)."""
import numpy as np
import pytest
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
    assert frente['id'] == 'M5-00003-00003-F0'
    limite = Polygon(frente['limite'])
    # pegada a la heredada (sin la calle de 6 m que separa la expansión del tejido viejo), con su retiro de 1 m
    assert limite.bounds == (4, 4, 96, 14)
    (cobertura,) = r['cobertura']
    assert (cobertura['estado'], cobertura['frentes']) == ('heredada', ['M5-00003-00003-F0'])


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


def test_una_pieza_irregular_no_es_un_frente():
    # una L: la franja de la calle y un brazo que se mete entre dos heredadas
    viejas = [box(3, 12, 40, 57), box(52, 12, 97, 57)]
    (frente,) = frentes([ref(box(3, 3, 97, 57))], viejas, [], [CALLE_SUR], todo_edificado, [], 5, 1)
    # el brazo se cae (más hondo que la fachada de la heredada) y queda solo la franja sobre la calle
    assert Polygon(frente['limite']).bounds[3] <= 12 + 1e-9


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



# --- #574, decisión del dueño: la fila vieja se recorta, no se retira ---

def casas_de(*cajas):
    """datos con una casa heredada por caja, con la fachada en su lado sur (y menor) y el fondo hacia el norte."""
    return {'vertices': [v for p in cajas for xy in list(p.exterior.coords)[:-1] for v in xy],
            'techos': [[4 * k, 4, 1, 0, 0] for k in range(len(cajas))], 'vida': [[1, 5] for _ in cajas],
            'paletas': [3 for _ in cajas],
            'marcos': [[k, p.bounds[0], p.bounds[1], 1, 0, p.bounds[2] - p.bounds[0], p.bounds[3] - p.bounds[1], 1, 4]
                       for k, p in enumerate(cajas)]}


def test_la_casa_que_entra_en_el_frente_se_recorta_y_su_fachada_mira_a_la_franja():
    from frentes_1936 import HOLGURA_M
    frente = box(3, 3, 97, 14)
    # la fachada de la casa vieja cae 1 m dentro de la franja
    (casa,) = casas_tras_frentes(casas_de(box(10, 13, 25, 33)), [frente], 5, 1)
    assert casa['i'] == 0
    lote = casa['lote']
    # el lote nuevo arranca donde termina la franja más la holgura y conserva el ancho y el fondo de atrás
    assert [round(v, 6) for v in lote[0]] == [10, 14 + HOLGURA_M]
    assert [round(v, 6) for v in lote[1]] == [25, 14 + HOLGURA_M]
    assert round(lote[2][1], 6) == 33
    huella = Polygon(casa['huella'])
    assert not huella.intersects(frente.buffer(HOLGURA_M - 1e-6))
    assert abs(huella.area - 15 * (33 - 14 - HOLGURA_M)) < 1e-6


def test_la_casa_que_tras_el_recorte_no_tiene_fondo_se_retira():
    (casa,) = casas_tras_frentes(casas_de(box(10, 13, 25, 17)), [box(3, 3, 97, 14)], 5, 1)
    assert casa['i'] == 0 and casa['huella'] is None and casa['lote'] is None


def test_la_casa_que_no_entra_en_el_frente_no_se_toca():
    # fachada a 2 m y a 8 m del frente (antejardín): las dos se quedan como están, ni recortadas ni retiradas
    assert casas_tras_frentes(casas_de(box(10, 16, 25, 30), box(30, 22, 45, 40)), [box(3, 3, 97, 14)], 5, 1) == []


def test_los_lotes_de_un_eje_quebrado_no_se_pisan():
    # CodeRabbit en #574: el rectángulo del tramo quebrado volvía a pisar el lote anterior (unos 14 m²)
    lotes = [Polygon(l) for l in lotes_de(box(0, 5, 36, 17), [LineString([(0, 0), (24, 0), (36, 2.4)])], 1)]
    assert len(lotes) >= 2
    assert all(a.intersection(b).area < 1e-6 for k, a in enumerate(lotes) for b in lotes[k + 1:])


# --- la esquina de un frente en L (#269, el nudo de Candilito, #775) ------------------------------------------

def test_el_lote_que_cruza_la_pierna_de_una_l_no_deja_sin_lote_la_franja_de_al_lado():
    # una franja de 10 m sobre la calle del sur (y 0) y, en su punta oeste, una pierna de 15 m de ancho que sube 40 m:
    # el segundo lote de la calle cae a caballo del borde de la pierna. Su rectángulo llega hasta el fondo de la
    # pierna y la franja lo llena menos del 60 %: antes se descartaba y dejaba un hueco en la fila sobre la calle
    metro = .5
    sur = LineString([(-20, 0), (300, 0)])
    q = Polygon([(0, 8), (240, 8), (240, 28), (30, 28), (30, 108), (0, 108)])
    lotes = lotes_de(q, [sur], metro)
    cubiertos = unary_union([Polygon(l) for l in lotes])
    assert cubiertos.contains(Polygon([(32, 10), (46, 10), (46, 26), (32, 26)]))
    # los lotes no se pisan
    assert abs(sum(Polygon(l).area for l in lotes) - cubiertos.area) < 1e-6


def test_el_frente_de_candilito_sigue_saliendo_con_la_esquina_recta():
    # la pieza del frente de la cuadra al norte del nudo de Candilito (M5-11070-06555-F0 en main), tal como sale con
    # el nudo en el cruce de los dos ejes del plano (#775), simplificada a 1 px, y los ejes de 1936 que tiene cerca
    from frentes_1936 import FORMA_MINIMA, es_franja
    q = Polygon([(11095, 6825), (11097, 6827), (11116, 6828), (11169, 6835), (11171, 6818), (11169, 6817), (11110, 6809),
                 (11099, 6809), (11099, 6804), (11089, 6803), (11103, 6665), (11105, 6586), (11106, 6587), (11106, 6584),
                 (11111, 6584), (11173, 6593), (11175, 6576), (11124, 6568), (11119, 6568), (11118, 6571), (11108, 6569),
                 (11103, 6565), (11095, 6565), (11093, 6569), (11090, 6609), (11088, 6617), (11087, 6672), (11086, 6684),
                 (11085, 6683), (11085, 6731), (11067, 6821)])
    ejes = [LineString(c) for c in [
        [(11132, 6284), (11086, 6553)], [(10836, 6515), (11038, 6547), (11086, 6553)], [(11086, 6553), (11490, 6610)],
        [(11086, 6553), (11062, 6792), (11060, 6806)], [(11060, 6806), (11058, 6816), (11057, 6827)],
        [(11057, 6827), (11094, 6832), (11246, 6853)]]]
    lotes = lotes_de(q, ejes, .5)
    assert unary_union([Polygon(l) for l in lotes]).intersection(q).area >= FORMA_MINIMA * q.area
    assert es_franja(q, lotes, .5)


def test_el_lote_acortado_prueba_tambien_el_fondo_minimo():
    # (CodeRabbit en #775) con 4,2 m de fondo, el primer paso de medio metro (3,7 m) ya queda bajo FONDO_MINIMO_M:
    # el lote de 4 m, que la franja llena en un 60 %, también se prueba
    from frentes_1936 import FONDO_MINIMO_M, LLENO_MINIMO, _fondo_lleno
    p0, u, nv = np.array([0., 0.]), np.array([1., 0.]), np.array([0., 1.])
    tramo = box(0, 3, 10, 5.4)
    assert tramo.area / (10 * 4.2) < LLENO_MINIMO
    assert _fondo_lleno(tramo, p0, u, nv, 0, 10, 3, 7.2, 1) == pytest.approx(3 + FONDO_MINIMO_M)


# --- el lote que solo toca al de al lado en el quiebre del eje (#269, M5-07586-07513-F1, #775) -------------------

@pytest.mark.parametrize('lado', [1, -1])
@pytest.mark.parametrize('grados', range(2, 16))
def test_el_lote_que_solo_toca_al_de_al_lado_no_se_pierde_en_el_quiebre_del_eje(grados, lado):
    # una franja de 3 a 20 m de un eje que dobla: 24 m y, tras el quiebre, 48 m. Son seis lotes. El segundo lote del
    # tramo corto pisa la esquina del primero del tramo largo y comparte un lado con el primero del suyo; ese lado
    # salía como un trozo de área nula que tiraba el recorte hacia el lado equivocado y dejaba el lote sin largo
    t = np.radians(grados)
    eje = LineString([(-24, 0), (0, 0), (48 * np.cos(t), lado * 48 * np.sin(t))])
    q = eje.buffer(20 * lado, single_sided=True).difference(eje.buffer(3)).intersection(eje.buffer(20, cap_style='flat'))
    q = max(getattr(q, 'geoms', [q]), key=lambda g: g.area)
    lotes = [Polygon(l) for l in lotes_de(q, [eje], 1)]
    assert len(lotes) == 6
    assert all(a.intersection(b).area < 1e-6 for k, a in enumerate(lotes) for b in lotes[k + 1:])


def test_el_frente_del_nudo_que_se_mueve_sigue_saliendo():
    # la pieza de M5-07586-07513-F1 (1.061 m², centro en x 7976, y 7569) como sale con el nudo de #775, que corre su
    # manzana de referencia a M5-07586-07515, simplificada a medio píxel, y los ejes de 1936 que tiene cerca. Sus
    # lotes la cubrían en un 69,6 % (FORMA_MINIMA pide el 70 %): faltaba el segundo lote del tramo del medio
    from frentes_1936 import FORMA_MINIMA, es_franja
    q = Polygon([(7915.0, 7577.5), (7915.0, 7575.5), (7921.9, 7577.0), (7933.8, 7578.2), (7933.7, 7579.0), (7939.5, 7579.0),
                 (7959.2, 7581.4), (8004.8, 7588.9), (8024.0, 7591.2), (8024.0, 7592.0), (8029.5, 7592.0), (8032.9, 7593.0),
                 (8066.5, 7597.3), (8064.0, 7575.0), (7960.5, 7546.6), (7918.5, 7542.7), (7902.0, 7543.0), (7896.0, 7539.9),
                 (7896.0, 7543.0), (7895.0, 7543.0), (7895.0, 7547.0), (7894.0, 7547.0), (7894.0, 7551.0), (7893.0, 7551.0),
                 (7893.0, 7558.0), (7894.0, 7558.0), (7894.0, 7560.2), (7899.2, 7561.5), (7899.0, 7577.4)],
                [[(7923.0, 7555.7), (7962.7, 7561.6), (7963.2, 7566.3), (7917.2, 7559.6)]])
    ejes = [LineString(c) for c in [
        [(7860.9, 7491.5), (7866.2, 7504.8), (7870.1, 7512.5), (7878.4, 7521.3), (7890.6, 7530.2), (7903.4, 7537.0),
         (7918.7, 7536.7)],
        [(7918.7, 7536.7), (7965.6, 7541.1)],
        [(7965.6, 7541.1), (8136.4, 7579.9), (8154.0, 7584.5), (8166.2, 7587.6)]]]
    lotes = lotes_de(q, ejes, .5)
    assert unary_union([Polygon(l) for l in lotes]).intersection(q).area >= FORMA_MINIMA * q.area
    assert es_franja(q, lotes, .5)
