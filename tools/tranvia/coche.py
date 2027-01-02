"""El coche: caja, bancos, techo con linternón, frentes y bastidor. Corre dentro de Blender.

`armar(fijo, gira, fuente)` llena dos grupos: lo que no cambia nunca y lo que se invierte al cambiar de sentido (los
respaldos y la pértiga). Lo que se ve igual por los dos extremos se hace una vez y se copia con media vuelta.
"""
import math

from mathutils import Matrix, Vector

import medidas as md
from taller import MEDIA_VUELTA, arco, giro, marco

Y = Vector((0, 1, 0))
AFUERA = 2.62             # donde el techo empieza a cerrarse


def medio_techo(x):
    """Media anchura del techo bajo en x: recto sobre la caja y redondo en las plataformas."""
    a = max(0, (abs(x) - AFUERA) / (md.LARGO / 2 - .02 - AFUERA))
    return md.MEDIO_ALERO * math.sqrt(max(0, 1 - a ** 2.3))


def alto_techo(x, y):
    """La altura del techo bajo: cae hacia los aleros y un poco hacia las puntas."""
    punta = max(0, (abs(x) - AFUERA) / (md.LARGO / 2 - .02 - AFUERA))
    borde = min(1, math.sqrt(punta ** 2.3 + (y / md.MEDIO_ALERO) ** 2))   # 1 en todo el contorno, también en la punta
    return md.ALERO - .06 * punta ** 2 + .3 * (1 - borde ** 2.2)


def caja(t, fuente):
    L = md.LARGO
    # el piso, con sus listones a lo largo
    t.caja((5.7, 1.84, .06), (0, 0, md.PISO - .035), 'piso', bisel=.006)
    for k in range(13):
        t.caja((2 * md.MAMPARO - .1, .05, .014), (0, -.72 + .12 * k, md.PISO + .004), 'tabla')
    # el larguero negro con el nombre de la empresa
    for s in (-1, 1):
        t.caja((2 * 2.95, .055, .22), (0, s * .925, md.PISO - .12), 'negro', bisel=.008)
        t.caja((2 * 2.95, .012, .012), (0, s * .955, md.PISO - .025), 'latón')
        t.caja((2 * 2.95, .012, .012), (0, s * .955, md.PISO - .215), 'latón')
        t.texto('TRANVIAS ELECTRICOS de CARACAS.', .125, 'letra', marco((0, s * .9535, md.PISO - .118), (-s, 0, 0), (0, 0, 1)), fuente, ancho=5.0)
        # el estribo corrido, sus ménsulas y la tabla que lo cierra por detrás
        t.caja((2 * 3.2, .27, .035), (0, s * md.ESTRIBO_Y, md.ESTRIBO - .018), 'tabla', bisel=.006)
        t.caja((2 * 3.2, .012, .05), (0, s * (md.ESTRIBO_Y + .139), md.ESTRIBO - .02), 'acero')
        t.caja((2 * 3.2, .02, .17), (0, s * .985, md.ESTRIBO + .085), 'barniz', bisel=.005)
        for x in (-3.05, -1.85, -.62, .62, 1.85, 3.05):
            t.tubo([(x, s * .9, md.PISO - .24), (x, s * .9, md.ESTRIBO - .05), (x, s * (md.ESTRIBO_Y + .12), md.ESTRIBO - .05)], .014, 'hierro', 6)
    # los postes, con sus dos pasamanos de latón por fuera
    for x in md.POSTES:
        for s in (-1, 1):
            ancho = .085 if abs(x) < md.MAMPARO else .1
            t.caja((ancho, .075, md.ALERO - md.PISO), (x, s * (md.MEDIO_ANCHO - .055), (md.ALERO + md.PISO) / 2), 'barniz', bisel=.01)
            for d in (-.085, .085):
                a, b, y = md.PISO + .62, md.PISO + 1.5, s * (md.MEDIO_ANCHO + .055)
                t.tubo([(x + d * .6, s * md.MEDIO_ANCHO, a), (x + d, y, a), (x + d, y, b), (x + d * .6, s * md.MEDIO_ANCHO, b)], .0125, 'latón', 7)
    # la viga bajo el techo, con arcos rebajados entre poste y poste, y las cortinas recogidas
    for s in (-1, 1):
        for a, b in zip(md.POSTES, md.POSTES[1:]):
            n, w = 9, b - a
            perfil = [(a + w * i / n, 3.02 + .03 * math.sin(math.pi * i / n) ** .5) for i in range(n + 1)] + [(b, md.ALERO + .04), (a, md.ALERO + .04)]
            t.chapa(perfil, .045, 'barniz claro', marco((0, s * (md.MEDIO_ANCHO - .04), 0), (1, 0, 0), (0, 0, 1)), bisel=.004)
            t.tubo([(a + .05, s * .85, 3.05), (b - .05, s * .85, 3.05)], .038, 'lona', 10)
            t.caja((w - .12, .012, .1), ((a + b) / 2, s * .872, 2.985), 'lona')
            t.tubo([(a + .05, s * .872, 2.93), (b - .05, s * .872, 2.93)], .009, 'hierro', 6)


