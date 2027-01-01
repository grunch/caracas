"""El empaquetado del monumento a Bolívar (tools/estatua): las medidas y los archivos que lee el sitio."""
import gzip
import json
import struct
import sys
from pathlib import Path

import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'estatua'))
import empacar  # noqa: E402
import medidas as md  # noqa: E402


def malla(n=4):
    return dict(pos=np.array([[0, -1, 1.3275], [.5, 0, 2.9], [0, 1, 0], [0, 0, -.312]], np.float32)[:n], nor=np.array([[0, -1, 0]] * n, np.float32),
                uv=np.array([[0, 0], [1, 1], [.5, .25], [0, 1]], np.float32)[:n], cielo=np.array([0, .5, 1, 1.2], np.float32)[:n],
                ind=np.array([[0, 1, 2], [0, 2, 3]]), mat=np.array([0, 0, 1, 2], np.uint8)[:n])


def test_al_sitio_deja_el_sur_en_z_y_el_pie_de_las_gradas_en_cero():
    p = empacar.al_sitio(np.array([[1, -1, md.GRADAS[1]['pie']]]))
    assert p == pytest.approx(np.array([[md.METROS, 0, md.METROS]]))


def test_la_estatua_mide_cuatro_metros_de_los_cascos_al_pelo():
    alto = empacar.al_sitio(np.array([[0, 0, md.PLINTO_ALTO], [0, 0, 2.99]]))[:, 1]
    assert alto[1] - alto[0] == pytest.approx(3.99, abs=.02)


def test_cuantizar_guarda_posiciones_a_un_cuarto_de_milimetro():
    q = empacar.cuantizar(malla(), con_uv=True)
    pos = q['Pos'][0]
    assert pos.dtype == '<i2' and pos.shape == (4, 4)
    assert pos[:, :3] * empacar.PASO_POS == pytest.approx(empacar.al_sitio(malla()['pos']), abs=empacar.PASO_POS)
    assert pos[:, 3].tolist() == [0, 128, 255, 255]  # el cielo que ve cada vértice, acotado


def test_cuantizar_gira_la_normal_y_lleva_el_material():
    nor = empacar.cuantizar(malla(), con_uv=False)['Nor'][0]
    assert nor[0].tolist() == [0, 0, 127, 0]
    assert nor[:, 3].tolist() == [0, 0, 1, 2]


def test_la_textura_se_lee_de_arriba_abajo():
    assert empacar.cuantizar(malla(), con_uv=True)['Uv'][0].tolist()[:2] == [[0, 65535], [65535, 0]]


def test_solo_la_malla_con_textura_lleva_uv():
    assert 'Uv' in empacar.cuantizar(malla(), con_uv=True)
    assert 'Uv' not in empacar.cuantizar(malla(), con_uv=False)


def test_una_pieza_fuera_de_la_caja_falla():
    m = malla()
    m['pos'] = m['pos'] * 10
    with pytest.raises(ValueError):
        empacar.cuantizar(m, con_uv=False)


def test_el_pak_lleva_cada_parte_con_sus_bytes_agrupados():
    crudo = gzip.decompress(empacar.pak({'a': (np.array([1, 256], '<u2'), 2)}))
    n = struct.unpack('<I', crudo[:4])[0]
    assert json.loads(crudo[4:4 + n]) == {'partes': [{'nombre': 'a', 'bytes': 4, 'registro': 2}]}
    assert crudo[4 + n:] == bytes([1, 0, 0, 1])


def test_el_contorno_del_pedestal_es_simetrico():
    c = np.array(md.contorno(md.DADO))
    espejo = {tuple(np.round(-p, 6)) for p in c}
    assert {tuple(np.round(p, 6)) for p in c} == espejo


def test_por_vecindad_no_cambia_la_malla_y_numera_los_vertices_segun_aparecen():
    unicas = np.array([[0, 0, 0], [9, 0, 0], [0, 9, 0], [9, 9, 0], [50, 0, 0], [59, 0, 0], [50, 9, 0]])
    ind = np.array([[4, 5, 6], [3, 2, 1], [0, 1, 2]])
    pos, nuevo = empacar.por_vecindad(unicas, ind)
    caras = lambda p, i: sorted(p[c].tolist() for c in i)
    assert caras(pos, nuevo) == caras(unicas, ind)
    _, primera = np.unique(nuevo.ravel(), return_index=True)
    assert (np.diff(primera) > 0).all()


def test_las_diferencias_se_deshacen_sumando():
    a = np.array([[5, -3, 2], [6, 0, 2], [1, 1, 1]])
    assert np.cumsum(empacar.diferencias(a), axis=0).tolist() == a.tolist()


def test_empacar_no_escribe_nada_si_falta_alguna_malla(tmp_path, monkeypatch):
    monkeypatch.setattr(empacar, 'RAIZ', tmp_path)
    web = tmp_path / 'web'
    web.mkdir()
    for nivel in empacar.NIVELES:   # lo que hay después de rehacer solo el pedestal en una carpeta a medias
        for pieza in ('estatua', 'pedestal'):
            np.savez(web / f'{nivel}-{pieza}.npz', **malla())
    with pytest.raises(FileNotFoundError, match='lejos-estatua.npz, normales.png'):
        empacar.principal(web)
    assert not (tmp_path / 'src').exists()
