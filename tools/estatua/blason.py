"""El blasón de 1836 del escudo de atrás, como relieve: cuánto sale cada punto de la cara. No necesita Blender.

Se dibuja como lo ve quien está detrás de la estatua: `u` crece hacia su derecha (en el modelo, hacia -X) y `z` hacia arriba, en
unidades del pedestal. Qué lleva, con qué fuente y con cuánta certeza en cada época está en escudo-1836.json. La chapa se midió
en las fotos 2 y 102; las figuras siguen la lámina de Ker Porter (1836) y su detalle es una reconstrucción.
"""
import json
import math
from pathlib import Path

import numpy as np

CONFIG = json.loads((Path(__file__).resolve().parent / 'escudo-1836.json').read_text(encoding='utf-8'))

ANCHO, ALTO, HOMBRO, PUNTA = .108, .829, .640, .5515   # medio ancho, borde de arriba, hasta dónde bajan rectos los lados y punta de abajo
BORDE_Y, FLECHA = .770, .0197   # hasta dónde llega la cara en los bordes de los lados, y cuánto más sale por el eje
CANTO, REPISA, DORSO = .016, .020, .690   # el grueso de la chapa, lo que se recoge por detrás y hasta dónde entra, detrás de la cara del tambor
MARCO, NERVIO = .017, .0024     # ancho del marco, que da toda la vuelta, y medio ancho de las divisiones
HONDO, HONDO_ABAJO = .0046, .0026   # lo que se hunden los dos cuarteles de arriba y el de abajo
BISEL, PASO = .0016, .0005     # lo que ocupa el escalón de cada filo, y el lado de la rejilla de las figuras

# Medio contorno, de arriba a la punta: (distancia al eje, altura)
CONTORNO = [(.108, .829), (.108, .700), (.108, .650), (.108, .632), (.1050, .6175), (.0970, .6065), (.0835, .5990), (.0665, .5925), (.0465, .5855), (.0255, .5770), (.0110, .5660), (0, PUNTA)]


def relieve_unico(config):
    """El tipo de escudo que lleva el pedestal. Es un solo relieve para todas las épocas: la ley cambia, el bronce no."""
    tipos = {e['relieve'] for e in config['epocas'] if e['relieve']}
    if tipos != {config['tipo']}:
        raise ValueError(f"aquí se dibuja el escudo de {config['tipo']}, y las épocas piden {sorted(tipos)}")
    return config['tipo']


def textos():
    """Lo que se lee en las cintas: el lema y las dos fechas."""
    return [CONFIG['lema'], *CONFIG['leyendas']]


# ---- herramientas del relieve

def curva(puntos, pasos=6):
    """Una curva suave (Catmull-Rom) que pasa por los puntos, con las columnas que traigan."""
    p = np.asarray(puntos, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    t = np.linspace(0, 1, pasos, endpoint=False)[:, None]
    tramos = [.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(q, q[1:], q[2:], q[3:])]
    return np.vstack([*tramos, p[-1:]])


def escalon(x, desde, ancho):
    """De 0 a 1 al pasar por `desde`, sin quiebres."""
    t = np.clip((x - desde) / ancho, 0, 1)
    return t * t * (3 - 2 * t)


def al_tramo(u, z, a, b):
    """Distancia al segmento de a hacia b y por dónde de él cae cada punto (0…1)."""
    du, dz = b[0] - a[0], b[1] - a[1]
    t = np.clip(((u - a[0]) * du + (z - a[1]) * dz) / max(du * du + dz * dz, 1e-12), 0, 1)
    return np.hypot(u - a[0] - t * du, z - a[1] - t * dz), t


def rollo(u, z, puntos):
    """Medio cilindro tumbado sobre el campo, de grosor y alto variables. puntos: (u, z, radio, alto)."""
    h = np.zeros(np.shape(u))
    for a, b in zip(puntos, puntos[1:]):
        r = max(a[2], b[2])
        cerca = (u > min(a[0], b[0]) - r) & (u < max(a[0], b[0]) + r) & (z > min(a[1], b[1]) - r) & (z < max(a[1], b[1]) + r)
        d, t = al_tramo(u[cerca], z[cerca], a, b)
        r, alto = a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t
        h[cerca] = np.maximum(h[cerca], alto * np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1)))
    return h


