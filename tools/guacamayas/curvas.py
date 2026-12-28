"""Curvas y superficies con que se arma el ave.

Todo en metros y en el marco del ave: +x su izquierda, +y arriba, +z hacia adelante (el pico).
"""
import numpy as np
from scipy.interpolate import PchipInterpolator


def curva(ts, valores):
    """Interpolación cúbica monótona por trozos: pasa por los puntos sin inventar panzas entre uno y otro."""
    return PchipInterpolator(np.asarray(ts, float), np.asarray(valores, float), axis=0, extrapolate=True)


def suave(a, b, x):
    """El `smoothstep` de GLSL: 0 antes de `a`, 1 después de `b` (o al revés si `a` > `b`)."""
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def mezcla(a, b, t):
    """El `mix` de GLSL para colores: `a` y `b` terminan en (…, 3) y `t` es un campo sin ese eje."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    return a + (b - a) * np.asarray(t, float)[..., None]


def unitario(v):
    v = np.asarray(v, float)
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


class Tubo:
    """Un cuerpo tendido entre dos perfiles vistos de lado: el de arriba (T) y el de abajo (B), punto a punto.

    Cada estación `s` es un anillo que pasa por T(s) y B(s), con medio ancho w(s) y su parte más ancha a una
    fracción `medio`(s) del camino de B a T. El anillo es una superelipse de exponente `n`(s) (2 = elipse).
    `theta`: 0 en el lomo (T), π en el vientre (B); positivo hacia +x.
    """

    def __init__(self, s, arriba, abajo, ancho, medio, n=2.2):
        s = np.asarray(s, float)
        self.s0, self.s1 = float(s[0]), float(s[-1])
        n = np.full(len(s), float(n)) if np.isscalar(n) else np.asarray(n, float)
        self._perfil = curva(s, np.column_stack([arriba, abajo, ancho, medio, n]))

    def __call__(self, s, theta):
        s, theta = np.broadcast_arrays(np.asarray(s, float), np.asarray(theta, float))
        p = self._perfil(s)
        arriba, abajo, ancho, medio, n = p[..., 0:2], p[..., 2:4], p[..., 4], p[..., 5], p[..., 6]
        c, sn = np.cos(theta), np.sin(theta)
        e = 2.0 / n
        alto = np.sign(c) * np.abs(c) ** e
        lado = np.sign(sn) * np.abs(sn) ** e
        # del punto más ancho hacia arriba (medio → 1) o hacia abajo (medio → 0)
        f = np.where(alto >= 0, medio + (1 - medio) * alto, medio * (1 + alto))
        zy = abajo + (arriba - abajo) * f[..., None]
        return np.stack([ancho * lado, zy[..., 1], zy[..., 0]], axis=-1)


def rejilla(superficie, us, vs):
    """Los puntos de una superficie P(u, v) en la rejilla `us` × `vs`: arreglo (len(us), len(vs), 3)."""
    u, v = np.meshgrid(us, vs, indexing='ij')
    return superficie(u, v)


def caras_de_rejilla(nu, nv, cerrada=False, desde=0):
    """Dos triángulos por celda de una rejilla (nu, nv) guardada por filas; `cerrada`: la última columna sigue en la primera."""
    i, j = np.meshgrid(np.arange(nu - 1), np.arange(nv if cerrada else nv - 1), indexing='ij')
    a = i * nv + j
    b = i * nv + (j + 1) % nv
    c, d = a + nv, b + nv
    return desde + np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([b, d, c], -1).reshape(-1, 3)])


def normales_de(vertices, caras):
    """Normales suaves: la suma de las normales de las caras de cada vértice, pesadas por su área."""
    v = vertices[caras]
    n = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0])
    suma = np.zeros_like(vertices)
    for k in range(3):
        np.add.at(suma, caras[:, k], n)
    return unitario(suma)
