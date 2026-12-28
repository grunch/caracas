"""Las plumas grandes, una por una: contorno, curvatura y la tira de triángulos con que se dibuja cada una."""
from dataclasses import dataclass

import numpy as np

from curvas import curva, unitario

# medio ancho relativo a lo largo de la pluma (0 = raíz, 1 = punta), por tipo. Las primarias de afuera se
# angostan de golpe pasada la mitad (la emarginación: en el ala abierta quedan como dedos separados)
_CONTORNOS = {
    'primaria_ext': ([0, .06, .16, .32, .48, .60, .72, .86, .95, 1], [.30, .62, .92, 1, .98, .70, .56, .44, .27, 0]),
    'primaria_int': ([0, .06, .16, .35, .60, .76, .87, .95, 1], [.32, .66, .94, 1, 1, .90, .66, .36, 0]),
    'secundaria': ([0, .06, .16, .35, .70, .84, .93, .98, 1], [.34, .70, .95, 1, 1, .95, .72, .38, .05]),
    'timonera': ([0, .06, .18, .35, .55, .74, .88, .96, 1], [.45, .72, .95, 1, .92, .70, .42, .20, 0]),
    'cobertera': ([0, .10, .30, .55, .75, .89, .97, 1], [.50, .82, 1, 1, .92, .68, .34, .04]),
}
CONTORNOS = {tipo: curva(t, w) for tipo, (t, w) in _CONTORNOS.items()}
# dónde va el cañón, de la barba de afuera (0) a la de adentro (1): en las de vuelo, corrido hacia el filo que corta el aire
CANON = {'primaria_ext': 0.27, 'primaria_int': 0.35, 'secundaria': 0.40, 'timonera': 0.46, 'cobertera': 0.47}
FILAS = {
    'primaria_ext': [0, .12, .30, .46, .58, .70, .82, .92, 1],
    'primaria_int': [0, .14, .36, .58, .74, .86, .95, 1],
    'secundaria': [0, .16, .42, .68, .84, .94, 1],
    'timonera': [0, .14, .32, .50, .66, .80, .92, 1],
    'cobertera': [0, .34, .66, .86, 1],
}


@dataclass(frozen=True)
class Pluma:
    """Una pluma en su lugar. `afuera`: hacia dónde mira la barba de afuera (la del borde de ataque); `haz`, hacia
    dónde mira su cara de arriba. No hace falta que sean perpendiculares: se corrigen contra `rumbo`."""
    tipo: str
    raiz: np.ndarray
    rumbo: np.ndarray
    afuera: np.ndarray
    largo: float
    ancho: float
    hueso: int
    haz: tuple = (0.0, 1.0, 0.0)
    alabeo: float = 0.0  # grados que sube la barba de afuera: así cada una monta sobre la siguiente, como una persiana
    comba: float = 0.0  # cuánto cae la punta, en fracción del largo
    canto: float = 0.07  # cuánto cae cada barba respecto del cañón, en fracción del ancho
    curva_lateral: float = 0.0  # cuánto se curva la punta hacia la cola, en fracción del largo
    hueso_b: int | None = None  # si está, la pluma va a medias entre los dos huesos
    region: str | None = None  # qué tira de la textura lleva (si no se dice, la de su tipo)


def marco(p):
    """(rumbo, afuera, haz) de una pluma: unitarios, perpendiculares entre sí y con su alabeo."""
    rumbo = unitario(p.rumbo)
    haz = np.asarray(p.haz, float)
    haz = unitario(haz - rumbo * (haz @ rumbo))
    afuera = np.cross(rumbo, haz)
    if afuera @ np.asarray(p.afuera, float) < 0:
        afuera = -afuera
    a = np.radians(p.alabeo)
    return rumbo, afuera * np.cos(a) + haz * np.sin(a), haz * np.cos(a) - afuera * np.sin(a)


def tira(p, filas=None, columnas=3):
    """La malla de una pluma: (vértices, uv locales (a lo largo, a lo ancho), caras, cuánto se dobla cada vértice).

    `columnas`: 3 = las dos barbas con el cañón en medio (en ángulo); 2 = plana, para la malla de lejos.
    """
    t = np.asarray(filas if filas is not None else FILAS[p.tipo], float)
    b = np.array([0.0, CANON[p.tipo], 1.0]) if columnas == 3 else np.array([0.0, 1.0])
    media = CONTORNOS[p.tipo](t) * 1.0
    media[-1] = max(media[-1], 0.03)
    rumbo, afuera, arriba = marco(p)
    T, B = np.meshgrid(t, b, indexing='ij')
    M = np.broadcast_to(media[:, None], T.shape)
    canon = CANON[p.tipo]
    # el contorno se angosta hacia el cañón: la distancia de cada barba a él, por el medio ancho relativo
    lado = (canon - B) * p.ancho * M
    caida = -p.comba * p.largo * T ** 2 - p.canto * p.ancho * M * (np.abs(B - canon) / max(canon, 1 - canon)) ** 1.5
    atras = p.curva_lateral * p.largo * T ** 2
    v = (p.raiz + rumbo * (T * p.largo)[..., None] + afuera * (lado - atras)[..., None] + arriba * caida[..., None])
    n, m = T.shape
    i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij')
    a = (i * m + j).ravel()
    caras = np.concatenate([np.stack([a, a + 1, a + m], -1), np.stack([a + 1, a + m + 1, a + m], -1)])
    v = v.reshape(-1, 3)
    # las caras miran hacia arriba (el haz de la pluma): el revés lo pinta el sombreador
    c = v[caras]
    if np.sum(np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]) @ arriba) < 0:
        caras = caras[:, ::-1]
    return v, np.stack([T, B], -1).reshape(-1, 2), caras, (T ** 2).ravel()