def fundir(partes, dureza=5):
    """Varias partes de un mismo cuerpo: donde se encuentran, una pasa a la otra sin filo. Con más dureza, se marca el pliegue."""
    return sum(p ** dureza for p in partes) ** (1 / dureza)


def encima(*partes):
    """Cosas distintas, unas sobre otras: se ve la que más sale."""
    return np.maximum.reduce(partes)


# ---- la chapa

def cara(u):
    """Hasta dónde llega la cara lisa del escudo. Es convexa, como el tambor que tiene detrás."""
    return BORDE_Y + FLECHA * (1 - (np.asarray(u) / ANCHO) ** 2)


def arco(u):
    """La altura de la división entre los cuarteles de arriba y el de abajo."""
    return .7265 - .0130 * (np.asarray(u) / ANCHO) ** 2


def borde():
    """El medio contorno, ya suave, de arriba a la punta."""
    return curva(CONTORNO, 5)


def medio_ancho(z):
    c = borde()[::-1]
    return np.interp(z, c[:, 1], c[:, 0])


def orilla(u, z):
    """Distancia de cada punto al canto de la chapa; negativa por fuera."""
    u, c = np.abs(u), borde()
    abajo = [al_tramo(u, z, a, b)[0] for a, b in zip(c, c[1:]) if b[1] < HOMBRO]   # por arriba y por los lados el canto es recto
    return np.minimum.reduce([ANCHO - u, ALTO - z, *abajo]) * np.where(u > medio_ancho(z), -1, 1)


def chapa(u, z):
    """El marco, a ras de la cara; los tres cuarteles, hundidos, y el pie, que se abre en un labio y sale por la punta."""
    d, sobre = orilla(u, z), z - arco(u)
    dentro = escalon(d, MARCO, BISEL)
    arriba = dentro * escalon(sobre, NERVIO, BISEL) * escalon(np.abs(u), NERVIO, BISEL)
    abajo = dentro * escalon(-sobre, NERVIO, BISEL)
    bajo = 1 - escalon(z, .600, .035)   # el labio solo va por el contorno de abajo
    labio = .0030 * np.clip(1 - d / .013, 0, 1) ** 2 * bajo + .0080 * np.clip(1 - np.hypot(u, z - PUNTA) / .040, 0, 1) ** 2
    canto = .0022 * np.clip(1 - d / .0024, 0, 1) * (1 - bajo)
    return labio - HONDO * arriba - HONDO_ABAJO * abajo - canto


# ---- el manojo de mieses

EJE_MIESES, ATADURA, ABANICO = -.0470, .7590, (.0300, .0335)   # su eje, la altura del nudo y los semiejes del abanico de espigas
LARGO_ESPIGA = .0126


def espigas():
    """Dónde va el centro de cada espiga y hacia dónde apunta: una por provincia, en abanico, como en la lámina."""
    n, abre = CONFIG['espigas'], math.radians(84)
    q = []
    for k in range(n):
        a = -abre + 2 * abre * k / (n - 1)
        u, z = EJE_MIESES + ABANICO[0] * math.sin(a), ATADURA + .0088 + ABANICO[1] * math.cos(a)
        q.append((u, z, math.atan2(z - ATADURA + .004, u - EJE_MIESES)))
    return q


def espiga(u, z, k):
    """Una espiga: los granos en dos hileras, abiertos hacia la punta, y el último al final."""
    cu, cz, a = espigas()[k]
    en = lambda t, lado=0: (cu + math.cos(a) * LARGO_ESPIGA / 2 * t - math.sin(a) * lado, cz + math.sin(a) * LARGO_ESPIGA / 2 * t + math.cos(a) * lado)
    eje = rollo(u, z, [(*en(-1), .0009, .0032), (*en(.3), .0013, .0046), (*en(.55), .0012, .0048), (*en(1), .0004, .0024)])
    granos = [rollo(u, z, [(*en(t, lado * .0007), .0009, .0046), (*en(t + .22, lado * .0015), .0012, .0054), (*en(t + .50, lado * .0024), .0004, .0032)]) for t in (-.85, -.42, .01) for lado in (-1, 1)]
    return encima(eje, *granos)


