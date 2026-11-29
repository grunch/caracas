"""Las plazas del plano de la época abren las manzanas heredadas (specs/13, R7; mecanismo 2 de #245).

Las manzanas nacen una vez y se heredan intactas, así que una plaza que el plano de la época deja en blanco
sobre una manzana heredada quedaba con suelo de manzana, casas y árboles encima. Acá, por plaza del registro
de la época (las plazuelas de 1772, las unidades `plaza` de la referencia de 1843):

- cada manzana pierde lo que la plaza le pisa (`aperturas`), si es al menos FRANJA_MINIMA_M2 (menos es
  ruido del calce y se deja, como en solar_hitos.py);
- un resto menor que ese mínimo también se va, con la apertura;
- si la plaza parte la manzana, la parte mayor conserva el id y las demás llevan el sufijo `-R<k>`
  (`recortadaDe`), con el primer k libre entre todos los ids (id_libre de solar_hitos.py);
- una manzana toda bajo la plaza sale con `retiradaPorRecorte`.

A diferencia de la franja de un hito (mecanismo 1), la apertura no vuelve nunca: la plaza es del plano.

Una plaza que ya tiene modelo (la Plaza Mayor: su claro nunca es manzana y R13 la mide con su hito) no abre nada: la
unidad de la referencia trae las calles de alrededor y el error del calce, y rozaría a las vecinas.

Lógica pura sobre JSON, sin efectos. La entrada no se modifica."""
import json
import sys
from copy import deepcopy
from shapely.geometry import Polygon
from shapely.ops import unary_union
from solar_hitos import FRANJA_MINIMA_M2, id_libre, _anillo, _con_contorno, _partes, _poligono

MODELADA = .5  # fracción de la plaza bajo el claro ya modelado para que no abra nada


def abrir_plazas(manzanas, plazas, metro, modeladas=()):
    """{manzanas: solo las que cambian (y las partes nuevas, `recortadaDe`),
    aperturas: [{manzana, plaza, poligono, areaM2}]}. `plazas`: [{id, poligono}]; `modeladas`: los claros de las
    plazas que ya tienen modelo (anillos): la plaza que cae en ellos en MODELADA o más no abre nada."""
    m2 = metro*metro
    claro = unary_union([_poligono(a) for a in modeladas])
    figuras = [(p['id'], _poligono(p['poligono'])) for p in plazas]
    figuras = [(id, f) for id, f in figuras if f.area > 0 and f.intersection(claro).area < MODELADA*f.area]
    if not figuras:
        return {'manzanas': [], 'aperturas': []}
    abiertas = unary_union([f for _, f in figuras])
    usados = {m['id'] for m in manzanas}
    salida, aperturas = [], []
    for m in manzanas:
        contorno = Polygon(m.get('limite') or m['poligono'], m.get('huecos', [])).buffer(0)
        comun = contorno.intersection(abiertas)
        if comun.area*m2 < FRANJA_MINIMA_M2:
            continue
        resto = contorno.difference(abiertas).buffer(0)
        trozos = sorted(_partes(resto), key=lambda p: -p.area)
        quedan = [p for p in trozos if p.area*m2 >= FRANJA_MINIMA_M2]
        # lo abierto: lo que pisa la plaza, y los restos menores que el mínimo, con sus casas y árboles
        for f in _partes(comun)+[p for p in trozos if p.area*m2 < FRANJA_MINIMA_M2]:
            id_plaza = max(figuras, key=lambda fig: f.intersection(fig[1]).area)[0]
            aperturas.append({'manzana': m['id'], 'plaza': id_plaza, 'poligono': _anillo(f), 'areaM2': f.area*m2})
        if not quedan:
            salida.append({**deepcopy(m), 'limite': [], 'huecos': [], 'areaM2': 0, 'retiradaPorRecorte': True})
            continue
        salida.append(_con_contorno(deepcopy(m), quedan[0], m2))
        for q in quedan[1:]:
            nuevo = id_libre(m['id'], usados)
            usados.add(nuevo)
            salida.append(_con_contorno({**deepcopy(m), 'id': nuevo, 'recortadaDe': m['id']}, q, m2))
    return {'manzanas': salida, 'aperturas': aperturas}


if __name__ == '__main__':
    entrada = json.load(sys.stdin)
    json.dump(abrir_plazas(entrada['manzanas'], entrada['plazas'], entrada['metro'], entrada.get('modeladas', ())), sys.stdout, separators=(',', ':'))
