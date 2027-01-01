"""El escudo de 1836 de la espalda del pedestal (tools/estatua/blason.py y escudo-1836.json): qué lleva, en qué épocas y dónde."""
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
import pytest
from scipy import ndimage

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'estatua'))
import blason as bl  # noqa: E402

PASO = .0005


@lru_cache
def rejilla(paso=PASO):
    """La cara del escudo, como la ve quien está detrás: u a su derecha y z hacia arriba."""
    return np.meshgrid(np.arange(-bl.ANCHO, bl.ANCHO + paso / 2, paso), np.arange(bl.PUNTA, bl.ALTO + paso / 2, paso))


@lru_cache
def figura(nombre):
    return bl.FIGURAS[nombre](*rejilla())


@lru_cache
def pieza(nombre):
    return bl.pieza(nombre)


def caja(h, u, z, sobre=0.0):
    m = h > sobre
    return u[m].min(), u[m].max(), z[m].min(), z[m].max()


def de_frente(v, c, u, z):
    """Hasta dónde sale una malla en cada punto, vista desde atrás de la estatua."""
    a, b, d = (v[np.vstack([c[:, :3], c[:, [0, 2, 3]]])[:, k]] * [-1, 1, 1] for k in range(3))
    sale = np.full(len(u), -np.inf)
    for (au, ay, az), (bu, by, bz), (du, dy, dz) in zip(a, b, d):
        area = (bu - au) * (dz - az) - (du - au) * (bz - az)
        if abs(area) < 1e-12:
            continue
        s, w = ((u - au) * (dz - az) - (du - au) * (z - az)) / area, ((bu - au) * (z - az) - (u - au) * (bz - az)) / area
        m = (s >= -1e-9) & (w >= -1e-9) & (s + w <= 1 + 1e-9)
        sale[m] = np.maximum(sale[m], (ay + s * (by - ay) + w * (dy - ay))[m])
    return sale


def lado(x):
    """De qué lado de quien mira desde atrás cae algo del modelo: +X, el este, es su izquierda."""
    return 'izquierda' if x.min() > 0 else 'derecha' if x.max() < 0 else 'los dos'


# ---- la configuración histórica

def test_el_relieve_es_el_de_1836_con_libertad():
    assert bl.CONFIG['tipo'] == 1836
    assert bl.textos() == ['LIBERTAD', '19 DE ABRIL DE 1810', '5 DE JULIO DE 1811']


def test_no_lleva_lemas_de_otras_leyes():
    for prohibido in ('FEDERACI', 'DIOS', 'EE', 'UU', 'ESTADOS', 'REPÚBLICA', 'REPUBLICA', 'BOLIVARIANA', 'INDEPENDENCIA'):
        assert not any(prohibido in t for t in bl.textos())


def test_hay_una_fila_por_cada_epoca_y_el_relieve_nace_con_la_estatua():
    con = {e['ano']: e['relieve'] for e in bl.CONFIG['epocas']}
    assert con == {1772: None, 1843: None, 1889: 1836, 1911: 1836, 1936: 1836, 1946: 1836}


def test_cada_epoca_separa_el_relieve_de_la_ley_y_dice_con_cuanta_certeza():
    for e in bl.CONFIG['epocas']:
        assert e['base'] and e['ley'] and e['confianza'].split(' ')[0] in ('alta', 'media', 'media-baja')
        assert e['fuentes'] and set(e['fuentes']) <= set(bl.CONFIG['fuentes'])
    assert [e['ano'] for e in bl.CONFIG['epocas'] if e['relieve'] and e['confianza'].startswith('alta')] == [1911]  # el único testimonio


def test_lo_que_no_se_ve_en_el_bronce_va_como_reconstruido():
    prueba = {k: p['prueba'] for k, p in bl.CONFIG['partes'].items()}
    assert set(prueba.values()) == {'documentada', 'observada', 'reconstruida'}
    for parte in ('leyendas de los lados', 'trece espigas', 'armas y pabellones', 'caballo'):
        assert prueba[parte] == 'reconstruida'
    for p in bl.CONFIG['partes'].values():
        assert p['fuentes'] and set(p['fuentes']) <= set(bl.CONFIG['fuentes'])