def mieses(u, z):
    """Trece espigas con sus tallos, atados por la mitad, y el pie abierto."""
    partes = []
    for k, (cu, cz, a) in enumerate(espigas()):
        g = k - (CONFIG['espigas'] - 1) / 2
        pie = (cu - math.cos(a) * LARGO_ESPIGA * .45, cz - math.sin(a) * LARGO_ESPIGA * .45)
        codo = (EJE_MIESES + (cu - EJE_MIESES) * .40, ATADURA + .0026 + (cz - ATADURA) * .50)
        nace = (EJE_MIESES + .00078 * g, ATADURA)
        tallo = curva([(*nace, .0011, .0038), (*codo, .0010, .0030), (*pie, .0009, .0026)], 5)
        baja = (EJE_MIESES + .00190 * g, .7378 + .0012 * math.sin(k * 2.4))
        partes += [rollo(u, z, tallo), rollo(u, z, [(*nace, .0012, .0042), (*baja, .0015, .0036)]), espiga(u, z, k)]
    nudo = rollo(u, z, [(EJE_MIESES + s * .0054, ATADURA + .0005 * abs(s), .0019, .0062) for s in (-1, 0, 1)])
    return encima(*partes, nudo)


# ---- las armas y los pabellones

CORONA = (.0480, .7725, .0118)   # centro y radio


def lanza(u, z, punta, regaton):
    """Un asta con su moharra de hoja."""
    (a, b), (c, d) = punta, regaton
    largo = math.hypot(c - a, d - b)
    en = lambda x: (a + (c - a) * x / largo, b + (d - b) * x / largo)
    return encima(rollo(u, z, [(*en(.0085), .0013, .0044), (c, d, .0013, .0040)]),
                  rollo(u, z, [(a, b, .0004, .0024), (*en(.0062), .0023, .0048), (*en(.0100), .0009, .0046)]))


def sable(u, z, pomo, punta):
    """Un sable con la empuñadura arriba: el puño, la guarda y la hoja, apenas curva."""
    (a, b), (c, d) = pomo, punta
    largo = math.hypot(c - a, d - b)
    tu, tz = (c - a) / largo, (d - b) / largo
    en = lambda x, lado: (a + tu * x - tz * lado, b + tz * x + tu * lado)
    hoja = curva([(*en(.0125, 0), .0018, .0054), (*en(largo * .6, .0016), .0017, .0050), (c, d, .0005, .0028)], 6)
    guarda = curva([(*en(.0006, 0), .0009, .0048), (*en(.0040, -.0044), .0010, .0050), (*en(.0118, -.0032), .0010, .0052)], 5)
    return encima(rollo(u, z, [(a, b, .0017, .0056), (*en(.0110, 0), .0014, .0054)]), rollo(u, z, [(*en(.0124, -.0038), .0012, .0056), (*en(.0124, .0032), .0012, .0056)]), rollo(u, z, guarda), rollo(u, z, hoja))


def pano(u, z, asta, medio, vuelo, pliegues, hilos=44):
    """Una bandera que cae de su asta. Se teje con hilos de arriba abajo; los pliegues se marcan más cuanto más baja."""
    asta, medio, vuelo = (np.array(p) for p in (asta, medio, vuelo))
    partes = []
    for i in range(hilos):
        s = i / (hilos - 1)
        a, b, c = (p[0] + (p[1] - p[0]) * s for p in (asta, medio, vuelo))
        ola = .5 + .5 * math.cos(2 * math.pi * pliegues * s)   # 1 en el lomo del pliegue, 0 en el fondo
        c = c + np.array([0, -.0016 * ola])
        partes.append(rollo(u, z, curva([(*a, .0015, .0024), (*b, .0015, .0015 + .0014 * ola), (*c, .0011, .0009 + .0021 * ola)], 4)))
    return fundir(partes, 4)


