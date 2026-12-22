"""Las plazuelas de 1772 que la referencia no registraba (censo final, T33j.8c): sin casas en 1772."""
from shapely.geometry import box

from plazuelas import FRACCION_DENTRO, cargar_plazuelas, en_plazuela


def test_las_plazuelas_se_llevan_del_original_a_1936_por_el_calce():
    registro = {'plazuelas': [{'id': 'P1', 'contorno_original': [[10, 10], [20, 10], [20, 30], [10, 30]]}]}
    (p,) = cargar_plazuelas(registro, lambda xs, ys: ([x * 10 for x in xs], [y * 10 + 5 for y in ys]))
    assert p['id'] == 'P1' and p['poligono'].bounds == (100, 105, 200, 305)


def test_una_casa_esta_en_la_plazuela_si_tiene_dentro_al_menos_la_fraccion():
    plazuela = [box(0, 0, 100, 100)]
    assert FRACCION_DENTRO == 0.5
    assert en_plazuela(box(40, 40, 60, 60), plazuela)                  # entera
    assert en_plazuela(box(90, 0, 110, 20), plazuela)                  # la mitad
    assert not en_plazuela(box(95, 0, 115, 20), plazuela)              # un cuarto: el calce la corre, no es de la plazuela
    assert not en_plazuela(box(200, 200, 210, 210), plazuela)


def test_la_plazuela_de_san_pablo_abre_en_1772_el_frente_de_la_iglesia():
    # #798: la puerta principal «mira al norte» (Martí, 1772), a la plazuela que el original de 1772 deja en blanco al
    # norte del símbolo de la iglesia; en 1843 es U1843-0249. Sin ella, la fachada daba contra las casas de U1772-0051.
    import json
    from pathlib import Path
    from shapely.geometry import Point, Polygon
    from plazuelas import plazuelas_en_1936
    eje = (-0.1659, 0.9861)                       # SUR de src/hitos/datos/san-pablo.js: a crece hacia el sur
    marco, metro = (8384, 7670), 0.5               # el pie de la fachada, en px del plano base

    def en_px(a, b):
        return Point(marco[0] + (a * eje[0] - b * eje[1]) / metro, marco[1] + (a * eje[1] + b * eje[0]) / metro)

    plazuelas = plazuelas_en_1936()
    delante = [p for p in plazuelas if p['poligono'].contains(en_px(-8, 0))]
    assert [p['hallazgo'] for p in delante] == ['#798']
    (plazuela,) = [p['poligono'] for p in delante]
    # los primeros 15 m delante de la fachada y la torre (b > 0, al oeste) quedan dentro
    for a in (-1, -8, -15):
        for b in (-4, 0, 8):
            assert plazuela.contains(en_px(a, b)), (a, b)
    # el templo no es plaza: el medio de la nave queda fuera
    assert not plazuela.contains(en_px(25, 0))
    # se parece en lugar y tamaño a la plazuela de 1843, con el error de los dos calces (18,7 y 12,4 m RMS)
    referencia = json.loads((Path(__file__).parents[1] / 'referencias' / '1843-manzanas.json').read_text(encoding='utf-8'))
    (u0249,) = [Polygon(u['poligono']) for u in referencia['unidades'] if u['id'] == 'U1843-0249']
    assert plazuela.intersection(u0249).area / plazuela.union(u0249).area > 0.5
    assert plazuela.centroid.distance(u0249.centroid) * metro < 18.7


def test_las_plazuelas_calzadas_estan_al_dia():
    """1772-plazuelas-1936.json, que lee el suelo del sitio, sale de este módulo (#973)."""
    import json
    from plazuelas import CALZADAS, calzadas
    assert json.loads(CALZADAS.read_text(encoding='utf-8')) == calzadas()
