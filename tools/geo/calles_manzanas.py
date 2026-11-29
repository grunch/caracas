"""En 1936 y 1946 las calles del plano de 1936 que cruzan una manzana heredada la parten (specs/13, R13; mecanismo 3 de #245).

Las manzanas nacen una vez y se heredan intactas, así que la cuadra de un plano viejo seguía entera donde el plano
de 1936 dibuja una calle que la cruza (la cuadra del Teatro Municipal, `U1772-0051`). Acá, por manzana heredada:

- si el núcleo de calzada de las calles de 1936 (`nucleosDeCalzada`: 4 m, el ancho que ninguna calle deja de tener)
  la deja en dos o más partes de al menos PARTE_MINIMA_M2, la manzana **se parte**: la parte mayor conserva el id y
  las demás llevan el sufijo `-R<k>` (`recortadaDe`), con el primer k libre entre todos los ids (id_libre). Una
  astilla menor que eso no es una manzana (con 25 m² salían 36 de menos de 100 m², la menor de 26), ni la tira donde
  no cabe un círculo de ANCHO_MINIMO_M: es el borde de la cuadra corrido por el calce, y partirla ahí mataba todo el
  frente de casas (`U1772-0140`, `U1772-0160`: 13 casas cada una);
- la franja de calzada, y los restos menores que el mínimo, dejan de ser manzana (`aperturas`): sus árboles heredados
  mueren en la época, como en una manzana retirada, y sus casas heredadas también, **con un décimo o más de la huella
  sobre lo abierto** (`casas_sobre_franjas`, el ROCE de R13): la regla de la mitad de los mecanismos 1 y 2 dejaba 370
  casas atravesadas en la calle, porque una franja de 4 m casi nunca cubre media casa;
- la calle que solo roza el borde no cambia nada: es el calce del plano viejo, no una calle que cruce la cuadra. Por
  eso la regla no dice «ninguna manzana heredada pisa una calle de 1936»: las cuadras corridas siguen pisándola.

Cada parte se mide después con R13 como una manzana más (la del Teatro queda sola y su hito la retira). La franja
no vuelve nunca: la calle es del plano. Partir es idempotente: las partes de 1936 llegan a 1946 ya partidas. Las
manzanas que levantó el propio plano de 1936 no se parten (`salvo`): sus casas son el dato.

Lógica pura sobre JSON, sin efectos. La entrada no se modifica."""
import json
import sys
from copy import deepcopy
from shapely.geometry import Polygon
from shapely.ops import unary_union
from hitos_manzanas import ROCE
from solar_hitos import id_libre, _anillo, _con_contorno, _partes, _poligono, _rectangulo

PARTE_MINIMA_M2 = 100  # menos que esto al otro lado de la calle es una astilla, no una manzana
ANCHO_MINIMO_M = 25    # una parte más angosta no se distingue de una cuadra corrida por el calce (18,7 m RMS el de 1772)


def _es_parte(p, metro):
    """¿Es una manzana? Mide PARTE_MINIMA_M2 o más y le cabe un círculo de ANCHO_MINIMO_M de diámetro: una tira larga
    y angosta junto al borde es la cuadra del plano viejo corrida por el calce, no el otro lado de una calle que la cruza."""
    return p.area*metro*metro >= PARTE_MINIMA_M2 and not p.buffer(-ANCHO_MINIMO_M/2/metro).is_empty


def partir_por_calles(manzanas, calzada, metro, salvo=()):
    """{manzanas: las que se parten (la parte mayor con su id y las demás con `recortadaDe`),
    aperturas: [{manzana, poligono, huecos, areaM2}]}. `calzada`: [{poligono, huecos}] en px. `salvo`: ids de las manzanas
    que no se parten (las que levantó el propio plano de 1936: sus casas son el dato)."""
    m2 = metro*metro
    nucleo = unary_union([_poligono(c) for c in calzada])
    usados, salvo = {m['id'] for m in manzanas}, set(salvo)
    salida, aperturas = [], []
    if nucleo.is_empty:
        return {'manzanas': salida, 'aperturas': aperturas}
    for m in manzanas:
        if m['id'] in salvo:
            continue
        contorno = Polygon(m.get('limite') or m['poligono'], m.get('huecos', [])).buffer(0)
        if not contorno.intersects(nucleo):
            continue
        trozos = sorted(_partes(contorno.difference(nucleo).buffer(0)), key=lambda p: -p.area)
        quedan = [p for p in trozos if _es_parte(p, metro)]
        if len(quedan) < 2:
            continue  # la calle no la cruza: el roce del borde es ruido del calce
        for f in _partes(contorno.intersection(nucleo))+[p for p in trozos if not _es_parte(p, metro)]:
            if f.area > 0:
                # con sus huecos: lo que un circuito de calles encierra dentro de la cuadra no es franja
                aperturas.append({'manzana': m['id'], 'poligono': _anillo(f), 'huecos': [[list(v) for v in h.coords[:-1]] for h in f.interiors], 'areaM2': f.area*m2})
        salida.append(_con_contorno(deepcopy(m), quedan[0], m2))
        for q in quedan[1:]:
            nuevo = id_libre(m['id'], usados)
            usados.add(nuevo)
            salida.append(_con_contorno({**deepcopy(m), 'id': nuevo, 'recortadaDe': m['id'], 'poligono': _rectangulo(q)}, q, m2))
    return {'manzanas': salida, 'aperturas': aperturas}


def casas_sobre_franjas(huellas, franjas, roce=ROCE):
    """Los índices de las casas con `roce` o más de su huella sobre las franjas. `huellas`: [[índice, anillo]];
    `franjas`: las aperturas ({poligono, huecos}) o anillos sueltos."""
    abierto = unary_union([_poligono(f) for f in franjas])
    if abierto.is_empty:
        return []
    salida = []
    for i, anillo in huellas:
        h = Polygon(anillo).buffer(0)
        if h.area > 0 and h.intersects(abierto) and h.intersection(abierto).area >= roce*h.area:
            salida.append(i)
    return salida


if __name__ == '__main__':
    entrada = json.load(sys.stdin)
    resultado = partir_por_calles(entrada['manzanas'], entrada['calzada'], entrada['metro'], entrada.get('salvo', ()))
    resultado['casas'] = casas_sobre_franjas(entrada.get('huellas', ()), resultado['aperturas'])
    json.dump(resultado, sys.stdout, separators=(',', ':'))
