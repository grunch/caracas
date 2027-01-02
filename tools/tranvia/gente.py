"""La gente del tranvía: pasajeros sentados, el motorista y el cobrador. Corre dentro de Blender.

Son figuras genéricas, no retratos. La ropa sale de lo que se ve en las fotos de la línea entre 1907 y 1914: trajes
oscuros y de dril claro, canotier, panamá, gorra de uniforme, vestidos claros hasta el tobillo y sombreros anchos.

Cada figura se arma en su marco: el asiento en el origen, x hacia donde mira, z arriba. La cara es una malla que se
empuja con bultos suaves (nariz, cejas, pómulos, mentón) y lleva aparte ojos, cejas, bigote y pelo.
"""
import math

from mathutils import Matrix, Vector

import medidas as md
from taller import AZAR

PIEL = ('8d5a3c', 'a8714c', '6e4530', 'c08a63', 'b67f58', '5a3827')
PELO = ('33271f', '44322a', '3b2b22', '6a6058', '2a2422')
DRIL = ('e4dac2', 'd8ccb0', 'eee8d8', 'cfc3a8')
PAÑO = ('2c2f38', '3a342f', '242628', '43403c', '33393a')
TELA = ('efe9dc', 'd9c7c0', 'c5cfd4', 'e8dcc0', 'b9c2b0')
PAJA, FIELTRO = ('ddc48c', .15), ('4a4038', .05)
MATE = .04


def paño(hexa):
    return (hexa, MATE)


def bulto(p, centro, ancho):
    return math.exp(-sum(((a - b) / w) ** 2 for a, b, w in zip(p, centro, ancho)))


def cabeza(t, m, piel, pelo, *, mujer=False, bigote=False, edad=0):
    """Una cabeza de 23 cm con la cara hacia x. `m` la pone en su sitio; el origen es el centro del cráneo."""
    filas, lados = 22, 28
    anillos = []
    for i in range(filas + 1):
        f = math.pi * i / filas
        aro = []
        for j in range(lados):
            q = 2 * math.pi * j / lados
            x, y, z = math.sin(f) * math.cos(q), math.sin(f) * math.sin(q), -math.cos(f)
            baja = max(0, -z)
            ancho = .076 * (1 - (.32 if mujer else .24) * baja ** 1.5)
            px, py, pz = x * (.096 if x < 0 else .09) * (1 - .1 * baja), y * ancho, z * (.117 if z > 0 else .118)
            if x > 0:
                d = (py, pz)
                px += .027 * bulto(d, (0, -.018), (.0105, .016)) + .015 * bulto(d, (0, .006), (.008, .02))   # la nariz
                px += .006 * bulto(d, (0, .03), (.045, .01))                                                    # el ceño
                px -= .0095 * (bulto(d, (.03, .012), (.016, .012)) + bulto(d, (-.03, .012), (.016, .012)))      # las cuencas
                px += .006 * (bulto(d, (.04, -.022), (.02, .02)) + bulto(d, (-.04, -.022), (.02, .02)))         # los pómulos
                px += .008 * bulto(d, (0, -.052), (.022, .007)) + .007 * bulto(d, (0, -.064), (.019, .006))     # los labios
                px += .012 * bulto(d, (0, -.095), (.024, .017))                                                 # el mentón
            aro.append(m @ Vector((px, py, pz)))
        anillos.append(aro)
    t.anillos(anillos, (piel, .22), liso=180, variar=0)
    labio = ''.join(f'{max(0, min(255, int(int(piel[i:i + 2], 16) * k))):02x}' for i, k in ((0, .86), (2, .62), (4, .62)))
    t.tubo([m @ Vector((.088 - abs(y) ** 2 * 18, y, -.0565 + abs(y) * .05)) for y in (-.021, -.01, 0, .01, .021)], [.001, .0042, .0046, .0042, .001], (labio, .25), 6, variar=0)
    for s in (-1, 1):
        ojo = m @ Matrix.Translation((.0725, s * .03, .011))
        t.torno([(.001, -.008), (.0085, -.004), (.0105, 0), (.0085, .004), (.001, .008)], ('e9e3d8', .5), 10, ojo @ Matrix.Rotation(math.pi / 2, 4, 'X'), variar=0)
        t.torno([(.0052, .0088), (.0045, .0108), (.0005, .0112)], ('1c120d', .8), 9, ojo @ Matrix.Rotation(math.pi / 2, 4, 'Y'), variar=0)
        t.tubo([m @ Vector((.0845 - .35 * max(0, a - .03), s * a, .0175 - 9 * (a - .03) ** 2)) for a in (.017, .025, .033, .042)], .0026, (piel, .2), 5, variar=0)   # el párpado
        t.tubo([m @ Vector((.0925 - .42 * max(0, a - .024), s * a, .032 - 7 * (a - .032) ** 2)) for a in (.014, .025, .036, .048)], [.0022, .004, .0036, .0014], (pelo, .1), 5, variar=0)
        oreja = m @ Matrix.Translation((-.006, s * .077, -.002)) @ Matrix.Rotation(s * .3, 4, 'Z')
        t.torno([(.001, -.006), (.017, -.005), (.021, 0), (.016, .006), (.008, .003), (.001, .002)], (piel, .2), 10,
                oreja @ Matrix.Diagonal((.85, 1, 1.5, 1)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'X'), variar=0)
    if bigote:
        for s in (-1, 1):
            t.tubo([m @ Vector((.1 - 9 * a * a, s * a, -.043 - .25 * a)) for a in (.001, .012, .024, .036)], [.0055, .0068, .005, .0015], (pelo, .1), 7, variar=0)
    # el pelo: un casco algo mayor que el cráneo, abierto en la cara
    casco = []
    for i in range(12):
        f = math.pi * (.06 + .6 * i / 11)
        aro = []
        for j in range(22):
            q = 2 * math.pi * j / 22
            cara = max(0, math.cos(q))
            g = min(f, math.pi * (.66 - .36 * cara ** .55))
            r = 1.07 + (.07 if mujer else 0) * math.sin(g)
            aro.append(m @ Vector((math.sin(g) * math.cos(q) * (.097 if cara == 0 else .088) * r, math.sin(g) * math.sin(q) * .077 * r, math.cos(g) * .117 * r + .002)))
        casco.append(aro)
    t.anillos(casco, (pelo, .2), liso=180, variar=0)
    if mujer:   # el moño
        t.torno([(.002, -.04), (.035, -.03), (.046, 0), (.035, .03), (.002, .04)], (pelo, .2), 14, m @ Matrix.Translation((-.1, 0, -.01)), variar=0)


