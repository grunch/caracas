"""El plumaje sobre las regiones de la textura: qué plumas van en cada parte, de qué tamaño, hacia dónde y de qué color.

Salen dos cosas: el **detalle** (uno solo, común a las cuatro especies: sombras entre plumas, barbas, cañones y
arrugas de la piel) y el **color** de cada especie. El sombreador los multiplica.
"""
import numpy as np

import anatomia as A
import atlas
from curvas import curva, mezcla, suave, unitario
from especies import ESPECIES, rgb
from pintura import Lienzo, distancia_a_linea, poligono, ruido_1d, ruido_2d
from plumas import CANON
from vuelo import superficie_del_brazo

MM = 1e-3
SEMILLA = 1874

# --- la cara, vista de lado, en mm desde el ojo (hacia el pico, hacia arriba) ---------------------------------------------------------
CARA = [(46, 3.0), (34, 3.6), (27, 6.6), (18, 9.6), (9, 11.2), (0, 11.0), (-9, 8.6), (-16, 4.8), (-20.5, 0), (-22, -6), (-22.6, -13),
        (-24.6, -19), (-27.6, -26), (-27.6, -32), (-24, -37.5), (-17, -41.5), (-8, -43.0), (4, -43.5), (16, -44), (46, -44)]
BANDA = [(-20.5, -9), (-24, -13), (-31, -18.5), (-37, -28), (-39, -38), (-36, -47), (-28, -70), (8, -70), (8, -43), (-8, -42.5), (-17, -41),
         (-24, -37), (-27.2, -32), (-27.2, -26), (-24.2, -19), (-22.2, -13)]
# las hileras de plumitas de la cara: tres que pasan por debajo del ojo y las cortas entre el ojo y el pico
HILERAS = [
    [(15.4, -8.6), (9, -9.2), (2.8, -8.8), (-5.6, -6.8), (-14, -2.6), (-20.5, -2.6)],
    [(18.6, -10.6), (8.4, -13.2), (0, -13.2), (-9.8, -9.4), (-18.5, -7.6), (-22.5, -8.6)],
    [(20.4, -12.8), (13, -16.4), (5.6, -18.2), (-2.8, -18.2), (-14, -14.6), (-23, -15.0)],
    [(7.8, 9.6), (9.6, 3.4), (8.8, -4.0)], [(11.6, 9.6), (13.2, 3.2), (12.4, -5.4)], [(15.4, 9.0), (16.9, 2.8), (16.0, -6.6)],
    [(19.0, 8.2), (20.3, 2.4), (19.6, -7.0)], [(22.4, 7.0), (23.5, 1.8), (22.9, -6.0)], [(25.5, 5.6), (26.4, 1.2), (25.9, -4.0)],
]

# el largo de las plumas del cuerpo según la estación (mm): de las de la frente a las que tapan la cola
LARGO_PLUMON = curva([0, .05, .11, .17, .24, .32, .40, .50, .60, .70, .80, .90, 1.0],
                     np.array([3.8, 4.6, 6.2, 8.2, 11.5, 15.5, 19, 23, 26, 28, 32, 42, 50]) * MM)
# dónde termina el lomo y empieza el pecho: el ángulo desde el dorso (grados)
LIMITE_LOMO = curva([0, .20, .26, .32, .40, .49, .60, .70, .80, .90, 1.0], [70, 66, 64, 64, 66, 71, 79, 86, 94, 104, 110])


def desde_el_ojo(pos):
    """(z, y) en mm desde el centro del ojo."""
    return pos[..., 2] * 1000 - A.OJO_VUELO[0], pos[..., 1] * 1000 - A.OJO_VUELO[1]