def corona(u, z):
    """La corona de laurel que enlaza las armas: dos ramas que suben del pie, con sus hojas."""
    cu, cz, r = CORONA
    partes = []
    for lado in (-1, 1):
        en = lambda a: (cu + lado * r * math.sin(a), cz - r * math.cos(a))
        partes.append(rollo(u, z, [(*en(a), .0013, .0068) for a in np.linspace(.05, 2.85, 14)]))
        for a in np.linspace(.25, 2.7, 8):
            p = en(a)
            for g in (a - .62, a + .62):
                hoja = lambda x: (p[0] + lado * x * math.cos(g), p[1] + x * math.sin(g))
                partes.append(rollo(u, z, [(*p, .0008, .0066), (*hoja(.0032), .0017, .0072), (*hoja(.0064), .0004, .0050)]))
    return encima(*partes)


def trofeos(u, z):
    """Dos lanzas con sus pabellones y dos sables, cruzados y enlazados por la corona."""
    return encima(pano(u, z, [(.0172, .7985), (.0400, .7770)], [(.0098, .7880), (.0330, .7665)], [(.0094, .7680), (.0268, .7510)], 3.5),
                  pano(u, z, [(.0560, .7735), (.0790, .7530)], [(.0550, .7560), (.0790, .7460)], [(.0530, .7400), (.0765, .7375)], 3.5),
                  lanza(u, z, (.0105, .8050), (.0800, .7375)), lanza(u, z, (.0260, .8060), (.0872, .7450)),
                  sable(u, z, (.0620, .8040), (.0345, .7390)), sable(u, z, (.0770, .8015), (.0490, .7355)), corona(u, z))


# ---- el caballo

