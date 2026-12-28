"""La guacamaya posada: erguida, con las alas plegadas sobre el lomo, las patas agarradas y la cola colgando.

Comparte con la de vuelo la textura entera (cabeza, cuerpo, pico, ojos, timoneras); solo el ala plegada tiene su
propia isla. El origen es el punto donde agarra: así se apoya en una cumbrera o en una copa sin más cuentas.
"""
import numpy as np

import anatomia as A
import vuelo as V
from atlas import uv_en
from curvas import caras_de_rejilla, suave, unitario
from malla import PIEL, PLUMA, PLUMON, Malla
from plumas import CONTORNOS, tira

MM = 1e-3
HUESOS = ['cuerpo', 'cabeza', 'cola', 'pata_i', 'pata_d']
H = {n: i for i, n in enumerate(HUESOS)}
FIN_CASCARA = 0.84  # hasta aquí la cáscara del ala; de aquí a la punta, las primarias sueltas en escalera
DETALLE = [
    {'cabeza': 15, 'cuerpo': 16, 'ruedo': 24, 'pico': (11, 14), 'ala': (17, 9), 'columnas': 3, 'patas': True, 'gajos': 12},
    {'cabeza': 7, 'cuerpo': 7, 'ruedo': 12, 'pico': (5, 8), 'ala': (8, 5), 'columnas': 2, 'patas': False, 'gajos': 6},
]


def del_ojo(z, y, x=0.0):
    """Un punto dado en mm desde el ojo, en el marco del ave posada."""
    return np.array([x, y + A.OJO_POSADA[1], z + A.OJO_POSADA[0]]) * MM


def mover_cabeza(p):
    """De la cabeza en vuelo a la de la posada: es la misma, corrida."""
    d = (A.OJO_POSADA - A.OJO_VUELO) * MM
    return p + np.array([0.0, d[1], d[0]])


def mover_cola(p, vector=False):
    """De la cola en vuelo (hacia atrás) a la de la posada (colgando en el eje del cuerpo)."""
    a = np.radians(A.CAIDA_POSADA)
    p = np.asarray(p, float) - (0 if vector else A.RAIZ_COLA)
    c, s = np.cos(a), np.sin(a)
    girado = np.stack([p[..., 0], p[..., 1] * c + p[..., 2] * s, p[..., 2] * c - p[..., 1] * s], -1)
    return girado if vector else girado + del_ojo(A.RAIZ_COLA_POSADA[2], A.RAIZ_COLA_POSADA[1])


def huesos_del_cuerpo(s):
    s = np.asarray(s, float)
    adelante = s < 0.6
    return (np.zeros(s.shape, int), np.where(adelante, H['cabeza'], H['cola']),
            np.where(adelante, suave(0.42, 0.22, s), 0.8 * suave(0.82, 1.0, s)))


def agregar_ala(m, d):
    """El ala plegada: una cáscara sobre el costado y, al final, las puntas de las primarias en escalera."""
    P = A.ala_plegada()
    nu, nv = d['ala']
    ps = FIN_CASCARA * np.linspace(0, 1, nu) ** 1.12
    qs = np.linspace(0, 1, nv)
    p, q = np.meshgrid(ps, qs, indexing='ij')
    v = P(p, q)
    h = 2e-3
    n = unitario(np.cross(P(p, q + h) - P(p, q - h), P(np.minimum(p + h, 1), q) - P(np.maximum(p - h, 0), q)))
    n = n * np.sign(np.sum(n * (v - np.array([0, 0.12, -0.02])), -1, keepdims=True))
    # el canto: el borde se mete hacia el cuerpo, para que la cáscara no parezca una lámina
    canto = np.maximum(suave(0.10, 0.0, q), np.maximum(suave(0.90, 1.0, q), suave(0.05, 0.0, p)))
    v = v - n * (canto * 7.0 * MM)[..., None]
    caras = V.orientar(v.reshape(-1, 3), caras_de_rejilla(nu, nv), n.reshape(-1, 3))
    peso = 0.85 * suave(0.52, 0.80, p.ravel())
    m.agregar(v.reshape(-1, 3), caras, uv_en('ala_plegada', p.ravel(), q.ravel()), PLUMON, H['cuerpo'], H['cola'], peso,
              normales=n.reshape(-1, 3), nombre='ala_plegada')['par'] = True
    for k in range(6 if d['columnas'] == 3 else 3):
        agregar_punta(m, P, k if d['columnas'] == 3 else 2 * k, d)


def normal_del_ala(P, p, q):
    """Hacia dónde mira el ala plegada en (p, q), hacia afuera del cuerpo, y hacia dónde crece `q`."""
    ancho = P(p, q + .02) - P(p, q - .02)
    n = unitario(np.cross(ancho, P(min(p + .01, 1), q) - P(p - .01, q)))
    return n * np.sign(n @ np.array([0.5, 0.5, -0.6])), unitario(ancho)