CONTORNO = [(.3, .47), (.29, .435), (.245, .36), (.215, .27), (.215, .19), (.245, .1), (.3, .03), (.31, 0)]


def costado(t, x, s, ancho):
    """El costado negro de cintura angosta, por fuera del poste, con su filete y su tapa de madera."""
    z, y = md.PISO, md.MEDIO_ANCHO
    c = [(u * ancho * .93 if ancho == 1 else .5 - (.3 - u) * 1.1, v) for u, v in CONTORNO]
    t.chapa(c + [(-u, v) for u, v in reversed(c)], .024, 'negro', marco((x, s * y, z), (1, 0, 0), (0, 0, 1)), bisel=.003)
    for lado in (-1, 1):
        t.tubo([(x + lado * (u - .022), s * (y + .0125), z + v) for u, v in c], .005, 'latón', 5)
    t.caja((2 * c[0][0] + .02, .07, .028), (x, s * (y - .01), z + .48), 'barniz', bisel=.008)


def banco(t, gira, x, mira, respaldo_gira):
    """Un banco de listones entre sus dos costados. Si el respaldo se voltea, va en el grupo `gira`."""
    z = md.PISO
    medio = .84
    for s in (-1, 1):
        if respaldo_gira:
            costado(t, x, s, 1)
        # el brazo de hierro que sostiene el respaldo
        for lado in ((-1, 1) if respaldo_gira else (mira,)):
            t.tubo([(x + lado * .2, s * .93, z + .49), (x + lado * .25, s * .93, z + .58), (x + lado * .22, s * .93, z + .68), (x + lado * .15, s * .93, z + .71), (x - lado * .02, s * .93, z + .7)], .012, 'hierro', 7)
    for k in range(7):
        u = -.2 + k * .0667
        t.caja((.055, 2 * medio, .02), (x + u, 0, z + .45 + .012 * (abs(k - 3) / 3) ** 2), 'listón', bisel=.005)
    t.caja((.03, 2 * medio, .07), (x + .2, 0, z + .4), 'barniz')
    t.caja((.03, 2 * medio, .07), (x - .2, 0, z + .4), 'barniz')
    respaldo(gira if respaldo_gira else t, x, mira, medio)