def sombrero(t, m, tipo):
    """`m`: el marco de la cabeza."""
    s = m @ Matrix.Translation((-.004, 0, .052)) @ Matrix.Rotation(math.radians(4), 4, 'Y')
    oval = Matrix.Diagonal((1.14, 1, 1, 1))
    if tipo == 'canotier':
        t.torno([(.083, -.004), (.142, -.004), (.144, 0), (.142, .005), (.089, .006), (.088, .082), (.084, .087), (.001, .088)], PAJA, 30, s @ oval, liso=35)
        t.torno([(.0885, .006), (.0915, .008), (.0912, .036), (.088, .037)], ('1b1b1f', .2), 30, s @ oval, variar=0)
    elif tipo in ('panamá', 'fieltro'):
        tela, cinta = (PAJA if tipo == 'panamá' else FIELTRO), ('20201f', .2)
        ala = [[s @ Vector(((r * 1.14) * math.cos(q), r * math.sin(q), .002 + k * (.012 * math.cos(2 * q) * -1 + .004))) for q in (2 * math.pi * j / 30 for j in range(30))]
               for r, k in ((.084, 0), (.11, .3), (.15, 1.2), (.152, 1.1), (.11, .1), (.084, -.4))]
        t.anillos(ala, tela, tapas=False, liso=60)
        copa = []
        for r, z in ((.089, .002), (.088, .04), (.085, .08), (.078, .1), (.05, .106), (.001, .104)):
            copa.append([s @ Vector((r * 1.14 * math.cos(q), r * math.sin(q) * (1 - .22 * max(0, math.cos(q)) * (z > .07)), z - (.016 * math.exp(-(r * math.sin(q) / .03) ** 2) if z > .09 else 0)))
                         for q in (2 * math.pi * j / 30 for j in range(30))])
        t.anillos(copa, tela, liso=60)
        t.torno([(.089, .003), (.0915, .005), (.0905, .03), (.088, .031)], cinta, 30, s @ oval, variar=0)
    elif tipo == 'gorra':
        azul = ('23293a', .1)
        t.torno([(.086, -.008), (.089, 0), (.088, .034), (.104, .05), (.106, .058), (.09, .068), (.001, .074)], azul, 28, s @ oval, liso=40, variar=0)
        t.torno([(.0885, .003), (.0912, .006), (.0908, .018), (.088, .02)], ('14161c', .3), 28, s @ oval, variar=0)
        visera = [[s @ Vector((r * 1.14 * math.cos(q), r * math.sin(q), -.003 - .22 * (r - .088) - e)) for q in (math.radians(a) for a in range(-62, 63, 12))] for r, e in ((.086, 0), (.11, .001), (.134, .006))]
        t.manto(visera, .003, ('0f1013', .7), variar=0, liso=60)
        t.torno([(.001, 0), (.012, .001), (.011, .004), (.001, .005)], ('c79a45', .9), 10, s @ Matrix.Translation((.102, 0, .027)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), variar=0)
    elif tipo == 'bombín':
        fieltro = ('231f1e', .12)
        t.torno([(.084, -.002), (.104, -.003), (.122, .003), (.129, .012), (.126, .015), (.119, .007), (.103, .002), (.0885, .004), (.088, .035), (.083, .068), (.066, .094), (.036, .108), (.001, .112)],
                fieltro, 28, s @ oval, liso=70, variar=0)
        t.torno([(.0885, .005), (.0912, .007), (.0908, .026), (.088, .028)], ('0f0e0f', .3), 28, s @ oval, variar=0)
    elif tipo == 'mantilla':    # un velo negro sobre el pelo, abierto en la cara, que cae a los hombros
        filas = []
        for i in range(9):
            u = i / 8
            ancho, alto = .093 - .022 * math.sin(math.pi * min(1, u * 1.05)) ** 2 * (u > .4) + .09 * max(0, u - .72) * 2, .135 - .32 * u ** 1.25
            abre = math.radians(62 + 12 * math.sin(math.pi * u))
            filas.append([m @ Vector((-.008 - .012 * u + ancho * (1.16 - .1 * u) * math.cos(q) * (.55 + .45 * min(1, u * 4)), ancho * math.sin(q) * min(1, .25 + u * 3.2) * (1 + .03 * math.cos(9 * q) * u), alto - .004))
                          for q in (abre + (2 * math.pi - 2 * abre) * j / 22 for j in range(23))])
        t.manto(filas, .003, ('1d1a1c', .1), liso=180, variar=0)
    elif tipo == 'dama':
        s = s @ Matrix.Translation((-.004, 0, .012))
        color = (AZAR.choice(('e9dfc6', '3b3430', 'cdb78a')), .08)
        ala = [[s @ Vector(((r * 1.06) * math.cos(q), r * math.sin(q), .004 + k * (.02 * math.cos(2 * q + .6) + .006))) for q in (2 * math.pi * j / 32 for j in range(32))]
               for r, k in ((.088, 0), (.14, .4), (.195, 1.1), (.197, 1), (.14, .2), (.088, -.5))]
        t.anillos(ala, color, tapas=False, liso=70)
        t.torno([(.092, .002), (.1, .04), (.098, .075), (.07, .09), (.001, .094)], color, 26, s @ oval, liso=70)
        t.torno([(.093, .006), (.102, .012), (.103, .04), (.099, .044)], (AZAR.choice(('6d2f36', '2f3a4a', '55603f')), .2), 26, s @ oval, variar=0)
        for k in range(7):   # las flores
            q = math.radians(25 + 17 * k)
            t.torno([(.001, -.016), (.016, -.008), (.021, .004), (.012, .014), (.001, .012)], (AZAR.choice(('d98f8a', 'f0e6d6', 'b65a5f', 'e3c26b')), .1), 8,
                    s @ Matrix.Translation((.115 * math.cos(q), .105 * math.sin(q), .035 + .012 * (k % 2))) @ Matrix.Rotation(k, 4, 'X'), variar=0)


