"""El coche de 1889: un Stephenson abierto de cuatro bancos. Corre dentro de Blender.

`armar(fijo, gira)` llena dos grupos: lo que no cambia y lo que se invierte al cambiar de sentido (los respaldos). Lo que
se ve igual por los dos extremos se hace una vez y se copia con media vuelta.
"""
import math

from mathutils import Matrix, Vector

import medidas_1889 as md
from taller import MEDIA_VUELTA, giro, marco

Y = Vector((0, 1, 0))
# La postal es en blanco y negro: se ve claro o se ve oscuro. Los colores son ilustrativos
CREMA, OCRE, ROJO = ('e6dcc0', .45), ('c99a3f', .5), ('9a3a28', .5)
NOGAL, FRESNO, LONA = ('5d3d25', .45), ('a97c4b', .4), ('d4ccb6', .05)
TECHO = ('cfc8b6', .08)


def medio_techo(x):
    a = max(0, (abs(x) - md.CUERPO) / (md.LARGO / 2 - md.CUERPO))
    return md.MEDIO_ALERO * max(0, 1 - a ** 5) ** .5


def alto_techo(x, y):
    a = max(0, (abs(x) - md.CUERPO) / (md.LARGO / 2 - md.CUERPO))
    return md.ALERO + md.FLECHA * (1 - (y / md.MEDIO_ALERO) ** 2) * (1 - .45 * a ** 2.2) - .05 * a ** 2


def caja(t):
    z = md.PISO
    t.caja((2 * 1.26, 1.44, .045), (0, 0, z - .023), FRESNO, bisel=.005)
    for k in range(11):
        t.caja((2 * 1.2, .05, .012), (0, -.6 + .12 * k, z + .004), 'tabla')
    for s in (-1, 1):
        # el larguero claro y, debajo, el estribo con sus ménsulas y tirantes
        t.caja((2 * 1.62, .045, .135), (0, s * .735, z - .075), CREMA, bisel=.007)
        for h in (-.022, -.128):
            t.caja((2 * 1.6, .006, .009), (0, s * .759, z + h), ROJO, variar=0)
        t.caja((2 * 1.62, .24, .032), (0, s * md.ESTRIBO_Y, md.ESTRIBO - .016), 'tabla', bisel=.005)
        t.caja((2 * 1.62, .022, .062), (0, s * (md.ESTRIBO_Y + .125), md.ESTRIBO - .02), CREMA, bisel=.005)
        t.caja((2 * 1.55, .012, .1), (0, s * (md.ESTRIBO_Y - .125), md.ESTRIBO + .05), NOGAL, bisel=.004)
        for x in (-1.5, -.78, 0, .78, 1.5):
            t.tubo([(x, s * .72, z - .14), (x, s * .78, md.ESTRIBO - .045), (x, s * (md.ESTRIBO_Y + .11), md.ESTRIBO - .045)], .012, 'hierro', 7)
        for a, b in ((-1.5, -.78), (.78, 0), (-.78, 0), (1.5, .78)):
            t.tubo([(a, s * .745, z - .15), (b, s * .8, md.ESTRIBO + .005)], .007, 'hierro', 5)
    for x in md.POSTES:
        for s in (-1, 1):
            # el poste torneado en claro, más ancho en el pie, con su pasamanos
            tope = md.ALERO - .14 - z
            perfil = [(.036, 0), (.036, .42), (.046, .44), (.046, .5), (.031, .54), (.027, .75), (.027, tope - .2), (.032, tope - .08), (.04, tope)]
            t.torno(perfil, CREMA, 12, Matrix.Translation((x, s * (md.MEDIO_ANCHO - .05), z)), liso=50)
            t.caja((.1, .05, .045), (x, s * (md.MEDIO_ANCHO - .05), z + .475), CREMA, bisel=.01)
            a, b, y = z + .6, z + 1.2, s * (md.MEDIO_ANCHO + .045)
            t.tubo([(x, s * (md.MEDIO_ANCHO - .03), a), (x, y, a + .03), (x, y, b - .03), (x, s * (md.MEDIO_ANCHO - .03), b)], .0105, 'latón', 7)
    for s in (-1, 1):
        # la tabla del letrero, con su filete; encima, el alero; debajo, las cortinas a medio recoger
        y = s * (md.MEDIO_ANCHO - .02)
        t.caja((2 * 1.24, .03, .2), (0, y, md.ALERO - .1), CREMA, bisel=.004)
        for h in (-.012, -.188):
            t.caja((2 * 1.22, .006, .009), (0, y + s * .017, md.ALERO + h), ROJO, variar=0)
        for d in (-1, 1):
            t.caja((.009, .006, .168), (d * 1.215, y + s * .017, md.ALERO - .1), ROJO, variar=0)
        for a, b in zip(md.POSTES, md.POSTES[1:]):
            w = b - a
            filas = []
            for i in range(13):
                x = a + .05 + (w - .1) * i / 12
                cae = .055 + .05 * math.sin(math.pi * i / 12)
                filas.append([(x, y - s * .03 + s * .03 * math.sin(k * 2.1 + .6 * math.sin(i)), md.ALERO - .19 - cae * k / 4) for k in range(5)])
            t.manto(filas, .004, LONA, liso=180)
            t.tubo([(a + .05, y - s * .03, md.ALERO - .215), (a + .05 + (w - .1) / 2, y - s * .028, md.ALERO - .262), (b - .05, y - s * .03, md.ALERO - .215)], .027, LONA, 9, liso=180)