def respaldo(t, x, mira, medio):
    """El respaldo, apenas echado hacia atrás y curvo arriba, de listones acostados."""
    z = md.PISO
    lomo = [(-.215, .56), (-.235, .64), (-.25, .72), (-.262, .8), (-.275, .88)]
    for u, v in lomo:
        t.caja((.018, 2 * medio, .062), (x + mira * u, 0, z + v), 'listón', giro(Y, -8 * mira), bisel=.005)
    t.caja((.032, 2 * medio, .05), (x + mira * -.285, 0, z + .945), 'barniz', giro(Y, -8 * mira), bisel=.012, pasos=2)
    for y in (-medio + .04, -.27, .27, medio - .04):
        t.caja((.016, .035, .44), (x + mira * -.262, y, z + .735), 'hierro', giro(Y, -8 * mira))
    for s in (-1, 1):
        t.tubo([(x + mira * -.27, s * (medio + .01), z + .86), (x + mira * -.2, s * (medio + .05), z + .84), (x + mira * -.06, s * (medio + .06), z + .74), (x, s * (medio + .06), z + .7)], .01, 'latón', 7)


def mamparo(t):
    """El tabique de la plataforma de adelante, con tres ventanas (el de atrás es la copia)."""
    x, z = md.MAMPARO, md.PISO
    t.caja((.04, 1.72, .92), (x, 0, z + .46), 'barniz', bisel=.005)
    for y in (-.57, 0, .57):
        t.caja((.014, .46, .3), (x + .025, y, z + .68), 'barniz claro', bisel=.006)
        t.caja((.014, .46, .3), (x - .025, y, z + .68), 'barniz claro', bisel=.006)
    for y in (-.855, -.29, .29, .855):
        t.caja((.045, .065, 1.16), (x, y, z + 1.5), 'barniz', bisel=.007)
    t.caja((.05, 1.76, .05), (x, 0, z + .94), 'barniz', bisel=.008)
    t.caja((.045, 1.72, .2), (x, 0, z + 2.05), 'barniz', bisel=.006)
    for y in (-.57, 0, .57):
        t.caja((.02, .5, .02), (x, y, z + 1.42), 'latón')


