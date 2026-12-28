"""El generador de las guacamayas (tools/guacamayas): las medidas del ave, sus mallas, el reparto de la textura y lo que lee el sitio."""
import gzip
import json
import struct
import sys
from pathlib import Path

import cv2
import numpy as np
import pytest

RAIZ = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ / 'tools' / 'guacamayas'))

import atlas  # noqa: E402
import exportar  # noqa: E402
import generar  # noqa: E402
import plumaje  # noqa: E402
import posada  # noqa: E402
import texturas  # noqa: E402
import vuelo  # noqa: E402
from especies import ESPECIES, ORDEN  # noqa: E402

SITIO = RAIZ / 'src' / 'guacamayas'
MALLAS = [(vuelo, 0, 6200), (vuelo, 1, 850), (posada, 0, 3800), (posada, 1, 700)]


@pytest.fixture(scope='module')
def mallas():
    return {(m.__name__, nivel): m.armar(nivel).junta() for m, nivel, _ in MALLAS}


@pytest.mark.parametrize('modulo, nivel, tope', MALLAS)
def test_cada_malla_es_valida_y_cabe_en_su_presupuesto(mallas, modulo, nivel, tope):
    j = mallas[(modulo.__name__, nivel)]
    assert len(j['caras']) <= tope
    assert j['caras'].min() == 0 and j['caras'].max() == len(j['pos']) - 1
    assert all(np.isfinite(j[k]).all() for k in ('pos', 'nor', 'uv', 'peso', 'dobla'))
    assert np.allclose(np.linalg.norm(j['nor'], axis=1), 1, atol=1e-3)
    assert ((j['uv'] >= 0) & (j['uv'] <= 1)).all() and ((j['peso'] >= 0) & (j['peso'] <= 1)).all()


@pytest.mark.parametrize('modulo, nivel', [(m, n) for m, n, _ in MALLAS])
def test_cada_cara_mira_hacia_donde_dicen_las_normales_de_sus_vertices(mallas, modulo, nivel):
    """Una normal volteada se ve como una mancha oscura al sol. De lejos la malla es más gruesa, y en la punta del pico se aparta más."""
    j = mallas[(modulo.__name__, nivel)]
    v = j['pos'][j['caras']]
    n = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0])
    area = np.linalg.norm(n, axis=1)
    cos = np.einsum('ij,ikj->ik', n, j['nor'][j['caras']]) / np.maximum(area, 1e-12)[:, None]
    assert cos[area > 1e-9].min() > (0 if nivel == 0 else -0.35)


@pytest.mark.parametrize('nivel', [0, 1])
def test_en_vuelo_mide_lo_que_una_guacamaya_azul_y_amarilla(mallas, nivel):
    """Animal Diversity Web: 81–91,5 cm de largo y 104–114 cm de envergadura."""
    p = mallas[('vuelo', nivel)]['pos']
    assert 0.81 <= np.ptp(p[:, 2]) <= 0.915
    assert 1.04 <= np.ptp(p[:, 0]) <= 1.14


def test_las_dos_alas_son_iguales(mallas):
    p = mallas[('vuelo', 0)]['pos']
    izquierda, derecha = p[p[:, 0] > 0.12], p[p[:, 0] < -0.12] * [-1, 1, 1]
    orden = lambda q: q[np.lexsort(np.round(q, 5).T)]
    assert len(izquierda) == len(derecha)
    assert np.allclose(orden(izquierda), orden(derecha), atol=1e-6)


def test_posada_agarra_en_el_origen_con_la_cola_colgando_por_detras(mallas):
    p = mallas[('posada', 0)]['pos']
    cerca = p[np.abs(p[:, 1]) < 0.03]
    assert len(cerca) > 50 and np.abs(cerca[:, 0]).max() < 0.09
    assert p[:, 1].max() > 0.2 and p[:, 1].min() < -0.3
    assert p[p[:, 1] < -0.2][:, 2].max() < 0


