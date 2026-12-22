"""Los cauces de 1772 (#977) con un plano sintético: no lee escaneos ni datos generados."""
import cv2
import numpy as np
from shapely import LineString, Polygon

import cauces_1772 as c

METRO = 0.5
VERDE, NEGRO, PAPEL, ROJO = (120, 150, 90), (20, 20, 20), (235, 220, 190), (190, 60, 50)


def plano_con_quebrada():
    """Una quebrada de 14 px entre orillas negras que baja en S, con un puente rojo que la interrumpe."""
    im = np.full((400, 300, 3), PAPEL, np.uint8)
    curso = np.array([(150 + int(50 * np.sin(y / 60)), y) for y in range(400)], np.int32)
    cv2.polylines(im, [curso], False, NEGRO, 18)
    cv2.polylines(im, [curso], False, VERDE, 14)
    cv2.rectangle(im, (curso[200][0] - 12, 195), (curso[200][0] + 12, 205), ROJO, -1)
    return im, curso


def test_la_mascara_toma_el_verde_y_deja_orilla_puente_y_papel():
    im, curso = plano_con_quebrada()
    agua = c.mascara_de_agua(im)
    x, y = curso[100]
    assert agua[y, x] == 1
    assert agua[200, curso[200][0]] == 0 and agua[100, 10] == 0


def test_el_cauce_va_por_el_centro_y_no_se_corta_en_el_puente():
    im, curso = plano_con_quebrada()
    guias = [tuple(curso[2]), (curso[120][0] + 5, 120), (curso[300][0] - 5, 300), tuple(curso[397])]  # guías corridas
    eje = c.por_el_centro(c.mascara_de_agua(im), [(int(x), int(y)) for x, y in guias])
    assert np.hypot(*np.diff(eje, axis=0).T).max() < 2.5
    assert LineString(curso).hausdorff_distance(LineString(eje)) < 6


def test_el_camino_por_1936_salva_un_hueco():
    agua = np.zeros((200, 400), bool)
    agua[95:105, :180] = agua[95:105, 210:] = True
    eje = c.por_1936(agua, [(5, 100), (395, 100)])
    assert abs(eje[:, 1] - 100).max() < 4
    assert np.hypot(*np.diff(eje, axis=0).T).max() < 2.5


def test_enlazar_empalma_sin_hueco_y_recorta_el_cauce():
    rio = np.array([(x, 0.0) for x in range(0, 101, 10)])
    entrada = np.array([(-50.0, 20.0), (-10.0, 10.0)])
    unido, ejes = c.enlazar(entrada, {"rio": rio}, ("rio", "principio", (20, 0)))
    assert tuple(unido[-1]) == tuple(ejes["rio"][0]) == (20, 0)
    salida, ejes = c.enlazar(np.array([(120.0, 5.0)]), {"rio": rio}, ("rio", "final", (80, 0)))
    assert tuple(salida[0]) == tuple(ejes["rio"][-1]) == (80, 0)
    _, ejes = c.enlazar(entrada, {"rio": rio}, ("rio", "afluente", (50, 0)))
    assert ejes["rio"] is rio


def test_la_franja_tiene_el_ancho_pedido_en_metros():
    lecho = c.franja([(0, 0), (200, 0)], 6.0, METRO)
    assert abs(lecho.bounds[3] - lecho.bounds[1] - 12) < 1e-6


def test_un_cruce_lleva_su_puente_solo_si_el_plano_lo_dibuja_cerca():
    lechos = {"q": c.franja([(100, 0), (100, 1000)], 6.0, METRO)}
    tramos = [{"tramo": "L1", "puntos": [(0, 100), (200, 100)]}, {"tramo": "L2", "puntos": [(0, 600), (200, 600)]},
              {"tramo": "L3", "puntos": [(0, 700), (50, 700)]}]
    cruces = c.cruces_de_calles(tramos, lechos, [{"id": "p1", "x": 110, "y": 110}], METRO)
    assert [(k["tramo"], k["puente"], k["largo_m"]) for k in cruces] == [("L1", "p1", 6.0), ("L2", None, 6.0)]


def test_los_anillos_van_sin_cerrar_y_con_sus_huecos():
    isla = Polygon([(0, 0), (40, 0), (40, 40), (0, 40)], [[(10, 10), (20, 10), (20, 20), (10, 20)]])
    (contorno, hueco), = c.anillos(isla)
    assert len(contorno) == 4 and len(hueco) == 4


def test_el_agua_de_1936_solo_queda_fuera_de_la_zona_del_plano():
    agua = np.zeros((300, 300), bool)
    agua[100:120, :] = True
    zona = Polygon([(0, 0), (150, 0), (150, 300), (0, 300)])
    cuerpos = c.anillos_de_mascara(agua, [0, 0, 300, 300], zona)
    assert cuerpos and min(x for cuerpo in cuerpos for x, _ in cuerpo[0]) >= 149


def test_la_caja_incluye_los_lechos_que_salen_de_la_zona():
    zona = Polygon([(100, 100), (300, 100), (300, 300), (100, 300)])
    lecho = Polygon([(40, 90), (120, 90), (120, 110), (40, 110)])
    assert c.caja_de(zona, [lecho], 10, 400) == [30, 80, 310, 400]
    assert c.caja_de(zona, [Polygon([(-5, 90), (120, 90), (120, 110)])], 10, 400)[0] == 0
