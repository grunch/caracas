"""El arnés de los caballos y lo que los une al coche: colleras, tirantes, lanza, balancines y riendas. Dentro de Blender.

Sale de la foto del tiro del Tranvía Bolívar en la plaza Bolívar que reproduce Morrison (es posterior a 1893; el arnés es el
corriente): collera gruesa, cabezada con anteojeras, una sola barriguera que sostiene los tirantes, cadena de la collera a
la punta de la lanza y los dos tirantes enganchados atrás, bajos, cada uno a su balancín.
"""
import math

from mathutils import Matrix, Vector

import caballo
from caballo import EJE, FRENTE, en_cabeza

CUERO, SUELA, LATON, HIERRO = ('2a1d16', .45), ('4a3020', .35), 'latón', 'hierro'
LANZA_Z, GANCHO_Z = .7, .56
PUNTA_LANZA = .82       # hasta dónde llega la lanza, medida desde el caballo


def ceñir(arbol, centro, u, v, n=40, aire=.006, desde=0, hasta=360):
    """Una vuelta pegada al cuerpo en el plano (u, v) que pasa por `centro`."""
    centro, u, v = Vector(centro), Vector(u).normalized(), Vector(v).normalized()
    cerrada = hasta - desde >= 360
    salida = []
    for i in range(n):
        q = math.radians(desde + (hasta - desde) * i / (n if cerrada else n - 1))
        d = u * math.cos(q) + v * math.sin(q)
        golpe = arbol.ray_cast(centro + d * .6, -d, .6)
        r = (golpe[0] - centro).length if golpe[0] is not None else .05
        salida.append((centro, d, r + aire))
    return salida


def redonda(vuelta):
    """La misma vuelta sin hundirse donde se hunde el cuerpo."""
    r = [x[2] for x in vuelta]
    for _ in range(6):
        r = [max(a, (r[i - 2] + r[i - 1] + a + r[(i + 1) % len(r)] + r[(i + 2) % len(r)]) / 5) for i, a in enumerate(r)]
    return [(c, d, k) for (c, d, _), k in zip(vuelta, r)]


def correa(t, vuelta, normal, ancho, grosor, color, sigue, cerrada=True):
    """Una correa plana sobre esa vuelta."""
    normal = Vector(normal).normalized()
    filas = []
    for c, d, r in vuelta:
        filas.append([c + d * (r + e) + normal * (ancho / 2 * w) for w, e in ((-1, 0), (1, 0), (1, grosor), (-1, grosor))])
    ob = t.anillos(filas, color, cerrado=cerrada, liso=50, variar=.04)
    ob['sigue'] = sigue
    return ob


def argolla(t, centro, normal, r, grueso, color, sigue):
    m = Matrix.Translation(centro) @ Vector(normal).normalized().to_track_quat('Z', 'X').to_matrix().to_4x4()
    ob = t.tubo([m @ Vector((r * math.cos(q), r * math.sin(q), 0)) for q in (2 * math.pi * i / 14 for i in range(14))], grueso, color, 6, cerrado=True)
    ob['sigue'] = sigue


def cadena(t, a, b, comba, eslabones, sigue):
    """Eslabones alternados de `a` a `b`."""
    a, b = Vector(a), Vector(b)
    puntos = [a.lerp(b, i / eslabones) - Vector((0, 0, comba * math.sin(math.pi * i / eslabones))) for i in range(eslabones + 1)]
    for i, (p, q) in enumerate(zip(puntos, puntos[1:])):
        d = (q - p)
        lado = d.normalized().cross(Vector((0, 1, 0)) if i % 2 else Vector((.3, 0, 1))).normalized()
        largo = d.length * .72
        o = (p + q) / 2
        ob = t.tubo([o + d.normalized() * (largo * math.cos(w)) + lado * (.014 * math.sin(w)) for w in (2 * math.pi * k / 10 for k in range(10))], .0045, 'acero', 5, cerrado=True)
        ob['sigue'] = sigue