def test_los_huesos_forman_un_arbol_y_ninguno_queda_sin_usar(mallas):
    filas = exportar.esqueleto()
    assert [f[0] for f in filas] == list(vuelo.HUESOS)
    assert filas[0][1] == -1 and all(-1 < padre < i for i, (_, padre, _, _) in enumerate(filas) if i)
    j = mallas[('vuelo', 0)]
    assert set(np.unique(np.concatenate([j['ha'], j['hb']]))) == set(range(len(filas)))
    pivotes = {n: p for n, _, p, _ in filas}
    for n, p in pivotes.items():
        if n.endswith('_i'):
            assert np.allclose(pivotes[n[:-2] + '_d'], p * [-1, 1, 1])


def test_las_zonas_de_la_textura_no_se_pisan_y_el_enves_esta_a_distancia_fija():
    ocupado = np.zeros((atlas.LADO, atlas.LADO), int)
    for x, y, w, h in atlas.REGIONES.values():
        assert x >= 0 and y >= 0 and x + w <= atlas.LADO and y + h <= atlas.LADO
        ocupado[y:y + h, x:x + w] += 1
    assert ocupado.max() == 1
    for t in atlas.TIPOS:
        haz, enves = atlas.REGIONES[t], atlas.REGIONES[t + '_enves']
        assert (enves[0], enves[1] - haz[1], enves[2:]) == (haz[0], atlas.ENVES, haz[2:])


def test_uv_en_y_rejilla_de_son_inversas():
    u, v = atlas.rejilla_de('cabeza')
    x, y, w, h = atlas.REGIONES['cabeza']
    uv = atlas.uv_en('cabeza', u, v) * atlas.LADO
    assert np.allclose(uv[0, 0], [x + 0.5, y + 0.5]) and np.allclose(uv[-1, -1], [x + w - 0.5, y + h - 0.5])


def test_lo_que_no_se_pinta_toma_el_color_de_lo_pintado_mas_cercano():
    """Si no, los niveles chicos de la textura mezclan un gris de relleno en el borde de las plumas."""
    x, y, w, h = atlas.REGIONES['ojo']
    partes = {'ojo': (np.ones((h, w)), lambda e: np.array([0.9, 0.1, 0.2])), 'pata': (np.ones(atlas.REGIONES['pata'][3:1:-1]), lambda e: np.array([0.1, 0.8, 0.3]))}
    _, colores = texturas.componer(partes)
    for e in ORDEN:
        assert np.allclose(colores[e][y + h + 20, x + 5], [0.9, 0.1, 0.2])
        assert np.allclose(colores[e][y + h + 20, x + w + 40], [0.1, 0.8, 0.3])


def test_las_rojas_tienen_el_pico_claro_con_la_punta_oscura():
    _, color = plumaje.pintar_pico('pico_arriba', plumaje.nuevo_azar())
    U, _ = atlas.rejilla_de('pico_arriba')
    luz = lambda e, zona: color(e)[zona].mean()
    for e in ('chloropterus', 'macao'):
        assert luz(e, (U > 0.2) & (U < 0.55)) > 0.72
        assert luz(e, U > 0.9) < 0.36
    for e in ('ararauna', 'severus'):
        assert luz(e, U > 0) < 0.2


def test_las_especies_difieren_en_lo_que_las_distingue():
    zona = lambda e, z: np.array(ESPECIES[e][z], float)
    assert zona('ararauna', 'pecho')[1] > 150 and zona('ararauna', 'lomo')[2] > zona('ararauna', 'lomo')[0] * 2  # pecho amarillo, lomo azul
    r, g, _ = zona('macao', 'medianas')
    assert r > 200 and g > 150  # la franja amarilla del ala de la bandera
    r, g, b = zona('chloropterus', 'medianas')
    assert g > r and g > b  # y la verde de la roja y verde
    assert 0.5 < ESPECIES['severus']['escala'] < 0.62  # la maracaná: 45–50 cm contra 81–91


def leer_pak(crudo):
    """Lo mismo que hace src/pak.js."""
    d = gzip.decompress(crudo)
    n = struct.unpack('<I', d[:4])[0]
    desde, partes = 4 + n, {}
    for p in json.loads(d[4:4 + n])['partes']:
        partes[p['nombre']] = np.frombuffer(d, np.uint8, p['bytes'], desde).reshape(p['registro'], -1).T.tobytes()
        desde += p['bytes']
    return partes