def test_cada_fuente_se_puede_consultar_salvo_la_foto_privada():
    sin_enlace = [k for k, f in bl.CONFIG['fuentes'].items() if not f.get('url', '').startswith('https://')]
    assert sin_enlace == ['foto-nordeste']


def test_dos_relieves_distintos_no_se_admiten():
    assert bl.relieve_unico(bl.CONFIG) == 1836
    for epocas in ([*bl.CONFIG['epocas'], {'ano': 1950, 'relieve': 1942}], [{'ano': 1911, 'relieve': 1863}], []):
        with pytest.raises(ValueError):
            bl.relieve_unico({**bl.CONFIG, 'epocas': epocas})


# ---- el dibujo de los cuarteles

def test_las_espigas_son_trece_y_se_cuentan_una_por_una():
    u, z = rejilla()
    puntas = [bl.espiga(u, z, k) > 0 for k in range(len(bl.espigas()))]
    assert len(puntas) == bl.CONFIG['espigas'] == 13
    _, cuantas = ndimage.label(np.any(puntas, axis=0))
    assert cuantas == 13  # ninguna toca a la de al lado


def test_la_gavilla_va_a_la_izquierda_de_quien_mira_y_los_trofeos_a_su_derecha():
    assert (bl.CONFIG['mieses'], bl.CONFIG['trofeos']) == ('izquierda', 'derecha')
    u, z = rejilla()
    mieses, trofeos = caja(figura('mieses'), u, z), caja(figura('trofeos'), u, z)
    assert mieses[1] < 0 < trofeos[0]
    for nombre in ('mieses', 'trofeos'):
        assert lado(pieza(nombre)[0][:, 0]) == bl.CONFIG[nombre]


def test_el_caballo_ocupa_el_cuartel_de_abajo_y_corre_hacia_la_derecha_de_quien_mira():
    assert bl.CONFIG['caballo'] == 'derecha'
    u, z = rejilla()
    h = figura('caballo')
    u0, u1, z0, z1 = caja(h, u, z)
    assert u1 - u0 > .12 and z1 - z0 > .085
    del_caballo = (h > 0) & (z > bl.SUELO + .002)
    u0, u1, *_ = caja(del_caballo, u, z)
    a_la_izquierda, a_la_derecha = z[del_caballo & (u < u0 + .01)].mean(), z[del_caballo & (u > u1 - .01)].mean()
    assert a_la_izquierda > .64   # la cola, al aire
    assert a_la_derecha < .63     # la mano levantada


def test_el_suelo_llena_el_pie_del_cuartel_sin_salirse_de_el():
    u, z = rejilla()
    suelo = bl.terreno(u, z) > 0
    assert bl.orilla(u[suelo], z[suelo]).min() > bl.MARCO
    assert z[suelo].max() < bl.SUELO + .0015
    assert z[suelo].min() < .590   # baja hasta la punta del cuartel


def test_ninguna_figura_pisa_el_marco_ni_las_divisiones():
    u, z = rejilla()
    for nombre, arriba in (('mieses', True), ('trofeos', True), ('caballo', False)):
        m = figura(nombre) > 0
        assert bl.orilla(u[m], z[m]).min() > bl.MARCO, nombre
        al_arco = z[m] - bl.arco(u[m])
        assert (al_arco.min() > bl.NERVIO) if arriba else (al_arco.max() < -bl.NERVIO), nombre
        if arriba:
            assert np.abs(u[m]).min() > bl.NERVIO, nombre


# ---- la chapa, medida en las fotos 2 y 102

def test_el_contorno_ocupa_el_mismo_lugar_que_antes():
    v, _ = pieza('chapa')
    assert np.abs(v[:, 0]).max() == pytest.approx(.108, abs=.0005)
    assert (v[:, 2].min(), v[:, 2].max()) == (pytest.approx(.5515, abs=.002), pytest.approx(.829, abs=.0005))


