"""Las inscripciones doradas de los costados y la placa de bronce del frente, medidas sobre las fotos enderezadas.

La placa se dibuja plana (s = arco sobre el tambor, z = altura, d = relieve) y después se dobla sobre el tambor del frente.
"""
import math

import bmesh
import bpy

import medidas as md
from pedestal import coleccion, material

# (texto, ancho de la línea, altura de su centro), en unidades del pedestal
OESTE = [('LA NACION AGRADECIDA', .4175, .872), ('A SU LIBERTADOR', .305, .780), ('ERIGE ESTE MONUMENTO', .410, .687), ('EN 1874.', .131, .594)]
ESTE = [('NACIÓ EN CARÁCAS EL 24 DE JULIO DE 1783', .695, .872), ('Y MURIÓ EN SANTA MARTA EL 17 DE DICIEMBRE DE 1830.', .920, .782),
        ('SUS RESTOS SE TRASLADARON Á CARÁCAS', .690, .692), ('EL 17 DE DICIEMBRE DE 1842.', .484, .601)]
ALTO_LETRA = .029

# La placa, en píxeles de la foto desenrollada: medio contorno desde el eje, de arriba abajo
PX, EJE_Y, ANGOSTA = .8 * 1500 / 1100 / 1500, 1.16, .95
CONTORNO = [(0, 378), (240, 385), (240, 350), (335, 338), (335, 432), (300, 432), (300, 872), (343, 872), (343, 940), (250, 940), (250, 908), (0, 915)]
CAMPO = (216, 452, 852)
PLACA = [('SIMON BOLIVAR', 397, 485, 540), ('LIBERTADOR DE VENEZUELA', 432, 560, 608), ('NUEVA GRANADA', 335, 637, 683),
         ('ECUADOR Y PERU', 347, 708, 752), ('Y FUNDADOR DE BOLIVIA', 418, 783, 826)]


def sz(dx, y):
    """Píxel de la foto desenrollada (desde el eje) a arco y altura."""
    return dx * PX * ANGOSTA, EJE_Y - y * PX


def doblar(s, z, d):
    """Del plano de la placa al tambor del frente."""
    r, t = md.DADO['radio'] + d, s / md.DADO['radio']
    return r * math.sin(t), -md.DADO['centro'] - r * math.cos(t), z


def malla(nombre, bm, mat, col, suave=35):
    viejo = bpy.data.objects.get(nombre)
    if viejo:
        bpy.data.objects.remove(viejo)
    me = bpy.data.meshes.new(nombre)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(suave))
    ob = bpy.data.objects.new(nombre, me)
    col.objects.link(ob)
    return ob


def letras(texto, ancho, alto, fuente, grueso, bisel=0.0):
    """Una línea de texto como malla, centrada, con el ancho y el alto pedidos; el dorso queda en 0."""
    c = bpy.data.curves.new('letras', 'FONT')
    c.body, c.font, c.extrude, c.bevel_depth, c.resolution_u = texto, fuente, .02, 0, 3
    c.align_x = 'CENTER'
    o = bpy.data.objects.new('letras', c)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    xs = [v.co.x for v in bm.verts]
    x0, x1 = min(xs), max(xs)
    mayuscula = fuente_alto(fuente)
    for v in bm.verts:
        v.co.x, v.co.y, v.co.z = (v.co.x - (x0 + x1) / 2) * ancho / (x1 - x0), (v.co.y / mayuscula - .5) * alto, (v.co.z + .02) / .04 * grueso
    return bm


def fuente_alto(fuente):
    """El alto de una mayúscula sin acento en esa letra."""
    c = bpy.data.curves.new('h', 'FONT')
    c.body, c.font = 'H', fuente
    o = bpy.data.objects.new('h', c)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    alto = o.dimensions.y
    bpy.data.objects.remove(o)
    return alto


def junta(piezas):
    bm = bmesh.new()
    for p in piezas:
        me = bpy.data.meshes.new('t')
        p.to_mesh(me)
        p.free()
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    return bm


def costado(nombre, lineas, lado, fuente, mat, col):
    """Las líneas de una cara. lado = -1 (oeste) o 1 (este): el texto se lee desde fuera."""
    piezas = []
    for texto, ancho, z in lineas:
        bm = letras(texto, ancho, ALTO_LETRA, fuente, .0022)
        for v in bm.verts:
            v.co = (lado * (md.DADO['ancho'] + v.co.z - .0006), lado * v.co.x, z + v.co.y)
        piezas.append(bm)
    return malla(nombre, junta(piezas), mat, col, 30)


