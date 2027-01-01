"""Las medidas del monumento a Bolívar de la plaza, leídas de siete fotos calibradas entre sí (tools/estatua/README.md).

La unidad es el largo del dado de granito. Origen: el centro del pedestal, a la altura de la huella de la grada alta.
X va hacia la izquierda del caballo (el este), Y hacia atrás (el norte) y Z hacia arriba: la estatua mira a -Y, al sur.
"""
import math

# Metros por unidad. Con 2,4 la estatua mide 3,99 m de los cascos al pelo del jinete: los «4 metros» de la Biblioteca Nacional
# de Venezuela, y los que el cónsul Meyer dio en 1869 para la de Lima, el modelo. El pedestal con sus gradas da 3,67 m (la Cámara
# de Caracas dice 3,5).
METROS = 2.4

# Planta: un rectángulo con un tambor en cada testero. A cada altura todo crece lo mismo, el vuelo del perfil.
DADO = dict(ancho=0.3425, largo=0.5, radio=0.2734, centro=0.446)
PLINTO = dict(ancho=0.2701, largo=0.4482, radio=0.199, centro=0.5314)

# Perfil de las molduras: (vuelo sobre el dado, altura)
BASA = [
    (0.0993, 0.0), (0.0993, 0.2318), (0.0975, 0.2342), (0.0888, 0.2350),
    (0.0935, 0.2378), (0.0972, 0.2420), (0.0992, 0.2470), (0.0997, 0.2525), (0.0980, 0.2578), (0.0943, 0.2616), (0.0895, 0.2634),
    (0.0820, 0.2636), (0.0820, 0.2690),
    (0.0765, 0.2700), (0.0705, 0.2722), (0.0652, 0.2753), (0.0608, 0.2793), (0.0572, 0.2840), (0.0541, 0.2885), (0.0505, 0.2935), (0.0460, 0.2982), (0.0415, 0.3014), (0.0372, 0.3032),
    (0.0264, 0.3038), (0.0264, 0.3094),
    (0.0222, 0.3110), (0.0180, 0.3140), (0.0147, 0.3180), (0.0125, 0.3225), (0.0116, 0.3262),
    (0.0105, 0.3265), (0.0105, 0.3305), (0.0, 0.3312),
]
CORNISA = [
    (0.0, 1.0686), (0.0058, 1.0688), (0.0068, 1.0735), (0.0092, 1.0782), (0.0130, 1.0828), (0.0178, 1.0866), (0.0230, 1.0890),
    (0.0302, 1.0896), (0.0306, 1.0955),
    (0.0368, 1.0976), (0.0424, 1.1006), (0.0466, 1.1050), (0.0492, 1.1104), (0.0502, 1.1166),
    (0.0560, 1.1170), (0.0566, 1.1252), (0.0960, 1.1252), (0.0964, 1.1170),
    (0.1026, 1.1166), (0.1032, 1.1604),
    (0.1086, 1.1610), (0.1090, 1.1662), (0.1138, 1.1674),
    (0.1166, 1.1716), (0.1206, 1.1746), (0.1254, 1.1772), (0.1298, 1.1810), (0.1336, 1.1858), (0.1374, 1.1912), (0.1422, 1.1962), (0.1476, 1.1998),
    (0.1518, 1.2004), (0.1540, 1.2030), (0.1542, 1.2172),
]
CORONA = 1.2179   # la cara de arriba de la cornisa
PLINTO_ALTO = 1.3275   # y la del plinto de bronce que pisa el caballo

# Las dos gradas de granito claro: medio ancho, medio largo, altura del borde (la huella cae hacia afuera) y del pie
GRADAS = [
    dict(ancho=0.7135, largo=1.1468, borde=-0.0339, pie=-0.1653),
    dict(ancho=0.9960, largo=1.4560, borde=-0.1850, pie=-0.3120),
]
ARCO = 28   # lados de cada tambor


def contorno(planta, vuelo=0.0, lados=ARCO):
    """La planta a un vuelo dado: esquina, tambor del frente, dos esquinas, tambor de atrás y esquina. Siempre con los mismos vértices."""
    a, b, r, yc = planta['ancho'] + vuelo, planta['largo'] + vuelo, planta['radio'] + vuelo, planta['centro']
    abre = math.asin((b - yc) / r)
    frente = [(-r * math.cos(t), -yc - r * math.sin(t)) for t in (abre + (math.pi - 2 * abre) * i / lados for i in range(lados + 1))]
    atras = [(-x, -y) for x, y in frente]
    return [(-a, -b), *frente, (a, -b), (a, b), *atras, (-a, b)]


def tambor(x):
    """Dónde queda la cara del tambor de atrás a esa distancia del eje."""
    return DADO['centro'] + math.sqrt(DADO['radio'] ** 2 - x * x)


def tornear(planta, perfil, lados=ARCO):
    """Lleva el contorno por el perfil, de abajo arriba. Devuelve vértices y caras de cuatro lados, con la normal hacia afuera."""
    n = 2 * lados + 6
    vertices = [(x, y, z) for vuelo, z in perfil for x, y in contorno(planta, vuelo, lados)]
    caras = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(perfil) - 1) for i in range(n)]
    return vertices, caras


def tapa(planta, vuelo, z, lados=ARCO):
    """La cara de arriba, abierta en tres: el rectángulo y los dos tambores (un polígono cóncavo no se dibuja bien)."""
    v = [(x, y, z) for x, y in contorno(planta, vuelo, lados)]
    f0, f1, t0, t1 = 1, lados + 1, lados + 4, 2 * lados + 4
    return v, [(0, f0, f1, lados + 2, lados + 3, t0, t1, 2 * lados + 5), tuple(range(f0, f1 + 1)), tuple(range(t0, t1 + 1))]


def grada(g, z_dentro=0.0):
    """Una grada: la huella con su caída y la contrahuella."""
    a, b, zb, zp = g['ancho'], g['largo'], g['borde'], g['pie']
    a0, b0 = DADO['ancho'], DADO['largo']
    anillo = lambda x, y, z: [(-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    v = anillo(a, b, zp - 0.25) + anillo(a, b, zb) + anillo(a0, b0, z_dentro)
    return v, [(k * 4 + i, k * 4 + (i + 1) % 4, (k + 1) * 4 + (i + 1) % 4, (k + 1) * 4 + i) for k in range(2) for i in range(4)]