def color_del_cuerpo(especie, pos, s, theta, azar):
    """El color de la pluma de cada punto del cuerpo o de la cabeza."""
    c = {k: rgb(especie, k) for k in ('frente', 'corona', 'banda', 'cuello', 'pecho', 'vientre', 'lomo', 'rabadilla', 'subcaudal')}
    dz, dy = desde_el_ojo(pos)
    grados = np.degrees(np.abs(theta))
    grados = np.where(grados > 180, 360 - grados, grados)
    arriba = mezcla(mezcla(c['corona'], c['lomo'], suave(.30, .45, s)), c['rabadilla'], suave(.66, .84, s))
    arriba = mezcla(arriba, c['frente'], suave(-19, 12, dz + 0.25 * np.abs(pos[..., 0]) * 1000))
    abajo = mezcla(mezcla(c['cuello'], c['pecho'], suave(.26, .44, s)), c['vientre'], suave(.5, .75, s))
    abajo = mezcla(abajo, c['subcaudal'], suave(.83, .875, s + 0.01 * azar))
    es_lomo = (grados + 3.0 * azar < LIMITE_LOMO(s)) | ((s < 0.2) & (dy > 0))
    color = np.where(es_lomo[..., None], arriba, abajo)
    return np.where(poligono(BANDA, dz, dy)[..., None], c['banda'], color)


def pintar_tubo(region, rng):
    """La cabeza o el cuerpo: el lienzo estampado y lo que hace falta para colorearlo."""
    tubo = A.cuerpo_en_vuelo()
    s0, s1 = (0.0, A.S_CUELLO) if region == 'cabeza' else (A.S_CUELLO, 1.0)

    def P(u, v):
        return tubo(s0 + np.asarray(u, float) * (s1 - s0), np.asarray(v, float) * np.pi)

    def estacion(u):
        return np.clip(s0 + u * (s1 - s0), 0, 1)

    U, V = atlas.rejilla_de(region)
    L = Lienzo(P, U, V)

    def largo(u, v):
        entero = float(LARGO_PLUMON(estacion(u))) * (1.0 + 0.12 * float(suave(0.45, 0.8, v)))
        if region == 'cuerpo':
            return entero
        # junto a la piel desnuda, plumitas de 3 mm que crecen al alejarse
        return min(entero, 2.9 * MM + 0.62 * MM * float(distancia_a_linea(CARA + CARA[:1], *desde_el_ojo(L.P(u, v)))))

    def ancho(u, v):
        return largo(u, v) * (0.72 if region == 'cuerpo' else 0.60)

    def flujo(u, v):
        return L.P(u + 0.01, v) - L.P(u - 0.01, v)

    def en_la_cara(u, v):
        return bool(poligono(CARA, *desde_el_ojo(L.P(u, v))))

    L.sembrar(rng, largo, ancho, flujo, saltar=en_la_cara if region == 'cabeza' else None, sombra=0.26 if region == 'cabeza' else 0.22,
              radio=0.0007 if region == 'cabeza' else 0.0013, expone=0.40, desorden=0.22 if region == 'cabeza' else 0.16)
    return L, (lambda u: estacion(u))


def alisar_pecho(d, s, v, rng):
    """El pecho y el vientre son lisos y sedosos: ahí el filo de cada pluma casi no se nota, y sí las hebras."""
    liso = 0.55 * suave(-6, 10, np.degrees(v * np.pi) - LIMITE_LOMO(s)) * suave(.16, .30, s)
    hebras = 1 + 0.07 * ruido_2d(rng, d.shape, (0.7, 7)) + 0.04 * ruido_2d(rng, d.shape, 9)
    return d * (1 - liso) + hebras * liso


def rayas_de_la_cara(U, V, P, rng):
    """Cuánto tapa cada píxel de la cara las hileras de plumitas (0…1)."""
    L = Lienzo(P, U, V)
    dz, dy = desde_el_ojo(L.pos)
    izquierda = L.pos[..., 0] > 0
    for hilera in HILERAS:
        p = np.array(hilera, float)
        largo = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        camino = curva(largo, p)
        corta = len(hilera) == 3
        for d in np.arange(0.4, largo[-1] - 1.0, 2.1 if corta else 2.6):
            q = camino(d) + rng.normal(size=2) * 0.16
            i = np.argmin(np.hypot(dz - q[0], dy - q[1]) + 100.0 * ~izquierda)
            iy, ix = np.unravel_index(i, dz.shape)
            tan = camino(min(d + 0.5, largo[-1])) - camino(max(d - 0.5, 0))
            L.estampar(U[iy, ix], V[iy, ix], np.array([0.0, tan[1], tan[0]]), (3.4 if corta else 4.6) * MM * rng.uniform(.85, 1.1),
                       (1.15 if corta else 1.6) * MM, punta=0.4, sombra=0.0)
    return suave(0.10, -0.35, L.f) * (L.pluma >= 0)


