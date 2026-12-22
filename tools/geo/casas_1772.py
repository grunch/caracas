"""Las casas de 1772 ya recortadas a su manzana (#974, #975, #976): quita las alas que el lindero deja en punta, los
restos que no son una casa y, en las manzanas que el plano de 1772 pinta edificadas solo en parte, las casas que caen en
lo que el plano deja de cultivo. Sin efectos: devuelve casas nuevas."""
import math

import numpy as np
from shapely import contains_xy
from shapely.geometry import Polygon

PATIO = 0
ALAS_QUE_SE_QUITAN = {3, 4, 5, 8}  # src/alas.js ALA: cruzada, laterales y fondo; nunca el frente ni sus esquinas
MARGEN_ALA_M, EPS_ALA_M = 40, .02  # src/alas.js: cuánto se estira hacia afuera un ala que toca el borde del lote

# Cuánto llena un ala su rectángulo mínimo: un rectángulo, 1; un triángulo, 0,5. Por debajo de esto termina en punta
# (el extremo mide menos de la mitad de su ancho).
LLENO_MINIMO = .75
# Menos que esto no es una casa sino lo que sobró de un recorte (inferido: el menor frente documentado es de 3,5 m).
AREA_MINIMA_M2, FONDO_MINIMO_M = 40, 4
# Parte de la huella sobre lo edificado del plano para conservar una casa. Es baja porque el calce del plano se aparta
# unos 19 m (rms): solo se quita la casa que cae claramente en el cultivo.
EDIFICADO_MINIMO = .25


def _tejado(c, ala, metro):
    """El tejado de un ala como lo dibuja planDeAlas: estirado hasta fuera del lote donde lo toca, y con la huella encima."""
    ox, oy, ex, ey, ancho, fondo = c['marco'][:6]
    margen, eps = MARGEN_ALA_M/metro, EPS_ALA_M/metro
    _, x0, y0, x1, y1 = ala
    x0, y0 = (-margen if x0 <= eps else x0), (-margen if y0 <= eps else y0)
    x1, y1 = (ancho+margen if x1 >= ancho-eps else x1), (fondo+margen if y1 >= fondo-eps else y1)
    caja = Polygon([[ox+x*ex-y*ey, oy+x*ey+y*ex] for x, y in [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]])
    return Polygon(c['huella']).buffer(0).intersection(caja)


def _en_punta(p):
    rect = p.minimum_rotated_rectangle
    return rect.geom_type != 'Polygon' or p.area < LLENO_MINIMO*rect.area


def _unir_al_patio(alas, vacia):
    """`alas` con el suelo de un ala quitada (`vacia`) sumado al patio que la toca de lado a lado, o como patio propio.
    Sin esto la franja queda sin tejado ni patio y el visor la levanta como un muro."""
    _, x0, y0, x1, y1 = vacia
    for i, (tipo, u0, v0, u1, v1) in enumerate(alas):
        if tipo != PATIO:
            continue
        de_lado = (v0, v1) == (y0, y1) and (u0 == x1 or u1 == x0)
        de_fondo = (u0, u1) == (x0, x1) and (v0 == y1 or v1 == y0)
        if de_lado or de_fondo:
            return [*alas[:i], [PATIO, min(u0, x0), min(v0, y0), max(u1, x1), max(v1, y1)], *alas[i+1:]]
    return [*alas, [PATIO, x0, y0, x1, y1]]


def _se_va(c, ala, metro):
    if ala[0] not in ALAS_QUE_SE_QUITAN:
        return False
    tejado = _tejado(c, ala, metro)
    return not tejado.is_empty and _en_punta(tejado)


def quitar_cunas(c, metro):
    """→ la casa sin las alas cuyo tejado, ya cortado por el lindero, termina en punta: ese suelo queda de patio."""
    vacias = [a for a in c['alas'] if _se_va(c, a, metro)]
    alas = [list(a) for a in c['alas'] if a not in vacias]
    for v in vacias:
        alas = _unir_al_patio(alas, v)
    return {**c, 'alas': alas}


def es_resto(c, metro):
    p = Polygon(c['huella'])
    q = [np.array(v) for v in p.minimum_rotated_rectangle.exterior.coords[:3]]
    corto = min(math.dist(q[0], q[1]), math.dist(q[1], q[2]))*metro
    return p.area*metro*metro < AREA_MINIMA_M2 or corto < FONDO_MINIMO_M


def sobre_edificado(c, plano):
    """`plano`: máscara booleana del plano base (fila = y, columna = x), verdadera en lo que el de 1772 pinta edificado."""
    p = Polygon(c['huella'])
    x0, y0, x1, y1 = (int(v) for v in p.bounds)
    xs, ys = np.meshgrid(np.arange(x0, x1+1), np.arange(y0, y1+1))
    dentro = contains_xy(p, xs+.5, ys+.5)
    if not dentro.any():
        return False
    y, x = np.clip(ys[dentro], 0, plano.shape[0]-1), np.clip(xs[dentro], 0, plano.shape[1]-1)
    return plano[y, x].mean() >= EDIFICADO_MINIMO


def depurar(casas, metro, edificado=None):
    """→ (casas que quedan, {'restos', 'alasEnCuna', 'sinEdificar'}). `edificado` solo en una manzana parcial."""
    enteras = [c for c in casas if not es_resto(c, metro)]
    quedan = enteras if edificado is None else [c for c in enteras if sobre_edificado(c, edificado)]
    sin_cunas = [quitar_cunas(c, metro) for c in quedan]
    return sin_cunas, {'restos': len(casas)-len(enteras), 'sinEdificar': len(enteras)-len(quedan),
                       'alasEnCuna': sum(_se_va(c, a, metro) for c in quedan for a in c['alas'])}