def banco(t, gira, x):
    """Un banco de listones con su costado de madera; el respaldo, en dos brazos, se pasa de un lado al otro."""
    z, medio = md.PISO, .66
    for s in (-1, 1):
        c = [(-.19, .43), (-.17, .36), (-.12, .25), (-.1, .15), (-.13, .05), (-.15, 0)]
        t.chapa(c + [(-u, v) for u, v in reversed(c)], .03, NOGAL, marco((x, s * .665, z), (1, 0, 0), (0, 0, 1)), bisel=.004)
        t.torno([(.001, 0), (.026, .002), (.022, .016), (.001, .02)], 'latón', 12, Matrix.Translation((x, s * .69, z + .455)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'X'), variar=0)
    t.caja((.3, .05, .4), (x, 0, z + .2), NOGAL, bisel=.006)
    for k in range(6):
        t.caja((.055, 2 * medio, .018), (x - .165 + .066 * k, 0, z + .431 - .004 * (k % 5 > 0)), FRESNO, bisel=.005)
    for u in (-.185, .185):
        t.caja((.022, 2 * medio, .06), (x + u, 0, z + .395), NOGAL, bisel=.004)
    for v, alto in ((.64, .05), (.72, .05), (.81, .075)):
        gira.caja((.018, 2 * medio, alto), (x - .2 - .1 * (v - .6), 0, z + v), FRESNO, giro(Y, -9), bisel=.005)
    for s in (-1, 1):
        gira.tubo([(x, s * .69, z + .46), (x - .12, s * .69, z + .56), (x - .2, s * .68, z + .66), (x - .225, s * .675, z + .83)], .0105, 'hierro', 7)