def test_el_paquete_va_y_vuelve_y_siempre_es_el_mismo(mallas):
    crudo = exportar.empacar_mallas()
    assert crudo == exportar.empacar_mallas()
    partes = leer_pak(crudo)
    pos = np.frombuffer(partes['vuelo0Pos'], '<i2').reshape(-1, 4)
    assert np.allclose(pos[:, :3] * exportar.PASO_POS, mallas[('vuelo', 0)]['pos'], atol=exportar.PASO_POS)
    assert np.array_equal(np.frombuffer(partes['posada1Ind'], '<u2').reshape(-1, 3), mallas[('posada', 1)]['caras'])


def test_los_archivos_del_sitio_son_los_que_salen_del_generador():
    nuevo, guardado = leer_pak(exportar.empacar_mallas()), leer_pak((SITIO / 'guacamaya.pak').read_bytes())
    assert list(nuevo) == list(guardado)
    for nombre, datos in nuevo.items():
        parte = nombre[-3:].lstrip('01')
        tipo, columnas = {'Pos': ('<i2', 4), 'Nor': (np.int8, 4), 'Uv': ('<u2', 2), 'Hue': (np.uint8, 4), 'Ind': ('<u2', 3)}[parte]
        a, b = (np.frombuffer(x, tipo).astype(int).reshape(-1, columnas) for x in (datos, guardado[nombre]))
        assert a.shape == b.shape, nombre
        # lo que sale de una cuenta puede redondear distinto en otra CPU; los huesos, el material y los índices, no
        holgura = {'Pos': [1, 1, 1, 1], 'Nor': [1, 1, 1, 0], 'Uv': [1, 1], 'Hue': [0, 0, 1, 0], 'Ind': [0, 0, 0]}[parte]
        assert (np.abs(a - b).max(0) <= holgura).all(), nombre
    assert (SITIO / 'esqueleto-datos.js').read_text(encoding='utf8') == exportar.modulo_js()


def por_cuadros(img, lado=16):
    """El promedio de cada cuadro de `lado` × `lado` px."""
    alto, ancho = (n // lado for n in img.shape[:2])
    return img[:alto * lado, :ancho * lado].reshape(alto, lado, ancho, lado, -1).mean((1, 3))


@pytest.fixture(scope='module')
def pintadas():
    return texturas.archivos(plumaje.pintar_todo())


@pytest.mark.parametrize('nombre', ['detalle.webp', 'colores.webp'])
def test_las_texturas_del_sitio_son_las_que_se_pintan(pintadas, nombre):
    """Van comprimidas con pérdida: se compara con lo pintado, comprimido igual, por cuadros (otra libwebp puede dar otros bytes)."""
    leer = lambda bytes_: cv2.imdecode(np.frombuffer(bytes_, np.uint8), cv2.IMREAD_UNCHANGED).astype(float)
    nueva, guardada = leer(texturas.comprimir(*pintadas[nombre])), leer((SITIO / nombre).read_bytes())
    assert nueva.shape == guardada.shape
    assert np.abs(por_cuadros(nueva) - por_cuadros(guardada)).max() < 3


def test_el_azar_del_plumaje_no_depende_de_la_version_de_numpy():
    """`RandomState` promete la misma serie para siempre; `default_rng`, no."""
    assert np.allclose(plumaje.nuevo_azar().standard_normal(3), [-0.06427610, 1.39184478, 0.92281456])


def test_deja_los_archivos_que_dibuja_blender(tmp_path):
    generar.para_blender(tmp_path)
    for postura in ('vuelo', 'posada'):
        with np.load(tmp_path / f'{postura}.npz') as d:
            assert {'pos', 'nor', 'uv', 'caras', 'mat', 'enves'} <= set(d.files)
            assert np.isclose(float(d['enves']), atlas.ENVES / atlas.LADO)
    assert cv2.imread(str(tmp_path / 'detalle.png'), cv2.IMREAD_GRAYSCALE).shape == (atlas.LADO, atlas.LADO)
    for e in ORDEN:
        assert cv2.imread(str(tmp_path / f'color-{e}.png')).shape == (atlas.LADO, atlas.LADO, 3)
