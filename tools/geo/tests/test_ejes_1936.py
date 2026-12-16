"""El eje de 1936 de cada tramo: dónde corre la calle del plano respecto del eje de hoy (#269)."""
import json

import numpy as np
import pytest
from shapely.geometry import LineString, Point

import ejes_1936 as ej

METRO = 0.5


def perfil(libre_desde_m, libre_hasta_m, alcance_m=ej.ALCANCE_M):
    """Un perfil perpendicular al eje (posición 0 = el eje): lleno salvo entre las dos posiciones."""
    posiciones = np.arange(-alcance_m, alcance_m + METRO / 2, METRO)
    return ~((posiciones >= libre_desde_m) & (posiciones <= libre_hasta_m))


def plano_con_calle(centro_y_px, ancho_m, forma=(400, 600)):
    """Un plano lleno de casas con una calle horizontal libre de `ancho_m`, centrada en la fila `centro_y_px`."""
    lleno = np.ones(forma, bool)
    medio = ancho_m / METRO / 2
    lleno[int(round(centro_y_px - medio)):int(round(centro_y_px + medio)), :] = False
    return lleno


# --- la calle libre de un perfil ----------------------------------------------------------------------------

def test_calle_centrada_en_el_eje():
    centro, ancho = ej.tramo_libre(perfil(-4, 4), METRO)
    assert centro == pytest.approx(0, abs=METRO)
    assert ancho == pytest.approx(8.5, abs=METRO)


def test_eje_sobre_las_casas_de_un_lado_encuentra_la_calle_de_al_lado():
    # el eje de hoy pasa 2 m dentro de la fachada norte: la calle del plano está entre 2 y 10 m
    centro, ancho = ej.tramo_libre(perfil(2, 10), METRO)
    assert centro == pytest.approx(6, abs=METRO)
    assert ancho == pytest.approx(8.5, abs=METRO)


def test_un_hueco_entre_casas_no_es_la_calle():
    lleno = perfil(-1, 1)          # 2 m entre dos casas, sobre el eje
    lleno &= perfil(5, 13)         # la calle, 5 m más allá
    centro, _ = ej.tramo_libre(lleno, METRO)
    assert centro == pytest.approx(9, abs=METRO)


def test_la_calle_lejos_del_eje_no_cuenta():
    assert ej.tramo_libre(perfil(8, 16), METRO) is None


def test_sin_fachada_de_un_lado_no_se_mide():
    # una plaza o un solar: lo libre llega al borde del perfil
    assert ej.tramo_libre(perfil(-4, ej.ALCANCE_M + 1), METRO) is None


# --- un tramo contra el plano -------------------------------------------------------------------------------

def test_mide_el_desvio_con_el_signo_de_la_normal():
    lleno = plano_con_calle(centro_y_px=200, ancho_m=10)
    # eje de izquierda a derecha, 4 m al norte (y menor) del centro de la calle: la normal (-ty, tx) = (0, 1) apunta al sur
    medida = ej.medir_tramo([[100, 192], [500, 192]], lleno, METRO)
    assert medida['desvio_m'] == pytest.approx(4, abs=METRO)
    assert medida['ancho_m'] == pytest.approx(10, abs=1)
    assert medida['dispersion_m'] <= METRO
    assert ej.es_fiable(medida)


def test_el_tramo_que_da_a_una_plaza_no_se_mide():
    lleno = plano_con_calle(centro_y_px=200, ancho_m=10)
    lleno[:200, :] = False         # al norte no hay fachada
    assert ej.medir_tramo([[100, 200], [500, 200]], lleno, METRO) is None


def test_un_desvio_chico_no_se_corrige():
    lleno = plano_con_calle(centro_y_px=200, ancho_m=10)
    medida = ej.medir_tramo([[100, 199], [500, 199]], lleno, METRO)
    assert not ej.es_fiable(medida)


# --- la red centrada ----------------------------------------------------------------------------------------

