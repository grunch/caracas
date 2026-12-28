"""La guacamaya en vuelo: el cuerpo, el pico, los ojos, las patas recogidas, las alas abiertas pluma por pluma y la cola.

Cada pluma de vuelo y cada timonera tiene su propio hueso: así el ala se abre, se pliega y se tuerce como un ala, y
la cola se abre en abanico para frenar. Las coberteras siguen al hueso de la pluma que tapan.
"""
import numpy as np

import anatomia as A
from atlas import uv_en
from curvas import Tubo, caras_de_rejilla, curva, rejilla, suave, unitario
from malla import OJO, PICO, PIEL, PLUMA, PLUMON, Malla
from plumas import Pluma, tira

MM = 1e-3
PASO_PILA = 0.55 * MM  # cuánto sube cada pluma sobre la de afuera: vistas desde arriba, las de adentro tapan a las de afuera

HUESOS = (['cuerpo', 'cabeza', 'cola', 'pata_i', 'pata_d'] + [f'timonera_i{k}' for k in range(1, 7)] + [f'timonera_d{k}' for k in range(1, 7)]
          + [f'{h}_{lado}' for lado in 'id' for h in ['humero', 'antebrazo', 'mano', *[f'p{k}' for k in range(1, 11)],
                                                      *[f's{k}' for k in range(1, 11)], *[f't{k}' for k in range(1, 4)]]])
H = {nombre: i for i, nombre in enumerate(HUESOS)}


def espejo_de_huesos(huesos):
    """El hueso del otro lado de cada hueso (los del medio, él mismo)."""
    def otro(n):
        if n.startswith('timonera_i'):
            return n.replace('_i', '_d')
        return n[:-2] + '_d' if n.endswith('_i') else n
    return np.array([huesos.index(otro(n)) for n in huesos])


# --- cuánta malla en cada nivel: 0 de cerca, 1 de lejos --------------------------------------------------------------------------
DETALLE = [
    {'cabeza': 15, 'cuerpo': 15, 'ruedo': 24, 'pico': (11, 14), 'brazo': (13, 7), 'columnas': 3, 'coberteras': True, 'patas': True},
    {'cabeza': 7, 'cuerpo': 7, 'ruedo': 12, 'pico': (5, 8), 'brazo': (6, 3), 'columnas': 2, 'coberteras': False, 'patas': False},
]
FILAS_LEJOS = {'primaria_ext': [0, .5, .8, 1], 'primaria_int': [0, .62, 1], 'secundaria': [0, .75, 1], 'timonera': [0, .4, .75, 1]}


def agregar_cuerpo(m, tubo, d, huesos_de):
    """La cabeza y el cuerpo, dos islas de la textura que comparten el anillo del cuello. `huesos_de(s)` → (a, b, peso de b)."""
    ruedo = d['ruedo']
    theta = np.linspace(-np.pi, np.pi, ruedo, endpoint=False)
    # más anillos donde la forma cambia rápido: la frente y la mejilla
    sc = A.S_CUELLO * np.linspace(0, 1, d['cabeza']) ** 1.35
    sb = A.S_CUELLO + (1 - A.S_CUELLO) * np.linspace(0, 1, d['cuerpo'])
    for region, ss, s0, s1 in (('cabeza', sc, 0.0, A.S_CUELLO), ('cuerpo', sb, A.S_CUELLO, 1.0)):
        p = rejilla(tubo, ss, theta)
        S, T = np.meshgrid(ss, theta, indexing='ij')
        caras = caras_de_rejilla(len(ss), ruedo, cerrada=True)
        a, b, w = huesos_de(S.ravel())
        # las normales, de la superficie misma: así las dos islas se unen sin costura
        nor = normales_del_tubo(tubo, S, T).reshape(-1, 3)
        m.agregar(p.reshape(-1, 3), orientar(p.reshape(-1, 3), caras, nor), uv_en(region, (S.ravel() - s0) / (s1 - s0), np.abs(T.ravel()) / np.pi),
                  PLUMON, a, b, w, normales=nor, nombre=region)


def normales_del_tubo(tubo, S, T, h=1e-3):
    """Hacia afuera en cada (s, theta). El sentido es uno para todo el tubo: punto por punto fallaría donde se abre de golpe
    (la garganta), que ahí la normal mira más hacia adelante que hacia afuera."""
    ds = tubo(np.clip(S + h, tubo.s0, tubo.s1), T) - tubo(np.clip(S - h, tubo.s0, tubo.s1), T)
    dt = tubo(S, T + h * 6) - tubo(S, T - h * 6)
    n = unitario(np.cross(dt, ds))
    centro = tubo(S, np.zeros_like(T)) * 0.5 + tubo(S, np.full_like(T, np.pi)) * 0.5
    return n * np.sign(np.sum(n * (tubo(S, T) - centro)))