def miembro(t, puntos, radios, color, lados=10, pliegue=.0):
    """Una manga o un pantalón: un caño suavizado por esos puntos, con arrugas en los dobleces."""
    p = [Vector(q) for q in puntos]
    fino, r = [], []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for k in range(4):
            u = k / 4
            fino.append(.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
            r.append((radios[i] * (1 - u) + radios[i + 1] * u) * (1 + pliegue * math.sin(2.4 * (4 * i + k))))
    t.tubo([*fino, p[-1]], [*r, radios[-1]], color, lados, liso=180, variar=.02)


def mano(t, muñeca, hacia, piel, palma=(0, 0, -1), cerrada=.6):
    """Una mano suelta: palma, cuatro dedos doblados y pulgar."""
    d = Vector(hacia).normalized()
    n = Vector(palma)
    n = (n - d * n.dot(d)).normalized()
    l = d.cross(n)
    o = Vector(muñeca)
    t.anillos([[o + d * a + l * (w * math.cos(q)) + n * (g * math.sin(q)) for q in (2 * math.pi * j / 10 for j in range(10))]
               for a, w, g in ((-.02, .022, .018), (.02, .03, .016), (.06, .038, .014), (.085, .036, .012))], (piel, .2), liso=180, variar=0)
    for k in range(4):
        b = o + d * .08 + l * (.027 - .018 * k)
        dedos = [b, b + d * .026 + n * .006 * cerrada, b + d * (.045 - .012 * cerrada) + n * .03 * cerrada, b + d * (.06 - .04 * cerrada) + n * .046 * cerrada]
        t.tubo(dedos, [.0095, .009, .008, .0055], (piel, .2), 6, liso=180, variar=0)
    b = o + d * .03 + l * .032
    t.tubo([b, b + d * .025 + l * .014 + n * .01, b + d * .045 + l * .008 + n * .022], [.012, .0105, .007], (piel, .2), 6, liso=180, variar=0)


def torso(t, secciones, color, lados=20, **k):
    """Un tronco por secciones (x, z, semieje x, semieje y), con hombros redondos."""
    aros = [[Vector((cx + rx * math.copysign(abs(math.cos(q)) ** .9, math.cos(q)), ry * math.copysign(abs(math.sin(q)) ** .8, math.sin(q)), z)) for q in (2 * math.pi * j / lados for j in range(lados))]
            for cx, z, rx, ry in secciones]
    return t.anillos(aros, color, liso=180, **k)


def solapas(t, color, camisa, corbata, x0=0, alto=0, moño=False):
    """La pechera, el cuello duro, la corbata y las solapas, sobre el frente del tronco."""
    def en(y, z, fuera=0):
        f = (z - .3) / .25
        return Vector((x0 + .137 - .068 * max(0, f) ** 1.6 - 2.1 * y * y + fuera, y, z + alto))
    t.manto([[en(y * (.25 + .75 * k / 5), .3 + .245 * k / 5, .004) for y in (-.05, -.025, 0, .025, .05)] for k in range(6)], .004, (camisa, MATE), liso=180, variar=0)
    for s in (-1, 1):
        filas = [[en(s * (.006 + .05 * k / 5), .29 + .25 * k / 5, .008), en(s * (.016 + .05 * k / 5 + .03 * math.sin(math.pi * min(1, k / 4.2))), .29 + .25 * k / 5, .012)] for k in range(6)]
        t.manto(filas if s > 0 else [f[::-1] for f in filas], .006, color, liso=60, variar=.02)
    if moño:
        for s in (-1, 1):
            t.tubo([en(0, .532, .018), en(s * .018, .532, .017), en(s * .04, .532, .012)], [.005, .009, .013], corbata, 6, variar=0)
    else:
        t.tubo([en(0, .54, .012), en(0, .52, .017), en(0, .42, .012), en(0, .32, .01)], [.008, .013, .012, .016], corbata, 6, variar=0)
    for k in range(3):
        t.torno([(.001, 0), (.008, .001), (.007, .004), (.001, .005)], ('2a2420', .5), 7, Matrix.Translation(en(.004, .27 - .07 * k, .012)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), variar=0)


def cuello(t, base, m, piel, camisa=None):
    fin = m @ Vector((-.012, 0, -.07))
    b = Vector(base)
    t.tubo([b - Vector((0, 0, .03)), b.lerp(fin, .5), fin], [.053, .046, .05], (piel, .2), 14, liso=180, variar=0)
    if camisa:
        t.torno([(.062, -.012), (.066, 0), (.062, .044), (.058, .044), (.06, 0)], (camisa, .15), 18, Matrix.Translation(b + Vector((.004, 0, .004))), variar=0)


def zapato(t, tobillo, color, mira=0, largo=.27):
    c, s = math.cos(mira), math.sin(mira)
    o = Vector(tobillo)
    def p(a, l, z):
        return o + Vector((a * c - l * s, a * s + l * c, z))
    aros = []
    for a, w, alto in ((-.075, .024, .05), (-.05, .035, .085), (0, .037, .1), (.05, .04, .075), (.11, .046, .052), (.16, .04, .042), (largo - .075, .016, .028)):
        aros.append([p(a, w * math.cos(q), -.085 + (alto / 2) * (1 + math.sin(q))) for q in (2 * math.pi * j / 10 for j in range(10))])
    t.anillos(aros, (color, .5), liso=60, variar=0)


def señor_sentado(t, *, traje, camisa='f2eee4', corbata=('3a1f22', .3), pantalón=None, gorro='canotier', piel=None, pelo=None, bigote=True, escala=1, pose='rodillas', gira=0., bastón=False, periódico=False):
    """Un hombre sentado. `pose`: dónde lleva las manos. `gira`: hacia dónde vuelve la cabeza, en radianes."""
    piel, pelo = piel or AZAR.choice(PIEL), pelo or AZAR.choice(PELO)
    tela, pant = paño(traje), paño(pantalón or traje)
    desde = len(t.piezas)
    torso(t, [(-.035, -.01, .12, .17), (-.04, .07, .135, .182), (-.045, .17, .132, .172), (-.045, .28, .13, .178), (-.05, .38, .128, .192), (-.055, .46, .115, .198), (-.06, .515, .09, .165), (-.055, .55, .066, .095)], tela, variar=.02)
    solapas(t, tela, camisa, corbata, x0=-.045, moño=gorro == 'canotier')
    for s in (-1, 1):
        ab = .1 + AZAR.uniform(-.01, .03)
        miembro(t, [(-.04, s * .085, .04), (.16, s * (ab - .005), .075), (.38, s * ab, .085), (.455, s * ab, .03), (.45, s * ab, -.14), (.43, s * ab, -.36)], [.088, .083, .07, .066, .06, .062], pant, 12, .025)
        zapato(t, (.43, s * ab, -.385), AZAR.choice(('1b1512', '2e2018')), s * .12)
        hombro = Vector((-.055, s * .185, .465))
        if pose == 'rodillas':
            codo, mu = Vector((.0, s * .25, .22)), Vector((.235, s * .125, .18))
        elif pose == 'regazo':
            codo, mu = Vector((-.02, s * .245, .21)), Vector((.18, s * .045, .165))
        else:   # al frente: periódico o bastón
            codo, mu = Vector((.02, s * .235, .25)), Vector((.265, s * (.17 if periódico else .03), .33 if periódico else .24))
        miembro(t, [hombro - Vector((0, s * .03, -.01)), hombro, hombro.lerp(codo, .5) + Vector((-.005, s * .012, 0)), codo, codo.lerp(mu, .5), mu], [.062, .064, .054, .05, .043, .039], tela, 10, .03)
        t.tubo([mu - (mu - codo).normalized() * .02, mu + (mu - codo).normalized() * .012], .0335, (camisa, MATE), 10, variar=0)
        mano(t, mu + (mu - codo).normalized() * .03, (mu - codo) if pose != 'rodillas' else Vector((.9, -s * .1, -.25)), piel, palma=(0, -s, -.2) if periódico else (0, 0, -1), cerrada=1 if pose == 'frente' else .35)
    m = Matrix.Translation((-.03, 0, .725)) @ Matrix.Rotation(gira, 4, 'Z') @ Matrix.Rotation(AZAR.uniform(-.03, .09), 4, 'Y')
    cuello(t, (-.045, 0, .55), m, piel, camisa)
    cabeza(t, m, piel, pelo, bigote=bigote)
    if gorro:
        sombrero(t, m, gorro)
    if bastón:
        t.tubo([(.33, .0, -.45), (.325, 0, .2), (.315, 0, .255), (.29, 0, .275), (.262, 0, .262)], .0095, ('4a2c18', .6), 8, variar=0)
    if periódico:
        for s in (-1, 1):
            t.manto([[(.35 - .25 * abs(y) * .5 + .015 * math.sin(6 * z), s * y, z) for y in (0, .07, .14, .2)] for z in (.27, .37, .47, .57)], .002, ('e6e0cf', 0), liso=180, variar=0)
            for k in range(4):   # las columnas, sin letras
                t.caja((.001, .035, .22), (.3485 - .125 * (.03 + .045 * k) - .006, s * (.03 + .045 * k), .41), ('b4ae9f', 0), variar=.03)
    return escalar(t, desde, escala)


def señora_sentada(t, *, tela, piel=None, pelo=None, gorro='dama', escala=.94, gira=0., abanico=False, bolso=True):
    piel, pelo = piel or AZAR.choice(PIEL), pelo or AZAR.choice(PELO)
    paño_, encaje = (tela, MATE), ('f6f1e6', MATE)
    desde = len(t.piezas)
    torso(t, [(-.03, .0, .125, .17), (-.03, .07, .12, .155), (-.03, .16, .088, .112), (-.03, .2, .087, .11), (-.022, .28, .118, .14), (-.015, .36, .128, .155), (-.035, .44, .107, .165), (-.05, .5, .082, .14), (-.05, .545, .058, .08)], paño_, variar=.02)
    t.torno([(.092, .175), (.096, .18), (.096, .21), (.092, .215)], (AZAR.choice(('6d2f36', '2f3a4a', '3b3430')), .3), 22, Matrix.Translation((-.03, 0, 0)) @ Matrix.Diagonal((.98, 1.22, 1, 1)), variar=0)
    for k in range(4):   # las alforzas y el cuello alto de encaje
        t.tubo([(.098 - .16 * y * y * 10 + (.005 if k < 3 else -.02), y, .29 + .05 * k) for y in (-.06, -.03, 0, .03, .06)], .0035, encaje, 5, variar=0)
    # la falda: cubre las dos piernas y cae con pliegues hasta el tobillo
    aros = []
    camino = [((-.05, .07), .105, .185), ((.12, .075), .1, .19), ((.3, .075), .095, .19), ((.42, .05), .1, .195), ((.47, -.06), .1, .205), ((.475, -.2), .115, .22), ((.48, -.34), .14, .245), ((.48, -.4), .15, .255)]
    for i, ((cx, cz), r, w) in enumerate(camino):
        a, b = camino[max(0, i - 1)][0], camino[min(len(camino) - 1, i + 1)][0]
        d = Vector((b[0] - a[0], 0, b[1] - a[1])).normalized()
        n = Vector((-d.z, 0, d.x))
        caida = max(0, i - 3) / 4
        aros.append([Vector((cx, 0, cz)) + n * (r * math.sin(q)) * (1 + .09 * caida * math.sin(9 * q)) + Vector((0, w * math.cos(q) * (1 + .05 * caida * math.cos(8 * q)), 0)) for q in (2 * math.pi * j / 36 for j in range(36))])
    t.anillos(aros, paño_, liso=180, variar=.02)
    for s in (-1, 1):
        zapato(t, (.5, s * .065, -.385), '1b1512', s * .08, .24)
        hombro, codo, mu = Vector((-.045, s * .155, .46)), Vector((-.02, s * .215, .22)), Vector((.17, s * .035, .17))
        if abanico and s > 0:
            codo, mu = Vector((.03, .205, .24)), Vector((.19, .09, .37))
        miembro(t, [hombro - Vector((0, s * .03, 0)), hombro + Vector((0, 0, .012)), hombro.lerp(codo, .45) + Vector((0, s * .02, 0)), codo, codo.lerp(mu, .5), mu], [.055, .07, .068, .05, .035, .029], paño_, 11, .03)
        t.tubo([mu - (mu - codo).normalized() * .015, mu + (mu - codo).normalized() * .01], .031, encaje, 9, variar=0)
        mano(t, mu + (mu - codo).normalized() * .025, mu - codo, piel, palma=(0, -s, -.6), cerrada=.7)
    if abanico:
        o = Vector((.235, .07, .43))
        for k in range(9):
            q = math.radians(-64 + 16 * k)
            a, b = math.radians(-64 + 16 * k - 7.6), math.radians(-64 + 16 * k + 7.6)
            t.objeto([o + Vector((.001 * (k % 2), .05 * math.sin(a), .05 * math.cos(a))), o + Vector((.001 * (k % 2), .05 * math.sin(b), .05 * math.cos(b))),
                      o + Vector((.006 * (k % 2), .17 * math.sin(b), .17 * math.cos(b))), o + Vector((.006 * (k % 2), .17 * math.sin(a), .17 * math.cos(a)))], [(0, 1, 2, 3)], ('d9a9a0', .1), variar=.06)
            t.tubo([o, o + Vector((.002, .165 * math.sin(q), .165 * math.cos(q)))], .0022, ('6b4a2c', .4), 4, variar=0)
    elif bolso:
        t.torno([(.001, -.05), (.055, -.045), (.065, 0), (.05, .04), (.03, .05)], ('3b2a24', .3), 14, Matrix.Translation((.2, 0, .165)) @ Matrix.Diagonal((.6, 1.1, 1, 1)), variar=0)
    m = Matrix.Translation((-.02, 0, .725)) @ Matrix.Rotation(gira, 4, 'Z') @ Matrix.Rotation(AZAR.uniform(-.02, .07), 4, 'Y')
    cuello(t, (-.04, 0, .55), m, piel)
    t.torno([(.066, -.02), (.063, .0), (.06, .035), (.056, .04)], encaje, 16, Matrix.Translation((-.038, 0, .56)), variar=0)
    cabeza(t, m, piel, pelo, mujer=True)
    if gorro:
        sombrero(t, m, gorro)
    return escalar(t, desde, escala)


def de_pie(t, *, traje, gorro='gorra', piel=None, brazos=(), bigote=True, gira=0., cartera=False):
    """Un hombre de pie con el origen entre las suelas. `brazos`: para cada lado, (codo, muñeca, palma)."""
    piel, pelo = piel or AZAR.choice(PIEL), AZAR.choice(PELO)
    tela = paño(traje)
    desde, alto = len(t.piezas), .905
    for s in (-1, 1):
        miembro(t, [(-.01, s * .08, .93), (0, s * .092, .76), (.012, s * .098, .5), (.0, s * .1, .28), (-.012, s * .102, .09)], [.095, .088, .066, .06, .062], tela, 12, .02)
        zapato(t, (-.005, s * .105, .085), '17120f', s * .16)
    torso(t, [(-.005, alto - .09, .12, .182), (-.005, alto, .127, .18), (0, alto + .12, .122, .168), (0, alto + .25, .128, .178), (-.005, alto + .37, .128, .194), (-.012, alto + .455, .112, .2), (-.02, alto + .51, .088, .165), (-.018, alto + .545, .064, .094)], tela, variar=.02)
    for k in range(5):   # la guerrera abotonada
        for s in ((-1, 1) if cartera else (1,)):
            z = alto + .02 + .1 * k
            t.torno([(.001, 0), (.009, .001), (.008, .005), (.001, .006)], ('c79a45', .9), 8, Matrix.Translation((.121 + .004 * math.sin(k) - (.018 if k == 4 else 0), s * (.045 if cartera else 0), z)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), variar=0)
    t.torno([(.066, -.012), (.068, 0), (.062, .042), (.057, .042)], tela, 18, Matrix.Translation((-.014, 0, alto + .548)), variar=0)
    for s, (codo, mu, palma) in zip((-1, 1), brazos):
        hombro, codo, mu = Vector((-.012, s * .19, alto + .46)), Vector(codo), Vector(mu)
        miembro(t, [hombro - Vector((0, s * .03, -.01)), hombro, hombro.lerp(codo, .5) + Vector((0, s * .01, 0)), codo, codo.lerp(mu, .5), mu], [.062, .064, .054, .05, .043, .039], tela, 10, .03)
        mano(t, mu + (mu - codo).normalized() * .02, mu - codo, piel, palma=palma, cerrada=1)
    m = Matrix.Translation((.005, 0, alto + .72)) @ Matrix.Rotation(gira, 4, 'Z')
    cuello(t, (-.01, 0, alto + .545), m, piel)
    cabeza(t, m, piel, pelo, bigote=bigote)
    if gorro:
        sombrero(t, m, gorro)
    if cartera:   # la bolsa de los pasajes, en bandolera
        t.caja((.07, .2, .15), (.13, -.14, alto - .02), ('4a2e1c', .4), bisel=.012, variar=0)
        t.tubo([(.13, -.2, alto + .05), (.128, -.1, alto + .2), (.13, .06, alto + .36), (.07, .15, alto + .5), (-.02, .165, alto + .525), (-.12, .1, alto + .4), (-.14, -.1, alto + .15), (0, -.2, alto + .02), (.1, -.22, alto + .03)], .009, ('3a2315', .4), 6, variar=0)
    return escalar(t, desde, 1)


def escalar(t, desde, k):
    """Devuelve las piezas de la figura, ya con su escala."""
    for ob in t.piezas[desde:]:
        ob.matrix_world = Matrix.Scale(k, 4) @ ob.matrix_world
    return t.piezas[desde:]


def poner(piezas, x, y, z, rumbo):
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rumbo, 4, 'Z')
    for ob in piezas:
        ob.matrix_world = m @ ob.matrix_world


