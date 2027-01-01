"""Las cintas del escudo de atrás: el lema bajo la punta y una fecha a cada lado, con el nudo y los cabos de las ramas. No necesita Blender.

Por dónde pasan y cuánto salen se midió en las fotos 2 y 102. Que las de los lados lleven las fechas no se ve en ninguna foto: lo
dicen el decreto de 1836 y las láminas de la época. Mismo marco que blason.py: `u` crece hacia la derecha de quien mira desde atrás.
"""
import math

import numpy as np

import blason as bl
import medidas as md

# El eje de cada cinta hacia la derecha: (u, altura, ancho, cuánto sale el borde de arriba, cuánto el de abajo)
CENTRO = [(0, .5270, .044, .7817, .7947), (.030, .5285, .043, .7802, .7932), (.055, .5350, .039, .7766, .7896), (.078, .5470, .034, .7714, .7844),
          (.094, .5590, .031, .7668, .7798), (.1005, .5645, .030, .7640, .7765), (.1045, .5680, .029, .7575, .7690), (.1050, .5686, .029, .7500, .7610)]
VUELTA = [(.1045, .5684, .028, .7510, .7600), (.075, .5440, .028, .7520, .7600), (.045, .5170, .024, .7530, .7600), (.008, .4880, .016, .7560, .7600)]   # por detrás, hasta el nudo
LADO = [(.008, .4875, .022, .7690, .7650), (.030, .4885, .033, .7790, .7680), (.060, .4850, .037, .7810, .7660), (.090, .4805, .038, .7785, .7625),
        (.110, .4810, .038, .7755, .7590), (.1165, .4818, .037, .7715, .7560), (.1200, .4822, .036, .7650, .7500), (.1205, .4823, .035, .7570, .7430)]
COLA = [(.098, .4790, .030, .7450, .7380), (.122, .4740, .033, .7240, .7160), (.142, .4750, .037, .6980, .6910), (.158, .4758, .040, .6780, .6760)]
GRUESO, COMBA = .0035, .0014   # de la cinta, y lo que su lomo sale de la línea entre los dos bordes
MUESCA = .014                  # lo que las dos puntas de la cola de golondrina pasan de su medio
# Los cabos de las dos ramas, cruzados bajo el nudo: (u, altura, cuánto sale)
CABOS = [[(-.022, .502, .752), (-.002, .470, .760), (.027, .436, .752)], [(.022, .502, .746), (.002, .470, .748), (-.027, .436, .746)]]

_lema, _izquierda, _derecha = bl.textos()
ROTULOS = [dict(texto=_lema, cinta=CENTRO, centro=0, ancho=.104, alto=.0195, sale=.0042),
           dict(texto=_izquierda, cinta=LADO, centro=-.066, ancho=.084, alto=.0084, sale=.0032),
           dict(texto=_derecha, cinta=LADO, centro=.066, ancho=.082, alto=.0084, sale=.0032)]


def espejar(p):
    return np.asarray(p, float) * [-1, 1, 1]


def bordes(filas, lado=0, pasos=3):
    """Los dos bordes de una cinta, el de arriba y el de abajo, en (u, cuánto sale, altura). lado = 0: las dos mitades; ±1: ese lado."""
    f = bl.curva(filas, pasos)
    t = np.gradient(f[:, :2], axis=0)
    n = np.stack([-t[:, 1], t[:, 0]], -1) / np.hypot(*t.T)[:, None]
    n *= np.sign(n[:, 1:])   # el borde de arriba, siempre arriba
    medio = n * f[:, 2:3] / 2
    q = [np.stack([f[:, 0] + g * medio[:, 0], f[:, k], f[:, 1] + g * medio[:, 1]], -1) for g, k in ((1, 3), (-1, 4))]
    if lado == 0 and filas[0][0] == 0:
        return [np.vstack([espejar(p[:0:-1]), p]) for p in q]
    return [espejar(p[::-1]) for p in q] if lado < 0 else q