def orientar(vertices, caras, normales):
    """Las caras, con la vuelta que hace que miren hacia donde miran sus normales."""
    v = vertices[caras]
    n = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0])
    al_reves = np.sum(n * normales[caras].sum(1), -1) < 0
    return np.where(al_reves[:, None], caras[:, ::-1], caras)


def agregar_pico(m, d, mover=lambda p: p, hueso=1):
    """Las dos mandíbulas. `mover`: de la cabeza en vuelo a la de la postura que se arma."""
    n, ruedo = d['pico']
    for region, datos in (('pico_arriba', A.PICO_ARRIBA), ('pico_abajo', A.PICO_ABAJO)):
        t = np.linspace(0, 1, len(datos['afuera']))
        afuera, adentro = (np.array(datos[k]) + A.OJO_VUELO for k in ('afuera', 'adentro'))
        tubo = Tubo(t, afuera * MM, adentro * MM, np.array(datos['ancho']) * MM, np.full(len(t), 0.42), 2.3)
        ts = np.linspace(0, 1, n) ** 0.85
        theta = np.linspace(-np.pi, np.pi, ruedo, endpoint=False)
        p = rejilla(tubo, ts, theta).reshape(-1, 3)
        S, T = np.meshgrid(ts, theta, indexing='ij')
        nor = normales_del_tubo(tubo, S, T).reshape(-1, 3)
        caras = orientar(p, caras_de_rejilla(n, ruedo, cerrada=True), nor)
        m.agregar(mover(p), caras, uv_en(region, S.ravel(), np.abs(T.ravel()) / np.pi), PICO, hueso, nombre=region)


def sitio_del_ojo(tubo):
    """El punto de la cabeza donde va el ojo izquierdo, y hacia dónde mira la piel ahí."""
    ss, tt = np.meshgrid(np.linspace(0.02, 0.24, 160), np.linspace(0.3, 2.2, 200), indexing='ij')
    p = tubo(ss, tt)
    dist = np.hypot(p[..., 2] - A.OJO_VUELO[0] * MM, p[..., 1] - A.OJO_VUELO[1] * MM)
    i = np.unravel_index(np.argmin(dist), dist.shape)
    return p[i], normales_del_tubo(tubo, ss[i], tt[i])


def agregar_ojo(m, tubo, mover=lambda p: p, hueso=1, gajos=12):
    """El ojo izquierdo: un casquete que asoma de la cara, con el iris pintado en su disco de la textura."""
    centro, n = sitio_del_ojo(tubo)
    n = unitario(n + np.array([0.0, 0.0, 0.10]))
    lado = unitario(np.cross([0.0, 1.0, 0.0], n))
    arriba = np.cross(n, lado)
    r = A.RADIO_OJO
    vs, uv = [centro + n * 0.0024], [(0.5, 0.5)]
    for frac, sale in ((0.55, 0.0019), (1.0, -0.0004)):
        for k in range(gajos):
            a = 2 * np.pi * k / gajos
            vs.append(centro + n * sale + r * frac * (np.cos(a) * lado + np.sin(a) * arriba))
            uv.append((0.5 + 0.5 * frac * np.cos(a), 0.5 - 0.5 * frac * np.sin(a)))
    caras = [(0, 1 + k, 1 + (k + 1) % gajos) for k in range(gajos)]
    for k in range(gajos):
        a, b = 1 + k, 1 + (k + 1) % gajos
        caras += [(a, a + gajos, b), (b, a + gajos, b + gajos)]
    v, caras = np.array(vs), np.array(caras)
    caras = orientar(v, caras, np.repeat(n[None], len(v), 0))
    m.agregar(mover(v), caras, uv_en('ojo', *np.array(uv).T), OJO, hueso, nombre='ojo')['par'] = True


# --- el ala ----------------------------------------------------------------------------------------------------------------------
def pila(i):
    """La altura de la pluma número `i` contando desde la punta del ala (0 = primaria 10 … 22 = terciaria 3)."""
    return A.HOMBRO[1] - 6 * MM + PASO_PILA * i