def lamina(contorno, hueco, d0, d1, bisel=.0025, corte=.012):
    """Una lámina plana con su hueco, levantada de d0 a d1 y con el canto biselado, lista para doblar."""
    c = bpy.data.curves.new('lamina', 'CURVE')
    c.dimensions, c.fill_mode, c.extrude, c.bevel_depth, c.bevel_resolution = '2D', 'BOTH', (d1 - d0) / 2 - bisel, bisel, 1
    for anillo in filter(None, (contorno, hueco)):
        sp = c.splines.new('POLY')
        sp.points.add(len(anillo) - 1)
        for p, (s, z) in zip(sp.points, anillo):
            p.co = (s, z, 0, 1)
        sp.use_cyclic_u = True
    o = bpy.data.objects.new('lamina', c)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    for k in range(-22, 23):   # cortes verticales, para que la lámina pueda curvarse
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=(k * corte + 1e-4, 0, 0), plane_no=(1, 0, 0))
    for v in bm.verts:
        v.co.z += (d0 + d1) / 2
    return bm


def rect(medio, y0, y1):
    return [sz(-medio, y0), sz(medio, y0), sz(medio, y1), sz(-medio, y1)]


def bola(dx, y, d, r, achata=1.0):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=9, radius=r)
    s, z = sz(dx, y)
    for v in bm.verts:
        v.co = (v.co.x + s, v.co.y + z, v.co.z * achata + d)
    return bm


def cuerda(puntos, radio, lados=8, pasos=8):
    """Un tubo por una curva suave en (s, z, d)."""
    c = bpy.data.curves.new('cuerda', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u, c.use_fill_caps = '3D', radio, lados // 4, pasos, True
    sp = c.splines.new('NURBS')
    sp.points.add(len(puntos) - 1)
    for p, q in zip(sp.points, puntos):
        p.co = (*q, 1)
    sp.use_endpoint_u, sp.order_u = True, min(4, len(puntos))
    o = bpy.data.objects.new('cuerda', c)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    return bm


def voluta(dx, y, radio, gira, d=.012):
    """Una voluta de cinta: espiral de vuelta y media."""
    s, z = sz(dx, y)
    p = [(s + gira * radio * (1 - .62 * t) * math.cos(3 * math.pi * t + 1.4), z + radio * (1 - .62 * t) * math.sin(3 * math.pi * t + 1.4), d) for t in (i / 16 for i in range(17))]
    return cuerda(p, .0058)


def placa(fuente, mat, col):
    """La placa del frente, sin los dos relieves grandes (yelmo y guirnaldas)."""
    fuera = [sz(dx, y) for dx, y in CONTORNO] + [sz(-dx, y) for dx, y in reversed(CONTORNO) if dx]
    dentro = [sz(dx - 14 if dx else 0, y + (14 if y < 640 else -14)) for dx, y in CONTORNO]
    dentro += [(-s, z) for s, z in reversed(dentro) if s]
    m, y0, y1 = CAMPO
    piezas = [lamina(fuera, None, -.004, .013), lamina(dentro, rect(m + 34, y0 - 32, y1 + 30), .011, .024, .004), lamina(rect(m + 24, y0 - 22, y1 + 20), rect(m, y0, y1), .011, .019, .003)]
    for texto, ancho, a, b in PLACA:
        bm = letras(texto, ancho * PX * ANGOSTA, (b - a) * PX, fuente, .012)
        for v in bm.verts:
            v.co = (v.co.x, sz(0, (a + b) / 2)[1] + v.co.y, v.co.z + .0115)
        piezas.append(bm)
    for lado in (-1, 1):
        piezas += [bola(lado * 306, 374, .028, .0165, .9), bola(lado * 312, 888, .028, .0165, .9), voluta(lado * 336, 486, .022, lado), voluta(lado * 336, 818, .015, lado)]
        # el colgante de frutas del costado: solo se ve de perfil en la foto, su forma es aproximada
        piezas += [bola(lado * (338 + 9 * math.sin(2.1 * i)), 530 + 15 * i, .013 + .006 * math.cos(1.7 * i), .0125 - .0007 * i) for i in range(9)]
        piezas.append(cuerda([(*sz(lado * x, y), d) for x, y, d in ((312, 895, .022), (296, 945, .016), (262, 985, .014), (215, 1008, .016))], .0075))
    bm = junta(piezas)
    for v in bm.verts:
        v.co = doblar(*v.co)
    return malla('placa', bm, mat, col, 40)


def construir(ruta_fuente):
    col = coleccion('Pedestal')
    fuente = bpy.data.fonts.load(ruta_fuente, check_existing=True)
    dorado, bronce = material('dorado', (.62, .42, .13), .85, .35), material('bronce', (.045, .04, .032), .9, .42)
    costado('letras oeste', OESTE, -1, fuente, dorado, col)
    costado('letras este', ESTE, 1, fuente, dorado, col)
    placa(fuente, bronce, col)