def red_en_cruz():
    """Una calle este-oeste partida en dos tramos por una norte-sur, que también son dos."""
    return [
        {'linea': [[0, 100], [50, 100], [100, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 100], [200, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 0], [100, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 100], [100, 200]], 'en1936': True, 'nueva': False},
    ]


def test_centrar_mueve_el_tramo_y_su_nudo_sigue_en_la_calle_que_cruza():
    tramos = red_en_cruz()
    desvios = {0: 4.0, 1: 4.0}     # la calle este-oeste del plano corre 4 m (8 px) al sur del eje de hoy
    salida = ej.centrar(tramos, desvios, METRO)
    assert salida[0]['linea'][1] == pytest.approx([50, 108])
    # el nudo del cruce baja por la norte-sur, que no se movió
    assert salida[0]['linea'][-1] == pytest.approx([100, 108])
    assert salida[1]['linea'][0] == pytest.approx([100, 108])
    assert salida[2]['linea'][-1] == pytest.approx([100, 108])
    assert salida[3]['linea'][0] == pytest.approx([100, 108])
    # las puntas sueltas se corren con su tramo; la norte-sur no se mueve en sus puntas libres
    assert salida[0]['linea'][0] == pytest.approx([0, 108])
    assert salida[2]['linea'][0] == pytest.approx([100, 0])
    assert salida[0]['desvio1936_m'] == 4.0
    assert 'desvio1936_m' not in salida[2]


def test_centrar_no_toca_la_entrada_ni_los_tramos_verificados():
    tramos = red_en_cruz()
    tramos[1] = {**tramos[1], 'verificada': 'recuperado-x'}
    copia = [dict(t, linea=[list(p) for p in t['linea']]) for t in tramos]
    salida = ej.centrar(tramos, {0: 4.0, 1: 4.0}, METRO)
    assert tramos == copia
    assert salida[1]['linea'][-1] == [200, 100]


def test_centrar_conserva_las_caras_de_la_red():
    from caras import caras_de
    tramos = [
        {'linea': [[0, 0], [100, 0]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 0], [100, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 100], [0, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[0, 100], [0, 0]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 0], [200, 0]], 'en1936': True, 'nueva': False},
        {'linea': [[200, 0], [200, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[200, 100], [100, 100]], 'en1936': True, 'nueva': False},
    ]
    salida = ej.centrar(tramos, {1: 3.0}, METRO)
    assert len(caras_de([t['linea'] for t in salida])) == len(caras_de([t['linea'] for t in tramos])) == 2


def test_un_desvio_sin_solucion_estable_no_dispara_el_nudo():
    # dos tramos casi paralelos que se juntan, cada uno con su desvío: el cruce de las paralelas se iría lejos
    tramos = [
        {'linea': [[0, 100], [100, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 100], [200, 100.5]], 'en1936': True, 'nueva': False},
    ]
    salida = ej.centrar(tramos, {0: 2.0, 1: 4.0}, METRO)
    nudo = np.array(salida[0]['linea'][-1])
    assert np.linalg.norm(nudo - [100, 100]) <= 8 / METRO + 1e-6
    assert salida[1]['linea'][0] == salida[0]['linea'][-1]