def pintar_cabeza(rng):
    L, estacion = pintar_tubo('cabeza', rng)
    dz, dy = desde_el_ojo(L.pos)
    piel = L.pluma < 0
    rayas = rayas_de_la_cara(L.U, L.V, L.P, rng)
    del_ojo = np.hypot(dz, dy)
    d = alisar_pecho(L.detalle(rng, barbas=0.09, canon=0.05, borde=0.04, raiz=0.06), estacion(L.U), L.V, rng)
    arrugas = 1 + 0.035 * ruido_2d(rng, d.shape, 2.2) + 0.03 * ruido_2d(rng, d.shape, 0.9)
    # la piel se hunde junto al ojo y junto al pico
    hundida = (1 - 0.22 * suave(8.5, 5.6, del_ojo)) * (1 - 0.30 * suave(5.0, 0.0, distancia_a_linea([(35, 1.2), (28, -8), (22, -15), (13, -20), (1, -28), (-4, -37)], dz, dy)))
    d = np.where(piel, arrugas * hundida * np.minimum(L.sombra, 1.0), d)
    azar = rng.standard_normal(max(1, len(L.centros)))

    def color(especie):
        # donde no cae ninguna pluma: en la cara, la piel; en lo demás, el color de la zona
        zona = color_del_cuerpo(especie, L.pos, estacion(L.U), L.V * np.pi, np.zeros(d.shape))
        base = np.where(poligono(CARA, dz, dy)[..., None], rgb(especie, 'piel'), zona)
        piel = (L.pluma < 0) & poligono(CARA, dz, dy)
        base = L.por_pluma(lambda pos, u, v: color_del_cuerpo(especie, pos, estacion(u), v * np.pi, azar), base)
        fuerza = ESPECIES[especie]['fuerza_lineas']
        base = mezcla(base, rgb(especie, 'lineas'), rayas * fuerza * piel)
        # el párpado: un anillo oscuro alrededor del iris; y la narina, junto a la raíz del pico
        parpado = suave(6.4, 5.9, del_ojo) * piel
        base = mezcla(base, np.array([0.20, 0.15, 0.13]), parpado * 0.85)
        return mezcla(base, np.array([0.16, 0.12, 0.11]), suave(2.0, 1.1, np.hypot(dz - 30.6, (dy - 0.2) * 1.3)) * piel)
    return d, color


def pintar_cuerpo(rng):
    L, estacion = pintar_tubo('cuerpo', rng)
    d = alisar_pecho(L.detalle(rng, barbas=0.10, canon=0.03, borde=0.03, raiz=0.05), estacion(L.U), L.V, rng)
    azar = rng.standard_normal(max(1, len(L.centros)))
    s, theta = estacion(L.U), L.V * np.pi

    def color(especie):
        fondo = color_del_cuerpo(especie, L.pos, s, theta, np.zeros(d.shape))
        return L.por_pluma(lambda pos, u, v: color_del_cuerpo(especie, pos, estacion(u), v * np.pi, azar), fondo)
    return d, color


RUMBO_COBERTERAS = curva([-.2, 0, .46, .66, .84, 1, 1.2], [88, 88, 80, 72, 50, 30, 24])


def pintar_brazo(cara, rng):
    """Las coberteras chicas y medianas del ala abierta, por arriba (`cara` 1) o por debajo (−1)."""
    P = superficie_del_brazo(cara)
    U, V = atlas.rejilla_de('brazo' if cara > 0 else 'brazo_enves')
    L = Lienzo(P, U, np.maximum(V, 0))
    L.V = V
    tam = curva([-.2, 0, .3, .6, .85, 1.1], np.array([8, 8.5, 12.5, 18, 27, 31]) * MM)
    mano = lambda u: 1 - 0.25 * suave(.62, .9, u)
    L.sembrar(rng, lambda u, v: float(tam(v) * mano(u)), lambda u, v: float(tam(v) * mano(u) * 0.74), lambda u, v: A.rumbo(float(RUMBO_COBERTERAS(u))),
              eje='v', rango=(-0.04, 1.0), hasta=(-0.05, 1.05), sombra=0.46 if cara > 0 else 0.34, radio=0.0013, expone=0.44)
    d = L.detalle(rng, barbas=0.07, canon=0.09, borde=0.10, raiz=0.16)
    azar = rng.standard_normal(max(1, len(L.centros)))
    zonas = ('menores', 'medianas', 'filo') if cara > 0 else ('enves_menores', 'enves_coberteras', 'enves')

    def color(especie):
        a, b, f = (rgb(especie, z) for z in zonas)

        def de(pos, u, v, az=azar):
            v = v + 0.05 * az
            c = mezcla(a, b, suave(.42, .62, v) if cara > 0 else suave(.3, .8, v))
            return mezcla(c, f, suave(.66, .90, u) * 0.8) if cara > 0 else c
        return np.clip(L.por_pluma(de, de(L.pos, U, V, np.zeros(U.shape))), 0, 1)
    return d, color


