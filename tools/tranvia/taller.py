"""El taller: arma piezas sueltas como objetos de Blender, con su color y su brillo. Corre dentro de Blender."""
import math
import random

import bmesh
import bpy
from mathutils import Matrix, Quaternion, Vector

AZAR = random.Random(1911)
# color sRGB y brillo (0 mate, 1 barnizado). Los colores son ilustrativos: el azul del frente y la madera barnizada salen
# de una postal coloreada a mano; lo negro con letras claras, de la foto de fábrica en blanco y negro
MATERIALES = {
    'barniz': ('93602f', .5), 'barniz claro': ('b3824a', .45), 'listón': ('ab7a44', .4), 'piso': ('8d7050', .05),
    'negro': ('34383b', .6), 'azul': ('2f6078', .7), 'hierro': ('45423f', .3), 'acero': ('6f7172', .7),
    'latón': ('c79a45', .95), 'lona': ('d9d2c0', .05), 'techo': ('b9b5a8', .1), 'cielorraso': ('dfd3b4', .2),
    'vidrio': ('b9ccc6', .9), 'letra': ('e6cf93', .5), 'tabla': ('a08a68', .05), 'farol': ('f3ecd2', 1),
    'cuero': ('3a2a20', .4), 'blanco': ('f2eee4', .05), 'ladrillo': ('7c2f22', .4), 'soga': ('a3906a', 0),
}


def rgb(hexa):
    return tuple(int(hexa[i:i + 2], 16) / 255 for i in (0, 2, 4))


def redondear(p, radio):
    """Los codos vivos de un caño, en curva: cada esquina se cambia por tres puntos."""
    salida = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        u, v = a - b, c - b
        if u.length < 1e-6 or v.length < 1e-6 or math.pi - u.angle(v) < math.radians(30):
            salida.append(b)
            continue
        d = min(u.length * .4, v.length * .4, 3.2 * radio)
        i, f = b + u.normalized() * d, b + v.normalized() * d
        salida += [i, (i + 2 * b + f) / 4, f]
    return [*salida, p[-1]]