def techo(t):
    """El techo bajo con las puntas redondas y el linternón con sus ventanas."""
    punta = md.LARGO / 2 - .02
    xs = [-md.MAMPARO - .1 + (2 * md.MAMPARO + .2) * i / 12 for i in range(13)]
    for s in (-1, 1):   # las dos faldas, a los lados del linternón
        filas = []
        for x in xs:
            w = medio_techo(x)
            filas.append([(x, s * (.56 + (w - .56) * v / 7), alto_techo(x, .56 + (w - .56) * v / 7)) for v in range(8)])
        t.manto(filas, .03, 'techo', liso=60, variar=0)
        cielo = [[(x, y, z - .034) for x, y, z in f] for f in filas]
        t.manto(cielo, .006, 'cielorraso', liso=60, variar=0)
    for s in (-1, 1):   # las puntas, de lado a lado
        n = 16
        pts = [md.MAMPARO + .1 + (punta - md.MAMPARO - .1) * math.sin(math.pi / 2 * i / n) for i in range(n + 1)]
        filas = [[(s * x, medio_techo(x) * v / 10, alto_techo(x, medio_techo(x) * v / 10)) for v in range(-10, 11)] for x in pts]
        t.manto(filas, .03, 'techo', liso=60, variar=0)
        t.manto([[(x, y, z - .034) for x, y, z in f] for f in filas], .006, 'cielorraso', liso=60, variar=0)
    # el canto del alero, de una pieza alrededor del coche
    m = [md.MAMPARO + .1 + (punta - md.MAMPARO - .1) * math.sin(math.pi / 2 * i / 14) for i in range(15)]
    vuelta = [(x, medio_techo(x), alto_techo(x, medio_techo(x)) - .02) for x in m]
    vuelta += [(x, -y, z) for x, y, z in reversed(vuelta[:-1])]
    vuelta += [(-x, -y, z) for x, y, z in vuelta]
    t.tubo(vuelta, .02, 'barniz', 6, cerrado=True)
    a, b = md.LINTERNA
    fin = md.MAMPARO + .1
    for s in (-1, 1):
        t.caja((2 * fin, .05, .05), (0, s * .56, a), 'barniz', bisel=.006)
        t.caja((2 * fin, .05, .045), (0, s * .56, b - .02), 'barniz', bisel=.006)
        n = 7
        for i in range(n + 1):
            t.caja((.05, .055, b - a), (-fin + .025 + (2 * fin - .05) * i / n, s * .56, (a + b) / 2), 'barniz', bisel=.005)
        t.caja((2 * fin - .06, .01, b - a - .07), (0, s * .56, (a + b) / 2), 'vidrio', variar=0)
        t.caja((.05, 1.16, .05), (s * fin, 0, a + .05), 'barniz')
        t.caja((.05, 1.16, .045), (s * fin, 0, b - .02), 'barniz')
        t.caja((.01, 1.1, b - a), (s * fin, 0, (a + b) / 2 + .03), 'vidrio', variar=0)
        for y in (-.56, -.19, .19, .56):
            t.caja((.055, .05, b - a), (s * fin, y, (a + b) / 2), 'barniz', bisel=.005)
    filas = []
    for i in range(15):
        x = (-1 + 2 * i / 14) * (fin + .16)
        w = .7 * (1 if abs(x) < fin else .86)
        filas.append([(x, w * v / 5, b + .1 * (1 - (v / 5) ** 2) - (.05 if abs(x) > fin else 0)) for v in range(-5, 6)])
    t.manto(filas, .025, 'techo', liso=60, variar=0)
    t.manto([[(x, y, z - .03) for x, y, z in f] for f in filas[1:-1]], .006, 'cielorraso', liso=60, variar=0)
    # la pasarela de la pértiga, las cerchas del cielorraso y los bombillos
    for y in (-.16, 0, .16):
        t.caja((2.6, .1, .022), (0, y, b + .165), 'tabla', bisel=.004)
    for x in (-1.2, -.6, 0, .6, 1.2):
        t.caja((.05, .46, .05), (x, 0, b + .125), 'barniz')
    for x in md.POSTES:
        for s in (-1, 1):
            filo = [(x, s * (.55 + .4 * i / 5), alto_techo(x, .55 + .4 * i / 5) - .06) for i in range(6)]
            t.tubo(filo, .02, 'barniz', 6)
        t.caja((.04, 1.1, .04), (x, 0, b + .03), 'barniz')
    for x in (-1.6, 0, 1.6):
        m = Matrix.Translation((x, 0, b - .09))
        t.torno([(.002, .1), (.03, .1), (.032, .06), (.02, .045)], 'latón', 10, m)
        t.torno([(.016, .05), (.03, .02), (.034, -.01), (.022, -.04), (.002, -.05)], 'farol', 10, m, variar=0)


