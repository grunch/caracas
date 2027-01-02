"""El caballo del tranvía de 1889: cuerpo, pelo y cascos. Corre dentro de Blender.

Se arma en su propio marco: x adelante, y a la izquierda, z arriba desde el suelo. El cuerpo son secciones del tronco, el
cuello, la cabeza y las patas fundidas en una sola malla, que después se talla con bultos y surcos suaves. La crin va
recortada, como la de los caballos del Tranvía Bolívar en la foto que reproduce Morrison; la cola, hasta el corvejón.
"""
import math
import random

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.noise import noise

VOXEL = .0105
# (x, lomo, vientre, media anchura)
TRONCO = ((-.875, 1.2, 1.06, .04), (-.85, 1.27, .99, .11), (-.79, 1.33, .93, .17), (-.69, 1.38, .87, .22), (-.56, 1.41, .84, .245),
          (-.42, 1.405, .825, .245), (-.28, 1.386, .79, .25), (-.12, 1.366, .755, .264), (.05, 1.36, .735, .258), (.2, 1.374, .733, .232),
          (.32, 1.4, .75, .2), (.42, 1.4, .78, .18), (.52, 1.34, .83, .165), (.6, 1.24, .9, .135), (.655, 1.15, .98, .07))
# (x, z, media altura, media anchura), de la cruz a la nuca
CUELLO = ((.36, 1.12, .27, .155), (.5, 1.215, .232, .132), (.63, 1.325, .188, .104), (.76, 1.435, .15, .083), (.88, 1.53, .122, .073), (.985, 1.6, .095, .068))
# (avance, frente, quijada, media anchura), de la nuca al belfo
CABEZA = ((-.03, .045, .05, .055), (.02, .07, .09, .076), (.09, .08, .142, .09), (.165, .082, .158, .104), (.24, .074, .13, .088), (.32, .06, .085, .062),
          (.4, .048, .06, .05), (.47, .046, .056, .051), (.525, .036, .052, .047), (.56, .012, .036, .03))
CRESTA = ((.33, 1.405), (.47, 1.435), (.58, 1.49), (.7, 1.575), (.82, 1.645), (.92, 1.69), (.985, 1.705))     # por dónde va la crin
NUCA, BAJA = Vector((.985, 0, 1.635)), math.radians(54)
EJE, FRENTE = Vector((math.cos(BAJA), 0, -math.sin(BAJA))), Vector((math.sin(BAJA), 0, math.cos(BAJA)))
# (x, z, semieje x, semieje y, y)
DELANTERA = ((.36, 1.25, .1, .04, .125), (.405, 1.1, .145, .066, .135), (.41, .97, .14, .078, .142), (.37, .86, .102, .074, .145), (.352, .76, .074, .058, .145),
             (.353, .64, .056, .047, .143), (.356, .53, .043, .039, .141), (.36, .46, .045, .041, .14), (.363, .42, .046, .042, .14), (.357, .375, .038, .035, .14),
             (.351, .32, .031, .0245, .14), (.348, .22, .0295, .0225, .14), (.345, .165, .036, .029, .14), (.346, .135, .038, .031, .14), (.366, .095, .031, .029, .14), (.385, .062, .037, .035, .14))
TRASERA = ((-.6, 1.24, .15, .06, .13), (-.59, 1.11, .2, .095, .142), (-.565, .98, .19, .102, .15), (-.535, .87, .15, .092, .152), (-.555, .77, .112, .072, .149),
           (-.605, .68, .083, .055, .145), (-.668, .6, .06, .042, .141), (-.714, .555, .066, .038, .14), (-.726, .515, .057, .038, .14), (-.719, .46, .044, .033, .14),
           (-.711, .38, .034, .0265, .14), (-.705, .26, .031, .0245, .14), (-.701, .18, .038, .03, .14), (-.699, .147, .041, .033, .14), (-.678, .1, .033, .03, .14), (-.658, .064, .038, .036, .14))