def figura(t, tipo, k):
    """La figura k-ésima: el tipo fija la prenda y k la varía."""
    gira = (-.5, .18, 0, .62, -.2, .35, -.7, .05)[k % 8]
    de = lambda lista: lista[k % len(lista)]
    piel, pelo = PIEL[(k * 5 + 1) % len(PIEL)], PELO[(k * 3) % len(PELO)]
    c = {'piel': piel, 'pelo': pelo, 'gira': gira}
    if tipo == 'señor':
        return señor_sentado(t, traje=de(PAÑO), gorro='canotier', pose='frente', periódico=k % 2 == 1, bastón=k % 2 == 0, **c)
    if tipo == 'caballero':
        return señor_sentado(t, traje=de(DRIL), gorro='panamá', corbata=('25282f', .3), pose='regazo', **c)
    if tipo == 'joven':
        return señor_sentado(t, traje=de(PAÑO[::-1]), pantalón=de(DRIL), gorro='canotier', bigote=False, pose='rodillas', escala=.98, **c)
    if tipo == 'obrero':
        return señor_sentado(t, traje=de(('c9bda4', '7c7462', 'a89b82')), camisa='d8d0bd', corbata=('5b5346', .05), pantalón=de(('5d584c', '6b6250')), gorro='fieltro' if k % 2 else 'panamá', pose='rodillas', **c)
    if tipo == 'muchacho':
        return señor_sentado(t, traje=de(('8b8474', '56606a')), gorro=None, bigote=False, pose='regazo', escala=.84, **c)
    if tipo == 'señora':
        return señora_sentada(t, tela=de(TELA), abanico=k % 2 == 0, **c)
    if tipo == 'señorita':
        return señora_sentada(t, tela=de(TELA[::-1]), gorro='dama' if k % 2 else None, escala=.91, **c)
    raise ValueError(f'figura {tipo}')