def agregar_punta(m, P, k, d):
    """La punta de una primaria que asoma por debajo de las demás, tendida sobre la misma superficie que el ala."""
    p0, p1, q0 = 0.56, 1.0 - 0.045 * k, 0.16 + 0.135 * k
    filas = np.array([0, .5, .74, .88, .96, 1] if d['columnas'] == 3 else [0, .7, 1])
    media = CONTORNOS['primaria_int'](filas)
    media[-1] = 0.04
    v, nor, uv = [], [], []
    for t, w in zip(filas, media):
        p = p0 + (p1 - p0) * t
        ruedo = np.linalg.norm(P(p, 0.52) - P(p, 0.48)) / 0.04
        n, ancho = normal_del_ala(P, p, q0)
        for b in np.linspace(-1, 1, d['columnas']):
            q = q0 + b * w * 0.012 / max(ruedo, 0.012)
            v.append(P(p, q) - n * (0.6 + 0.8 * k + 0.9 * b * b) * MM)
            nor.append(unitario(normal_del_ala(P, p, q)[0] + 0.15 * b * ancho))  # abombada: los bordes caen un poco
            uv.append((t, 0.5 + 0.5 * b))
    v, nor, uv = np.array(v), np.array(nor), np.array(uv)
    caras = V.orientar(v, caras_de_rejilla(len(filas), d['columnas']), nor)
    m.agregar(v, caras, uv_en('primaria_int', uv[:, 0], uv[:, 1]), PLUMA, H['cola'], normales=nor, nombre='punta')['par'] = True


def agregar_cola(m, d):
    for p in V.timoneras() + (V.coberteras_de_la_cola() if d['columnas'] == 3 else []):
        filas = None if d['columnas'] == 3 else V.FILAS_LEJOS.get(p.tipo)
        v, uv, caras, _ = tira(p, filas, d['columnas'])
        m.agregar(mover_cola(v), caras, uv_en(p.region or p.tipo, uv[:, 0], uv[:, 1]), PLUMA, H['cola'], nombre='cola')['par'] = True


def agregar_patas(m):
    """El muslo emplumado, el tarso y los cuatro dedos: dos adelante y dos atrás, como todos los loros."""
    x = 23.0
    # el muslo, amarillo como el vientre: un huso corto que sale del cuerpo
    eje = [del_ojo(-74, -160, x - 3), del_ojo(-70, -178, x), del_ojo(-65, -191, x), del_ojo(-62, -199, x)]
    v, uv, caras, n = V.dedo(eje, [17 * MM, 14 * MM, 9 * MM, 4.5 * MM], 8)
    m.agregar(v, caras, uv_en('cuerpo', 0.45 + 0.15 * uv[:, 0], 0.80 + 0.12 * uv[:, 1]), PLUMON, H['cuerpo'], H['pata_i'], 0.6 * uv[:, 0], normales=n, nombre='muslo')['par'] = True
    pie = np.array([x * MM, 5.0 * MM, 0.0])
    v, uv, caras, n = V.dedo([del_ojo(-63, -190, x), del_ojo(-62, -199, x), pie], [5.0 * MM, 4.8 * MM, 5.4 * MM], 6)
    m.agregar(v, caras, uv_en('pata', uv[:, 0] * 0.4, uv[:, 1]), PIEL, H['pata_i'], normales=n, nombre='tarso')['par'] = True
    for dx, dz, largo, r in ((0.42, 1.0, 0.040, 4.0), (-0.22, 1.0, 0.030, 3.8), (0.62, -1.0, 0.036, 3.9), (-0.10, -1.0, 0.022, 3.6)):
        dd = unitario([dx, 0.0, dz])
        puntos = [pie, pie + dd * largo * .45 + [0, 0.5 * MM, 0], pie + dd * largo * .85 - [0, 2.5 * MM, 0], pie + dd * largo * 1.02 - [0, 7 * MM, 0],
                  pie + dd * largo * 1.08 - [0, 15 * MM, 0]]
        v, uv, caras, n = V.dedo(puntos, [r * MM, r * .95 * MM, r * .8 * MM, r * .5 * MM, .4 * MM])
        m.agregar(v, caras, uv_en('pata', uv[:, 0], uv[:, 1]), PIEL, H['pata_i'], normales=n, nombre='dedo')['par'] = True


def armar(nivel=0):
    """La malla entera posada, en su nivel de detalle (0 o 1), con los dos lados."""
    d = DETALLE[nivel]
    m = Malla()
    tubo = A.cuerpo_posado()
    V.agregar_cuerpo(m, tubo, d, huesos_del_cuerpo)
    V.agregar_pico(m, d, mover_cabeza)
    V.agregar_ojo(m, A.cuerpo_en_vuelo(), mover_cabeza, gajos=d['gajos'])
    agregar_ala(m, d)
    agregar_cola(m, d)
    if d['patas']:
        agregar_patas(m)
    return m.reflejar(V.espejo_de_huesos(HUESOS))
