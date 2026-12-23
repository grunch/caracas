"""Las plazas del plano de la época abren las manzanas heredadas (specs/13, R7; mecanismo 2 de #245).

Las manzanas nacen una vez y se heredan intactas, así que una plaza que el plano de la época deja en blanco
sobre una manzana heredada quedaba con suelo de manzana, casas y árboles encima. Acá, por plaza del registro
de la época (las plazuelas de 1772, las unidades `plaza` de la referencia de 1843):

- cada manzana pierde lo que la plaza le pisa (`aperturas`), si es al menos FRANJA_MINIMA_M2 (menos es ruido
  del calce y se deja, como en solar_hitos.py) y al menos ROCE de la plaza o de la manzana: lo que no llega a
  un décimo de ninguna de las dos es el desborde del calce al otro lado de la calle, no la plaza;
- una calle o un camino del plano (`via`, tools/claros-viales.mjs) solo tiene que llegar al mínimo: es larga y
  angosta, y nunca pisa un décimo de una manzana ni de sí misma;
- **el recinto de un hito en pie no es plaza** (un edificio no es espacio abierto: el calce puede llevar la
  plaza encima de la iglesia que el plano dibuja a su lado): no se abre, y si la plaza deja entre el recinto y
  el resto de su cuadra una junta de JUNTA_M o menos, la junta tampoco, para que el hito siga dentro de su
  manzana (R13). Más lejos, el recinto queda como parte suelta y R13 lo mide solo;
- un resto menor que FRANJA_MINIMA_M2 también se va, con la apertura;
- si la plaza parte la manzana, la parte mayor conserva el id y las demás llevan el sufijo `-R<k>`
  (`recortadaDe`), con el primer k libre entre todos los ids (id_libre de solar_hitos.py);
- una manzana toda bajo la plaza sale con `retiradaPorRecorte`.

Una plaza que ya tiene modelo (un hito de suelo abierto, `transitable`: la Plaza Mayor, cuyo claro nunca es
manzana y que R13 mide con su hito) no abre nada: la unidad de la referencia trae las calles de alrededor y el
error del calce.

A diferencia de la franja de un hito (mecanismo 1), la apertura no vuelve con el tiempo. Deja de ser plaza solo
donde el solar de un hito posterior la toma (solar_hitos.py: el Teatro Municipal de 1881 se levantó sobre la plazuela
de San Pablo) o donde el plano de una época posterior levanta una manzana nueva.

Lógica pura sobre JSON, sin efectos. La entrada no se modifica. Abrir es idempotente."""
import json
import sys
from copy import deepcopy
from shapely.geometry import Polygon
from shapely.ops import unary_union
from hitos_manzanas import ROCE
from solar_hitos import FRANJA_MINIMA_M2, id_libre, _anillo, _con_contorno, _partes, _poligono, _rectangulo

MODELADA = .5  # fracción de la plaza bajo el claro ya modelado para que no abra nada
JUNTA_M = 6    # la junta entre el recinto de un hito y su cuadra que la plaza no abre: menos que una calle


def _unir_recintos(resto, recintos, contorno, metro):
    """`resto` con las juntas de JUNTA_M o menos cerradas entre las partes que son recinto de un hito y la parte
    más cercana de la cuadra (dentro de `contorno`)."""
    trozos = _partes(resto)
    islas = [p for p in trozos if p.intersection(recintos).area >= .5*p.area]
    cuadra = [p for p in trozos if p.intersection(recintos).area < .5*p.area]
    for isla in islas:
        if not cuadra:
            break
        vecina = min(cuadra, key=isla.distance)
        d = isla.distance(vecina)
        if 0 < d <= JUNTA_M/metro:
            r = d/2+.5
            puente = unary_union([isla, vecina]).buffer(r, join_style=2).buffer(-r, join_style=2).intersection(contorno)
            resto = unary_union([resto, puente]).buffer(0)
    return resto


def abrir_plazas(manzanas, plazas, metro, modeladas=(), recintos=()):
    """{manzanas: solo las que cambian (y las partes nuevas, `recortadaDe`),
    aperturas: [{manzana, plaza, poligono, areaM2}]}.
    `plazas`: [{id, poligono, via?}]; `modeladas`: los claros de las plazas que ya tienen modelo (anillos): la plaza que
    cae en ellos en MODELADA o más no abre nada; `recintos`: los de los hitos en pie (anillos): no se abren."""
    m2 = metro*metro
    claro = unary_union([_poligono(a) for a in modeladas])
    edificado = unary_union([_poligono(a) for a in recintos])
    enteras = [(p, _poligono(p['poligono'])) for p in plazas]
    abren = [(p, f) for p, f in enteras if f.area > 0 and f.intersection(claro).area < MODELADA*f.area]
    figuras = [(p['id'], f, f.difference(edificado), 0 if p.get('via') else ROCE) for p, f in abren]
    usados = {m['id'] for m in manzanas}
    salida, aperturas = [], []
    for m in manzanas:
        contorno = Polygon(m.get('limite') or m['poligono'], m.get('huecos', [])).buffer(0)
        # la plaza abre la manzana si le pisa al menos el mínimo y un décimo de la plaza o de la manzana
        suyas = []
        for id_plaza, entera, libre, roce in figuras:
            a = contorno.intersection(libre).area
            if a*m2 >= FRANJA_MINIMA_M2 and (a >= roce*entera.area or a >= roce*contorno.area):
                suyas.append((id_plaza, libre))
        if not suyas:
            continue
        resto = contorno.difference(unary_union([f for _, f in suyas])).buffer(0)
        if not edificado.is_empty:
            resto = _unir_recintos(resto, edificado, contorno, metro)
        trozos = sorted(_partes(resto), key=lambda p: -p.area)
        quedan = [p for p in trozos if p.area*m2 >= FRANJA_MINIMA_M2]
        # lo abierto: lo que pisa la plaza, y los restos menores que el mínimo, con sus casas y árboles
        for f in _partes(contorno.difference(resto))+[p for p in trozos if p.area*m2 < FRANJA_MINIMA_M2]:
            if f.area <= 0:
                continue
            id_plaza = min(suyas, key=lambda s: (-f.intersection(s[1]).area, f.distance(s[1])))[0]
            aperturas.append({'manzana': m['id'], 'plaza': id_plaza, 'poligono': _anillo(f), 'areaM2': f.area*m2})
        if not quedan:
            salida.append({**deepcopy(m), 'limite': [], 'huecos': [], 'areaM2': 0, 'retiradaPorRecorte': True})
            continue
        salida.append(_con_contorno(deepcopy(m), quedan[0], m2))
        for q in quedan[1:]:
            nuevo = id_libre(m['id'], usados)
            usados.add(nuevo)
            salida.append(_con_contorno({**deepcopy(m), 'id': nuevo, 'recortadaDe': m['id'], 'poligono': _rectangulo(q)}, q, m2))
    return {'manzanas': salida, 'aperturas': aperturas}


if __name__ == '__main__':
    entrada = json.load(sys.stdin)
    json.dump(abrir_plazas(entrada['manzanas'], entrada['plazas'], entrada['metro'], entrada.get('modeladas', ()),
                           entrada.get('recintos', ())), sys.stdout, separators=(',', ':'))