def arnes(t, arbol, dentro):
    """Lo que lleva puesto un caballo. `dentro`: 1 si la lanza le queda a la izquierda, −1 si a la derecha."""
    # la collera: un rollo de cuero en el arranque del cuello, con sus palotes de madera y bolas de latón
    alto = Vector((.37, 0, 1.44))
    bajo = Vector((.69, 0, .97))
    v = (alto - bajo).normalized()
    n = Vector((v.z, 0, -v.x))
    vuelta = redonda(ceñir(arbol, (alto + bajo) / 2, (0, 1, 0), v, 44, .012))
    for hondo, radio, color in ((-.01, .05, CUERO), (.042, .03, SUELA)):
        ob = t.tubo([c + d * (r + (.008 if hondo > 0 else .018)) + n * hondo for c, d, r in vuelta], radio, color, 9, cerrado=True, liso=180)
        ob['sigue'] = 'collera'
    for s in (-1, 1):
        palo = [c + d * (r + .062) + n * .02 for c, d, r in (x for x in vuelta if s * x[1].y > .12)]
        palo.sort(key=lambda p: p.z)
        cima = palo[-1] + v * .075 + Vector((0, s * .012, 0))
        t.tubo([*palo, cima], .0125, 'negro', 7)['sigue'] = 'collera'
        t.torno([(.001, -.016), (.011, -.012), (.016, 0), (.011, .012), (.001, .016)], LATON, 10, Matrix.Translation(cima), variar=0)['sigue'] = 'collera'
        argolla(t, palo[int(len(palo) * .78)] + Vector((0, s * .012, .01)), (1, 0, 0), .02, .004, LATON, 'collera')
    # la barriguera, su sobrelomo y la tira que la une a la collera
    cincha = ceñir(arbol, (.1, 0, 1.05), (0, 1, 0), (-.06, 0, 1), 44, .002)
    correa(t, cincha, (1, 0, .06), .042, .006, CUERO, 'cuerpo')
    correa(t, [x for x in cincha if x[1].z > .78], (1, 0, .06), .085, .014, SUELA, 'cuerpo', False)
    tira = []
    for i in range(9):
        x = .1 + .26 * i / 8
        p, _ = caballo.en_piel(arbol, (x, 0, 1.9), (0, 0, -1))
        tira.append([p + Vector((0, y, e)) for y, e in ((-.014, .004), (.014, .004), (.014, .011), (-.014, .011))])
    t.anillos(tira, CUERO, variar=0)['sigue'] = 'cuerpo'
    grupera = []
    for i in range(20):
        x = .1 - .93 * i / 19
        p, _ = caballo.en_piel(arbol, (x, 0, 1.9), (0, 0, -1))
        grupera.append([p + Vector((0, y, e)) for y, e in ((-.011, .003), (.011, .003), (.011, .009), (-.011, .009))])
    t.anillos(grupera, CUERO, variar=0)['sigue'] = 'cuerpo'
    # los tirantes: de la collera al balancín, colgados de la barriguera
    for s in (-1, 1):
        c, d, r = min((x for x in vuelta if s * x[1].y > 0), key=lambda x: abs((x[0] + x[1] * x[2]).z - 1.09))
        ancla = c + d * (r + .068) + n * .0
        c, d, r = min(cincha, key=lambda x: abs((x[0] + x[1] * x[2]).z - .93) + (0 if s * x[1].y > 0 else 9))
        paso = c + d * (r + .012)
        fin = Vector((-1.2, s * .27, GANCHO_Z))
        camino = [ancla, paso, Vector((-.42, s * .285, .76)), fin]
        filas = []
        fino = [a.lerp(b, k / 6) for a, b in zip(camino, camino[1:]) for k in range(6)] + [camino[-1]]
        for p in fino:
            filas.append([p + Vector((0, s * y, z)) for y, z in ((0, -.017), (.008, -.017), (.008, .017), (0, .017))])
        t.anillos(filas, CUERO, liso=50, variar=0)['sigue'] = 'tirante'
        argolla(t, paso + Vector((0, s * .008, 0)), (0, 1, 0), .024, .005, LATON, 'cuerpo')
        t.torno([(.001, 0), (.02, .002), (.018, .012), (.001, .014)], LATON, 10, Matrix.Translation(ancla + Vector((0, s * .006, 0))) @ Matrix.Rotation(-s * math.pi / 2, 4, 'X'), variar=0)['sigue'] = 'collera'
    cabezada(t, arbol)
    # del pie de la collera a la punta de la lanza
    pie = min((c + d * (r + .05) for c, d, r in vuelta), key=lambda p: p.z)
    cadena(t, pie, (PUNTA_LANZA, dentro * .4, LANZA_Z + .03), .05, 12, 'cadena')