def plumas_de_vuelo(lado='i'):
    """Las 23 plumas de vuelo del ala izquierda, abiertas: 10 primarias, 10 secundarias y 3 terciarias."""
    _, codo, muneca, punta = A.articulaciones()
    afuera = np.array([1.0, 0.0, 0.25])
    todas = []
    for k in range(10):  # primarias, de la muñeca a la punta de la mano
        raiz = muneca + (punta - muneca) * (0.06 + 0.94 * k / 9)
        raiz = np.array([raiz[0], pila(9 - k), raiz[2] - 0.004])
        externa = k >= 5
        todas.append(Pluma('primaria_ext' if externa else 'primaria_int', raiz, A.rumbo(A.RUMBO_PRIMARIAS[k]), afuera, A.LARGO_PRIMARIAS[k],
                           (0.034 if externa else 0.040) - 0.0009 * max(0, k - 6), H[f'p{k + 1}_{lado}'],
                           alabeo=4.0, comba=-0.012, canto=0.06, curva_lateral=0.035 if externa else 0.05))
    for k in range(10):  # secundarias, de la muñeca al codo
        raiz = muneca + (codo - muneca) * (0.03 + 0.90 * k / 9)
        raiz = np.array([raiz[0], pila(10 + k), raiz[2] - 0.004])
        todas.append(Pluma('secundaria', raiz, A.rumbo(A.RUMBO_SECUNDARIAS[k]), afuera, A.LARGO_SECUNDARIAS[k], 0.044,
                           H[f's{k + 1}_{lado}'], alabeo=4.0, comba=0.02, canto=0.08, curva_lateral=0.05))
    for k in range(3):  # terciarias, del codo al cuerpo
        raiz = np.array([[0.098, 0.0, 0.004], [0.084, 0.0, 0.008], [0.070, 0.0, 0.014]][k])
        raiz[1] = pila(20 + k)
        todas.append(Pluma('secundaria', raiz, A.rumbo(A.RUMBO_TERCIARIAS[k]), afuera, A.LARGO_TERCIARIAS[k], 0.046,
                           H[f't{k + 1}_{lado}'], alabeo=3.0, comba=0.03, canto=0.08, curva_lateral=0.03))
    return todas


def escapulares():
    """Las que tapan la unión del ala con el lomo: salen del hombro y caen sobre las terciarias."""
    todas = []
    for k, (x, z, largo) in enumerate(((0.050, 0.020, 0.105), (0.042, 0.000, 0.112), (0.034, -0.022, 0.110), (0.026, -0.046, 0.100))):
        raiz = np.array([x, 0.0290 + 0.0008 * k, z])
        todas.append(Pluma('cobertera', raiz, A.rumbo(86.0 + 1.5 * k) + np.array([0, -0.055, 0]), np.array([1.0, 0, 0]), largo, 0.040,
                           H['humero_i'], alabeo=-13.0, canto=0.12, hueso_b=H['cuerpo']))
    return todas


def coberteras_mayores(plumas):
    """La fila larga de coberteras que tapa la raíz de cada pluma de vuelo: una por arriba y una por debajo."""
    todas = []
    for i, p in enumerate(plumas):
        primaria = i < 10
        largo = (0.074 if primaria else 0.092) * (1.0 if i < 20 else 0.95)
        adelanto = 0.004
        for cara in (1, -1):
            raiz = p.raiz - unitario(p.rumbo) * adelanto + np.array([0, cara * (3.6 if cara > 0 else 3.0) * MM, 0])
            todas.append(Pluma('cobertera', raiz, p.rumbo + np.array([0, -cara * 0.012, 0]), p.afuera, largo * (1.0 if cara > 0 else 0.9),
                               0.024 if primaria else 0.031, p.hueso, alabeo=3.0, comba=0.0, canto=0.10 * cara))
    return todas


def perfil_del_brazo():
    u = np.array([0.0, 0.24, 0.46, 0.66, 0.84, 1.0])
    ataque, atras = curva(u, A.BORDE_ATAQUE), curva(u, A.BORDE_COBERTERAS)
    grueso = curva(u, np.array([17.0, 15.5, 12.0, 9.5, 7.0, 5.0]) * MM)
    # la altura de la pila de plumas a cada altura del brazo (del cuerpo a la punta)
    # (en la raíz se hunde en el cuerpo, para que no asome su borde)
    alto = curva(u, [pila(22) - 11 * MM, pila(20.5) - 1 * MM, pila(15), pila(10), pila(4.5), pila(0)])
    return ataque, atras, grueso, alto