# En los píxeles de la lámina ampliada: eje de los cuarteles en 740, el suelo en 697. Cada parte: (x, y, radio, alto en milésimas)
ESCALA, CORRE, SUELO = .000165, -.0060, .6055
CUERPO = [
    [(606, 400, 75, 8.2), (684, 405, 74, 7.4), (770, 402, 77, 8.0), (852, 390, 78, 8.2)],                                             # el tronco
    [(618, 396, 70, 8.4), (588, 448, 59, 8.6), (556, 500, 37, 7.0), (520, 536, 25, 5.8), (502, 556, 20, 5.4)],                        # el anca
    [(502, 556, 19, 5.4), (496, 616, 12.5, 4.8), (490, 664, 14.5, 4.8), (488, 688, 12, 4.6)],
    [(838, 396, 70, 8.4), (850, 462, 48, 8.4), (864, 530, 28, 6.2), (896, 588, 19, 5.8), (936, 640, 12.5, 5.0), (966, 676, 14, 5.0), (984, 690, 12, 4.6)],   # la mano de apoyo
    [(848, 372, 80, 7.8), (854, 300, 68, 8.0), (862, 240, 53, 8.0), (872, 190, 42, 7.8)],                                             # el cuello
]
CABEZA = [(872, 158, 41, 9.4), (842, 180, 43, 9.8), (804, 192, 31, 9.0), (772, 208, 24, 8.4), (756, 216, 19, 7.6)]                    # vuelta hacia atrás
LEJOS = [
    [(672, 448, 44, 4.8), (694, 508, 27, 4.0), (674, 556, 19, 3.6), (670, 572, 18, 3.6), (712, 622, 12, 3.0), (752, 664, 13, 3.0), (772, 684, 11, 2.8)],
    [(922, 420, 40, 5.4), (940, 466, 27, 4.8), (984, 488, 19, 4.2), (1012, 498, 18, 4.0), (1060, 532, 12.5, 3.4), (1092, 564, 13, 3.4), (1106, 577, 11.5, 3.2)],
]
CASCOS = [[(488, 684, 12, 4.8), (497, 701, 19, 5.2)], [(984, 686, 12, 5.0), (996, 701, 19, 5.4)], [(772, 682, 11, 3.2), (784, 700, 18, 3.6)]]   # los que pisan, planos por debajo
CASCO_AL_AIRE = [(1106, 577, 12, 3.4), (1136, 596, 19, 4.0)]
OREJAS = [[(858, 126, 12, 9.0), (846, 92, 4, 6.0)], [(886, 120, 12, 9.6), (890, 86, 4, 6.4)]]
OJO, OLLAR = (822, 166), (764, 206)
CRINES = [
    [(884, 124, 18, 10.8), (940, 148, 20, 10.6), (974, 205, 18, 9.6), (986, 275, 16, 8.0), (976, 352, 5, 4.6)],
    [(884, 144, 12, 10.8), (934, 180, 20, 10.9), (962, 240, 19, 10.0), (968, 310, 17, 8.8), (950, 388, 5, 5.4)],
    [(886, 168, 10, 10.0), (926, 222, 20, 10.9), (944, 285, 19, 10.2), (944, 350, 16, 9.2), (930, 424, 5, 6.0)],
    [(890, 196, 8, 9.0), (914, 268, 19, 10.8), (922, 330, 18, 10.2), (920, 392, 15, 9.4), (914, 462, 5, 6.6)],
    [(896, 232, 6, 8.4), (898, 315, 16, 10.6), (900, 372, 15, 10.0), (898, 432, 5, 8.0)],
]
COLA = [
    [(586, 352, 20, 7.0), (520, 354, 30, 5.6), (440, 378, 42, 4.9), (384, 406, 36, 4.2), (350, 428, 22, 3.2)],   # la masa
    [(592, 346, 18, 8.0), (530, 336, 16, 7.0), (455, 342, 17, 6.2), (385, 364, 15, 5.2), (318, 402, 5, 3.0)],
    [(588, 350, 17, 8.0), (528, 350, 17, 7.1), (455, 366, 19, 6.3), (390, 394, 16, 5.3), (326, 430, 5, 3.0)],
    [(584, 356, 16, 7.8), (524, 364, 16, 6.9), (462, 391, 18, 6.1), (406, 421, 15, 5.1), (346, 452, 5, 3.0)],
    [(580, 362, 14, 7.6), (524, 379, 14, 6.6), (474, 412, 16, 5.8), (428, 443, 13, 4.8), (380, 470, 5, 2.8)],
]


def de_la_lamina(puntos, pasos=0):
    """De los píxeles de la lámina a la cara del escudo."""
    q = [((x - 740) * ESCALA + CORRE, SUELO + (697 - y) * ESCALA, r * ESCALA, h / 1000) for x, y, r, h in puntos]
    return curva(q, pasos) if pasos else q


def caballo(u, z):
    """El caballo indómito: al trote hacia la derecha de quien mira, con la cabeza vuelta y la cola al aire."""
    lleva = lambda partes, pasos=0: [rollo(u, z, de_la_lamina(p, pasos)) for p in partes]
    hoyo = lambda p, hondo, radio: hondo * np.exp(-((u - (p[0] - 740) * ESCALA - CORRE) ** 2 + (z - SUELO - (697 - p[1]) * ESCALA) ** 2) / radio ** 2)
    cabeza = encima(*lleva([CABEZA], 12), *lleva(OREJAS))
    cabeza = np.where(cabeza > 0, np.maximum(cabeza - hoyo(OJO, .0016, .0011) - hoyo(OLLAR, .0012, .0009), .0005), 0)
    cascos = encima(*lleva(CASCOS)) * (z > SUELO - .0008)
    al_aire = lleva([CASCO_AL_AIRE])[0] * (z > SUELO + .0140 + (u - .0560) * .22)   # la palma del casco
    return encima(fundir(lleva(CUERPO, 12), 4), cabeza, *lleva(LEJOS, 6), cascos, al_aire, fundir(lleva(CRINES, 6), 10), fundir(lleva(COLA, 6), 10), terreno(u, z))