def test_la_cara_es_convexa_como_el_tambor():
    assert bl.cara(0) - bl.cara(bl.ANCHO) == pytest.approx(.0197, abs=.0005)
    assert bl.cara(bl.ANCHO) == bl.cara(-bl.ANCHO) == pytest.approx(.770, abs=.0005)


def test_los_cuarteles_van_hundidos_y_la_punta_de_abajo_sale():
    marco, arriba, abajo, punta = (float(bl.chapa(np.array([u]), np.array([z]))[0]) for u, z in ((.1, .76), (.05, .80), (.05, .67), (0, .553)))
    assert arriba < abajo < marco - .002
    assert punta > .006


def test_el_marco_da_toda_la_vuelta_con_el_mismo_ancho():
    """Una línea de la malla sigue el contorno a MARCO de distancia, también por el pie: el filo sale entero."""
    v, _ = pieza('chapa')
    u, z = -v[:, 0], v[:, 2]
    en_el_filo = np.abs(bl.orilla(u, z) - bl.MARCO) < .0004
    for a, b in ((-.05, -.02), (.02, .05)):   # a cada lado de la punta
        assert (en_el_filo & (z < .62) & (u > a) & (u < b)).any()
    assert (en_el_filo & (np.abs(u) < 1e-9) & (z < .60)).any()   # y en el eje, donde se encuentran


def test_la_chapa_sale_con_pocos_triangulos():
    _, c = pieza('chapa')
    assert 2 * len(c) < 1250


def test_la_chapa_es_delgada_y_lo_que_la_une_al_tambor_queda_detras_de_ella():
    v, _ = pieza('chapa')
    u, y, z = -v[:, 0], v[:, 1], v[:, 2]
    atras = y < bl.cara(u) - .0135
    assert np.abs(u[y < .745]).max() < bl.ANCHO - .015   # por los lados no asoma
    assert z[y < .745].max() < bl.ALTO - .010 and z[y < .745].min() > bl.PUNTA + .010
    assert (y[atras].min(), atras.sum() > 0) == (pytest.approx(bl.DORSO), True)


@pytest.mark.parametrize('nombre', ['mieses', 'trofeos', 'caballo'])
def test_las_figuras_nacen_debajo_de_la_chapa_sin_dejar_rendija(nombre):
    v, c = pieza(nombre)
    u = -v[:, 0]
    lados = np.sort(np.stack([c, np.roll(c, -1, 1)], -1).reshape(-1, 2), 1)
    unicos, veces = np.unique(lados, axis=0, return_counts=True)
    borde = np.unique(unicos[veces == 1])
    assert (v[borde, 1] < de_frente(*pieza('chapa'), u[borde], v[borde, 2])).all()   # de la malla, no de la fórmula: se aparta de ella
    assert (v[:, 1] - bl.cara(u) - bl.chapa(u, v[:, 2])).max() > .004


@pytest.mark.parametrize('nombre', ['chapa', 'mieses', 'trofeos', 'caballo'])
def test_las_caras_miran_hacia_afuera(nombre):
    v, c = pieza(nombre)
    a, b = v[c[:, 1]] - v[c[:, 0]], v[c[:, 3]] - v[c[:, 0]]
    n = np.cross(a, b)
    assert np.median(n[:, 1]) > 0
    lados = [tuple(p) for p in np.stack([c, np.roll(c, -1, 1)], -1).reshape(-1, 2).tolist()]
    assert len(set(lados)) == len(lados)   # y cada una, hacia donde mira su vecina


def test_cada_imagen_consultada_dice_que_derechos_declara():
    imagenes = {'ker-porter-1836', 'loza-boulton', 'fernandez-1840', 'foto-nordeste', 'foto-oeste', 'bain'}
    assert {k for k, f in bl.CONFIG['fuentes'].items() if f.get('derechos')} == imagenes
