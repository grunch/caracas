"""Las medidas de la guacamaya azul y amarilla (Ara ararauna) y su esqueleto: de aquí sale todo el modelo.

El largo (81–91,5 cm) y la envergadura (104–114 cm) son los de Animal Diversity Web; las proporciones de la
cabeza, el ala y la cola están medidas sobre fotos con licencia libre (specs/18-guacamayas.md las lista). El
modelo es el de *Ara ararauna*; las otras especies lo usan con su tamaño y su plumaje (especies.py).

Marco del ave: +x su izquierda, +y arriba, +z el pico. Metros. En vuelo, el origen está entre las dos alas.
"""
import numpy as np

from curvas import Tubo, curva

MM = 1e-3

# --- la cabeza, vista de lado, en milímetros desde el centro del ojo: (hacia el pico, hacia arriba) -------------
OJO_VUELO = np.array([137.0, 12.0])  # (z, y) del ojo en vuelo, en mm
# estación, perfil de arriba (z, y), perfil de abajo (z, y), medio ancho, altura de lo más ancho, exponente
CABEZA = np.array([
    # s     Tz     Ty     Bz     By    w     medio  n
    [0.000, 34.0,  1.8,   -2.0, -36.0, 15.2, 0.52, 2.2],
    [0.025, 31.0,  7.6,   -5.5, -39.8, 20.4, 0.50, 2.2],
    [0.060, 22.0, 14.8,  -10.0, -43.0, 25.5, 0.48, 2.25],
    [0.110,  8.0, 20.6,  -16.0, -46.0, 30.2, 0.46, 2.3],
    [0.170, -9.0, 22.4,  -24.0, -48.0, 32.8, 0.44, 2.3],
    [0.240, -27.0, 21.2, -36.0, -48.6, 33.4, 0.45, 2.25],
])
CUELLO_VUELO = np.array([
    [0.320, -48.0, 20.0, -50.0, -50.0, 35.0, 0.48, 2.2],
    [0.400, -77.0, 22.0, -77.0, -57.0, 42.0, 0.50, 2.15],
    [0.490, -115.0, 25.0, -115.0, -66.0, 50.0, 0.50, 2.15],
    [0.590, -159.0, 25.0, -159.0, -68.0, 52.5, 0.50, 2.15],
    [0.690, -202.0, 22.0, -202.0, -61.0, 48.0, 0.52, 2.15],
    [0.790, -242.0, 17.0, -242.0, -45.0, 38.0, 0.55, 2.15],
    [0.890, -282.0, 9.0, -282.0, -26.0, 27.0, 0.55, 2.2],
    [1.000, -330.0, -3.6, -330.0, -11.0, 16.0, 0.50, 2.2],
])
S_CUELLO = 0.32  # hasta aquí la cabeza (su isla en la textura); de aquí a la cola, el cuerpo


def tubo_de(estaciones, ojo):
    """El tubo del cuerpo de una postura: sus estaciones en mm desde el ojo, que está en `ojo` (z, y; mm)."""
    e = np.asarray(estaciones, float)
    return Tubo(e[:, 0], (e[:, 1:3] + ojo) * MM, (e[:, 3:5] + ojo) * MM, e[:, 5] * MM, e[:, 6], e[:, 7])