def terreno(u, z):
    """El suelo que pisa, como en la lámina: llena el pie del cuartel, de un horizonte algo desigual hasta el marco."""
    horizonte = SUELO + .0005 * np.sin(u * 210) - .0004 * np.sin(u * 97 + 1)
    llano = .0016 + .0003 * np.sin(u * 330 + z * 500)
    return np.where((z < horizonte) & (orilla(u, z) > MARCO), np.clip(llano - HONDO_ABAJO - chapa(u, z), 0, None), 0)


# ---- las mallas

FIGURAS = {'mieses': mieses, 'trofeos': trofeos, 'caballo': caballo}
# Cuánto entra en la chapa el borde de cada figura, para que no quede rendija. El suelo del caballo llega al pie del cuartel,
# donde la malla de la chapa, que lleva pocos puntos, se aparta más de su fórmula
HUNDE = {'mieses': .0014, 'trofeos': .0014, 'caballo': .0028}


def cuadros(filas, columnas):
    """Los cuadriláteros de una rejilla cuyas filas bajan y cuyas columnas van a la derecha de quien mira: la cara queda hacia él."""
    i, j = np.meshgrid(np.arange(filas - 1), np.arange(columnas - 1), indexing='ij')
    a = i * columnas + j
    return np.stack([a, a + columnas, a + columnas + 1, a + 1], -1).reshape(-1, 4)


FRANJA = np.array([0, .0024, .0098, MARCO, MARCO + BISEL])   # a qué distancia del canto va cada línea del marco
ESQUINA = .034   # por dónde dobla el marco, en camino por el contorno desde el hombro


def pie():
    """El contorno del pie, del hombro a la punta, en puntos muy seguidos: dónde está cada uno, hacia dónde queda el campo y lo andado."""
    c = curva(CONTORNO, 40)
    c = np.vstack([[ANCHO, HOMBRO], c[c[:, 1] < HOMBRO]])
    t = np.gradient(c, axis=0)
    t /= np.hypot(*t.T)[:, None]
    return c, np.stack([t[:, 1], -t[:, 0]], -1), np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))])


def rejilla_de_chapa():
    """Los puntos de la cara, con una línea en cada filo: así sale limpia con pocos triángulos. El marco sigue el contorno hasta la punta."""
    campo = np.array([0, NERVIO, NERVIO + BISEL, .025, .046, .068])   # las columnas de media cara, desde el eje, y después las del marco
    u = np.concatenate([campo, ANCHO - FRANJA[::-1]])
    a = arco(u)
    alturas = [*(ALTO - FRANJA), a + NERVIO + BISEL, a + NERVIO, a - NERVIO, a - NERVIO - BISEL, .690, .665, HOMBRO]
    filas = [np.stack([u, np.broadcast_to(z, u.shape)], -1) for z in alturas]
    c, n, s = pie()
    en = lambda x, d: np.stack([np.interp(x, s, c[:, k] + d * n[:, k]) for k in (0, 1)], -1)
    vueltas = []
    for d in FRANJA[::-1]:
        al_lado = [en(ESQUINA + 1.2 * (e - d), min(d, e)) for e in FRANJA[::-1]]   # donde el marco dobla
        linea = c + d * n
        eje = s[np.argmax(linea[:, 0] <= 0)] if (linea[:, 0] <= 0).any() else s[-1]   # aquí se encuentran las dos mitades
        desde = ESQUINA + 1.2 * (FRANJA[-1] - d)
        al_pie = [en(desde + (eje - desde) * (1 - x / u[len(campo)]), d) for x in campo]
        al_pie[0][0] = 0
        vueltas.append(np.array([*al_pie, *al_lado]))
    baja = np.array([en(.5 * (ESQUINA + 1.2 * (e - FRANJA[-1])), e) for e in FRANJA[::-1]])   # una fila entre el hombro y la esquina
    medio = (filas[-1] + vueltas[0]) / 2
    medio[len(campo):] = baja
    media = np.array([*filas, medio, *vueltas])
    espejo = media[:, :0:-1] * [-1, 1]
    U, Z = np.moveaxis(np.concatenate([espejo, media], 1), -1, 0)
    return U, Z


