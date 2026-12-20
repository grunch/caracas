"""T82.G00.2 (#821): el contrato actual de la historia que escribe tools/geo/estilos.py, documentado sin corregirlo.

La historia tiene una posición por época de 1578 a 1936 y ninguna para 1946: una casa que cambia entre 1936 y 1946 no
se puede escribir en ella (el visor lee en 1946 la posición de 1936). Separar 1946 es T82.G03.2; este test cambia con él.
"""
from tools.geo.estilos import AÑOS, EPOCAS, ESTILO, Casa, historia, empacar


def test_la_historia_tiene_seis_posiciones_y_ninguna_es_1946():
    assert EPOCAS == 6
    assert AÑOS == (1578, 1772, 1843, 1889, 1911, 1936)
    casa = Casa(nace=1, x_m=30.0, z_m=80.0, area_m2=180.0, semilla=4242)
    assert len(historia(casa)) == 6


def test_una_casa_del_centro_se_reforma_entre_epocas_en_la_fuente():
    # la reforma existe en la fuente: buscar una semilla del centro que cambie de fachada entre 1772 y 1936
    reformadas = [s for s in range(200) if len({e for e, _ in historia(Casa(1, 20.0, 40.0, 150.0, s))}) > 1]
    assert reformadas, 'en el centro alguna casa cambia de fachada entre 1772 y 1936'
    h = historia(Casa(1, 20.0, 40.0, 150.0, reformadas[0]))
    assert h[1][0] == ESTILO['colonial']
    assert all(16 <= empacar(e, p) <= 255 for e, p in h)
