"""El esqueleto del caballo y su paso. No necesita Blender.

Todo ocurre en el plano del costado (x adelante, z arriba): cada hueso es un giro y un corrimiento por cuadro. El ciclo va
atado a los metros andados: mientras un casco pisa, retrocede respecto del cuerpo lo mismo que el coche avanza, así que no
patina. Las medidas son las de un caballo criollo de 1,42 m a la cruz, una alzada corriente; las fotos no traen escala.
"""
import math

import numpy as np

ZANCADA = 1.36          # m que avanza en un ciclo
APOYO = .6              # parte del ciclo con el casco en el suelo
CUADROS = 32

# Las articulaciones en reposo (x, z)
DELANTERA = {'arriba': (.38, 1.22), 'codo': (.33, .83), 'rodilla': (.36, .42), 'menudillo': (.345, .135), 'punta': (.45, 0)}
TRASERA = {'arriba': (-.58, 1.12), 'codo': (-.43, .85), 'rodilla': (-.735, .53), 'menudillo': (-.70, .145), 'punta': (-.595, 0)}
CRUZ, NUCA, MASLO = (.46, 1.18), (.99, 1.6), (-.84, 1.27)

PATAS = ('di', 'dd', 'ti', 'td')        # delantera y trasera, izquierda y derecha
# Cuándo pisa cada una: trasera izquierda, delantera izquierda, trasera derecha, delantera derecha
PISA = {'ti': 0, 'di': .25, 'td': .5, 'dd': .75}
HUESOS = ('fijo', 'tronco', 'cuello', 'cabeza', 'cola') + tuple(f'{h}-{p}' for p in PATAS for h in ('alto', 'medio', 'caña', 'casco'))
INDICE = {h: i for i, h in enumerate(HUESOS)}


def articulaciones(pata):
    base = DELANTERA if pata[0] == 'd' else TRASERA
    return {k: np.array(v, float) for k, v in base.items()}


def girar(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s], [s, c]])


def angulo(v):
    return math.atan2(v[1], v[0])


def curva(puntos, u):
    """Una curva suave y monótona por tramos (u, valor)."""
    xs, ys = zip(*puntos)
    k = max(0, min(len(xs) - 2, int(np.searchsorted(xs, u, side='right')) - 1))
    t = min(1, max(0, (u - xs[k]) / (xs[k + 1] - xs[k])))
    return ys[k] + (ys[k + 1] - ys[k]) * t * t * (3 - 2 * t)


def casco(pata, p):
    """Dónde va la punta del casco respecto del reposo y cuánto se empina, en el momento `p` de su ciclo."""
    alcance, trasera = ZANCADA * APOYO / 2, pata[0] == 't'
    if p < APOYO:
        u = p / APOYO
        return alcance * (1 - 2 * u), 0., curva(((0, 0), (.7, 0), (1, .72)), u)
    u = (p - APOYO) / (1 - APOYO)
    m = -ZANCADA * (1 - APOYO)      # sale y llega con la velocidad del suelo
    h = (2 * u ** 3 - 3 * u ** 2 + 1) * -alcance + (u ** 3 - 2 * u ** 2 + u) * m + (-2 * u ** 3 + 3 * u ** 2) * alcance + (u ** 3 - u ** 2) * m
    alto = (.085 if trasera else .1) * math.sin(math.pi * u ** .8) ** 1.3
    return h, alto, curva(((0, .72), (.3, 1.05), (.8, -.1), (1, 0)), u)


def vaiven(p):
    """1 cuando la pata está más adelante (al pisar) y −1 cuando más atrás (al despegar)."""
    w = .5 * p / APOYO if p < APOYO else .5 + .5 * (p - APOYO) / (1 - APOYO)
    return math.cos(2 * math.pi * w)


