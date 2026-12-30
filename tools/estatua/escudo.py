"""El escudo de bronce del testero de atrás y los relieves grandes de la placa del frente.

El contorno, las alturas y el resalte del escudo salen de las fotos 2 (desde el este) y 102 (desde el oeste): se ven las puntas
cruzadas de las cornucopias, los ramos de los lados, el laurel a la izquierda de quien lo mira, la palma a la derecha y la cinta.
Ninguna foto lo muestra de frente: el dibujo de los campos sigue el blasón del escudo de Venezuela y es una reconstrucción.
"""
import math

import bmesh
import bpy
import numpy as np

import medidas as md
from pedestal import coleccion, material
from placa import cuerda, doblar, junta, malla, sz

EJE_X = 555           # el eje de la placa en la foto desenrollada
LARGO_LAMINA = .770   # la cara del escudo, plana, delante del tambor
BLASON = [(0, .829), (.108, .829), (.108, .630), (.105, .611), (.096, .596), (.080, .585), (.055, .577), (.026, .571), (.010, .563), (0, .550)]


def fondo(x):
    """Dónde queda la cara del tambor de atrás a esa distancia del eje."""
    r = md.DADO['radio']
    return md.DADO['centro'] + math.sqrt(max(r * r - x * x, 0))


def hoja(a, b, ancho, comba, d0, d1, pasos=7):
    """Una hoja con su nervio, de a hacia b en (x, z); se arquea hacia un lado y sale de la pared de d0 a d1."""
    bm = bmesh.new()
    (x0, z0), (x1, z1) = a, b
    largo = math.hypot(x1 - x0, z1 - z0)
    tx, tz = (x1 - x0) / largo, (z1 - z0) / largo
    filas = []
    for i in range(pasos + 1):
        u = i / pasos
        c, w = comba * largo * math.sin(math.pi * u), ancho * math.sin(math.pi * min(1, .06 + .94 * u) ** .8) * .5
        x, z, d = x0 + tx * largo * u - tz * c, z0 + tz * largo * u + tx * c, d0 + (d1 - d0) * math.sin(math.pi * u * .62)
        filas.append([bm.verts.new((x - tz * w * k, fondo(x) + d + e, z + tx * w * k)) for k, e in ((-1, -.004), (-.5, .002), (0, .0055), (.5, .002), (1, -.004), (0, -.006))])
    for p, q in zip(filas, filas[1:]):
        for k in range(6):
            bm.faces.new((p[k], q[k], q[(k + 1) % 6], p[(k + 1) % 6]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def banda(a, b, ancho, onda, d0, d1, pasos=10):
    """Una punta de cinta, plana y ondulada, que acaba en cola de golondrina."""
    bm = bmesh.new()
    (x0, z0), (x1, z1) = a, b
    largo = math.hypot(x1 - x0, z1 - z0)
    tx, tz = (x1 - x0) / largo, (z1 - z0) / largo
    filas = []
    for i in range(pasos + 1):
        u, fila = i / pasos, []
        w, c, d = ancho * (.35 + .65 * min(1, u * 2.2)) / 2, onda * largo * math.sin(2 * math.pi * u), d0 + (d1 - d0) * u + .005 * math.sin(3 * math.pi * u)
        for k, e in ((-1, 0), (0, 0), (1, 0), (1, -.004), (0, -.004), (-1, -.004)):
            v = largo * (u - (.16 if i == pasos and k == 0 else 0))
            x, z = x0 + tx * v - tz * (c + w * k), z0 + tz * v + tx * (c + w * k)
            fila.append(bm.verts.new((x, fondo(x) + d + e, z)))
        filas.append(fila)
    for p, q in zip(filas, filas[1:]):
        for k in range(6):
            bm.faces.new((p[k], q[k], q[(k + 1) % 6], p[(k + 1) % 6]))
    for f in ((0, 1, 4, 5), (1, 2, 3, 4)):
        bm.faces.new([filas[-1][k] for k in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def tubo(puntos, radio):
    return cuerda([(x, fondo(x) + d, z) for x, z, d in puntos], radio)


def manguera(camino, radio, lados=12, pasos=30, anillos=0):
    """Un tubo de grosor variable por un camino en (x, z, d), con anillos en espiral si se piden."""
    p = np.array(camino, float)
    t = np.linspace(0, len(p) - 1, pasos)
    k = np.minimum(t.astype(int), len(p) - 2)
    u = (t - k)[:, None]
    q = np.pad(p, ((1, 1), (0, 0)), mode='reflect', reflect_type='odd')
    a, b, c, d = (q[k + n] for n in range(4))   # Catmull-Rom
    c_ = .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)
    bm, filas = bmesh.new(), []
    for i in range(pasos):
        g = c_[min(i + 1, pasos - 1)] - c_[max(i - 1, 0)]
        largo = math.hypot(g[0], g[1]) or 1
        nx, nz, r, v = -g[1] / largo, g[0] / largo, radio(i / (pasos - 1)), i / (pasos - 1)
        fila = []
        for m in range(lados):
            w = 2 * math.pi * m / lados
            e = r * (1 + (.11 * math.sin(2 * math.pi * anillos * v + w) if anillos else 0))
            x = c_[i, 0] + nx * e * math.cos(w)
            fila.append(bm.verts.new((x, fondo(x) + c_[i, 2] + e * math.sin(w), c_[i, 1] + nz * e * math.cos(w))))
        filas.append(fila)
    for p0, p1 in zip(filas, filas[1:]):
        for m in range(lados):
            bm.faces.new((p0[m], p1[m], p1[(m + 1) % lados], p0[(m + 1) % lados]))
    bm.faces.new(filas[0])
    bm.faces.new(filas[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def cuerno(lado):
    """Una cornucopia: la punta enroscada arriba, el cuerpo que cruza al otro lado y la boca sobre el escudo."""
    camino = [(lado * .010, .946, .030), (lado * .024, .957, .030), (lado * .043, .944, .030), (lado * .038, .914, .032),
              (lado * .008, .888, .036 + .008 * (lado > 0)), (-lado * .030, .866, .040), (-lado * .064, .848, .042)]
    return manguera(camino, lambda u: .0065 + .0165 * u ** 1.3, 14, 56, 11)


def esfera(x, z, d, r):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=r)
    for v in bm.verts:
        v.co = (v.co.x + x, v.co.y + fondo(x) + d, v.co.z + z)
    return bm


def flores(lado):
    """Las frutas y las flores que se derraman de los cuernos sobre el escudo, con sus hojas."""
    q = []
    for i in range(30):   # más tupido hacia afuera, donde las fotos muestran el ramo
        u, t = i / 29, i * 2.39996
        x, z = .012 + .128 * u ** .8 + .012 * math.cos(t), .842 + .012 * math.sin(t) + .014 * u
        q.append(esfera(lado * x, z, .036 + .016 * abs(math.sin(i * 1.3)) + .010 * u, .0082 + .0034 * math.sin(i * 1.9) ** 2))
    for i in range(9):
        a = 1.25 - .27 * i
        x, z, l = lado * (.082 + .008 * i), .850 - .001 * i, .050 + .008 * math.sin(i * 2.1)
        q.append(hoja((x, z), (x + lado * l * math.cos(a), z + l * math.sin(a)), .014, -.18 * lado, .030, .016))
    return q


def lamina(contorno, y0, y1, bisel=.003):
    """Una chapa plana vertical entre y0 e y1 con el canto redondeado hacia afuera."""
    bm = bmesh.new()
    n = len(contorno)
    cx, cz = sum(p[0] for p in contorno) / n, sum(p[1] for p in contorno) / n
    dentro = [(cx + (x - cx) * (1 - bisel / .1), cz + (z - cz) * (1 - bisel / .1)) for x, z in contorno]
    f = [[bm.verts.new((x, y, z)) for x, z in c] for c, y in ((contorno, y0), (contorno, y1 - bisel), (dentro, y1))]
    for p, q in zip(f, f[1:]):
        for k in range(n):
            bm.faces.new((p[k], p[(k + 1) % n], q[(k + 1) % n], q[k]))
    bm.faces.new(f[0])
    bm.faces.new(f[2])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def plano(puntos, radio, sale=.002):
    """Un cordón sobre la cara plana del escudo."""
    return cuerda([(x, LARGO_LAMINA + sale, z) for x, z in puntos], radio)


def en_escudo(x, y):
    """Un punto del dibujo del blasón (escudo de 315 de ancho, con el eje en 442 y el borde de arriba en 270) a (x, z)."""
    return (442 - x) * .000686, .829 - (y - 270) * .000655


def suelo(x, y):
    """El cuartel de abajo, algo encogido para que el caballo quepa sobre la punta del escudo."""
    return en_escudo(442 + (x - 442) * .88, 450 + (y - 450) * .86)


CABALLO = [(443, 498), (449, 485), (461, 476), (476, 472), (482, 477), (500, 481), (514, 498), (518, 522), (513, 548), (509, 572), (540, 586), (578, 621), (571, 630), (532, 604), (506, 594),
           (499, 604), (521, 648), (509, 655), (486, 618), (466, 593), (440, 592), (434, 606), (438, 626), (456, 650), (446, 655), (421, 631), (414, 590), (395, 591), (374, 614), (363, 652),
           (350, 655), (357, 606), (384, 572), (382, 552), (350, 558), (336, 591), (321, 586), (308, 570), (326, 552), (360, 543), (390, 538), (412, 537), (440, 548), (462, 534), (477, 516), (479, 504), (464, 508), (448, 508)]


def campos():
    """Los tres cuarteles, en relieve bajo. Quien mira desde atrás tiene la izquierda en +X."""
    borde = [(x, z) for x, z in BLASON] + [(-x, z) for x, z in reversed(BLASON[1:-1])]
    q = [lamina(borde, .690, LARGO_LAMINA)]
    dentro = [(x * .95, .700 + (z - .700) * .96) for x, z in borde]
    q += [plano([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), b], .0030) for a, b in zip(dentro, dentro[1:] + dentro[:1])]
    q += [plano([en_escudo(x, y) for x, y in ((290, 462), (350, 446), (442, 438), (534, 446), (594, 462))], .0028), plano([(0, .722), (0, .775), (0, .824)], .0028)]
    q.append(plano([suelo(x, y) for x, y in ((312, 660), (442, 660), (572, 660))], .0022))   # el suelo
    for k in range(-5, 6):   # la gavilla de espigas, atada por la mitad
        a = k * .27
        pie, punta = en_escudo(362 + 3.4 * k, 432), en_escudo(362 + 62 * math.sin(a), 392 - 76 * math.cos(a * .82))
        q.append(plano([pie, en_escudo(362 + 2.2 * k, 402), en_escudo(362 + 30 * math.sin(a), 384 - 36 * math.cos(a * .82)), punta], .0020))
        q.append(plano([en_escudo(362 + 44 * math.sin(a), 388 - 54 * math.cos(a * .82)), punta, punta], .0036, .003))
    q.append(plano([en_escudo(x, 402) for x in (346, 362, 378)], .0042, .004))
    for g in (-1, 1):   # las armas y las banderas, cruzadas
        q.append(plano([en_escudo(520 + g * 48, 432), en_escudo(520, 370), en_escudo(520 - g * 50, 304)], .0022, .005))
        q.append(plano([en_escudo(520 + g * 22, 434), en_escudo(520, 366), en_escudo(520 - g * 20, 296)], .0020, .003))
        for n in range(3):   # los pliegues de cada bandera
            q.append(plano([en_escudo(520 + g * (46 - 9 * n), 322 + 9 * n), en_escudo(520 + g * (44 - 9 * n), 380 + 5 * n), en_escudo(520 + g * 14, 404 - 5 * n)], .0042, .002))
    q.append(lamina([suelo(*p) for p in CABALLO], LARGO_LAMINA - .002, LARGO_LAMINA + .0075, .0012))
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
        q += [esfera(x + .006 * n, z - .003, .024, .0046) for n in (-1, 1)]
    q.append(hoja(laurel[-1], (.148, .820), .023, 0, .018, .022))
    for i in range(17):   # hojas largas que salen del pie y se doblan hacia afuera
        u = i / 16
        x, z = -.060 - .050 * u, .528 + .150 * u ** 1.3
        a, l = math.pi - .10 - 1.28 * u + .10 * math.sin(i * 2.3), .085 + .075 * math.sin(math.pi * min(1, u * .8 + .15)) + .010 * math.sin(i * 1.7)
        q.append(hoja((x, z), (x + l * math.cos(a), z + l * math.sin(a)), .019, .15, .030, .010 + .006 * (i % 3), 10))
    q.append(manguera([(-.012, .505, .022), (-.060, .528, .026), (-.095, .580, .028), (-.112, .660, .026), (-.116, .730, .022)], lambda u: .008 - .005 * u, 8, 20))
    return q


def cinta():
    """La cinta que ata las ramas: el nudo, dos vueltas a cada lado y el seno que cuelga."""
    q = [esfera(0, .500, .034, .013)]
    for g in (-1, 1):
        q += [banda((g * .006, .500), (g * .158, .486), .026, .09 * g, .030, .014), banda((g * .006, .496), (g * .108, .452), .025, .07 * g, .032, .016)]
    seno = [(.076, .462), (.050, .436), (0, .425), (-.050, .436), (-.076, .462)]
    return q + [banda(a, b, .024, 0, .020, .020) for a, b in zip(seno, seno[1:])]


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


def construir():
    q = campos() + ramas() + cinta()
    for lado in (-1, 1):
        q += [cuerno(lado), *flores(lado)]
    return malla('escudo', junta(q), material('bronce', (.045, .04, .032), .9, .42), coleccion('Pedestal'), 40)