class Taller:
    """Junta las piezas de un grupo. `variar`: cuánto cambia el tono de una pieza a otra."""

    def __init__(self, nombre):
        self.nombre, self.piezas = nombre, []
        self.coleccion = bpy.data.collections.new(nombre)
        bpy.context.scene.collection.children.link(self.coleccion)

    def objeto(self, verts, caras, color, *, bisel=0, pasos=1, liso=32, subdividir=0, variar=.05, parte=0, matriz=None):
        me = bpy.data.meshes.new(self.nombre)
        me.from_pydata([tuple(v) for v in verts], [], [tuple(c) for c in caras])
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bm.to_mesh(me)
        bm.free()
        return self.malla(me, color, bisel=bisel, pasos=pasos, liso=liso, subdividir=subdividir, variar=variar, parte=parte, matriz=matriz)

    def malla(self, me, color, *, bisel=0, pasos=1, liso=32, subdividir=0, variar=.05, parte=0, matriz=None):
        ob = bpy.data.objects.new(self.nombre, me)
        self.coleccion.objects.link(ob)
        if matriz is not None:
            ob.matrix_world = matriz
        if bisel:
            m = ob.modifiers.new('bisel', 'BEVEL')
            m.width, m.segments, m.limit_method, m.angle_limit = bisel, pasos, 'ANGLE', math.radians(40)
        if subdividir:
            m = ob.modifiers.new('subdividir', 'SUBSURF')
            m.levels = m.render_levels = subdividir
        base, brillo = (MATERIALES[color] if isinstance(color, str) else color)
        tono = 1 + AZAR.uniform(-variar, variar)
        ob['color'] = [min(1, c * tono) for c in rgb(base)]
        ob['brillo'], ob['parte'], ob['liso'] = float(brillo), int(parte), float(liso)
        self.piezas.append(ob)
        return ob

    # --- formas -------------------------------------------------------------------------------------------------
    def caja(self, medidas, centro, color, giro=None, **k):
        sx, sy, sz = (m / 2 for m in medidas)
        v = [Vector((x, y, z)) for x in (-sx, sx) for y in (-sy, sy) for z in (-sz, sz)]
        if giro:
            v = [giro @ p for p in v]
        c = Vector(centro)
        caras = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        return self.objeto([p + c for p in v], caras, color, **k)

    def anillos(self, anillos, color, tapas=True, cerrado=False, **k):
        """Une secciones con el mismo número de puntos."""
        n = len(anillos[0])
        v = [p for a in anillos for p in a]
        caras = []
        pasos = len(anillos) if cerrado else len(anillos) - 1
        for i in range(pasos):
            a, b = i * n, ((i + 1) % len(anillos)) * n
            caras += [(a + j, a + (j + 1) % n, b + (j + 1) % n, b + j) for j in range(n)]
        if tapas and not cerrado:
            caras += [tuple(range(n))[::-1], tuple(range((len(anillos) - 1) * n, len(anillos) * n))]
        return self.objeto(v, caras, color, **k)

    def tubo(self, puntos, radio, color, lados=8, cerrado=False, tapas=True, **k):
        """Un caño por esos puntos. `radio`: uno, o uno por punto."""
        p = [Vector(q) for q in puntos]
        if isinstance(radio, (int, float)) and not cerrado:
            p = redondear(p, radio)
        n = len(p)
        radios = [radio] * n if isinstance(radio, (int, float)) else radio
        tang = []
        for i in range(n):
            a = p[(i - 1) % n] if cerrado or i else p[i]
            b = p[(i + 1) % n] if cerrado or i < n - 1 else p[i]
            tang.append((b - a).normalized())
        eje = tang[0].orthogonal().normalized()
        salida = []
        for i in range(n):
            if i:
                eje = (tang[i - 1].rotation_difference(tang[i]) @ eje).normalized()
            otro = tang[i].cross(eje)
            salida.append([p[i] + radios[i] * (math.cos(t) * eje + math.sin(t) * otro)
                           for t in (2 * math.pi * j / lados for j in range(lados))])
        return self.anillos(salida, color, tapas=tapas, cerrado=cerrado, **{'liso': 50, **k})

    def torno(self, perfil, color, lados=16, matriz=None, **k):
        """Gira un perfil [(radio, altura)] alrededor de z; `matriz` lo lleva a su sitio."""
        m = matriz or Matrix()
        aros = [[m @ Vector((max(r, 1e-4) * math.cos(t), max(r, 1e-4) * math.sin(t), z))
                 for t in (2 * math.pi * j / lados for j in range(lados))] for r, z in perfil]
        return self.anillos(aros, color, **{'liso': 40, **k})

    def chapa(self, contorno, grosor, color, matriz, **k):
        """Un contorno plano [(u, v)] con espesor, centrado en w; `matriz` lo lleva a su sitio."""
        bm = bmesh.new()
        abajo = [bm.verts.new(matriz @ Vector((u, v, -grosor / 2))) for u, v in contorno]
        arriba = [bm.verts.new(matriz @ Vector((u, v, grosor / 2))) for u, v in contorno]
        bm.faces.new(abajo[::-1])
        bm.faces.new(arriba)
        n = len(contorno)
        for i in range(n):
            bm.faces.new((abajo[i], abajo[(i + 1) % n], arriba[(i + 1) % n], arriba[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(self.nombre)
        bm.to_mesh(me)
        bm.free()
        return self.malla(me, color, **k)

    def manto(self, filas, grosor, color, **k):
        """Una superficie de filas de puntos, con espesor hacia abajo."""
        n, m = len(filas), len(filas[0])
        v = [Vector(p) for f in filas for p in f] + [Vector(p) - Vector((0, 0, grosor)) for f in filas for p in f]
        q, d = n * m, lambda i, j: i * m + j
        caras = []
        for i in range(n - 1):
            for j in range(m - 1):
                a, b, c, e = d(i, j), d(i, j + 1), d(i + 1, j + 1), d(i + 1, j)
                caras += [(a, b, c, e), (a + q, e + q, c + q, b + q)]
        borde = [d(0, j) for j in range(m)] + [d(i, m - 1) for i in range(1, n)] + \
                [d(n - 1, j) for j in range(m - 2, -1, -1)] + [d(i, 0) for i in range(n - 2, 0, -1)]
        caras += [(a, a + q, b + q, b) for a, b in zip(borde, borde[1:] + borde[:1])]
        return self.objeto(v, caras, color, **k)

    def texto(self, letras, alto, color, matriz, fuente, grosor=.004, resolucion=2, ancho=None, **k):
        """Un rótulo pintado. `ancho`: si viene, lo estira o lo encoge hasta ahí."""
        cu = bpy.data.curves.new('rótulo', 'FONT')
        cu.body, cu.size, cu.extrude, cu.resolution_u = letras, 1, 0, resolucion
        cu.align_x, cu.align_y = 'CENTER', 'CENTER'
        cu.font = fuente
        cu.space_character = 1.08
        ob = bpy.data.objects.new('rótulo', cu)
        bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(ob)
        xs, ys = [v.co.x for v in me.vertices], [v.co.y for v in me.vertices]
        ey = alto / (max(ys) - min(ys))
        ex = ancho / (max(xs) - min(xs)) if ancho else ey
        cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
        me.transform(matriz @ Matrix.Translation((0, 0, grosor)) @ Matrix.Diagonal((ex, ey, 1, 1)) @ Matrix.Translation((-cx, -cy, 0)))
        return self.malla(me, color, variar=0, **k)

    def duplicar(self, desde, matriz):
        """Copia las piezas agregadas desde ese índice, movidas."""
        for ob in self.piezas[desde:]:
            copia = ob.copy()
            copia.data = ob.data
            copia.matrix_world = matriz @ ob.matrix_world
            self.coleccion.objects.link(copia)
            self.piezas.append(copia)


MEDIA_VUELTA = Matrix.Rotation(math.pi, 4, 'Z')


def marco(origen, u, v):
    """La matriz que pone el plano (u, v) en el espacio; w sale de u × v."""
    u, v = Vector(u).normalized(), Vector(v).normalized()
    w = u.cross(v)
    return Matrix.Translation(origen) @ Matrix((u, v, w)).transposed().to_4x4()


def giro(eje, grados):
    return Quaternion(Vector(eje), math.radians(grados)).to_matrix()


def arco(centro, radio, desde, hasta, n, plano='xz', radio2=None):
    """Puntos de un arco de elipse, en grados."""
    r2 = radio if radio2 is None else radio2
    salida = []
    for i in range(n):
        t = math.radians(desde + (hasta - desde) * i / (n - 1))
        a, b = radio * math.cos(t), r2 * math.sin(t)
        d = {'xz': (a, 0, b), 'xy': (a, b, 0), 'yz': (0, a, b)}[plano]
        salida.append(tuple(c + e for c, e in zip(centro, d)))
    return salida