def pintar_ala_plegada(rng):
    """El ala plegada, de la punta al hombro: primarias, secundarias, coberteras mayores, medianas y menores."""
    U, V = atlas.rejilla_de('ala_plegada')
    L = Lienzo(A.ala_plegada(), U, V)
    clase = []  # 0 primarias, 1 secundarias, 2 mayores, 3 medianas, 4 menores

    def hasta_aqui(c):
        clase.extend([c] * (len(L.centros) - len(clase)))

    recta = lambda v0, v1: (lambda u: v0 + (v1 - v0) * np.clip(u, 0, 1.1))
    for k in range(9):  # las primarias asoman debajo de las secundarias, por el lado del vientre
        L.estampar_larga(0.30, 1.04 - 0.042 * k, recta(0.62 + 0.050 * k, 0.16 + 0.095 * k), 0.026)
    hasta_aqui(0)
    for k in range(10):  # las secundarias: las de adentro (terciarias) encima, junto al lomo
        i = 9 - k
        L.estampar_larga(0.24, 0.655 + 0.012 * np.sin(k * 2.1) - 0.004 * k, recta(0.06 + 0.088 * i, 0.02 + 0.080 * i), 0.030)
    hasta_aqui(1)
    for k in range(13):
        i = 12 - k
        L.estampar_larga(0.18, 0.465 + 0.022 * np.sin(i * 0.9) - 0.0035 * i + rng.normal() * 0.006, recta(0.03 + 0.076 * i, 0.02 + 0.074 * i), 0.0215, punta=0.72)
    hasta_aqui(2)
    tam = curva([-.1, .04, .12, .20, .30, .40, 1], np.array([9, 9.5, 12, 17, 26, 32, 32]) * MM)
    talla = dict(largo=lambda u, v: float(tam(u)), ancho=lambda u, v: float(tam(u)) * 0.80, flujo=lambda u, v: L.P(u + 0.01, v) - L.P(u - 0.01, v))
    L.sembrar(rng, **talla, rango=(0.20, 0.27), sombra=0.42, radio=0.0013, expone=0.42)
    hasta_aqui(3)
    L.sembrar(rng, **talla, rango=(-0.05, 0.19), sombra=0.42, radio=0.0012, expone=0.42)
    hasta_aqui(4)
    d = L.detalle(rng, barbas=0.07, canon=0.10, borde=0.09, raiz=0.14)
    azar = rng.standard_normal(len(L.centros))
    clase = np.array(clase)
    afuera = suave(0.1, 0.9, L.b)  # la barba de afuera, que es la que asoma: más clara

    def color(especie):
        c = lambda k: rgb(especie, k)
        paleta = np.array([c('vuelo'), c('secundaria'), c('mayores'), c('medianas'), c('menores')])

        def de(pos, u, v):
            # de las menores a las medianas no hay raya: cada pluma cae de un lado o del otro
            base = np.where((clase >= 3)[:, None], mezcla(c('menores'), c('medianas'), suave(.11, .23, u + 0.035 * azar)), paleta[clase])
            # junto al lomo, las escapulares llevan el color del lomo; y el encuentro, el del filo
            base = mezcla(base, c('lomo'), suave(.16, .02, v + 0.03 * azar) * (clase >= 2) * 0.85)
            return mezcla(base, c('filo'), suave(.72, 1.0, v) * suave(.16, .06, u) * (clase == 4) * 0.7)
        base = L.por_pluma(de, np.broadcast_to(c('secundaria'), U.shape + (3,)))
        k = clase[L.pluma] * (L.pluma >= 0)
        base = mezcla(base, c('vuelo_filo'), afuera * (k <= 1) * 0.45)
        base = mezcla(base, c('vuelo_dentro'), suave(-.25, -.95, L.b) * (k == 0) * 0.55)
        return mezcla(base, c('mayores_filo'), suave(-.30, -.03, L.f) * (k == 2) * 0.5)
    return d, color