def frente(t):
    """La plataforma de adelante: salpicadero, farol, controlador, freno, campana y barandas."""
    z = md.PISO
    planta = [(md.FRENTE - .72 * (1 - math.cos(math.radians(a))) ** 1.1, .9 * math.sin(math.radians(a))) for a in range(-90, 91, 9)]
    alto = .97
    hoja = [[(x, y, z - .02 + alto * v / 4) for x, y in planta] for v in range(5)]
    dentro = [[(x - .022 * math.copysign(1, 1), y * .975, h) for x, y, h in f] for f in hoja]
    n, m = len(hoja), len(planta)
    v = [p for f in hoja for p in f] + [p for f in dentro for p in f]
    q = n * m
    caras = [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)]
    caras += [tuple(a + q for a in c[::-1]) for c in caras]
    caras += [((n - 1) * m + j, (n - 1) * m + j + 1, (n - 1) * m + j + 1 + q, (n - 1) * m + j + q) for j in range(m - 1)]
    caras += [(i * m, (i + 1) * m, (i + 1) * m + q, i * m + q) for i in range(n - 1)]
    caras += [(i * m + m - 1, (i + 1) * m + m - 1, (i + 1) * m + m - 1 + q, i * m + m - 1 + q) for i in range(n - 1)]
    t.objeto(v, caras, 'azul', liso=45, variar=0)
    borde = [(x + .006, y * 1.006, z + alto - .02) for x, y in planta]
    t.tubo(borde, .02, 'latón', 8)
    t.tubo([(x + .006, y * 1.006, z + .01) for x, y in planta], .016, 'negro', 6)
    for h in (.1, alto - .11):   # el filete del panel
        t.tubo([(x + .004, y * 1.004, z + h) for x, y in planta[3:-3]], .005, 'letra', 5)
    # la baranda sobre el salpicadero
    t.tubo([(x - .01, y * .99, z + alto + .12) for x, y in planta[1:-1]], .014, 'latón', 8)
    for k in (1, 5, 10, 15, 19):
        x, y = planta[k]
        t.tubo([(x - .005, y * .995, z + alto - .03), (x - .01, y * .99, z + alto + .12)], .011, 'latón', 7)
    # el farol, en el centro
    m4 = marco((md.FRENTE, 0, z + .5), (0, 1, 0), (0, 0, 1))
    t.torno([(.15, -.01), (.155, .03), (.14, .07), (.12, .08), (.118, .06), (.02, .035)], 'latón', 24, m4)
    t.torno([(.116, .058), (.1, .075), (.05, .09), (.002, .094)], 'farol', 24, m4, variar=0)
    # la cabecera del larguero y el parachoques curvo
    cab = [(md.FRENTE + .3 - .95 * (1 - math.cos(math.radians(a))) ** 1.15, .97 * math.sin(math.radians(a))) for a in range(-90, 91, 10)]
    t.chapa([*cab, (2.85, .97), (2.85, -.97)], .2, 'negro', Matrix.Translation((0, 0, z - .15)), bisel=.01)
    t.chapa([(x - .03, y * .97) for x, y in cab] + [(2.8, .92), (2.8, -.92)], .05, 'piso', Matrix.Translation((0, 0, z - .03)))
    t.tubo([(x + .008, y * 1.008, z - .06) for x, y in cab], .009, 'letra', 5)
    # los parantes que sostienen la punta del techo
    for s in (-1, 1):
        for x, y in ((3.3, .62), (2.84, .86)):
            t.tubo([(x, s * y, z - .03), (x, s * y, alto_techo(x, y) - .02)], .017, 'hierro', 8)
        t.tubo([(2.84, s * .86, z + 1.0), (2.36, s * .9, z + 1.0)], .012, 'latón', 7)
    # el controlador: caja de hierro, tapa de latón y manivela
    cx, cy = 3.24, .42
    t.caja((.26, .3, .86), (cx, cy, z + .43), 'negro', bisel=.03, pasos=2)
    t.torno([(.14, 0), (.145, .03), (.11, .055), (.03, .065)], 'latón', 18, Matrix.Translation((cx, cy, z + .86)))
    t.tubo([(cx, cy, z + .9), (cx, cy, z + .965), (cx - .05, cy - .1, z + .975), (cx - .08, cy - .17, z + .975)], .013, 'latón', 8)
    t.torno([(.014, 0), (.02, .02), (.02, .08), (.008, .095)], 'cuero', 10, Matrix.Translation((cx - .08, cy - .17, z + .965)))
    # el freno de mano, de cuello de ganso
    fx, fy = 3.27, -.4
    t.tubo([(fx, fy, z), (fx, fy, z + 1.02), (fx - .02, fy, z + 1.08), (fx - .14, fy + .05, z + 1.12), (fx - .2, fy + .07, z + 1.14), (fx - .22, fy + .07, z + 1.2)], .016, 'hierro', 9)
    t.torno([(.016, 0), (.023, .02), (.023, .09), (.01, .105)], 'latón', 10, Matrix.Translation((fx - .22, fy + .07, z + 1.19)))
    t.torno([(.07, 0), (.075, .02), (.06, .05)], 'hierro', 12, Matrix.Translation((fx, fy, z)))
    # la campana, bajo la punta del techo
    t.torno([(.002, .07), (.03, .068), (.06, .045), (.075, 0), (.085, -.01), (.07, -.008)], 'latón', 16, Matrix.Translation((3.05, 0, 3.22)))
    # el enganche y el salvavidas de listones
    t.tubo([(3.3, 0, .74), (4.02, 0, .74)], .022, 'hierro', 8)
    t.torno([(.03, -.07), (.045, -.05), (.045, .05), (.03, .07)], 'hierro', 10, Matrix.Translation((4.0, 0, .74)))
    for k in range(4):
        x = 3.05 + .17 * k
        t.caja((.03, 1.5 - .14 * k * k / 3, .02), (x, 0, .16 + .02 * k), 'tabla', bisel=.004)
    for s in (-1, 1):
        t.tubo([(2.75, s * .5, .62), (2.95, s * .55, .2), (3.55, s * .5, .22)], .013, 'hierro', 6)