# --- posada: la cabeza es la misma y el cuello se dobla hacia el cuerpo, que queda a unos 52° del suelo ----------------------------
# el origen es el punto donde agarran las patas; el ojo queda a 21 cm de alto
OJO_POSADA = np.array([62.0, 207.0])
CUELLO_POSADA_GIRA = np.array([13.0, 155.0])  # (z, y) en mm: la base del cuello, donde gira la cabeza de la posada
CUELLO_POSADA = np.array([
    [0.170, -9.0, 22.4, -20.5, -50.0, 32.8, 0.44, 2.3],
    [0.240, -29.0, 20.0, -23.0, -57.5, 34.4, 0.46, 2.25],
    [0.320, -54.0, 6.0, -21.5, -69.0, 38.5, 0.48, 2.2],
    [0.400, -78.0, -17.0, -20.0, -87.0, 45.0, 0.50, 2.15],
    [0.490, -101.0, -47.0, -25.0, -113.0, 51.5, 0.50, 2.15],
    [0.590, -122.0, -80.0, -44.0, -146.0, 55.0, 0.50, 2.15],
    [0.690, -141.0, -115.0, -69.0, -176.0, 52.0, 0.52, 2.15],
    [0.790, -159.0, -150.0, -101.0, -197.0, 42.0, 0.55, 2.15],
    [0.890, -177.0, -184.0, -140.0, -212.0, 29.5, 0.55, 2.2],
    [1.000, -199.0, -221.0, -192.0, -227.0, 16.0, 0.50, 2.2],
])
CAIDA_POSADA = 52.0  # grados del eje del cuerpo (y de la cola) bajo la horizontal
RAIZ_COLA_POSADA = np.array([0.0, -199.0, -174.0])  # (x, y, z) en mm desde el ojo
# el ala plegada, tendida sobre el costado: del encuentro (0) a la punta de las primarias (1). Cada estación es el
# arco donde se apoya (perfil de arriba y de abajo, medio ancho) y qué parte de él cubre, en grados desde el lomo
ALA_PLEGADA = np.array([
    # p     Tz      Ty      Bz      By     w     desde  hasta
    [0.00, -73.0,  -9.0,  -25.0,  -80.0, 45.0, 66.0, 96.0],
    [0.05, -86.0, -21.0,  -25.0,  -92.0, 52.0, 38.0, 110.0],
    [0.15, -107.0, -44.0, -26.0, -118.0, 60.0, 19.0, 113.0],
    [0.27, -130.0, -78.0, -44.0, -152.0, 62.5, 6.0, 110.0],
    [0.39, -149.0, -113.0, -70.0, -180.0, 59.0, 1.0, 104.0],
    [0.50, -166.0, -146.0, -101.0, -200.0, 50.0, 3.0, 99.0],
    [0.60, -183.0, -177.0, -139.0, -217.0, 39.0, 2.0, 95.0],
    [0.70, -206.0, -213.0, -172.0, -240.0, 29.0, 1.0, 92.0],
    [0.82, -234.0, -254.0, -213.0, -271.0, 23.5, 0.0, 90.0],
    [0.92, -261.0, -291.5, -245.0, -303.0, 18.0, 0.0, 88.0],
    [1.00, -285.0, -324.0, -273.0, -332.0, 12.0, 0.0, 86.0],
])


def cuerpo_posado():
    return tubo_de(np.vstack([CABEZA[:4], CUELLO_POSADA]), OJO_POSADA)


def ala_plegada():
    """La superficie del ala izquierda plegada: P(p, q), p del encuentro a la punta, q del lomo al vientre."""
    a = ALA_PLEGADA
    n = len(a)
    tubo = Tubo(a[:, 0], (a[:, 1:3] + OJO_POSADA) * MM, (a[:, 3:5] + OJO_POSADA) * MM, a[:, 5] * MM, np.full(n, 0.5), 2.0)
    arco = curva(a[:, 0], np.radians(a[:, 6:8]))

    def P(p, q):
        p, q = np.broadcast_arrays(np.asarray(p, float), np.asarray(q, float))
        lim = arco(np.clip(p, 0, 1))
        return tubo(np.clip(p, 0, 1), lim[..., 0] + (lim[..., 1] - lim[..., 0]) * q)
    return P


def cuerpo_en_vuelo():
    return tubo_de(np.vstack([CABEZA, CUELLO_VUELO]), OJO_VUELO)


