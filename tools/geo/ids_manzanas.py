"""Ids de manzana que salen de la geometría y no del orden de una lista (#269).

El id de una manzana siembra sus casas y sus árboles (`semilla(m['id'])` en manzanas_completas.py, `${m.id}-${i}` en
tools/manzanas-1772-lib.mjs). Antes era un índice: `V1772-<n>` tomaba el menor índice de sus casas en la lista de la
ciudad y `M<época>-<n>` el orden de norte a sur de las envolventes. Un cambio en un punto (22 casas de más en la
Candelaria, una cara nueva en la red de 1936) corría los índices de todo lo que seguía y re-sembraba la ciudad entera
(#758: 157 ids en 1772, 4.042 en 1936, 6.438 en 1946).

Ahora el id es el ancla de la geometría: la esquina suroeste de su caja (x e y mínimos), en píxeles enteros del
escaneo base. Solo cambia si cambia la propia manzana en esa esquina. Dos anclas iguales se desempatan por la
geometría, nunca por la posición en la lista.
"""

def ancla(g):
    """(x, y) enteros: el mínimo de la caja de `g`, redondeado al píxel."""
    x0, y0, _, _ = g.bounds
    return round(x0), round(y0)


def _coordenada(v):
    return f"{'m' if v < 0 else ''}{abs(v):05d}"


def _desempate(g):
    """Orden total que depende solo de la geometría: la caja, el área y, si todo eso coincide, el WKB."""
    return (tuple(g.bounds), g.area, g.wkb_hex)


def ids_estables(geometrias, prefijo):
    """El id de cada geometría, en el mismo orden: `<prefijo>-<x>-<y>`, con x e y de `ancla` (5 cifras; una
    negativa lleva una `m` delante). Si dos comparten ancla, la primera según `_desempate` conserva el id y las demás
    llevan `-n2`, `-n3`…"""
    bases = [f'{prefijo}-{_coordenada(x)}-{_coordenada(y)}' for x, y in map(ancla, geometrias)]
    por_base = {}
    for i, base in enumerate(bases):
        por_base.setdefault(base, []).append(i)
    ids = list(bases)
    for base, indices in por_base.items():
        if len(indices) < 2:
            continue
        for n, i in enumerate(sorted(indices, key=lambda i: _desempate(geometrias[i]))[1:], start=2):
            ids[i] = f'{base}-n{n}'
    return ids