def test_las_dos_calzadas_de_hoy_que_se_cruzarian_quedan_como_estaban():
    # una avenida de hoy con dos calzadas (dos ejes a 3–8 m) sobre una sola calle de 1936: centradas se cruzan
    tramos = [
        {'linea': [[0, 100], [100, 100], [200, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[0, 116], [100, 110], [200, 116]], 'en1936': True, 'nueva': False},
        {'linea': [[0, 300], [200, 300]], 'en1936': True, 'nueva': False},
    ]
    salida, descartados = ej.centrar_sin_cruces(tramos, {0: 5.0, 1: -1.0, 2: 2.0}, METRO)
    assert descartados == [0, 1]
    assert salida[0]['linea'] == tramos[0]['linea'] and salida[1]['linea'] == tramos[1]['linea']
    assert salida[2]['linea'][0] == pytest.approx([0, 304])
    assert ej.cruces_sin_nudo(salida) == []


# --- lo que la reserva de calzada borra -------------------------------------------------------------------

def test_la_reserva_del_eje_corrido_borra_casas_y_la_del_centrado_no():
    lleno = plano_con_calle(centro_y_px=200, ancho_m=10)
    corrido = ej.casas_en_reserva([[[0, 192], [600, 192]]], lleno, METRO)
    centrado = ej.casas_en_reserva([[[0, 200], [600, 200]]], lleno, METRO)
    assert centrado == 0
    # 600 px de largo (300 m) por unos 2,5 m de casas dentro de la banda de ±3,5 m
    assert corrido == pytest.approx(300 * 2.5, rel=0.25)


# --- de dónde sale el ancho de más (los nueve tramos) ------------------------------------------------------

def test_bordes_a_cada_lado_del_eje():
    posiciones = np.arange(-10, 10.01, 0.5)
    dentro = (posiciones <= -3) | (posiciones >= 6)
    assert ej.bordes(posiciones, dentro) == (6, 3)


def test_bordes_sin_nada_de_un_lado():
    posiciones = np.arange(-10, 10.01, 0.5)
    mas, menos = ej.bordes(posiciones, posiciones >= 6)
    assert mas == 6 and np.isnan(menos)


def test_descomponer_reparte_el_exceso():
    fila = ej.descomponer({'plano': (6, 3), 'casas': (6, 5), 'manzanas': (12, 5)})
    assert fila == {'plano_m': 9, 'casas_m': 11, 'manzanas_m': 17, 'exceso_m': 8, 'por_reserva_m': 2, 'por_manzana_m': 6}


def test_medir_exceso_separa_la_reserva_de_la_manzana():
    # calle de 10 m centrada en y=200; las casas del vectorizado llegan a la fachada sur y quedan 2 m atrás al norte;
    # la manzana norte del sitio queda 4 m más atrás que sus casas
    lleno = plano_con_calle(centro_y_px=200, ancho_m=10)
    tramos = [{'linea': [[0, 200], [600, 200]], 'en1936': True, 'nueva': False}]
    techo_n, techo_s = [[100, 120], [500, 120], [500, 186], [100, 186]], [[100, 210], [500, 210], [500, 280], [100, 280]]
    ciudad = {'vertices': [c for p in techo_n + techo_s for c in p], 'techos': [[0, 4], [4, 4]]}
    informe = {'manzanas': [{'poligono': [[50, 100], [550, 100], [550, 178], [50, 178]]},
                            {'poligono': [[50, 210], [550, 210], [550, 300], [50, 300]]}]}
    medida = ej.medir_exceso(tramos, lleno, ciudad, {1936: informe}, (300, 200), METRO)
    fila = medida['1936']
    assert fila['plano_m'] == pytest.approx(10, abs=0.5)
    assert fila['por_reserva_m'] == pytest.approx(2, abs=0.5)
    assert fila['por_manzana_m'] == pytest.approx(4, abs=0.5)


def test_la_linea_de_comandos_escribe_el_informe(tmp_path):
    import cv2
    clases = np.full((400, 600), 3, np.uint8)
    clases[190:210, :] = 1                      # una calle de 10 m centrada en y=200
    cv2.imwrite(str(tmp_path / 'clases.png'), clases)
    tramos = [{'linea': [[0, 192], [600, 192]], 'en1936': True, 'nueva': False},
              {'linea': [[0, 60], [600, 60]], 'en1936': False, 'nueva': False}]
    (tmp_path / 'tramos.json').write_text(json.dumps({'tramos': tramos}))
    salida = tmp_path / 'informe' / 'ejes.json'
    ej.main([str(tmp_path / 'clases.png'), str(tmp_path / 'tramos.json'), str(salida)])
    informe = json.loads(salida.read_text())
    assert informe['resumen']['fiables'] == 1
    assert informe['tramos'][0]['desvio_m'] == pytest.approx(4, abs=0.5) and informe['tramos'][0]['corrido']
    reserva = informe['reserva']['casas_del_plano_borradas_m2']
    assert reserva['ejes_centrados'] < reserva['red_de_hoy']


def test_el_nudo_de_un_tramo_verificado_no_se_mueve():
    # (hallazgo de Codex en #536) el tramo verificado es geometría documentada: su nudo no lo mueve el vecino corrido
    tramos = [
        {'linea': [[0, 100], [100, 100]], 'en1936': True, 'nueva': False, 'verificada': 'recuperado-x'},
        {'linea': [[100, 100], [200, 100]], 'en1936': True, 'nueva': False},
    ]
    salida = ej.centrar(tramos, {1: 4.0}, METRO)
    assert salida[0]['linea'] == tramos[0]['linea']
    assert salida[1]['linea'][0] == [100, 100]
    assert salida[1]['linea'][-1] == pytest.approx([200, 108])


def test_la_reserva_no_cuenta_los_edificios_publicos():
    # (hallazgo de Codex en #536) vectorizar.py arma los techos públicos antes de abrir la reserva: no se borran
    clases = np.full((100, 200), 3, np.uint8)
    clases[40:60, :] = 1
    clases[30:40, :100] = 4                     # un edificio público pegado a la calle, del lado norte
    borrable = ej.borrable_de(clases)
    eje = [[[0, 42], [200, 42]]]                # 4 m al norte del centro: la banda entra 1,5 m al norte
    con_publico = ej.casas_en_reserva(eje, borrable, METRO)
    solo_casas = ej.casas_en_reserva(eje, ej.borrable_de(np.where(clases == 4, 3, clases)), METRO)
    assert 0 < con_publico < solo_casas
    assert con_publico == pytest.approx(solo_casas / 2, rel=0.1)


def test_una_punta_sobre_el_medio_de_otro_tramo_es_un_cruce_sin_nudo():
    # (hallazgo de Codex en #536) la punta corrida que cae en el interior de otro tramo deja una T sin anudar
    tramos = [
        {'linea': [[0, 8], [100, 8]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 4], [100, 100]], 'en1936': True, 'nueva': False},
    ]
    assert ej.cruces_sin_nudo(tramos) == [(0, 1)]


