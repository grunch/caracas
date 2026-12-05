"""Tests de tools/geo/ferrocarriles_1911.py: las guías leídas a mano sobre el plano de Razetti y el módulo que escribe."""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import ferrocarriles_1911 as f  # noqa: E402
from ferrocarriles_manzanas import VIAS_JS, leer_lecturas  # noqa: E402

PATIOS = leer_lecturas(VIAS_JS.read_text())


def puntas(vias):
    return [tuple(p) for v in vias for p in (v[0], v[-1])]


def test_el_bloque_de_lecturas_se_lee_como_json_y_exporta_vias_1911():
    lecturas = {'la-guaira': [[[1, 2], [3, 4]]], 'central': [[[5, 6], [7, 8], [9, 10]]]}
    texto = f.modulo_js(lecturas)
    assert leer_lecturas(texto) == lecturas
    assert 'export const VIAS_1911' in texto
    assert 'Razetti' in texto


def test_las_tres_lineas_del_plano_de_1911():
    assert sorted(f.GUIAS) == ['central', 'gran-ferrocarril', 'la-guaira']
    assert len(f.GUIAS['gran-ferrocarril']) == 3  # al norte del túnel, del túnel a Palo Grande y al oeste de Palo Grande


def test_las_guias_caen_dentro_del_plano_calzado_de_1911():
    x0, y0, x1, y1 = f.RECORTE
    for nombre, tramos in f.GUIAS.items():
        for tramo in tramos:
            assert len(tramo['guias']) >= 2, nombre
            assert all(x0 <= x <= x1 and y0 <= y <= y1 for x, y in tramo['guias']), nombre


def test_cada_tramo_empalma_con_la_punta_de_su_patio_de_1911():
    empalmes = {  # (línea, tramo, punta de la guía) → patio
        ('la-guaira', 0, 0): 'la-guaira',  # sale al norte del patio de la «Estación Caracas»
        ('gran-ferrocarril', 0, 0): 'la-guaira',  # sale al sur del mismo patio, hacia el túnel
        ('gran-ferrocarril', 1, -1): 'palo-grande',  # llega al este del patio de Palo Grande
        ('gran-ferrocarril', 2, 0): 'palo-grande',  # sale al oeste del patio de Palo Grande
    }
    for (linea, i, punta), patio in empalmes.items():
        assert tuple(f.GUIAS[linea][i]['guias'][punta]) in puntas(PATIOS[patio]['1911']), (linea, i)


def test_el_tunel_parte_la_linea_del_gran_ferrocarril_en_sus_dos_bocas():
    norte, sur, _ = f.GUIAS['gran-ferrocarril']
    assert tuple(norte['guias'][-1]) == f.TUNEL['bocaNorte']
    assert tuple(sur['guias'][0]) == f.TUNEL['bocaSur']
    largo_m = math.dist(f.TUNEL['bocaNorte'], f.TUNEL['bocaSur']) * f.METRO
    assert 200 < largo_m < 350  # en el dibujo; el issue cita 240 m (1891) y 285 m (1913), sin cotejar


def test_el_tunel_queda_fuera_de_todas_las_guias():
    (ax, ay), (bx, by) = f.TUNEL['bocaNorte'], f.TUNEL['bocaSur']
    for tramos in f.GUIAS.values():
        for tramo in tramos:
            for x, y in tramo['guias'][1:-1]:
                assert not (min(ax, bx) + 5 < x < max(ax, bx) - 5 and min(ay, by) + 5 < y < max(ay, by) - 5)


def test_la_boca_sur_queda_cerca_de_donde_empieza_la_via_de_1936():
    assert math.dist(f.TUNEL['bocaSur'], f.INICIO_1936) * f.METRO < 30


def test_la_caja_de_lectura_no_sale_del_calce():
    caja = f.caja_de([(f.RECORTE[0] + 5, f.RECORTE[1] + 5), (f.RECORTE[0] + 100, f.RECORTE[1] + 100)])
    assert caja[0] == f.RECORTE[0] and caja[1] == f.RECORTE[1]
    assert caja[2] == f.RECORTE[0] + 100 + f.MARGEN_PX
