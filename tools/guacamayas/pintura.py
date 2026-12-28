"""El pintor de plumas: estampa el plumaje, pluma por pluma, sobre el despliegue de una superficie.

Trabaja en la textura de una región pero mide en metros: cada píxel sabe a qué punto del ave corresponde, así que
una pluma de 2 cm mide 2 cm aunque la superficie se estire. Se estampan de la cola a la cabeza, como las tejas de
un tejado: cada una tapa la raíz de la que sigue y le deja una sombra fina junto al borde.
"""
import numpy as np
from scipy.ndimage import gaussian_filter

from curvas import suave, unitario

NEUTRO = 1 / 1.35  # el detalle 1,0 se guarda como 0,74: deja lugar para aclarar (el sombreador multiplica por 1,35)


def ruido_1d(rng, n=4096, sigma=1.2):
    r = gaussian_filter(rng.standard_normal(n), sigma, mode='wrap')
    return r / r.std()


def ruido_2d(rng, forma, sigma):
    r = gaussian_filter(rng.standard_normal(forma), sigma, mode='wrap')
    return r / max(r.std(), 1e-9)


def prolongada(P):
    """La superficie P(u, v), seguida en línea recta más allá de u = 0 y de u = 1: el margen de la textura no se aplasta."""
    def Q(u, v, h=4e-3):
        u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float))
        dentro = np.clip(u, 0.0, 1.0)
        hacia = np.where(u < 0, h, -h)
        borde = P(dentro, v)
        return borde + (borde - P(dentro + hacia, v)) * ((u - dentro) / -hacia)[..., None]
    return Q