# lo que se agrega o se hunde: (centro, radio, cuánto); el centro se repite a los dos lados
RELIEVE = (
    ((-.42, .19, .86), .08, .024), ((-.62, .2, 1.02), .12, .018), ((-.5, .22, 1.3), .065, .017),         # la babilla, el muslo y la punta del anca
    ((-.33, .24, 1.25), .08, -.03), ((-.3, .2, .87), .075, -.018), ((.17, .22, 1.16), .1, -.012),          # el ijar y detrás de la paleta
    ((.5, .15, 1.03), .08, .024), ((.35, .18, .98), .07, .02), ((.29, .17, .87), .045, .016),             # el encuentro y el codo
    ((.43, .17, 1.22), .05, -.013), ((.33, .17, 1.3), .05, .009), ((.2, .2, .98), .05, -.012),             # la espina de la paleta
    ((.63, 0, 1.02), .035, -.018), ((.6, .07, 1.03), .05, .012), ((-.66, 0, 1.41), .05, -.01),               # el pecho y el surco del anca
    ((.58, .12, 1.14), .05, -.012), ((.72, .1, 1.3), .045, -.013), ((.85, .09, 1.42), .04, -.011),          # la yugular
    ((-.74, .16, .98), .05, -.014), ((-.56, .18, .8), .05, .01), ((-.75, .13, .68), .03, -.008),
    ((.37, .17, .69), .04, .007), ((.33, .15, .62), .03, .005), ((-.76, .14, .57), .02, .006), ((.374, .14, .425), .022, .005),
)
RELIEVE_CABEZA = (      # (avance, hacia la frente, lado): la órbita, la sien, la quijada, el ollar, la boca
    ((.155, .068, .085), .026, .013), ((.095, .055, .08), .022, -.012), ((.15, -.07, .09), .055, .012), ((.25, -.035, .08), .03, -.01), ((.3, .012, .07), .05, -.006),
    ((.505, .014, .05), .017, -.02), ((.48, .034, .045), .02, .011), ((.49, -.016, .055), .016, .006), ((.53, -.02, .045), .01, -.008), ((.505, -.021, .05), .01, -.008),
    ((.48, -.022, .052), .01, -.007), ((.455, -.022, .052), .01, -.006), ((.5, -.045, .0), .03, .006),
)


def en_cabeza(a, f, y):
    return NUCA + EJE * a + FRENTE * f + Vector((0, y, 0))


def aro(centro, u, arriba, abajo, ancho, n=28, filo=.25):
    """Una sección: más angosta arriba que abajo."""
    salida = []
    for i in range(n):
        q = 2 * math.pi * i / n
        c, s = math.cos(q), math.sin(q)
        w = ancho * math.copysign(abs(c) ** .92, c) * (1 - filo * max(0, s) ** 2)
        salida.append(Vector(centro) + u * (arriba if s > 0 else abajo) * s + Vector((0, w, 0)))
    return salida


def interpolar(filas, pasos):
    """Catmull-Rom entre filas de números."""
    f = [np.array(a, float) for a in filas]
    salida = []
    for i in range(len(f) - 1):
        a, b, c, d = f[max(0, i - 1)], f[i], f[i + 1], f[min(len(f) - 1, i + 2)]
        for k in range(pasos):
            u = k / pasos
            salida.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return [*salida, f[-1]]


def secciones():
    z = Vector((0, 0, 1))
    yield [aro((x, 0, (t + b) / 2), z, (t - b) / 2, (t - b) / 2, w, 36) for x, t, b, w in interpolar(TRONCO, 4)]
    puntos = interpolar(CUELLO, 4)
    aros = []
    for i, (x, h, alto, ancho) in enumerate(puntos):
        a, b = puntos[max(0, i - 1)], puntos[min(len(puntos) - 1, i + 1)]
        t = Vector((b[0] - a[0], 0, b[1] - a[1])).normalized()
        aros.append(aro((x, 0, h), Vector((-t.z, 0, t.x)), alto, alto, ancho, 32, .42))
    yield aros
    yield [aro(NUCA + EJE * a, FRENTE, f, q, w, 32, .12) for a, f, q, w in interpolar(CABEZA, 4)]
    for filas in (DELANTERA, TRASERA):
        for s in (-1, 1):
            p = interpolar(filas, 4)
            yield [[Vector((x + rx * math.cos(q), s * y + ry * math.sin(q), h)) for q in (2 * math.pi * i / 24 for i in range(24))] for x, h, rx, ry, y in p]


