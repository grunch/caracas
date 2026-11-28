"""Unión de muchas piezas que no tumba el pipeline cuando GEOS pierde un borde.

Los tejados de los hitos llegan triángulo a triángulo (decenas de miles por época), con vértices casi
coincidentes en agujas, cúpulas y remates. `unary_union` los une en cascada, y cómo los agrupa depende de
todas las piezas: un hito nuevo en otra parte de la ciudad cambia el reparto y puede hacer que la unión de
un hito que nadie tocó caiga con «TopologyException: Ring edge missing». No es una geometría mal hecha: es
aritmética de doble precisión.

`unir` devuelve lo mismo que `unary_union` siempre que esta funcione, así que no cambia nada donde el
pipeline ya pasaba. Solo si GEOS cae repite la unión sobre una rejilla fija (snap-rounding), que no depende
del orden ni puede perder bordes."""
import sys

import shapely
from shapely.errors import GEOSException
from shapely.ops import unary_union

# Paso de la rejilla, en píxeles del plano base (1 px = 0,5 m): una millonésima de píxel, medio micrómetro.
# Seis órdenes por debajo de lo más fino que mide el pipeline (el margen de 0,25 m de los árboles, 0,5 px) y
# cinco por encima de lo que resuelve un doble a esta escala (~4e-12 px con coordenadas hasta 18 600 px).
REJILLA_PX = 1e-6


def unir(geometrias, rejilla=REJILLA_PX):
    """La unión de `geometrias`: la exacta de GEOS, o sobre la rejilla si la exacta cae por topología."""
    geometrias = list(geometrias)
    try:
        return unary_union(geometrias)
    except GEOSException as error:
        print(f'unir: la unión exacta de {len(geometrias)} piezas cayó ({error}); se repite sobre una '
              f'rejilla de {rejilla} px', file=sys.stderr)
        try:
            return shapely.union_all(geometrias, grid_size=rejilla)
        except GEOSException as segundo:
            raise segundo from error