class Lienzo:
    """El despliegue de una superficie P(u, v) sobre una región de H × W píxeles: dónde cae cada píxel y qué pluma lo cubre."""

    def __init__(self, P, U, V):
        self.H, self.W = U.shape
        self.U, self.V, self.P = U, V, prolongada(P)
        P = self.P
        self.pos = P(U, V)
        self.ex = np.gradient(self.pos, axis=1)  # metros por píxel, hacia la derecha
        self.ey = np.gradient(self.pos, axis=0)  # y hacia abajo
        self.pluma = np.full(U.shape, -1, int)
        self.a = np.zeros(U.shape)  # a lo largo de la pluma: 0 raíz, 1 punta
        self.b = np.zeros(U.shape)  # a lo ancho: −1 … 1, con el cañón en 0
        self.f = np.zeros(U.shape)  # cuánto falta para el borde: −1 en el medio, 0 en el contorno
        self.sombra = np.ones(U.shape)
        self.largo = np.zeros(U.shape)
        self.centros = []  # por pluma: (posición 3D, u, v)

    def estampar(self, u, v, flujo, largo, ancho, punta=0.55, sombra=0.42, radio=0.0011):
        """Una pluma con la raíz en (u, v): `flujo`, hacia dónde va (3D); `punta`, desde dónde se redondea."""
        W, H = self.W, self.H
        # el píxel de la raíz: la región es regular en u y en v
        cx = (u - self.U[0, 0]) / (self.U[0, 1] - self.U[0, 0])
        cy = (v - self.V[0, 0]) / (self.V[1, 0] - self.V[0, 0])
        ix, iy = int(np.clip(round(cx), 0, W - 1)), int(np.clip(round(cy), 0, H - 1))
        ex, ey = self.ex[iy, ix], self.ey[iy, ix]
        n = unitario(np.cross(ex, ey))
        fl = unitario(flujo - n * (flujo @ n))
        lado = np.cross(n, fl)
        # la matriz de píxeles a (largo, ancho) en unidades de la pluma
        M = np.array([[ex @ fl / largo, ey @ fl / largo], [2 * (ex @ lado) / ancho, 2 * (ey @ lado) / ancho]])
        if abs(np.linalg.det(M)) < 1e-9:
            return
        inv = np.linalg.inv(M)
        margen = 1.0 + 6 * radio / min(largo, ancho)
        esquinas = np.array([[-0.1, 1.0 + 6 * radio / largo] * 2, [-margen, -margen, margen, margen]])
        dx, dy = inv @ esquinas
        x0, x1 = int(max(0, np.floor(cx + dx.min()))), int(min(W, np.ceil(cx + dx.max()) + 1))
        y0, y1 = int(max(0, np.floor(cy + dy.min()))), int(min(H, np.ceil(cy + dy.max()) + 1))
        if x0 >= x1 or y0 >= y1:
            return
        gx, gy = np.meshgrid(np.arange(x0, x1) - cx, np.arange(y0, y1) - cy)
        a, b = M[0, 0] * gx + M[0, 1] * gy, M[1, 0] * gx + M[1, 1] * gy
        redondo = np.clip((a - punta) / (1 - punta), 0, None)
        f = np.sqrt(redondo ** 2 + b ** 2) - 1  # < 0 dentro
        dentro = (f < 0) & (a > 0)
        zona = (slice(y0, y1), slice(x0, x1))
        # la sombra que deja sobre las de abajo: más fuerte en la punta, que es lo que más se levanta
        fuera = (f >= 0) & (a > 0)
        dist = f * np.where(redondo > 0, (1 - punta) * largo * 0.5 + ancho * 0.25, ancho * 0.5)
        s = self.sombra[zona]
        s[fuera] *= 1 - sombra * np.exp(-dist[fuera] / radio) * (0.35 + 0.65 * suave(0.2, 0.9, a[fuera]))
        s[dentro] = 1.0
        for campo, valor in ((self.a, a), (self.b, b), (self.f, f)):
            campo[zona][dentro] = valor[dentro]
        self.pluma[zona][dentro] = len(self.centros)
        self.largo[zona][dentro] = largo
        medio = inv @ np.array([0.75, 0.0])
        px, py = int(np.clip(round(cx + medio[0]), 0, W - 1)), int(np.clip(round(cy + medio[1]), 0, H - 1))
        self.centros.append((self.pos[py, px], self.U[py, px], self.V[py, px]))

    def estampar_larga(self, u0, u1, v_eje, ancho, punta=0.86, sombra=0.42, radio=0.0011):
        """Una pluma larga tendida a lo largo de u, de `u0` a `u1`, con el cañón en `v_eje`(u): sigue la curva de la superficie."""
        a = (self.U - u0) / (u1 - u0)
        ruedo = np.linalg.norm(self.ey, axis=-1) / abs(self.V[1, 0] - self.V[0, 0])  # metros por unidad de v
        b = 2 * (self.V - v_eje(self.U)) * ruedo / ancho
        redondo = np.clip((a - punta) / (1 - punta), 0, None)
        f = np.sqrt(redondo ** 2 + b ** 2) - 1
        dentro, fuera = (f < 0) & (a > 0), (f >= 0) & (a > 0)
        self.sombra[fuera] *= 1 - sombra * np.exp(-f[fuera] * ancho * 0.5 / radio)
        self.sombra[dentro] = 1.0
        largo = (u1 - u0) * np.linalg.norm(self.P(0.55, 0.5) - self.P(0.45, 0.5)) / 0.1
        for campo, valor in ((self.a, a), (self.b, b), (self.f, f)):
            campo[dentro] = valor[dentro]
        self.pluma[dentro] = len(self.centros)
        self.largo[dentro] = largo
        medio = u0 + 0.8 * (u1 - u0)
        self.centros.append((self.P(medio, v_eje(medio)), medio, float(v_eje(medio))))

    def sembrar(self, rng, largo, ancho, flujo, eje='u', rango=(-0.06, 1.02), hasta=(-0.08, 1.08), expone=0.42, junta=0.74,
                saltar=None, desorden=0.16, **estampa):
        """Hileras de plumas a tresbolillo a lo largo de `eje`, de la cola a la cabeza.

        `largo(u, v)`, `ancho(u, v)`: metros; `flujo(u, v)`: dirección 3D; `expone`: qué parte queda a la vista de cada una.
        """
        def paso(u, v, direccion, h=2e-3):
            du, dv = (h, 0) if direccion == 'u' else (0, h)
            return np.linalg.norm(self.P(u + du, v + dv) - self.P(u - du, v - dv)) / (2 * h)

        otro = 'v' if eje == 'u' else 'u'
        c, fila = rango[1], 0
        while c > rango[0]:
            uv = (lambda q: (c, q)) if eje == 'u' else (lambda q: (q, c))
            q = hasta[0] + (0.5 if fila % 2 else 0.0) * junta * ancho(*uv(0.5)) / max(paso(*uv(0.5), otro), 1e-6)
            while q < hasta[1]:
                u, v = uv(q)
                w = ancho(u, v)
                pq = max(paso(u, v, otro), 1e-3)
                pc = max(paso(u, v, eje), 1e-3)
                L = largo(u, v)
                j1, j2, j3, j4 = rng.normal(size=4) * desorden
                uu = u + (j1 * L * 0.5 / pc if eje == 'u' else j1 * w * 0.5 / pq)
                vv = v + (j2 * w * 0.5 / pq if eje == 'u' else j2 * L * 0.5 / pc)
                if saltar is None or not saltar(uu, vv):
                    self.estampar(uu, vv, flujo(uu, vv), L * (1 + 0.5 * j3), w * (1 + 0.5 * j4), **estampa)
                q += junta * w / pq
            c -= expone * largo(*uv(0.5)) / max(paso(*uv(0.5), eje), 1e-3)
            fila += 1

    def detalle(self, rng, barbas=0.07, canon=0.10, borde=0.07, raiz=0.10):
        """Cuánta luz devuelve cada píxel por ser parte de una pluma: 1 = el color tal cual."""
        hay = self.pluma >= 0
        n = max(1, len(self.centros))
        fase = rng.uniform(0, 4096, n)[self.pluma]
        r = ruido_1d(rng)
        # las barbas salen del cañón hacia la punta: sobre una misma barba, a·largo − |b|·medio ancho es constante
        q = (self.a * self.largo - np.abs(self.b) * self.largo * 0.30) / 0.00085
        lado = np.where(self.b > 0, 1000.0, 0.0)
        d = 1 + barbas * r[(q * 2.2 + fase + lado).astype(int) % 4096] * hay
        d *= 1 - canon * np.exp(-(self.b / 0.10) ** 2) * suave(1.0, 0.7, self.a) * hay
        d *= 1 + borde * suave(-0.35, -0.05, self.f) * hay
        d *= 1 - raiz * suave(0.75, 0.35, self.a) * hay
        d *= 1 + 0.045 * rng.standard_normal(n)[self.pluma] * hay
        return d * self.sombra

    def por_pluma(self, funcion, relleno):
        """El color de cada píxel, el de su pluma: `funcion(pos, u, v)` evaluada en el centro de cada una. Donde no hay, `relleno`."""
        if not self.centros:
            return relleno.copy()
        pos = np.array([c[0] for c in self.centros])
        u, v = (np.array([c[k] for c in self.centros]) for k in (1, 2))
        return np.where((self.pluma >= 0)[..., None], funcion(pos, u, v)[self.pluma], relleno)


def poligono(puntos, x, y):
    """¿Está (x, y) dentro del polígono? (regla par-impar, para campos enteros)"""
    dentro = np.zeros(np.broadcast(x, y).shape, bool)
    p = np.asarray(puntos, float)
    for (x1, y1), (x2, y2) in zip(p, np.roll(p, -1, axis=0)):
        if y1 == y2:
            continue
        cruza = ((y1 > y) != (y2 > y)) & (x < (x2 - x1) * (y - y1) / (y2 - y1) + x1)
        dentro ^= cruza
    return dentro


def distancia_a_linea(puntos, x, y):
    """La distancia de cada (x, y) a una poligonal."""
    p = np.asarray(puntos, float)
    mejor = np.full(np.broadcast(x, y).shape, np.inf)
    for (x1, y1), (x2, y2) in zip(p[:-1], p[1:]):
        dx, dy = x2 - x1, y2 - y1
        t = np.clip(((x - x1) * dx + (y - y1) * dy) / max(dx * dx + dy * dy, 1e-12), 0, 1)
        mejor = np.minimum(mejor, np.hypot(x - x1 - t * dx, y - y1 - t * dy))
    return mejor