# --- el pico, en mm desde el ojo ---------------------------------------------------------------------------------
PICO_ARRIBA = {
    'afuera': [(27.0, 0.0), (35.0, 1.2), (41.0, -3.0), (44.8, -13.0), (44.8, -26.0), (41.2, -38.5), (33.8, -49.0), (25.0, -55.0), (17.0, -57.6)],
    'adentro': [(5.0, -19.0), (13.0, -20.0), (16.0, -23.5), (19.5, -28.0), (23.0, -33.0), (26.0, -38.8), (25.6, -46.0), (22.0, -52.6), (16.6, -57.4)],
    'ancho': [13.0, 15.6, 15.6, 14.6, 12.6, 10.0, 7.2, 4.4, 0.9],
}
PICO_ABAJO = {
    'afuera': [(-9.0, -33.0), (-4.0, -37.5), (4.0, -42.6), (13.0, -44.2), (21.0, -42.4), (26.4, -38.6)],
    'adentro': [(4.0, -17.0), (12.0, -19.0), (15.0, -23.5), (19.0, -28.5), (23.0, -33.5), (26.0, -37.8)],
    'ancho': [12.0, 14.6, 14.6, 13.2, 10.6, 7.4],
}
RADIO_OJO = 5.4 * MM

# --- el ala abierta, vista desde arriba: (x, z) en metros ----------------------------------------------------------
HOMBRO = np.array([0.036, 0.018, 0.055])
LARGO_HUMERO, LARGO_ANTEBRAZO, LARGO_MANO = 0.085, 0.105, 0.085
# hacia dónde va cada hueso con el ala abierta: grados desde +x, positivos hacia adelante (+z)
RUMBO_HUMERO, RUMBO_ANTEBRAZO, RUMBO_MANO = -35.0, 38.0, -12.0

# las diez primarias, de la 1 (junto a la muñeca) a la 10 (la de afuera): hacia dónde (grados desde +x hacia atrás)
# y largo; después las diez secundarias, de la muñeca al codo, y las tres terciarias, del codo al cuerpo
RUMBO_PRIMARIAS = np.array([70.0, 62.0, 54.0, 46.5, 39.5, 33.0, 27.5, 22.5, 18.0, 14.0])
LARGO_PRIMARIAS = np.array([0.215, 0.222, 0.232, 0.245, 0.258, 0.272, 0.285, 0.293, 0.286, 0.252])
RUMBO_SECUNDARIAS = np.linspace(73.5, 88.0, 10)
LARGO_SECUNDARIAS = np.array([0.208, 0.207, 0.207, 0.208, 0.210, 0.212, 0.213, 0.213, 0.212, 0.210])
RUMBO_TERCIARIAS = np.array([89.5, 91.0, 92.5])
LARGO_TERCIARIAS = np.array([0.207, 0.202, 0.194])

# el borde de ataque del brazo y el final de las coberteras chicas, del cuerpo a la punta de la mano: (x, z)
BORDE_ATAQUE = [(0.020, 0.064), (0.080, 0.077), (0.135, 0.084), (0.187, 0.084), (0.231, 0.075), (0.274, 0.058)]
BORDE_COBERTERAS = [(0.020, -0.062), (0.082, -0.046), (0.133, -0.018), (0.180, 0.014), (0.225, 0.036), (0.270, 0.050)]

# --- la cola: de la timonera central a la de afuera ------------------------------------------------------------------
RAIZ_COLA = np.array([0.0, 0.004, -0.150])
LARGO_TIMONERAS = np.array([0.530, 0.468, 0.402, 0.346, 0.296, 0.250])
ANCHO_TIMONERAS = np.array([0.036, 0.036, 0.034, 0.033, 0.031, 0.029])
ABANICO_CERRADO = np.array([0.4, 1.7, 3.1, 4.6, 6.4, 8.4])  # grados a cada lado, en vuelo


def rumbo(grados_atras):
    """El vector unitario en el plano del ala que sale hacia +x y va `grados_atras` hacia atrás."""
    a = np.radians(np.asarray(grados_atras, float))
    return np.stack([np.cos(a), np.zeros_like(a), -np.sin(a)], axis=-1)


def articulaciones():
    """Hombro, codo, muñeca y punta de la mano con el ala abierta (reposo del esqueleto)."""
    codo = HOMBRO + LARGO_HUMERO * rumbo(-RUMBO_HUMERO)
    muneca = codo + LARGO_ANTEBRAZO * rumbo(-RUMBO_ANTEBRAZO)
    punta = muneca + LARGO_MANO * rumbo(-RUMBO_MANO)
    return HOMBRO, codo, muneca, punta