def superficie_del_brazo(cara):
    """El brazo emplumado (las coberteras chicas y medianas): P(u, v), u del cuerpo a la mano, v del borde de ataque hacia atrás."""
    ataque, atras, grueso, alto = perfil_del_brazo()

    def P(u, v):
        u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float))
        vc = np.clip(v, 0, 1)
        xz = ataque(u) + (atras(u) - ataque(u)) * v[..., None]
        g = grueso(u)
        perfil = 1.55 * np.sqrt(vc) * (1 - vc) if cara > 0 else 0.95 * np.sqrt(vc) * (1 - vc)
        # y termina pegado a las coberteras mayores, que salen de debajo
        y = alto(u) + cara * (g * perfil + (4.6 if cara > 0 else 3.6) * MM * suave(0, 0.3, vc))
        return np.stack([xz[..., 0], y, xz[..., 1]], -1)
    return P


def huesos_del_brazo(u, lado='i'):
    """A qué huesos sigue la piel del brazo a cada altura: del húmero al antebrazo en el codo y a la mano en la muñeca."""
    h, a, k = H[f'humero_{lado}'], H[f'antebrazo_{lado}'], H[f'mano_{lado}']
    u = np.asarray(u, float)
    interior = u < 0.5
    return (np.where(interior, h, a), np.where(interior, a, k),
            np.where(interior, suave(0.16, 0.42, u), suave(0.58, 0.76, u)))


def agregar_brazo(m, d):
    nu, nv = d['brazo']
    us, vs = np.linspace(0, 1, nu), np.linspace(0, 1, nv) ** 1.35
    U, V = np.meshgrid(us, vs, indexing='ij')
    ha, hb, w = huesos_del_brazo(U.ravel())
    for cara, region in ((1, 'brazo'), (-1, 'brazo_enves')):
        P = superficie_del_brazo(cara)
        p = P(U, V).reshape(-1, 3)
        e = 1e-3
        n = unitario(np.cross(P(U, V + e) - P(U, np.maximum(V - e, 0)), P(U + e, V) - P(U - e, V))).reshape(-1, 3)
        n = n * np.sign(n[:, 1:2] * cara + 1e-9)
        # en el borde de ataque, la piel da la vuelta: su normal mira hacia adelante
        filo = suave(0.10, 0.0, V.ravel())[:, None]
        n = unitario(n * (1 - filo) + filo * np.array([0.15, 0.15 * cara, 1.0]))
        m.agregar(p, orientar(p, caras_de_rejilla(nu, nv), n), uv_en(region, U.ravel(), V.ravel()), PLUMON, ha, hb, w,
                  normales=n, nombre=region)['par'] = True


def agregar_plumas(m, plumas, d):
    """Cada pluma, una tira. En la malla de lejos, planas y con menos filas."""
    for p in plumas:
        filas = None if d['columnas'] == 3 else FILAS_LEJOS.get(p.tipo)
        v, uv, caras, dobla = tira(p, filas, d['columnas'])
        m.agregar(v, caras, uv_en(p.region or p.tipo, uv[:, 0], uv[:, 1]), PLUMA, p.hueso, p.hueso_b, 0.5 if p.hueso_b is not None else 0.0,
                  dobla=dobla * p.largo, nombre=p.tipo)['par'] = True


# --- la cola -----------------------------------------------------------------------------------------------------------------------
def timoneras():
    """Las seis timoneras de la izquierda, casi cerradas: la central arriba y las demás debajo, cada vez más cortas."""
    todas = []
    for k in range(6):
        a = np.radians(A.ABANICO_CERRADO[k])
        raiz = A.RAIZ_COLA + np.array([0.0016 + 0.0013 * k, -0.0011 * k, 0.0])
        todas.append(Pluma('timonera', raiz, np.array([np.sin(a), -0.012 - 0.004 * k, -np.cos(a)]), np.array([1.0, 0, 0]), A.LARGO_TIMONERAS[k],
                           A.ANCHO_TIMONERAS[k], H[f'timonera_i{k + 1}'], alabeo=-6.0, comba=0.012, canto=0.10, curva_lateral=-0.012,
                           region='timonera' if k == 0 else 'timonera_ext'))
    return todas