def pata_en(pata, p, baja):
    """Los cuatro huesos de la pata: { hueso: (giro, corrimiento) }, con el tronco corrido `baja` en z."""
    j = articulaciones(pata)
    dx, dz, empina = casco(pata, p)
    punta = j['punta'] + (dx, dz)
    menudillo = punta + girar(-empina) @ (j['menudillo'] - j['punta'])
    arriba = j['arriba'] + (0, baja)
    brazo = j['codo'] - j['arriba']
    giro_alto = (.2 if pata[0] == 'd' else .32) * vaiven(p) + (.0 if pata[0] == 'd' else .05)
    codo = arriba + girar(giro_alto) @ brazo
    a, b = np.linalg.norm(j['rodilla'] - j['codo']), np.linalg.norm(j['menudillo'] - j['rodilla'])
    d = np.linalg.norm(menudillo - codo)
    tope = (a + b) * .9995
    if d > tope:        # no llega: la paleta resbala sobre el costillar, como en el animal
        codo = menudillo + (codo - menudillo) * tope / d
        arriba = codo - girar(giro_alto) @ brazo
        d = tope
    abre = math.acos(max(-1, min(1, (a * a + d * d - b * b) / (2 * a * d))))
    hacia = angulo(menudillo - codo) + (abre if pata[0] == 'd' else -abre)   # la rodilla va adelante; el corvejón, atrás
    rodilla = codo + a * np.array([math.cos(hacia), math.sin(hacia)])
    salida = {}
    for hueso, de0, a0, de1, a1 in (('alto', 'arriba', 'codo', arriba, codo), ('medio', 'codo', 'rodilla', codo, rodilla),
                                    ('caña', 'rodilla', 'menudillo', rodilla, menudillo), ('casco', 'menudillo', 'punta', menudillo, punta)):
        g = angulo(a1 - de1) - angulo(j[a0] - j[de0])
        g = (g + math.pi) % (2 * math.pi) - math.pi
        salida[hueso] = (g, de1 - girar(g) @ j[de0])
    return salida


def alrededor(centro, giro, corre=(0, 0)):
    c = np.array(centro, float)
    return giro, c - girar(giro) @ c + np.array(corre, float)


def cuadro(f):
    """Los huesos en la fase f (0…1) del ciclo: filas (giro, dx, dz)."""
    baja = -.014 + .01 * math.cos(4 * math.pi * (f - .1))
    tabla = {'fijo': (0., (0, 0)), 'tronco': (0., (0, baja))}
    cabeceo = .045 * math.cos(4 * math.pi * (f - .32)) - .03
    tabla['cuello'] = alrededor(CRUZ, cabeceo, (0, baja))
    g, d = tabla['cuello']
    nuca = girar(g) @ np.array(NUCA) + d
    gc = cabeceo * .35
    tabla['cabeza'] = (gc, nuca - girar(gc) @ np.array(NUCA))
    tabla['cola'] = alrededor(MASLO, .07 * math.sin(2 * math.pi * f) - .05, (0, baja))
    for p in PATAS:
        for hueso, v in pata_en(p, (f - PISA[p]) % 1, baja).items():
            tabla[f'{hueso}-{p}'] = v
    return np.array([[tabla[h][0], *tabla[h][1]] for h in HUESOS])


def tabla():
    """Un cuadro por fila. En reposo todos los giros y corrimientos son cero, así que no hace falta guardarlo."""
    return np.array([cuadro(k / CUADROS) for k in range(CUADROS)])


# --- a qué huesos sigue cada punto ----------------------------------------------------------------------------------
def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def al_segmento(x, z, a, b):
    a, b = np.array(a), np.array(b)
    d = b - a
    t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d @ d), 0, 1)
    return np.hypot(x - a[0] - t * d[0], z - a[1] - t * d[1])


def pasado(x, z, antes, centro, despues, radio):
    """0 antes de la articulación, 1 después, con un paso suave de ancho `radio`."""
    u = lambda v: v / np.linalg.norm(v)
    c = np.array(centro)
    d = u(u(c - np.array(antes)) + u(np.array(despues) - c))
    return suave(-radio, radio, (x - c[0]) * d[0] + (z - c[1]) * d[1])