def armar(t):
    for k, (b, p, tipo) in enumerate(md.PASAJEROS):
        banco = md.BANCOS[b]
        mira = banco['mira']
        # quien va en un puesto de afuera se vuelve un poco hacia la calle
        fuera = (.14 if p in (0, 3) else .04) * (1 if p > 1 else -1) * mira
        poner(figura(t, tipo, k), banco['x'] - .06 * mira, md.PUESTOS_Y[p], md.ASIENTO + .015, (0 if mira > 0 else math.pi) + fuera)
    # el motorista, en la plataforma de adelante: una mano en el controlador y la otra en el freno
    poner(de_pie(t, traje='23293a', brazos=(((-.05, -.33, 1.14), (.115, -.345, 1.25), (0, 0, -1)), ((-.02, .3, 1.11), (.205, .24, 1.07), (0, 0, -1)))), 2.86, .015, md.PISO, 0)
    # el cobrador va en el estribo, agarrado del pasamanos, de traje claro como en la foto de la inauguración
    poner(de_pie(t, traje='d2c7ab', cartera=True, gira=.35, bigote=False, brazos=(((.03, -.31, 1.17), (.1, -.16, 1.37), (0, 1, 0)), ((.07, .29, 1.1), (.21, .06, 1.05), (-.3, -1, 0)))), -.62, -1.16, md.ESTRIBO, math.pi / 2)
