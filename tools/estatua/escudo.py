"""El escudo de bronce del testero de atrás y los relieves grandes de la placa del frente.

El contorno, las alturas y el resalte del escudo salen de las fotos 2 (desde el nordeste) y 102 (desde el oeste): se ven las puntas
cruzadas de las cornucopias, los ramos de los lados, el laurel a la izquierda de quien lo mira, la palma a la derecha y las cintas.
Ninguna lo muestra de frente. Lleva el escudo de 1836, el que se veía en 1911 (escudo-1836.json): los cuarteles están en
blason.py y las cintas en cinta.py, que no necesitan Blender y por eso se pueden probar solos.
"""
import math

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

import blason as bl
import cinta as ci
import medidas as md
from medidas import tambor as fondo
from pedestal import coleccion, material
from placa import cuerda, doblar, junta, letras, malla, sz

EJE_X = 555   # el eje de la placa en la foto desenrollada


def hacia_afuera(bm, caras):
    """Da la vuelta a la pieza si esas caras, que son las que se ven, miran a la pared. Blender no acierta siempre con las abiertas."""
    bm.normal_update()
    if sum(f.normal.y * f.calc_area() for f in caras) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return bm


def hoja(a, b, ancho, comba, d0, d1, pasos=6):
    """Una hoja con su nervio, de a hacia b en (x, z); se arquea hacia un lado y sale de la pared de d0 a d1."""
    bm = bmesh.new()
    (x0, z0), (x1, z1) = a, b
    largo = math.hypot(x1 - x0, z1 - z0)
    tx, tz = (x1 - x0) / largo, (z1 - z0) / largo
    filas = []
    for i in range(pasos):
        u = i / pasos
        c, w = comba * largo * math.sin(math.pi * u), ancho * math.sin(math.pi * min(1, .06 + .94 * u) ** .8) * .5
        x, z, d = x0 + tx * largo * u - tz * c, z0 + tz * largo * u + tx * c, d0 + (d1 - d0) * math.sin(math.pi * u * .62)
        filas.append([bm.verts.new((x - tz * w * k, fondo(x) + d + e, z + tx * w * k)) for k, e in ((-1, -.003), (0, .0060), (1, -.003), (0, -.006))])
    punta = bm.verts.new((x1, fondo(x1) + d0 + (d1 - d0) * math.sin(math.pi * .62), z1))
    vistas = []
    for p, q in zip(filas, filas[1:]):
        caras = [bm.faces.new((p[k], p[(k + 1) % 4], q[(k + 1) % 4], q[k])) for k in range(4)]
        vistas += caras[:2]
    for k in range(4):
        bm.faces.new((filas[-1][k], filas[-1][(k + 1) % 4], punta))
    return hacia_afuera(bm, vistas)


def tubo(puntos, radio):
    return cuerda([(x, fondo(x) + d, z) for x, z, d in puntos], radio)