def escribir(rotulo, puntos):
    """De la línea de texto (x a lo largo, y hacia arriba, z hacia afuera, desde su centro) a la cara de su cinta."""
    arriba, abajo = bordes(rotulo['cinta'], np.sign(rotulo['centro']))
    eje, cruz = (arriba + abajo) / 2, arriba - abajo
    andado = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(eje[:, [0, 2]], axis=0).T))])
    andado -= np.interp(rotulo['centro'], eje[:, 0], andado)
    p = np.asarray(puntos, float)
    en = lambda a: np.stack([np.interp(p[:, 0], andado, a[:, k]) for k in range(3)], -1)
    ancho = np.linalg.norm(cruz, axis=1)
    sube, sigue = en(cruz / ancho[:, None]), en(np.gradient(eje, andado, axis=0))
    sube /= np.linalg.norm(sube, axis=1)[:, None]
    fuera = np.cross(sube, sigue)
    fuera /= np.linalg.norm(fuera, axis=1)[:, None] * np.sign(fuera[:, 1:2])
    comba = COMBA * (1 - (2 * p[:, 1] / np.interp(p[:, 0], andado, ancho)) ** 2)
    return en(eje) + sube * p[:, 1:2] + fuera * (p[:, 2] + comba)[:, None]


def tira(arriba, abajo, muesca=0):
    """La cinta con su grueso: el lomo algo combado, los cantos y el dorso. Puntos en el marco del modelo y caras hacia afuera."""
    lomo = (arriba + abajo) / 2 + [0, COMBA, 0]
    if muesca:
        punta = 0 if abs(arriba[0, 0]) > abs(arriba[-1, 0]) else -1
        largas = [np.copy(p) for p in (arriba, abajo)]
        for p in largas:
            p[punta, 0] += muesca * np.sign(p[punta, 0])
            p[punta, 1] = md.tambor(p[punta, 0]) + (p[punta, 1] - md.tambor(lomo[punta, 0]))
        arriba, abajo = largas
    atras = [0, GRUESO, 0]
    filas = np.stack([arriba, lomo, abajo, abajo - atras, lomo - atras, arriba - atras], 1)
    if filas[-1, 1, 0] < filas[0, 1, 0]:
        filas = filas[::-1]   # siempre de izquierda a derecha
    n, k = filas.shape[:2]
    v = filas.reshape(-1, 3) * [-1, 1, 1]
    caras = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)]
    u = (n - 1) * k
    return v, [*caras, (5, 4, 1, 0), (4, 3, 2, 1), (u, u + 1, u + 4, u + 5), (u + 1, u + 2, u + 3, u + 4)]


def nudo(anchos=7, altos=9):
    """Una vuelta de la cinta, ceñida, con sus pliegues: tapa donde se juntan todas."""
    a, b = np.linspace(-1, 1, anchos), np.linspace(0, math.pi, altos)
    filas = []
    for t in b:
        aprieta = 1 - .22 * math.sin(t) ** 2   # más estrecho por la mitad
        filas.append([(.0135 * aprieta * x, .7560 + (.0290 - .0045 * x * x + .0012 * math.cos(3 * math.pi * x)) * math.sin(t), .4870 + .0195 * math.cos(t)) for x in a])
    v = np.array(filas).reshape(-1, 3)
    n = len(v)
    dorso = np.stack([v[:, 0], np.full(n, .7560), v[:, 2]], -1)
    v = np.vstack([v, dorso]) * [-1, 1, 1]
    c = bl.cuadros(altos, anchos)
    borde = [*range(anchos - 1), *range(anchos - 1, n - 1, anchos), *range(n - 1, n - anchos, -1), *range(n - anchos, 0, -anchos)]
    cantos = [(p, q, q + n, p + n) for p, q in zip(borde, borde[1:] + borde[:1])]
    return v, [*map(tuple, c.tolist()), *cantos, *[tuple(x + n for x in reversed(q)) for q in c.tolist()]]


def piezas():
    """Todas las cintas, por su nombre: cada una, sus puntos y sus caras."""
    a_los_lados = lambda filas, **k: [tira(*bordes(filas, g), **k) for g in (-1, 1)]
    return {'lema': [tira(*bordes(CENTRO))], 'vueltas': a_los_lados(VUELTA), 'fechas': a_los_lados(LADO), 'colas': a_los_lados(COLA, muesca=MUESCA), 'nudo': [nudo()]}
