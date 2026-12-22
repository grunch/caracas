"""Las casas de 1772 ya recortadas a su manzana (#974, #975, #976): quita las alas que el lindero deja en punta, los
restos que no son una casa y, en las manzanas que el plano de 1772 pinta edificadas solo en parte, las casas que caen en
lo que el plano deja de cultivo. Sin efectos: devuelve casas nuevas."""
import math

import numpy as np
from shapely import contains_xy, get_coordinates
from shapely.geometry import Polygon

PATIO = 0
ALAS_QUE_SE_QUITAN = {3, 4, 5, 8}  # src/alas.js ALA: cruzada, laterales y fondo; nunca el frente ni sus esquinas
MARGEN_ALA_M, EPS_ALA_M = 40, .02  # src/alas.js: cuánto se estira hacia afuera un ala que toca el borde del lote

# Cuánto llena un ala su rectángulo mínimo: un rectángulo, 1; un triángulo, 0,5. Por debajo de esto termina en punta
# (el extremo mide menos de la mitad de su ancho).
LLENO_MINIMO = .75
ALERO_DE_ALA_M = 2.3  # src/alas.js ALTO_MINIMO_ALA_M: el lado bajo de un ala interior
PASO_RELIEVE_M = 2  # cada cuánto se mira el terreno bajo un ala
EXAGERACION = 1.3  # src/main.js: cuánto se exagera el relieve al dibujarlo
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


def _de_patio(c, sobra):
    """→ la casa con el suelo de las alas que cumplen `sobra(ala)` convertido en patio (nunca el frente ni sus esquinas)."""
    vacias = [a for a in c['alas'] if a[0] in ALAS_QUE_SE_QUITAN and sobra(a)]
    alas = [list(a) for a in c['alas'] if a not in vacias]
    for v in vacias:
        alas = _unir_al_patio(alas, v)
    return {**c, 'alas': alas}


def quitar_cunas(c, metro):
    """→ la casa sin las alas cuyo tejado, ya cortado por el lindero, termina en punta."""
    return _de_patio(c, lambda a: _se_va(c, a, metro))


def _muestras(p, paso):
    """Los vértices de `p` y una retícula de `paso` px por dentro: una loma puede asomar lejos de todas las esquinas."""
    x0, y0, x1, y1 = p.bounds
    xs, ys = (g.ravel() for g in np.meshgrid(np.arange(x0+paso/2, x1, paso), np.arange(y0+paso/2, y1, paso)))
    dentro = contains_xy(p, xs, ys)
    return [*map(tuple, get_coordinates(p)), *zip(xs[dentro], ys[dentro])]


def _enterrada(c, ala, altura, metro):
    if ala[0] not in ALAS_QUE_SE_QUITAN:
        return False
    apoyo = np.mean(c['huella'], axis=0)  # src/ciudad.js, centroDelAnillo: la media de los vértices, no el centro del área
    tejado = _tejado(c, ala, metro)
    if tejado.is_empty:
        return False
    return max(altura(x, y) for x, y in _muestras(tejado, PASO_RELIEVE_M/metro))-altura(*apoyo) > ALERO_DE_ALA_M


def quitar_enterradas(c, metro, altura):
    """→ la casa sin las alas que el terreno taparía: el visor apoya la casa entera a la altura de su apoyo (src/material.js)
    y en una cuesta fuerte el suelo asoma por encima del alero de atrás; el tejado se veía como un triángulo suelto (#982)."""
    return _de_patio(c, lambda a: _enterrada(c, a, altura, metro))


def leer_relieve(archivo, ancho, alto, exageracion=EXAGERACION):
    """→ altura(x, y) en metros dibujados, con el mismo muestreo que src/relieve.js; `ancho` × `alto`: el mosaico en px."""
    crudo = np.fromfile(archivo, '<u2')
    w, h = int(crudo[0]), int(crudo[1])
    z = crudo[2:2+w*h].reshape(h, w)/10*exageracion

    def altura(x, y):
        fx, fy = min(max(x/ancho*w-.5, 0), w-1), min(max(y/alto*h-.5, 0), h-1)
        i, j = int(fx), int(fy)
        k, m, tx, ty = min(i+1, w-1), min(j+1, h-1), fx-i, fy-j
        return float((z[j, i]*(1-tx)+z[j, k]*tx)*(1-ty)+(z[m, i]*(1-tx)+z[m, k]*tx)*ty)
    return altura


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


def depurar(casas, metro, edificado=None, altura=None):
    """→ (casas que quedan, {'restos', 'sinEdificar', 'alasEnCuna', 'alasEnterradas'}). `edificado` solo en una manzana
    parcial; `altura` es leer_relieve(...)."""
    enteras = [c for c in casas if not es_resto(c, metro)]
    quedan = enteras if edificado is None else [c for c in enteras if sobre_edificado(c, edificado)]
    sin_cunas = [quitar_cunas(c, metro) for c in quedan]
    finales = sin_cunas if altura is None else [quitar_enterradas(c, metro, altura) for c in sin_cunas]
    return finales, {'restos': len(casas)-len(enteras), 'sinEdificar': len(enteras)-len(quedan),
                     'alasEnCuna': sum(_se_va(c, a, metro) for c in quedan for a in c['alas']),
                     'alasEnterradas': 0 if altura is None else sum(_enterrada(c, a, altura, metro) for c in sin_cunas for a in c['alas'])}