def coberteras_de_la_cola():
    """Las que tapan la raíz de la cola: azules por arriba, turquesa por debajo."""
    todas = []
    for cara, y, largo in ((1, 9.5 * MM, 0.115), (-1, -7.5 * MM, 0.130)):
        for k, (x, giro) in enumerate(((0.004, 1.5), (0.012, 5.0))):
            a = np.radians(giro)
            raiz = np.array([x, y - cara * k * 1.6 * MM, -0.142])
            todas.append(Pluma('cobertera', raiz, np.array([np.sin(a), -cara * 0.055, -np.cos(a)]), np.array([1.0, 0, 0]), largo * (1 - 0.14 * k),
                               0.030, H['cola'], alabeo=-8.0 * cara, comba=0.0, canto=0.12 * cara, region='cobertera_cola'))
    return todas


# --- las patas -----------------------------------------------------------------------------------------------------------------------
def dedo(puntos, radios, gajos=5):
    """Un tubo por `puntos` con esos radios: el tarso, un dedo o una uña. Devuelve (vértices, uv, caras, normales)."""
    puntos, radios = np.asarray(puntos, float), np.asarray(radios, float)
    tan = unitario(np.gradient(puntos, axis=0))
    ref = np.array([0.0, 0.0, 1.0]) if abs(tan[0][2]) < 0.8 else np.array([1.0, 0.0, 0.0])
    vs, ns, uv = [], [], []
    for i, (p, t, r) in enumerate(zip(puntos, tan, radios)):
        a1 = unitario(np.cross(t, ref))
        a2 = np.cross(t, a1)
        for k in range(gajos):
            ang = 2 * np.pi * k / gajos
            n = np.cos(ang) * a1 + np.sin(ang) * a2
            vs.append(p + n * r)
            ns.append(n)
            uv.append((i / (len(puntos) - 1), abs(2 * k / gajos - 1)))
    vs, ns = np.array(vs), np.array(ns)
    return vs, np.array(uv), orientar(vs, caras_de_rejilla(len(puntos), gajos, cerrada=True), ns), ns


def pata_recogida():
    """La pata izquierda como va en vuelo: pegada al vientre, hacia atrás, con los dedos casi cerrados."""
    tobillo = np.array([0.020, -0.037, -0.100])
    pie = np.array([0.017, -0.030, -0.134])
    piezas = [dedo([tobillo + [0, 0.012, 0.016], tobillo, pie], [6.2 * MM, 5.2 * MM, 4.8 * MM], 6)]
    for dx, dy, largo, r in ((-0.30, -0.05, 0.034, 3.4), (0.24, -0.08, 0.036, 3.5), (-0.18, -0.45, 0.026, 3.2), (0.26, -0.42, 0.028, 3.2)):
        d = unitario([dx, dy, -1.0])
        punta = pie + d * largo * 0.62
        fin = punta + unitario([dx * 0.4, dy - 0.45, -0.8]) * largo * 0.5
        una = fin + unitario([0, -1.0, 0.5]) * 0.010
        piezas.append(dedo([pie, punta, fin, una], [r * MM, r * 0.92 * MM, r * 0.62 * MM, 0.5 * MM]))
    return piezas


def agregar_patas(m, piezas, hueso):
    for v, uv, caras, n in piezas:
        m.agregar(v, caras, uv_en('pata', uv[:, 0], uv[:, 1]), PIEL, hueso, normales=n, nombre='pata')['par'] = True


def huesos_del_cuerpo(s):
    """La cabeza gira sobre el cuello (de la nuca a los hombros) y el final del cuerpo acompaña un poco a la cola."""
    s = np.asarray(s, float)
    adelante = s < 0.6
    return (np.zeros(s.shape, int), np.where(adelante, H['cabeza'], H['cola']),
            np.where(adelante, suave(0.43, 0.25, s), 0.7 * suave(0.80, 1.0, s)))


def armar(nivel=0):
    """La malla entera en vuelo, en su nivel de detalle (0 o 1), con los dos lados."""
    d = DETALLE[nivel]
    m = Malla()
    tubo = A.cuerpo_en_vuelo()
    agregar_cuerpo(m, tubo, d, huesos_del_cuerpo)
    agregar_pico(m, d)
    agregar_ojo(m, tubo, gajos=12 if nivel == 0 else 6)
    if d['patas']:
        agregar_patas(m, pata_recogida(), H['pata_i'])
    agregar_brazo(m, d)
    vuelo = plumas_de_vuelo()
    agregar_plumas(m, vuelo, d)
    agregar_plumas(m, timoneras(), d)
    if d['coberteras']:
        agregar_plumas(m, coberteras_mayores(vuelo) + escapulares(), d)
        agregar_plumas(m, coberteras_de_la_cola(), d)
    return m.reflejar(espejo_de_huesos(HUESOS))