def cuerpo():
    """La malla del cuerpo, fundida y tallada."""
    v, caras = [], []
    for aros in secciones():
        n, o = len(aros[0]), len(v)
        v += [p for a in aros for p in a]
        caras += [(o + i * n + j, o + i * n + (j + 1) % n, o + (i + 1) * n + (j + 1) % n, o + (i + 1) * n + j) for i in range(len(aros) - 1) for j in range(n)]
        caras += [tuple(range(o, o + n))[::-1], tuple(range(o + (len(aros) - 1) * n, o + len(aros) * n))]
    me = bpy.data.meshes.new('caballo')
    me.from_pydata(v, [], caras)
    ob = bpy.data.objects.new('caballo', me)
    bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new('fundir', 'REMESH')
    m.mode, m.voxel_size = 'VOXEL', VOXEL
    m = ob.modifiers.new('suavizar', 'SMOOTH')
    m.factor, m.iterations = .5, 7
    lista = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(ob)
    tallar(lista)
    return lista


def leer(me):
    co, no = np.zeros(len(me.vertices) * 3), np.zeros(len(me.vertices) * 3)
    me.vertices.foreach_get('co', co)
    me.vertices.foreach_get('normal', no)
    return co.reshape(-1, 3), no.reshape(-1, 3)


def tallar(me):
    p, n = leer(me)
    sube = np.zeros(len(p))
    for c, r, k in (*RELIEVE, *((tuple(en_cabeza(*c)), r, k) for c, r, k in RELIEVE_CABEZA)):
        for s in ((-1, 1) if c[1] else (1,)):
            d = p - np.array((c[0], s * c[1], c[2]))
            sube += k * np.exp(-(d ** 2).sum(1) / r ** 2)
    # los tendones de las cañas: un surco a cada lado, entre el hueso y el tendón
    for x0, z0, z1 in ((.338, .18, .38), (-.72, .19, .46)):
        en = np.exp(-((p[:, 0] - x0) / .008) ** 2) * ((p[:, 2] > z0) & (p[:, 2] < z1))
        sube -= .0035 * en
    me.vertices.foreach_set('co', (p + n * sube[:, None]).reshape(-1))
    me.update()


PELAJES = {
    # base, patas, belfo y ojos, crin; cuánto rueda el tordo
    'tordo': {'base': ('cfcac0', 'b9b3a8'), 'cabos': '6b6762', 'belfo': '4d4744', 'crin': ('c9c4ba', '8f8a84'), 'rueda': .28},
    'zaino': {'base': ('5d3a26', '43291b'), 'cabos': '1f1814', 'belfo': '2a1f1a', 'crin': ('1e1714', '2b201a'), 'rueda': .05},
}