def techo(t):
    """El techo de lona, arqueado, con la visera sobre cada plataforma."""
    n, punta = 14, md.LARGO / 2 - .012
    xs = [md.CUERPO + (punta - md.CUERPO) * math.sin(math.pi / 2 * i / n) for i in range(1, n + 1)]
    xs = [-x for x in reversed(xs)] + [-md.CUERPO, -.62, 0, .62, md.CUERPO] + xs
    filas = [[(x, medio_techo(x) * v / 8, alto_techo(x, medio_techo(x) * v / 8)) for v in range(-8, 9)] for x in xs]
    t.manto(filas, .024, TECHO, liso=60, variar=0)
    t.manto([[(x, y * .985, z - .027) for x, y, z in f] for f in filas], .005, NOGAL, liso=60, variar=0)
    lado = [x for x in xs if x >= 0]
    vuelta = [(x, medio_techo(x), alto_techo(x, medio_techo(x)) - .016) for x in lado]
    vuelta += [(x, -y, z) for x, y, z in reversed(vuelta)]
    vuelta += [(-x, -y, z) for x, y, z in vuelta]
    limpia = [p for i, p in enumerate(vuelta) if i == 0 or (Vector(p) - Vector(vuelta[i - 1])).length > 1e-4]
    if (Vector(limpia[0]) - Vector(limpia[-1])).length < 1e-4:
        limpia.pop()
    t.tubo(limpia, .021, CREMA, 7, cerrado=True, variar=0)
    for i in range(7):      # las cerchas
        x = -1.17 + .39 * i
        t.tubo([(x, .7 * v / 6, alto_techo(x, .7 * v / 6) - .045) for v in range(-6, 7)], .015, FRESNO, 6)
    # la lámpara de aceite, bajo el techo, y su chimenea
    for x in (.0,):
        z = alto_techo(x, 0)
        t.tubo([(x, 0, z - .03), (x, 0, z - .13)], .008, 'hierro', 6)
        t.torno([(.05, 0), (.055, -.015), (.03, -.02), (.034, -.05), (.03, -.085), (.045, -.09), (.04, -.115), (.001, -.125)], 'latón', 14, Matrix.Translation((x, 0, z - .1)), variar=0)


def mamparo(t):
    """El marco de la punta del cuerpo: cuatro parantes y la cenefa oscura, recortada en arcos."""
    x, abajo, arriba = 1.235, md.PISO, md.ALERO + .2
    for y in (-.25, .25):
        t.caja((.045, .045, arriba - abajo), (x, y, (arriba + abajo) / 2), NOGAL, bisel=.007)
    vanos = ((-.69, -.27), (-.23, .23), (.27, .69))
    for a, b in vanos:
        w = b - a
        arco = [(a + w * i / 12, md.ALERO - .24 + .075 * math.sin(math.pi * i / 12) ** .6) for i in range(13)]
        borde = [(b - w * i / 6, alto_techo(x, b - w * i / 6) - .03) for i in range(7)]
        t.chapa(arco + borde, .028, NOGAL, marco((x, 0, 0), (0, 1, 0), (0, 0, 1)), bisel=.003)
    for s in (-1, 1):       # las ménsulas que sostienen la visera
        t.tubo([(x, s * .69, md.ALERO - .3), (x + .22, s * .66, md.ALERO - .12), (x + .62, s * .6, md.ALERO + .0), (x + .72, s * .58, alto_techo(x + .72, .58) - .03)], .011, 'hierro', 7)