def cabezada(t, arbol):
    """La cabezada: testera, frontalera, ahogadero, muserola, carrilleras y anteojeras, con el freno."""
    y = (0, 1, 0)
    en = lambda a, f: en_cabeza(a, f, 0)
    for a, f, v, ancho in ((.0, .0, FRENTE * .547 - EJE * .838, .024), (.385, -.005, FRENTE, .026)):
        vuelta = ceñir(arbol, en(a, f), y, v, 30, .002)
        correa(t, vuelta, Vector(y).cross(Vector(v).normalized()), ancho, .005, CUERO, 'cabeza')
    frontal = [x for x in ceñir(arbol, en(.055, .0), y, FRENTE, 40, .003) if x[1].dot(FRENTE) > -.12]
    correa(t, frontal, EJE, .024, .005, CUERO, 'cabeza', False)
    for s in (-1, 1):
        pega = lambda a, f: caballo.en_piel(arbol, en_cabeza(a, f, s * .4), (0, -s, 0))
        # la carrillera, de la testera al freno
        filas = []
        for i in range(12):
            u = i / 11
            p, n = pega(.03 + .43 * u, -.0 - .028 * math.sin(math.pi * u) - .022 * u)
            filas.append([p + n * e + FRENTE * w for w, e in ((-.011, .002), (.011, .002), (.011, .008), (-.011, .008))])
        t.anillos(filas, CUERO, variar=0)['sigue'] = 'cabeza'
        # la anteojera
        p, n = pega(.165, .0)
        fuera = Vector((0, s, 0)) + EJE * .2
        q = p + fuera.normalized() * .022
        m = Matrix.Translation(q) @ Matrix((EJE, FRENTE, EJE.cross(FRENTE))).transposed().to_4x4()
        contorno = [(.058 * math.copysign(abs(math.cos(w)) ** .7, math.cos(w)) + .002, .012 + .05 * math.copysign(abs(math.sin(w)) ** .7, math.sin(w))) for w in (2 * math.pi * i / 20 for i in range(20))]
        t.chapa(contorno, .006, CUERO, m @ Matrix.Rotation(s * .2, 4, 'X'), bisel=.0015)['sigue'] = 'cabeza'
        # el freno: la argolla en la boca
        b, n = pega(.462, -.024)
        argolla(t, b + Vector((0, s * .008, 0)), (0, 1, 0), .03, .0045, 'acero', 'cabeza')


def riendas(t, manos, x0, medio):
    """Las cuatro riendas, del freno a la argolla de la collera y de ahí a la mano del cochero. Marco del tiro."""
    for k, y0 in enumerate((medio, -medio)):
        for s in (-1, 1):
            freno = en_cabeza(.462, -.03, s * .066) + Vector((x0, y0, 0))
            aro = Vector((x0 + .45, y0 + s * .2, 1.3))
            mano = Vector(manos[k]) + Vector((0, s * .008, 0))
            lejos = aro.lerp(mano, .5) - Vector((0, 0, .07))
            puntos = [freno, freno.lerp(aro, .5) - Vector((0, 0, .03)), aro, aro.lerp(lejos, .5) - Vector((0, 0, .02)), lejos, lejos.lerp(mano, .5) - Vector((0, 0, .015)), mano]
            ob = t.tubo(puntos, .0055, CUERO, 5, liso=180, variar=0)
            ob['sigue'], ob['caballo'] = 'rienda', k


def lanza(t, x_gancho, x_caballo, medio_tiro):
    """La lanza entre los dos caballos, el balancín grande y los dos chicos. Marco del tiro."""
    punta = x_caballo + PUNTA_LANZA
    t.tubo([(x_gancho - .06, 0, .46), (x_gancho + .3, 0, .54), (x_gancho + .9, 0, LANZA_Z - .03), (punta, 0, LANZA_Z)], .034, ('6a4a30', .3), 10)
    t.tubo([(punta - .03, 0, LANZA_Z), (punta + .03, 0, LANZA_Z)], .04, HIERRO, 10)
    for s in (-1, 1):
        t.tubo([(punta, 0, LANZA_Z + .03), (punta + .02, s * .05, LANZA_Z + .035), (punta - .02, s * .07, LANZA_Z + .03)], .008, HIERRO, 6)
    x = x_caballo - 1.3
    def palo(c, medio, grueso):
        c = Vector(c)
        n = 9
        t.tubo([c + Vector((-.03 * (abs(2 * i / (n - 1) - 1)) ** 2, medio * (2 * i / (n - 1) - 1), 0)) for i in range(n)],
               [grueso * (1 - .45 * abs(2 * i / (n - 1) - 1) ** 2) for i in range(n)], ('7a5636', .3), 9, liso=180)
        for s in (-1, 1):
            t.tubo([c + Vector((-.03, s * (medio - .03), 0)), c + Vector((-.03, s * (medio + .006), 0))], grueso * .72, HIERRO, 9)
    palo((x - .16, 0, .545), .52, .03)
    for y0 in (-medio_tiro, medio_tiro):
        palo((x + .0, y0, GANCHO_Z), .285, .024)
        t.tubo([(x - .15, y0, .548), (x - .01, y0, .556)], .012, HIERRO, 7)
        for s in (-1, 1):
            t.tubo([(x - .03, y0 + s * .275, GANCHO_Z), (x + .05, y0 + s * .28, GANCHO_Z + .004), (x + .12, y0 + s * .272, GANCHO_Z)], .009, HIERRO, 6)