def rgb(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def pelaje(p, tipo):
    """El color de cada punto del cuerpo."""
    k = PELAJES[tipo]
    x, y, z = p.T
    manchas = np.array([noise(Vector(q) * 24) for q in p])       # la rodadura del tordo
    nubes = np.array([noise(Vector(q) * 4 + Vector((7, 3, 1))) for q in p])
    c = rgb(k['base'][0]) + (rgb(k['base'][1]) - rgb(k['base'][0])) * suave(-.5, .5, nubes)[:, None]
    grupa = suave(.35, .1, np.hypot(x + .6, (z - 1.1))) + .5 * suave(.3, .1, np.hypot(x - .42, z - 1.05))
    c = c * (1 - k['rueda'] * suave(.3, -.4, manchas) * np.clip(grupa, 0, 1) * suave(.6, .8, z))[:, None]
    c = c * (1 - .16 * suave(.95, .76, z) * suave(.5, .7, z))[:, None]                   # el vientre
    pelo = np.array([noise(Vector((q[0] * 30, q[1] * 30, q[2] * 110))) for q in p])
    c = c * (1 + .05 * pelo)[:, None]
    cabos = suave(.66, .4, z)[:, None] * (.9 if tipo == 'zaino' else .7)
    c = c * (1 - cabos) + rgb(k['cabos']) * cabos
    cresta = np.interp(x, *zip(*CRESTA))                                                # bajo la crin, que de lejos no se dibuja
    crin = (suave(.045, .015, np.abs(z - cresta)) * suave(.045, .02, np.abs(y)) * (x > .36) * (x < 1.0))[:, None]
    c = c * (1 - crin) + rgb(k['crin'][1]) * crin
    d = np.array(en_cabeza(.53, -.005, 0))
    belfo = suave(.13, .05, np.linalg.norm((p - d) * (1, .8, 1), axis=1))[:, None]
    for s in (-1, 1):
        ojo = np.array(en_cabeza(.165, .045, s * .098))
        belfo = np.maximum(belfo, .8 * suave(.045, .02, np.linalg.norm(p - ojo, axis=1))[:, None])
        ollar = np.array(en_cabeza(.5, .012, s * .047))
        belfo = np.maximum(belfo, 1.4 * suave(.026, .012, np.linalg.norm(p - ollar, axis=1))[:, None])
    c = c * (1 - belfo) + rgb(k['belfo']) * np.minimum(belfo, 1) * .9
    return np.clip(c, .02, 1)


def pintar(me, colores):
    """El color por vértice, que lee `hornear_1889.py` en lugar del color único de la pieza."""
    a = me.color_attributes.new('pelaje', 'FLOAT_COLOR', 'POINT')
    a.data.foreach_set('color', np.column_stack([colores, np.ones(len(colores))]).reshape(-1).astype('f4'))


def en_piel(arbol, desde, hacia):
    """El punto de la piel que toca un rayo, y su normal."""
    golpe = arbol.ray_cast(Vector(desde), Vector(hacia).normalized(), 3)
    if golpe[0] is None:
        raise ValueError(f'el rayo desde {tuple(desde)} no toca al caballo')
    return golpe[0], golpe[1]


def hexa(c):
    return ''.join(f'{max(0, min(255, round(v * 255))):02x}' for v in c)


def armar(t, tipo, malla):
    """Un caballo del pelaje `tipo` sobre una copia de `malla`. Cada pieza lleva en «sigue» con qué se mueve."""
    azar = random.Random(tipo)
    k = PELAJES[tipo]
    marca = lambda ob, sigue: ob.__setitem__('sigue', sigue)
    me = malla.copy()
    pintar(me, pelaje(leer(me)[0], tipo))
    marca(t.malla(me, ('808080', .3), liso=180, variar=0), 'cuerpo')
    arbol = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(c.vertices) for c in me.polygons])
    tono = lambda a, b: hexa(rgb(a) + (rgb(b) - rgb(a)) * azar.random())
    for s in (-1, 1):
        # el ojo, con sus párpados
        c, _ = en_piel(arbol, en_cabeza(.165, .04, s * .3), (0, -s, 0))
        fuera = (Vector((0, s, 0)) + EJE * .22 + FRENTE * .2).normalized()
        c = c - fuera * .0115
        largo = (EJE - fuera * EJE.dot(fuera)).normalized()
        alza = (FRENTE - fuera * FRENTE.dot(fuera) - largo * FRENTE.dot(largo)).normalized()
        m = Matrix.Translation(c) @ Matrix((largo, alza, fuera)).transposed().to_4x4()
        marca(t.torno([(.0005, -.02), (.014, -.014), (.02, 0), (.0195, .006), (.014, .0145), (.007, .0185), (.0005, .0198)], ('120c09', 1), 16, m, variar=0), 'cabeza')
        for g, r in ((1, .0065), (-1, .0045)):
            arco = [m @ Vector((.0215 * math.cos(q), g * .0155 * math.sin(q), .008 + .0075 * math.sin(q))) for q in (math.pi * i / 8 for i in range(9))]
            marca(t.tubo(arco, [r * (.55 + .45 * math.sin(math.pi * i / 8)) for i in range(9)], (k['belfo'], .25), 6, liso=180, variar=0), 'cabeza')
        # la oreja: una hoja enrollada
        base, punta = en_cabeza(-.012, .052, s * .043), en_cabeza(-.155, .085, s * .068)
        eje = (punta - base).normalized()
        de_lado = Vector((.35, s, .05)).normalized()
        de_lado = (de_lado - eje * de_lado.dot(eje)).normalized()
        atras = eje.cross(de_lado) * s
        filas = []
        for i in range(8):
            u = i / 7
            w = .030 * math.sin(math.pi * min(1, .28 + .72 * u)) ** .8 + .001
            fila = [base.lerp(punta, u) + de_lado * (w * math.sin(a)) + atras * (w * .8 * (1 - math.cos(a))) for a in (math.radians(g) for g in range(-115, 116, 23))]
            filas.append(fila)
        for ob in (t.manto(filas, .004, (k['crin'][1] if tipo == 'zaino' else k['base'][1], .1), liso=180, variar=0),):
            marca(ob, 'cabeza')
        for pata, x, atrasx in (('d', .4, 0), ('t', -.645, 0)):
            aros = [[Vector((x + dx + rx * math.cos(q), s * .14 + ry * math.sin(q), h - .018 * math.cos(q) * (h > .03))) for q in (2 * math.pi * i / 18 for i in range(18))]
                    for dx, h, rx, ry in ((-.012, .078, .041, .039), (-.008, .066, .046, .043), (0, .03, .055, .05), (.006, .001, .062, .056))]
            marca(t.anillos(aros, ('3a322c' if tipo == 'zaino' else '5b5148', .35), liso=50, variar=0), f'casco-{pata}{"i" if s > 0 else "d"}')
    # la crin recortada, en mechones cortos sobre la cresta, y el copete
    cresta = interpolar(CRESTA, 14)
    for i, (x, h) in enumerate(cresta):
        arriba, _ = en_piel(arbol, (x, 0, h + .3), (0, 0, -1))
        for lado in (-.009, .009):
            b = Vector((x + azar.uniform(-.008, .008), lado, arriba.z - .008))
            largo = azar.uniform(.04, .062) * (.4 + .6 * min(1, i / 17))
            cae = Vector((azar.uniform(-.5, .0), -.45 + lado * 22 + azar.uniform(-.2, .2), 1)).normalized()
            marca(t.tubo([b, b + cae * largo * .6, b + cae * largo + Vector((-.004, -.012, -.008))], [.0115, .0095, .001], (tono(*k['crin']), .15), 4, liso=180, variar=0), 'cuerpo')
    for i in range(26):
        y = azar.uniform(-.026, .026)
        b, _ = en_piel(arbol, en_cabeza(-.005 + azar.uniform(-.025, .025), .3, y), -FRENTE)
        f, _ = en_piel(arbol, en_cabeza(.11 + azar.uniform(-.03, .05), .3, y * 1.5), -FRENTE)
        marca(t.tubo([b, b.lerp(f, .35) + FRENTE * .02, b.lerp(f, .7) + FRENTE * .016, f + FRENTE * .008], [.005, .0055, .0045, .001], (tono(*k['crin']), .15), 4, liso=180, variar=0), 'cabeza')
    # la cola: un núcleo y sus mechones
    eje = ((-.825, 1.265, .022), (-.88, 1.25, .032), (-.925, 1.16, .042), (-.945, 1.0, .05), (-.94, .84, .046), (-.93, .7, .028), (-.925, .6, .006))
    aros = [[Vector((x + r * .8 * math.cos(q) * (1 + .12 * math.sin(7 * q)), r * math.sin(q) * (1 + .12 * math.sin(7 * q)), h)) for q in (2 * math.pi * i / 28 for i in range(28))] for x, h, r in interpolar(eje, 3)]
    marca(t.anillos(aros, (k['crin'][1], .18), liso=180, variar=0), 'cola')
    for i in range(56):
        q = azar.uniform(0, 2 * math.pi)
        fin = azar.uniform(.46, .72)
        c, s = math.cos(q), math.sin(q)
        puntos = [(x + (r * .8 + .004) * c, (r + .004) * s, h) for x, h, r in eje[:5]] + [(-.935 + .034 * c, .04 * s, .5 * (.84 + fin)), (-.925 + .024 * c, .03 * s, fin)]
        puntos = puntos[azar.randrange(2):]
        marca(t.tubo([Vector(p) for p in puntos], [.0075] * (len(puntos) - 2) + [.005, .001], (tono(*k['crin']), .2), 4, liso=180, variar=0), 'cola')
    return arbol