def manguera(camino, radio, lados=12, pasos=30, anillos=0):
    """Un tubo de grosor variable por un camino en (x, z, d). Con anillos, como vasos encajados uno en otro: cada uno se abre hacia el siguiente."""
    p = np.array(camino, float)
    v = np.concatenate([[k, k + .9] for k in range(anillos)]) / (anillos - .1) if anillos else np.linspace(0, 1, pasos)
    abre = np.where(np.arange(len(v)) % 2, 1.08, .88) if anillos else np.ones(len(v))
    t = v * (len(p) - 1)
    k = np.minimum(t.astype(int), len(p) - 2)
    u = (t - k)[:, None]
    q = np.pad(p, ((1, 1), (0, 0)), mode='reflect', reflect_type='odd')
    a, b, c, d = (q[k + n] for n in range(4))   # Catmull-Rom
    c_ = .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)
    bm, filas, n = bmesh.new(), [], len(v)
    for i in range(n):
        g = c_[min(i + 1, n - 1)] - c_[max(i - 1, 0)]
        largo = math.hypot(g[0], g[1]) or 1
        nx, nz, r = -g[1] / largo, g[0] / largo, radio(v[i]) * abre[i]
        vuelta = [2 * math.pi * m / lados for m in range(lados)]
        filas.append([bm.verts.new((c_[i, 0] + nx * r * math.cos(w), fondo(c_[i, 0]) + c_[i, 2] + r * math.sin(w), c_[i, 1] + nz * r * math.cos(w))) for w in vuelta])
    for p0, p1 in zip(filas, filas[1:]):
        for m in range(lados):
            bm.faces.new((p0[m], p1[m], p1[(m + 1) % lados], p0[(m + 1) % lados]))
    bm.faces.new(filas[0])
    bm.faces.new(filas[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def sobre_la_chapa(x):
    """Cuánto sale la cara del escudo, que es convexa, más que por sus bordes: las cornucopias y las frutas descansan en ella."""
    return float(bl.cara(min(abs(x), bl.ANCHO)) - bl.BORDE_Y)


def cuerno(lado):
    """Una cornucopia: la punta enroscada arriba, el cuerpo que cruza al otro lado y la boca sobre el escudo."""
    camino = [(lado * .010, .946, .030), (lado * .024, .957, .030), (lado * .043, .944, .030), (lado * .038, .914, .032),
              (lado * .008, .888, .040 + .008 * (lado > 0)), (-lado * .030, .866, .052), (-lado * .064, .848, .058)]
    return manguera(camino, lambda u: .0068 + .0165 * u ** 1.3, 11, anillos=12)


def bola(x, z, d, r, fina=1):
    """Una fruta redonda. Con 20 · 4^(fina - 1) caras: lisa, se ve redonda con pocas."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=fina, radius=r)
    for v in bm.verts:
        v.co = (v.co.x + x, v.co.y + fondo(x) + d, v.co.z + z)
    return bm


def flor(x, z, d, r, gira):
    """Una flor abierta de seis pétalos, con su botón."""
    bm = bmesh.new()
    en = lambda a, k, e: bm.verts.new((x + r * k * math.cos(a), fondo(x) + d + r * e, z + r * k * math.sin(a)))
    boton = en(0, 0, .62)
    dentro = [en(gira + math.pi / 3 * k, .34, .42) for k in range(6)]
    petalos = [[en(gira + math.pi / 3 * (k + e), q, alto) for e, q, alto in ((-.5, .74, .06), (-.24, 1, .26), (.24, 1, .26))] for k in range(6)]
    caras = []
    for k in range(6):
        entre, a, b = petalos[k]
        sigue = petalos[(k + 1) % 6][0]
        caras += [bm.faces.new(c) for c in ((boton, dentro[k], dentro[(k + 1) % 6]), (dentro[k], entre, a), (dentro[k], a, b), (dentro[k], b, sigue), (dentro[k], sigue, dentro[(k + 1) % 6]))]
    return hacia_afuera(bm, caras)


def frutos(lado):
    """Las frutas y las flores que se derraman de los cuernos sobre el escudo. En la foto 102 se distinguen unas y otras."""
    q, cuantas = [], 19
    for i in range(cuantas):   # más tupido hacia afuera, donde las fotos muestran el ramo
        u, t = i / (cuantas - 1), i * 2.39996
        x, z = .012 + .128 * u ** .8 + .011 * math.cos(t), .844 + .013 * math.sin(t) + .014 * u
        d, r = .046 + sobre_la_chapa(x) + .014 * abs(math.sin(i * 1.3)) + .004 * u, .0098 + .0036 * math.sin(i * 1.9) ** 2
        q.append(flor(lado * x, z, d + r * .7, r * 1.35, i * .7) if i % 4 == 2 else bola(lado * x, z, d, r, 2))
    return q


def follaje(lado):
    """Las hojas que asoman entre las frutas, hacia afuera."""
    q = []
    for i in range(9):
        a = 1.25 - .27 * i
        x, z, l = lado * (.082 + .008 * i), .850 - .001 * i, .050 + .008 * math.sin(i * 2.1)
        q.append(hoja((x, z), (x + lado * l * math.cos(a), z + l * math.sin(a)), .014, -.18 * lado, .030, .016))
    return q


def ramas():
    """El laurel (+X), en ramilletes de tres hojas, y la palma (-X), que se abre en abanico desde abajo."""
    laurel = [(.010, .505), (.070, .535), (.122, .585), (.146, .645), (.150, .705), (.148, .765)]
    q = [tubo([(x, z, .018) for x, z in laurel], .0034)]
    for i in range(7):
        t = .6 + i / 7 * 4.6
        k, u = min(int(t), 4), t - min(int(t), 4)
        (x0, z0), (x1, z1) = laurel[k], laurel[k + 1]
        x, z, g = x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, math.atan2(z1 - z0, x1 - x0)
        for a, l in ((g - .78, .056), (g + .78, .056), (g - 1.75, .040), (g + 1.75, .040)):
            q.append(hoja((x, z), (x + l * math.cos(a), z + l * math.sin(a)), .0235, .06 * (1 if a > g else -1), .016, .026))
        q += [bola(x + .006 * n, z - .003, .024, .0048) for n in (-1, 1)]
    q.append(hoja(laurel[-1], (.148, .820), .023, 0, .018, .022))
    for i in range(17):   # hojas largas que salen del pie y se doblan hacia afuera
        u = i / 16
        x, z = -.060 - .050 * u, .528 + .150 * u ** 1.3
        a, l = math.pi - .10 - 1.28 * u + .10 * math.sin(i * 2.3), .085 + .075 * math.sin(math.pi * min(1, u * .8 + .15)) + .010 * math.sin(i * 1.7)
        q.append(hoja((x, z), (x + l * math.cos(a), z + l * math.sin(a)), .019, .15, .030, .010 + .006 * (i % 3), 8))
    q.append(manguera([(-.012, .505, .022), (-.060, .528, .026), (-.095, .580, .028), (-.112, .660, .026), (-.116, .730, .022)], lambda u: .008 - .005 * u, 6, 12))
    return q


def relieve(nombre, ruta, d0):
    """Un relieve del frente, como mapa de alturas sobre su recorte de la foto desenrollada, doblado sobre el tambor."""
    q = np.load(ruta)
    alto, dentro, (x0, y0, x1, y1), k = q['z'], q['m'], q['caja'], 1500 / 1100
    filas, columnas = alto.shape
    a, b = sz((x0 + 6) / k - EJE_X, (y1 - 6) / k), sz((x1 - 6) / k - EJE_X, (y0 + 6) / k)
    ancho = b[0] - a[0]
    bm, arriba = bmesh.new(), {}
    for i, j in zip(*np.nonzero(dentro)):
        s, z = a[0] + ancho * j / (columnas - 1), b[1] + (a[1] - b[1]) * i / (filas - 1)
        arriba[i, j] = bm.verts.new(doblar(s, z, d0 + float(alto[i, j]) * ancho))
    for i, j in arriba:
        c = [arriba.get(p) for p in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
        if all(c):
            bm.faces.new(c)
    borde = [e for e in bm.edges if e.is_boundary]   # el canto baja hasta la pared
    nuevos = [v for v in bmesh.ops.extrude_edge_only(bm, edges=borde)['geom'] if isinstance(v, bmesh.types.BMVert)]
    for v in nuevos:
        r = math.hypot(v.co.x, v.co.y + md.DADO['centro'])
        f = (md.DADO['radio'] - .003) / r
        v.co.x, v.co.y = v.co.x * f, -md.DADO['centro'] + (v.co.y + md.DADO['centro']) * f
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return malla(nombre, bm, material('bronce', (.045, .04, .032), .9, .42), coleccion('Pedestal'), 60)


def construir_frente(yelmo, guirnalda):
    """Los dos relieves de la placa: arriba el yelmo con sus trofeos; abajo las volutas, el paño y las frutas."""
    return [relieve('yelmo', yelmo, .004), relieve('guirnalda', guirnalda, .002)]


def de_malla(v, caras):
    """Una pieza hecha de arreglos (blason.py, cinta.py)."""
    bm = bmesh.new()
    puntos = [bm.verts.new(p) for p in v]
    for c in caras:
        bm.faces.new([puntos[i] for i in c])
    return bm


def rotulo(r, fuente):
    """Una leyenda en relieve sobre su cinta, sin la cara de atrás, que no se ve."""
    bm = letras(r['texto'], r['ancho'], r['alto'], fuente, r['sale'])
    bm.normal_update()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.9], context='FACES')
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(14), verts=bm.verts[:], edges=bm.edges[:])   # las curvas, con los lados justos
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    v = bm.verts[:]
    for a, p in zip(v, ci.escribir(r, np.array([a.co for a in v]) - [0, 0, .0004])):
        a.co = (-p[0], p[1], p[2])
    return bm


def destapar(objetos, estorbos, rayos=48, lejos=.9):
    """Quita de cada objeto las caras que no se ven desde ningún sitio: las de dentro y las que dan a la pared."""
    bm = bmesh.new()
    for o in (*objetos, *estorbos):
        bm.from_mesh(o.data)
    arbol = BVHTree.FromBMesh(bm)
    bm.free()
    k = np.arange(rayos) + .5
    alto, giro = 1 - 2 * k / rayos, math.pi * (1 + 5 ** .5) * k
    plano = np.sqrt(1 - alto ** 2)
    hacia = [Vector(d) for d in np.stack([plano * np.cos(giro), plano * np.sin(giro), alto], -1)]
    for o in objetos:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        tapadas = []
        for f in bm.faces:
            c, n = f.calc_center_median(), f.normal
            puntos = [c, *(c.lerp(v.co, .8) for v in f.verts)]
            if not any(d.dot(n) > .05 and arbol.ray_cast(p + n * 2e-4, d, lejos)[0] is None for p in puntos for d in hacia):
                tapadas.append(f)
        bmesh.ops.delete(bm, geom=tapadas, context='FACES')
        bm.to_mesh(o.data)
        bm.free()


def construir(fuente):
    """El escudo, en piezas: así cada una se reduce por su lado (aligerar.py)."""
    bl.relieve_unico(bl.CONFIG)   # si alguna época pidiera otro escudo, esto se detiene aquí
    bronce, col = material('bronce', (.045, .04, .032), .9, .42), coleccion('Pedestal')
    cabos = [tubo([(-u, z, y - fondo(u)) for u, z, y in c], .0062) for c in ci.CABOS]
    chapa = malla('escudo', de_malla(*bl.pieza('chapa')), bronce, col, 38)
    figuras = [malla(n, de_malla(*bl.pieza(n)), bronce, col, 50) for n in bl.FIGURAS]
    sueltas = [malla('ramas', junta([*ramas(), *cabos, *follaje(-1), *follaje(1)]), bronce, col, 40), malla('cuernos', junta([cuerno(-1), cuerno(1)]), bronce, col, 40),
               malla('frutos', junta([*frutos(-1), *frutos(1)]), bronce, col, 180), malla('cinta', junta([de_malla(*p) for q in ci.piezas().values() for p in q]), bronce, col, 40)]
    destapar(sueltas, [chapa, *figuras, bpy.data.objects['dado']])
    return [chapa, *figuras, *sueltas, malla('letras atrás', junta([rotulo(r, fuente) for r in ci.ROTULOS]), bronce, col, 30)]