def frente(t, gira):
    """La plataforma: piso, salpicadero claro con su tablero, freno, campana, peldaño y enganche."""
    z = md.PISO
    planta = [(1.2, .7), (1.95, .7), (2.08, .62), (2.14, .3), (2.15, 0), (2.14, -.3), (2.08, -.62), (1.95, -.7), (1.2, -.7)]
    t.chapa(planta, .05, FRESNO, Matrix.Translation((0, 0, z - .03)), bisel=.004)
    for k in range(5):
        t.caja((.78, .05, .01), (1.62, -.48 + .24 * k, z), 'tabla')
    borde = [(x + .01 * (x > 1.9), y * 1.012) for x, y in planta]
    t.chapa(borde, .11, CREMA, Matrix.Translation((0, 0, z - .11)), bisel=.006)
    # el salpicadero: una chapa apenas curva, de canto a canto
    n = 14
    linea = [(md.FRENTE + .03 - .16 * abs(2 * i / n - 1) ** 3, .7 * (2 * i / n - 1)) for i in range(n + 1)]
    alto = .7
    def hoja(corre, v0, v1, u0, u1, grosor, color, **k):
        tramo = [(x, y) for x, y in linea if u0 <= y <= u1]
        filas = [[(x + corre - g, y, z + v) for x, y in tramo] for v, g in ((v0, 0), (v1, 0), (v1, grosor), (v0, grosor))]
        t.anillos([[f[j] for f in filas] for j in range(len(tramo))], color, liso=40, **k)
    hoja(0, -.04, alto, -.71, .71, .022, CREMA, variar=0)
    hoja(.006, .1, alto - .1, -.56, .56, .008, OCRE, variar=0)
    for v in (.085, alto - .085):
        t.tubo([(x + .008, y, z + v) for x, y in linea if abs(y) < .58], .007, ROJO, 5, variar=0)
    for s in (-1, 1):
        x = next(a for a, b in linea if abs(b - .5) < .06)
        t.tubo([(x + .0, s * .575, z + .085), (x + .0, s * .575, z + alto - .085)], .007, ROJO, 5, variar=0)
    t.tubo([(x - .01, y, z + alto + .004) for x, y in linea], .016, 'latón', 8, variar=0)
    for s in (-1, 1):
        t.tubo([(linea[0][0] - .01, s * .7, z + alto), (linea[0][0] - .02, s * .7, z + .3), (linea[0][0] - .02, s * .7, z - .02)], .014, 'hierro', 7)
        t.tubo([(linea[0][0] - .02, s * .7, z + alto - .02), (1.6, s * .7, z + alto + .0), (1.28, s * .69, z + alto + .08)], .01, 'latón', 7)
    # el freno de manivela, a la derecha del cochero
    fx, fy = 1.94, -.34
    t.tubo([(fx, fy, z - .2), (fx, fy, z + .98)], .014, 'hierro', 9)
    t.tubo([(fx, fy, z + .97), (fx - .04, fy + .01, z + 1.0), (fx - .17, fy + .04, z + 1.0)], .012, 'latón', 8)
    t.torno([(.012, 0), (.018, .012), (.018, .07), (.006, .085)], NOGAL, 10, Matrix.Translation((fx - .17, fy + .04, z + 1.0)))
    t.torno([(.05, 0), (.055, .015), (.045, .035)], 'hierro', 12, Matrix.Translation((fx, fy, z)))
    # la campana, bajo la visera
    t.torno([(.002, .055), (.022, .054), (.045, .035), (.056, 0), (.063, -.008), (.05, -.006)], 'latón', 16, Matrix.Translation((1.85, .12, alto_techo(1.85, .12) - .1)))
    # el farol de aceite sobre la visera: es lo que asoma en la postal. Hay uno solo y va adelante
    fijo, t = t, gira
    base = alto_techo(1.95, 0)
    t.caja((.13, .15, .03), (1.95, 0, base + .012), 'hierro', bisel=.004)
    t.caja((.11, .13, .15), (1.95, 0, base + .1), 'negro', bisel=.01)
    t.torno([(.05, 0), (.054, .012), (.046, .02), (.042, .008)], 'latón', 16, Matrix.Translation((2.005, 0, base + .1)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), variar=0)
    t.torno([(.042, .006), (.025, .016), (.001, .019)], 'farol', 16, Matrix.Translation((2.005, 0, base + .1)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), variar=0)
    t.torno([(.05, 0), (.03, .03), (.022, .05), (.034, .055), (.03, .075), (.001, .08)], 'negro', 12, Matrix.Translation((1.95, 0, base + .172)))
    t = fijo
    # el peldaño de la plataforma y el enganche
    for s in (-1, 1):
        t.caja((.34, .2, .026), (1.86, s * .76, md.ESTRIBO + .03), 'tabla', bisel=.005)
        for x in (1.72, 2.0):
            t.tubo([(x, s * .66, z - .1), (x, s * .7, md.ESTRIBO + .015), (x, s * .85, md.ESTRIBO + .015)], .01, 'hierro', 6)
    t.caja((.5, .07, .06), (1.98, 0, .46), 'hierro', bisel=.008)
    t.torno([(.02, -.05), (.03, -.04), (.03, .04), (.02, .05)], 'hierro', 10, Matrix.Translation((2.19, 0, .46)))