def rueda(t, x, s, parte):
    """Una rueda de rayos con su pestaña por dentro. `parte` dice al visor sobre qué eje gira."""
    r, y = md.RADIO_RUEDA, s * (md.TROCHA / 2 + .03)
    m = marco((x, y, r), (1, 0, 0), (0, 0, s))   # w apunta hacia afuera
    m = Matrix.Translation((x, y, r)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'X')
    k = {'parte': parte}
    llanta = [(r - .055, -.045), (r + .025, -.045), (r + .025, -.02), (r, -.01), (r - .006, .055), (r - .055, .055)]
    n = 28
    aros = [[m @ Vector((a * math.cos(q), a * math.sin(q), b)) for a, b in llanta] for q in (2 * math.pi * i / n for i in range(n))]
    t.anillos(aros, 'acero', cerrado=True, liso=35, variar=0, **k)
    t.torno([(.002, -.05), (.08, -.05), (.085, .05), (.06, .085), (.002, .09)], 'hierro', 14, m, **k)
    for i in range(7):
        q = 2 * math.pi * i / 7
        a, b = Vector((.07 * math.cos(q), .07 * math.sin(q), .01)), Vector(((r - .04) * math.cos(q), (r - .04) * math.sin(q), .005))
        t.tubo([m @ a, m @ ((a + b) / 2), m @ b], [.03, .021, .027], 'hierro', 6, tapas=False, **k)