# --- las tiras de las plumas grandes ---------------------------------------------------------------------------------------------------
MEDIDAS_TIRA = {'primaria_ext': (0.28, 0.033), 'primaria_int': (0.235, 0.040), 'secundaria': (0.21, 0.044), 'timonera': (0.50, 0.036),
                'timonera_ext': (0.36, 0.033), 'cobertera': (0.09, 0.030), 'cobertera_cola': (0.12, 0.030)}


def canon_de(tipo):
    return CANON[{'timonera_ext': 'timonera', 'cobertera_cola': 'cobertera'}.get(tipo, tipo)]


def detalle_de_tira(tipo, enves, rng):
    largo, ancho = MEDIDAS_TIRA[tipo]
    T, B = atlas.rejilla_de(tipo)
    canon = canon_de(tipo)
    lejos = np.where(B < canon, (canon - B) / canon, (B - canon) / (1 - canon))  # del cañón (0) al filo (1)
    metros = np.abs(B - canon) * ancho
    q = (T * largo - metros * 1.15) / 0.0007 + np.where(B < canon, 900, 0)
    r1, r2 = ruido_1d(rng, sigma=0.9), ruido_1d(rng, sigma=7)
    d = 1 + 0.085 * r1[q.astype(int) % 4096] + 0.05 * r2[q.astype(int) % 4096]
    # alguna barba se separa: rajitas desde el filo hacia el cañón
    for t0 in rng.uniform(0.2, 0.95, 7):
        lado = rng.random() < 0.35
        cerca = np.abs(T * largo - metros * 1.15 - t0 * largo) / 0.0009
        d *= 1 - 0.45 * np.exp(-cerca ** 2) * suave(rng.uniform(.35, .7), 1.0, lejos) * ((B < canon) == lado)
    raya = np.exp(-(metros / (0.0008 + 0.0009 * (1 - T))) ** 2)
    d *= 1 + (0.22 if enves else -0.55) * raya * suave(1.0, 0.92, T)
    # la barba de adentro queda bajo la pluma vecina; la raíz, bajo las coberteras
    d *= 1 - (0.12 if enves else 0.26) * suave(0.25, 0.95, lejos) * (B > canon)
    d *= 0.62 + 0.38 * suave(0.02, 0.30, T) if not tipo.startswith('cobertera') else 0.85 + 0.15 * suave(0.05, 0.5, T)
    return d * (1 + 0.05 * suave(0.75, 1.0, lejos) * (B < canon))


def color_de_tira(especie, tipo, enves):
    T, B = atlas.rejilla_de(tipo)
    canon = canon_de(tipo)
    afuera = B < canon
    lejos = np.clip(np.where(afuera, (canon - B) / canon, (B - canon) / (1 - canon)), 0, 1)
    c = lambda k: rgb(especie, k)
    if tipo == 'cobertera_cola':
        return np.broadcast_to(c('subcaudal' if enves else 'rabadilla'), T.shape + (3,)) * (1 - 0.12 * suave(.5, 1, lejos))[..., None]
    if tipo == 'cobertera':
        if enves:
            return mezcla(np.broadcast_to(c('enves_coberteras'), T.shape + (3,)), c('enves'), suave(.5, 1, T) * 0.5)
        return mezcla(np.broadcast_to(c('mayores'), T.shape + (3,)), c('mayores_filo'), np.maximum(suave(.55, 1, lejos) * 0.7, suave(.80, 1, T) * 0.6))
    if tipo.startswith('timonera'):
        if enves:
            base = mezcla(np.broadcast_to(c('timonera_enves'), T.shape + (3,)), c('timonera_enves_punta'), np.maximum(suave(.7, 1, lejos) * .8, suave(.72, 1, T) * .8))
            return base
        base = mezcla(np.broadcast_to(c('timonera'), T.shape + (3,)), c('timonera_punta'), suave(.55, .95, T))
        hondo = suave(.35, .8, lejos) if tipo == 'timonera_ext' else suave(.72, 1, lejos) * 0.7
        return mezcla(base, c('timonera_dentro'), hondo * ~afuera)
    if enves:
        base = np.where(afuera[..., None], mezcla(c('enves'), c('enves_punta'), suave(.35, 1, lejos) * .85),
                        mezcla(c('enves_dentro'), c('enves_punta'), suave(.80, 1, lejos) * .9))
        return mezcla(base, c('enves_punta'), suave(.78, .97, T) * .85)
    plano = c('secundaria') if tipo == 'secundaria' else c('vuelo')
    base = np.where(afuera[..., None], mezcla(plano, c('vuelo_filo'), suave(.45, 1, lejos) * .8), mezcla(plano, c('vuelo_dentro'), suave(.38, .70, lejos)))
    return base * (1 - 0.22 * suave(.80, 1.0, T))[..., None]


