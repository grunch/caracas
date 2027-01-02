"""Las medidas y el empaquetado del tranvía (tools/tranvia), sin Blender."""
import gzip
import importlib
import json
import struct
import sys
from pathlib import Path

import numpy as np
import pytest

TRANVIA = Path(__file__).resolve().parents[2] / 'tranvia'


@pytest.fixture
def modulos(monkeypatch):
    """tools/estatua también tiene un medidas.py: se importa el de aquí y se deja todo como estaba."""
    antes = {n: sys.modules.pop(n, None) for n in ('medidas', 'empacar')}
    monkeypatch.syspath_prepend(str(TRANVIA))
    yield importlib.import_module('medidas'), importlib.import_module('empacar')
    for n, m in antes.items():
        sys.modules.pop(n, None)
        if m:
            sys.modules[n] = m


def test_nadie_comparte_puesto_y_los_libres_lo_estan_en_los_dos_sentidos(modulos):
    md, _ = modulos
    ocupados = [(b, p) for b, p, _ in md.PASAJEROS]
    assert len(set(ocupados)) == len(ocupados)
    libres = md.libres()
    assert len(libres) >= 4
    for lugar in libres:
        assert lugar not in ocupados and md.opuesto(*lugar) in libres


def test_el_coche_es_simetrico(modulos):
    md, _ = modulos
    xs = [b['x'] for b in md.BANCOS]
    assert len(xs) == 8
    assert np.allclose(xs, [-x for x in reversed(xs)])
    assert np.allclose(md.POSTES, [-x for x in reversed(md.POSTES)])


def test_el_pak_se_lee_de_vuelta_y_es_siempre_igual(modulos):
    _, empacar = modulos
    u = np.array([[1, .5, 2, 0, 0, 1, 1, .5, 0, .5, 2], [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0]], float)
    partes = empacar.cuantizar({'Coche': (u, np.array([1, 0, .5]), np.array([[0, 1, 2]]))})
    crudo = empacar.pak(partes)
    assert crudo == empacar.pak(partes)
    datos = gzip.decompress(crudo)
    n, = struct.unpack('<I', datos[:4])
    cabecera = json.loads(datos[4:4 + n])['partes']
    assert [c['nombre'] for c in cabecera] == ['CochePos', 'CocheNor', 'CocheCol', 'CocheInd']
    pos = np.frombuffer(datos[4 + n:4 + n + 24], np.uint8).reshape(8, 3).T.reshape(-1).view('<i2').reshape(3, 4)
    assert pos[0].tolist() == [4000, 8000, -2000, 255 + 512]   # x adelante, y arriba, z a la derecha; cielo y eje


def test_avisa_si_algo_se_sale_de_la_caja(modulos):
    _, empacar = modulos
    with pytest.raises(ValueError):
        empacar.cuantizar({'Coche': (np.array([[9., 0, 0] + [0] * 8]), np.ones(1), np.array([[0, 0, 0]]))})


def test_los_datos_del_sitio_son_los_de_las_medidas(modulos):
    _, empacar = modulos
    en_el_sitio = (TRANVIA.parents[1] / 'src' / 'tranvias-mov' / 'modelo' / 'datos.js').read_text()
    assert en_el_sitio == empacar.modulo_datos()