def pesos_cuerpo(p):
    """La piel: para cada punto, el peso de cada hueso."""
    x, y, z = p.T
    w = np.zeros((len(p), len(HUESOS)))
    for pata in PATAS:
        j = articulaciones(pata)
        lado = y if pata[1] == 'i' else -y
        delante = pata[0] == 'd'
        cerca = al_segmento(x, z, j['arriba'], j['codo'])
        de_lado = suave(.02, .1 if delante else .13, lado)
        en = (suave(.23, .07, cerca) if delante else suave(.3, .12, cerca)) * de_lado
        bajo = suave(.8, .7, z) * (np.abs(x - j['rodilla'][0]) < .34) * (lado > 0)
        en = np.maximum(en, bajo * np.maximum(de_lado, suave(.74, .68, z)))
        k1 = pasado(x, z, j['arriba'], j['codo'], j['rodilla'], .07) * en
        k2 = pasado(x, z, j['codo'], j['rodilla'], j['menudillo'], .042)
        k3 = pasado(x, z, j['rodilla'], j['menudillo'], j['punta'], .03)
        k2, k3 = k2 * (z < .66), k3 * (z < .25)
        w[:, INDICE[f'alto-{pata}']] = en - k1
        w[:, INDICE[f'medio-{pata}']] = k1 * (1 - k2)
        w[:, INDICE[f'caña-{pata}']] = k1 * k2 * (1 - k3)
        w[:, INDICE[f'casco-{pata}']] = k1 * k2 * k3
    resto = np.clip(1 - w.sum(1), 0, 1)
    en_cuello = pasado(x, z, (.1, 1.0), (.5, 1.24), (.99, 1.6), .2) * (x > .2) * suave(.95, 1.1, z)
    en_cabeza = pasado(x, z, (.7, 1.45), (1.0, 1.58), (1.2, 1.3), .07) * (x > .8)
    w[:, INDICE['tronco']] = resto * (1 - en_cuello)
    w[:, INDICE['cuello']] = resto * en_cuello * (1 - en_cabeza)
    w[:, INDICE['cabeza']] = resto * en_cuello * en_cabeza
    return w


def dos(w):
    """Los dos huesos que más pesan y el peso del segundo."""
    orden = np.argsort(-w, axis=1)[:, :2]
    fila = np.arange(len(w))
    a, b = w[fila, orden[:, 0]], w[fila, orden[:, 1]]
    return np.column_stack([orden, b / np.maximum(a + b, 1e-9)])


def mover(p, huesos, fila):
    """Los puntos puestos en un cuadro de la tabla."""
    salida = np.zeros_like(p)
    for k in (0, 1):
        g, dx, dz = fila[huesos[:, k].astype(int)].T
        c, s = np.cos(g), np.sin(g)
        q = np.column_stack([c * p[:, 0] - s * p[:, 2] + dx, p[:, 1], s * p[:, 0] + c * p[:, 2] + dz])
        salida += q * (1 - huesos[:, 2] if k == 0 else huesos[:, 2])[:, None]
    return salida


def pesos(sigue, p):
    """A qué sigue cada punto de una pieza, en el marco del caballo: dos huesos y el peso del segundo."""
    if sigue == 'cuerpo':
        return dos(pesos_cuerpo(p))
    w = np.zeros((len(p), len(HUESOS)))
    x, z = p[:, 0], p[:, 2]
    if sigue == 'collera':          # en el arranque del cuello: la mueve casi todo el tronco
        w[:, INDICE['tronco']], w[:, INDICE['cuello']] = .75, .25
    elif sigue == 'tirante':        # una punta en la collera y la otra en el balancín
        w[:, INDICE['tronco']] = suave(-1.2, .3, x)
        w[:, INDICE['fijo']] = 1 - w[:, INDICE['tronco']]
    elif sigue == 'cadena':
        w[:, INDICE['tronco']] = suave(.72, .95, z)
        w[:, INDICE['fijo']] = 1 - w[:, INDICE['tronco']]
    elif sigue == 'rienda':         # del freno, a la argolla de la collera, a las manos
        cabeza, tronco = suave(.55, 1.2, x), suave(-1.2, .4, x)
        w[:, INDICE['cabeza']] = cabeza
        w[:, INDICE['tronco']] = tronco * (1 - cabeza)
        w[:, INDICE['fijo']] = (1 - tronco) * (1 - cabeza)
    else:
        w[:, INDICE[sigue]] = 1
    return dos(w)