# --- el pico, el ojo y las patas -----------------------------------------------------------------------------------------------------------
def pintar_pico(region, rng):
    U, V = atlas.rejilla_de(region)
    d = 1 + 0.05 * ruido_2d(rng, U.shape, (0.6, 6)) + 0.05 * ruido_2d(rng, U.shape, 3)
    d *= 1 - 0.35 * suave(0.16, 0.0, U)  # la sombra de la raíz, donde sale de la piel
    d *= 1 - 0.30 * suave(0.80, 1.0, V)

    def color(especie):
        base = np.broadcast_to(rgb(especie, region), U.shape + (3,))
        return mezcla(base, rgb(especie, 'pico_punta'), suave(.66, .92, U) * (region == 'pico_arriba'))
    return d, color


def pintar_ojo(rng):
    U, V = atlas.rejilla_de('ojo')
    r = np.hypot(U - .5, V - .5) * 2
    a = np.arctan2(V - .5, U - .5)
    fibras = np.interp(a, np.linspace(-np.pi, np.pi, 90), rng.standard_normal(90), period=2 * np.pi)
    d = 1 + 0.05 * fibras * suave(.4, .6, r)

    def color(especie):
        iris = np.broadcast_to(rgb(especie, 'iris'), U.shape + (3,))
        c = mezcla(iris * 0.80, iris, suave(.44, .66, r))
        c = mezcla(c, np.array([0.012, 0.012, 0.014]), suave(.46, .40, r))
        return mezcla(c, np.array([0.10, 0.075, 0.06]), suave(.88, .97, r))
    return d, color


def pintar_pata(rng):
    U, V = atlas.rejilla_de('pata')
    escama = np.abs(((U * 13) % 1) - .5) * 2
    d = (0.86 + 0.26 * suave(0.05, 0.5, escama)) * (1 + 0.06 * ruido_2d(rng, U.shape, 1.2))
    return d, lambda especie: mezcla(rgb(especie, 'pata'), np.array([0.09, 0.08, 0.08]), suave(.80, .95, U))


def nuevo_azar():
    """El azar del plumaje, siempre el mismo: la serie de `RandomState` no cambia entre versiones de numpy (la de `default_rng`, sí puede)."""
    return np.random.RandomState(SEMILLA)


def pintar_todo():
    """Todas las regiones: { región: (detalle, función especie → color) }."""
    rng = nuevo_azar()
    partes = {'cabeza': pintar_cabeza(rng), 'cuerpo': pintar_cuerpo(rng), 'ala_plegada': pintar_ala_plegada(rng), 'brazo': pintar_brazo(1, rng), 'brazo_enves': pintar_brazo(-1, rng),
              'pico_arriba': pintar_pico('pico_arriba', rng), 'pico_abajo': pintar_pico('pico_abajo', rng), 'ojo': pintar_ojo(rng), 'pata': pintar_pata(rng)}
    for tipo in atlas.TIPOS:
        for enves in (False, True):
            partes[tipo + ('_enves' if enves else '')] = (detalle_de_tira(tipo, enves, rng), lambda e, t=tipo, v=enves: color_de_tira(e, t, v))
    return partes