def malla_de_chapa():
    """La cara con su relieve, el canto y, más adentro y en sombra, lo que la une al tambor."""
    U, Z = rejilla_de_chapa()
    filas, columnas = U.shape
    v = np.stack([-U, cara(U) + chapa(U, Z), Z], -1).reshape(-1, 3)
    c = cuadros(filas, columnas)
    i, j = np.arange(filas), np.arange(columnas)
    vuelta = np.concatenate([j[:0:-1], i * columnas, (filas - 1) * columnas + j[1:], (i[-2:0:-1] + 1) * columnas - 1])   # el canto: arriba, lado, pie y el otro lado
    p = v[vuelta]
    hondo = .5 * (ALTO + HOMBRO)   # los anillos de atrás se encogen hacia un punto del medio
    encoge = lambda q, x: np.stack([q[:, 0] * (1 - x / ANCHO), q[:, 1], hondo + (q[:, 2] - hondo) * (1 - x / (ALTO - hondo))], -1)
    labio = np.clip((HOMBRO - p[:, 2]) / .05, 0, 1) * .006   # por debajo el canto se recoge y deja el labio al aire
    recogido = np.stack([p[:, 0], p[:, 1] - CANTO, p[:, 2] + labio], -1)
    repisa = encoge(recogido, REPISA)
    fondo = np.stack([repisa[:, 0], np.full(len(p), DORSO), repisa[:, 2]], -1)
    n, a = len(vuelta), len(v)
    k = np.arange(n)
    s = np.roll(k, -1)
    anillos = [vuelta, *(a + i * n + k for i in range(3))]
    cantos = [np.stack([de[k], hasta[k], hasta[s], de[s]], -1) for de, hasta in zip(anillos, anillos[1:])]
    return np.vstack([v, recogido, repisa, fondo]), np.vstack([c, *cantos])


def alisar_borde(u, z, caras, veces=3):
    """Quita los dientes que deja la rejilla en el borde de una figura: cada punto del borde, al medio de sus vecinos."""
    lados = np.sort(np.stack([caras, np.roll(caras, -1, 1)], -1).reshape(-1, 2), 1)
    unicos, cuantas = np.unique(lados, axis=0, return_counts=True)
    a, b = unicos[cuantas == 1].T
    p = np.stack([u, z], -1)
    de, con = np.concatenate([a, b]), np.concatenate([b, a])
    vecinos = np.bincount(de, minlength=len(p))[:, None]
    for _ in range(veces):
        suma = np.stack([np.bincount(de, p[con, k], len(p)) for k in (0, 1)], -1)
        p = np.where(vecinos > 0, .5 * p + .5 * suma / np.maximum(vecinos, 1), p)
    return p.T, vecinos[:, 0] > 0


def malla_de_figura(figura, hunde, paso=PASO):
    """Una figura recortada sobre la chapa, con su borde hundido en ella."""
    U, Z = np.meshgrid(np.arange(-ANCHO, ANCHO + paso / 2, paso), np.arange(ALTO, PUNTA - paso / 2, -paso))
    hay = figura(U, Z) > 0
    celdas = cuadros(*hay.shape)
    celdas = celdas[hay.ravel()[celdas].any(1)]
    usados, nuevo = np.unique(celdas, return_inverse=True)
    caras = nuevo.reshape(-1, 4)
    (u, z), al_borde = alisar_borde(U.ravel()[usados], Z.ravel()[usados], caras)
    h = np.where(al_borde, -hunde, np.maximum(figura(u, z), 0))
    return np.stack([-u, cara(u) + chapa(u, z) + h, z], -1), caras


def pieza(nombre):
    """Los vértices, en el marco del modelo, y las caras de la chapa o de una de las figuras."""
    return malla_de_chapa() if nombre == 'chapa' else malla_de_figura(FIGURAS[nombre], HUNDE[nombre])