def test_dos_tramos_que_comparten_la_punta_no_son_un_cruce():
    tramos = [
        {'linea': [[0, 0], [100, 0]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 0], [100, 100]], 'en1936': True, 'nueva': False},
    ]
    assert ej.cruces_sin_nudo(tramos) == []


def test_el_corrido_cuyo_nudo_hace_cruzar_a_un_vecino_vuelve_a_su_eje():
    # (hallazgo de Codex y CodeRabbit en #536) el nudo movido alarga un tramo sin corregir hasta cortar a otro
    tramos = [
        {'linea': [[0, 100], [100, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[100, 100], [100, 200]], 'en1936': True, 'nueva': False},
        {'linea': [[90, 96], [110, 96]], 'en1936': True, 'nueva': False},
    ]
    salida, descartados = ej.centrar_sin_cruces(tramos, {0: -4.0}, METRO)
    assert descartados == [0]
    assert [t['linea'] for t in salida] == [t['linea'] for t in tramos]
    assert ej.cruces_sin_nudo(salida) == []


def test_la_red_que_devuelve_no_tiene_cruces_nuevos_aunque_haga_falta_mas_de_cinco_vueltas():
    # (hallazgo de CodeRabbit en #536) una cadena de corridos en que cada vuelta descarta uno solo
    tramos = [{'linea': [[180 * i, 100 + 8 * i], [180 * i + 200, 100 + 8 * i]], 'en1936': True, 'nueva': False}
              for i in range(7)]
    salida, descartados = ej.centrar_sin_cruces(tramos, {i: -4.0 for i in range(1, 7)}, METRO)
    assert ej.cruces_sin_nudo(salida) == []
    assert descartados == [1, 2, 3, 4, 5, 6]


def test_el_informe_escribe_null_donde_no_hay_medida():
    # (hallazgo de CodeRabbit en #536) NaN no es JSON
    texto = ej._json_compacto({'a': float('nan'), 'b': [{'c': float('nan'), 'd': [1.5, float('nan')]}]})
    assert json.loads(texto) == {'a': None, 'b': [{'c': None, 'd': [1.5, None]}]}


def test_los_techos_de_antes_no_son_fachada_de_1936():
    # (hallazgo de Codex en #536) los techos `antes` mueren al abrirse su calle y los que ceden, al nacer el público
    cuadrado = lambda x: [x, 0, x + 10, 0, x + 10, 10, x, 10]
    ciudad = {'vertices': cuadrado(0) + cuadrado(20) + cuadrado(40),
              'techos': [[0, 4], [4, 4], [8, 4]], 'antes': [0, 1, 0], 'cede': [-1, -1, 0]}
    techos = ej._poligonos_de_techos(ciudad, (20, 5), 100)
    assert [round(t.bounds[0]) for t in techos] == [0]


def test_dos_puntas_que_corridas_caen_en_el_mismo_punto_no_cierran_una_cara_nueva():
    # (hallazgo de la revisión de #542) una cadena con calles en cada vértice: la primera punta suelta va a
    # (400, 200) y la última a (400, 220); corridas +5 m y −5 m caerían las dos en (400, 210) y cerrarían una cara
    from caras import caras_de
    tramos = [
        {'linea': [[400, 200], [600, 200]], 'en1936': True, 'nueva': False},
        {'linea': [[600, 200], [600, 400]], 'en1936': True, 'nueva': False},
        {'linea': [[600, 400], [200, 400]], 'en1936': True, 'nueva': False},
        {'linea': [[200, 400], [200, 220]], 'en1936': True, 'nueva': False},
        {'linea': [[200, 220], [400, 220]], 'en1936': True, 'nueva': False},
        {'linea': [[600, 200], [650, 150]], 'en1936': True, 'nueva': False},
        {'linea': [[600, 400], [650, 450]], 'en1936': True, 'nueva': False},
        {'linea': [[200, 400], [150, 450]], 'en1936': True, 'nueva': False},
        {'linea': [[200, 220], [150, 170]], 'en1936': True, 'nueva': False},
    ]
    assert ej.centrar(tramos, {0: 5.0, 4: -5.0}, METRO)[0]['linea'][0] == pytest.approx([400, 210])
    salida, descartados = ej.centrar_sin_cruces(tramos, {0: 5.0, 4: -5.0}, METRO)
    assert descartados
    assert len(caras_de([t['linea'] for t in salida])) == len(caras_de([t['linea'] for t in tramos])) == 0


# --- el nudo de un tramo demasiado corto para medirse (#269, Candilito) ---------------------------------------

def red_de_candilito():
    """Una calle norte-sur (eje de hoy en x 310) que cruza una este-oeste (y 100); al norte del cruce sigue solo un
    cabo de 15 m, demasiado corto para medirlo. Es la forma del nudo de arriba de la calle del oeste de la plaza de la
    Candelaria en 1936."""
    return [
        {'linea': [[0, 100], [310, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[310, 100], [600, 100]], 'en1936': True, 'nueva': False},
        {'linea': [[310, 100], [310, 400]], 'en1936': True, 'nueva': False},
        {'linea': [[310, 100], [310, 70]], 'en1936': True, 'nueva': False},
    ]


def test_el_tramo_corto_no_se_deja_medir():
    lleno = np.ones((400, 600), bool)
    lleno[:, 296:308] = False
    assert ej.es_corto([[310, 100], [310, 70]], METRO)
    assert not ej.es_corto([[310, 100], [310, 400]], METRO)
    assert ej.medir_tramo([[310, 100], [310, 70]], lleno, METRO) is None


def test_el_tramo_sin_voto_no_frena_el_nudo():
    # sin voto, el cabo no tira del nudo hacia su eje de hoy: el nudo baja entero por la este-oeste, sin quiebre
    tramos = red_de_candilito()
    salida = ej.centrar(tramos, {2: 4.0}, METRO, sin_voto={3})
    nudo = salida[2]['linea'][0]
    assert nudo == pytest.approx([302, 100])
    assert salida[0]['linea'][-1] == salida[1]['linea'][0] == salida[3]['linea'][0] == nudo
    # el cabo sigue anudado y su punta suelta queda donde estaba
    assert salida[3]['linea'][-1] == [310, 70]


def test_el_tramo_que_vota_sigue_frenando_el_nudo():
    # con voto (un tramo medido que no se corre: su desvío es cero), el nudo queda entre los dos, como antes
    salida = ej.centrar(red_de_candilito(), {2: 4.0}, METRO)
    assert salida[2]['linea'][0][0] == pytest.approx(306)


def test_ejes_de_1936_no_deja_quiebre_en_el_nudo_del_tramo_corto():
    # el plano: la este-oeste centrada en y 100 y la norte-sur 4 m (8 px) al oeste del eje de hoy, de x 296 a 308
    clases = np.full((400, 600), 3, np.uint8)
    clases[90:111, :] = 1
    clases[:, 296:309] = 1
    salida = ej.ejes_de_1936(red_de_candilito(), clases, METRO)
    assert salida[2]['desvio1936_m'] == pytest.approx(4.0, abs=0.5)   # al oeste: la normal de un tramo que baja
    nudo, siguiente = np.array(salida[2]['linea'][0]), np.array(salida[2]['linea'][1])
    # el nudo cae en el eje corrido del tramo: el primer lado sigue vertical (antes, el nudo se corría la mitad)
    assert nudo[0] == pytest.approx(siguiente[0], abs=0.5)
    assert nudo[1] == pytest.approx(100, abs=0.5)
    assert salida[3]['linea'][0] == pytest.approx(list(nudo))


def test_el_tramo_sin_voto_lleva_sus_vertices_con_los_nudos():
    # sin medida no se sabe dónde corre el cabo: sus vértices siguen a sus puntas, no se quedan en el eje de hoy
    tramos = red_de_candilito()
    tramos[3] = {**tramos[3], 'linea': [[310, 100], [312, 85], [310, 70]]}
    salida = ej.centrar(tramos, {2: 4.0}, METRO, sin_voto={3})
    # la punta de abajo se corre 8 px al oeste, la de arriba no: el vértice del medio, la mitad
    assert np.asarray(salida[3]['linea']) == pytest.approx(np.array([[302, 100], [308, 85], [310, 70]]), abs=0.11)


def test_el_tramo_sin_voto_que_se_cruza_a_si_mismo_hace_volver_al_que_lo_mueve():
    # (CodeRabbit en #775) sin el voto del cabo, el nudo baja 4 px y el cabo, que sigue sus puntas, se cruza a sí mismo
    # (su primer lado con el último): la red deja de estar anudada. El corrido que mueve el nudo vuelve a su eje
    tramos = [{'linea': [[0, 0], [0, -10], [2, -2], [3, -8]], 'en1936': True},
              {'linea': [[0, 0], [0, 100]], 'en1936': True},
              {'linea': [[0, 0], [-100, 0]], 'en1936': False}]
    salida, descartados = ej.centrar_sin_cruces(tramos, {1: -2.}, .5, frozenset({0}))
    assert LineString(salida[0]['linea']).is_simple
    assert descartados == [1]