def bastidor(t):
    """El bastidor de dos ejes: largueros, cajas de grasa, ballestas, resortes, motores y frenos."""
    r, medio = md.RADIO_RUEDA, md.BATALLA / 2
    for s in (-1, 1):
        y = s * .72
        t.caja((3.3, .05, .09), (0, y, .58), 'hierro', bisel=.008)
        t.tubo([(-1.55, y, .5), (-medio, y, .2), (medio, y, .2), (1.55, y, .5)], .018, 'hierro', 6)
        for x in (-medio, medio):
            t.caja((.2, .1, .22), (x, y, r), 'hierro', bisel=.02)
            t.caja((.13, .03, .13), (x, y + s * .06, r), 'hierro', bisel=.012)
            for d in (-.15, .15):   # los resortes a cada lado de la caja de grasa
                helice = [(x + d + .034 * math.cos(q), y + .034 * math.sin(q), .36 + .018 * q / math.pi) for q in (math.pi * i / 4 for i in range(37))]
                t.tubo(helice, .0085, 'acero', 5)
                t.caja((.1, .09, .02), (x + d, y, .35), 'hierro')
        for lado in (-1, 1):   # la ballesta de las puntas
            for k in range(4):
                a = .34 - .06 * k
                t.tubo([(lado * (1.55 + a), y, .62 + .012 * k), (lado * 1.55, y, .565 - .018 * k), (lado * (1.55 - a), y, .62 + .012 * k)], .012, 'acero', 4)
        t.tubo([(-1.95, y, .68), (1.95, y, .68)], .02, 'hierro', 6)
    for x in (-medio, medio):
        t.tubo([(x, -.78, r), (x, .78, r)], .05, 'acero', 10)
        d = -1 if x > 0 else 1
        t.torno([(.002, -.3), (.19, -.3), (.22, -.24), (.22, .24), (.19, .3), (.002, .3)], 'hierro', 16,
                Matrix.Translation((x + d * .36, 0, .4)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        t.caja((.07, 1.25, .1), (x - d * .47, 0, .32), 'hierro', bisel=.01)
        for s in (-1, 1):
            t.caja((.07, .1, .24), (x - d * .43, s * (md.TROCHA / 2 + .03), .36), 'hierro', bisel=.01)
            rueda(t, x, s, 1 if x > 0 else 2)
    for x in (-1.72, 1.72):
        t.caja((.07, 1.4, .09), (x, 0, .6), 'hierro', bisel=.008)
    # las cajas de resistencias y el depósito de arena, bajo el piso
    t.caja((.6, .34, .2), (.1, .42, .84), 'hierro', bisel=.01)
    t.caja((.5, .3, .2), (-.2, -.45, .84), 'hierro', bisel=.01)
    for s in (-1, 1):
        t.caja((5.6, .09, .16), (0, s * .5, .88), 'negro')


def pertiga(t):
    """La pértiga va echada hacia atrás y toca el hilo de la derecha."""
    z = md.LINTERNA[1] + .18
    t.torno([(.002, 0), (.14, 0), (.15, .03), (.07, .06), (.05, .14), (.002, .15)], 'hierro', 16, Matrix.Translation((0, 0, z)))
    for y in (-.06, .06):   # los muelles que la empujan hacia arriba
        t.tubo([(.42, y, z + .2), (-.1, y, z + .18)], .024, 'acero', 7)
    t.caja((.6, .05, .05), (.14, 0, z + .16), 'hierro', bisel=.008)
    punta = Vector((-3.35, -md.HILO_Y, md.HILO - .05))
    a = Vector((.06, 0, z + .2))
    t.tubo([a, a.lerp(punta, .5), punta], [.027, .021, .015], 'hierro', 9)
    for d in (-.022, .022):   # el arpón y su roldana
        t.caja((.14, .008, .05), (punta.x - .02, punta.y + d, punta.z + .005), 'latón', giro(Y, 20))
    t.torno([(.002, -.016), (.05, -.016), (.036, 0), (.05, .016), (.002, .016)], 'latón', 14, Matrix.Translation((punta.x - .05, punta.y, punta.z)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    fin = Vector((-md.FRENTE - .02, -.3, md.PISO + .98))
    t.tubo([punta + Vector((.05, 0, -.02)), punta.lerp(fin, .5) + Vector((-.05, 0, 0)), fin], .007, 'soga', 5)


def numeros(t, numero, fuente):
    """El número, a los lados del farol y en los costados de los bancos de las puntas."""
    for y in (-.45, .45):
        x = md.FRENTE - .72 * (1 - math.sqrt(1 - (y / .9) ** 2)) ** 1.1
        incl = math.copysign(math.atan2(.24, .5), y)
        t.texto(numero, .2, 'letra', marco((x + .012, y, md.PISO + .5), (-math.sin(incl), math.cos(incl), 0), (0, 0, 1)), fuente, resolucion=3)
    for s in (-1, 1):
        t.texto(numero, .15, 'letra', marco((md.MAMPARO, s * (md.MEDIO_ANCHO + .0125), md.PISO + .27), (-s, 0, 0), (0, 0, 1)), fuente, resolucion=3)
    t.duplicar(0, MEDIA_VUELTA)


def armar(fijo, gira, fuente):
    caja(fijo, fuente)
    for b in md.BANCOS:
        banco(fijo, gira, b['x'], b['mira'], b['gira'])
    techo(fijo)
    desde = len(fijo.piezas)
    mamparo(fijo)
    for s in (-1, 1):
        costado(fijo, md.MAMPARO, s, 1.7)
    frente(fijo)
    fijo.duplicar(desde, MEDIA_VUELTA)
    bastidor(fijo)
    pertiga(gira)