def rueda(t, x, s, parte):
    """Una rueda de fundición de seis brazos. `parte` dice al visor sobre qué eje gira."""
    r, y = md.RADIO_RUEDA, s * (md.TROCHA / 2 + .025)
    m = Matrix.Translation((x, y, r)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'X')
    k = {'parte': parte}
    llanta = [(r - .04, -.035), (r + .02, -.035), (r + .02, -.016), (r, -.008), (r - .004, .04), (r - .04, .04)]
    n = 26
    aros = [[m @ Vector((a * math.cos(q), a * math.sin(q), b)) for a, b in llanta] for q in (2 * math.pi * i / n for i in range(n))]
    t.anillos(aros, 'acero', cerrado=True, liso=35, variar=0, **k)
    t.torno([(.002, -.04), (.055, -.04), (.06, .04), (.045, .065), (.002, .068)], 'hierro', 14, m, **k)
    for i in range(6):
        q = 2 * math.pi * i / 6
        a, b = (Vector((d * math.cos(q), d * math.sin(q), .005)) for d in (.045, r - .03))
        t.tubo([m @ a, m @ ((a + b) / 2), m @ b], [.026, .018, .023], ROJO, 6, tapas=False, **k)


def rodado(t):
    """Los ejes bajo la caja: no hay bastidor aparte; las cajas de grasa van en pedestales, con su resorte."""
    medio, r = md.BATALLA / 2, md.RADIO_RUEDA
    for s in (-1, 1):
        y = s * .53
        t.caja((3.9, .07, .13), (0, s * .5, md.PISO - .13), NOGAL, bisel=.006)
        for x in (-medio, medio):
            for d in (-.095, .095):
                t.caja((.035, .05, .36), (x + d, y, .44), 'hierro', bisel=.006)
            t.tubo([(x - .095, y, .25), (x, y, .225), (x + .095, y, .25)], .013, 'hierro', 6)
            t.caja((.14, .1, .15), (x, y, r), 'hierro', bisel=.02)
            t.torno([(.001, 0), (.042, .004), (.036, .02), (.001, .024)], 'hierro', 12, Matrix.Translation((x, y + s * .05, r)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'X'))
            for k, a in enumerate((.27, .2, .13)):      # la ballesta
                t.tubo([(x - a, y, .47 - .0 + .05 * (a / .27) ** 2 + .016 * k - .02), (x, y, .4 + .016 * k), (x + a, y, .47 + .05 * (a / .27) ** 2 + .016 * k - .02)], .0085, 'acero', 4)
        t.tubo([(-medio, s * .36, .2), (medio, s * .36, .2)], .011, 'hierro', 6)     # la barra de los frenos
    for x in (-medio, medio):
        t.tubo([(x, -.56, r), (x, .56, r)], .032, 'acero', 10)
        d = -1 if x > 0 else 1
        t.caja((.05, .86, .07), (x + d * .37, 0, .3), NOGAL, bisel=.008)
        for s in (-1, 1):
            t.caja((.05, .075, .19), (x + d * .345, s * (md.TROCHA / 2 + .025), .32), 'hierro', bisel=.012)
            rueda(t, x, s, 1 if x > 0 else 2)
    for x in (-1.15, 0, 1.15):
        t.caja((.07, 1.36, .09), (x, 0, md.PISO - .1), NOGAL, bisel=.006)


def letrero(t, nombre, fuente):
    for s in (-1, 1):
        t.texto(nombre, .098, ROJO, marco((0, s * (md.MEDIO_ANCHO - .0035), md.ALERO - .1), (-s, 0, 0), (0, 0, 1)), fuente, resolucion=3, ancho=1.9)


def armar(fijo, gira):
    caja(fijo)
    for x in md.BANCOS:
        banco(fijo, gira, x)
    techo(fijo)
    desde = len(fijo.piezas)
    mamparo(fijo)
    frente(fijo, gira)
    fijo.duplicar(desde, MEDIA_VUELTA)
    rodado(fijo)
