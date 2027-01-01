"""Las versiones livianas del monumento. Corre dentro de Blender:

  blender -b --python tools/estatua/aligerar.py -- <carpeta de trabajo> <estatua.npz> [cerca] [media] [lejos]
  blender -b --python tools/estatua/aligerar.py -- <carpeta de trabajo> pedestal [cerca] [media]

La carpeta trae la forma de la estatua, los dos relieves de la placa y la letra; deja en <carpeta>/web las mallas de cada
nivel (.npz) y el relieve fino horneado (normales en el marco del objeto, .png). tools/estatua/empacar.py hace los archivos del sitio.
Con «pedestal» solo rehace el pedestal y sus piezas: la estatua que ya está en <carpeta>/web se queda como está y solo da sombra.
"""
import math
import os
import sys
import time

import bmesh
import bpy
import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import escudo  # noqa: E402
import medidas as md  # noqa: E402
import pedestal  # noqa: E402
import placa  # noqa: E402

LADO_NORMALES = 1536
# El escudo de atrás son nueve piezas: 10000 triángulos de cerca, los mismos de cuando era una sola, y 1400 de media, sin las letras
CERCA = {'Estatua': 40000, 'yelmo': 5500, 'guirnalda': 4500, 'placa': 9000, 'letras este': 6500, 'letras oeste': 2900, 'dado': 5000,
         'escudo': 1130, 'mieses': 1050, 'trofeos': 1050, 'caballo': 1000, 'ramas': 1500, 'cuernos': 650, 'frutos': 1000, 'cinta': 520, 'letras atrás': 2100}
MEDIA = {'Estatua': 9000, 'yelmo': 700, 'guirnalda': 500, 'placa': 900, 'dado': 1500,
         'escudo': 260, 'mieses': 130, 'trofeos': 130, 'caballo': 180, 'ramas': 300, 'cuernos': 120, 'frutos': 130, 'cinta': 150}
REDONDAS = ('Estatua', 'frutos', 'caballo', 'mieses', 'trofeos')   # sin cantos vivos
# Lo que va posado sobre otra pieza no le quita cielo: sus vértices son pocos y la mancha se correría por toda la cara
ENCIMA = {'escudo': ('mieses', 'trofeos', 'caballo'), 'cinta': ('letras atrás',)}
LEJOS = {'Estatua': 1400}
MATERIALES = {'Bronce': 0, 'bronce': 0, 'granito negro': 1, 'granito claro': 2, 'dorado': 3}
INICIO = time.time()


def aviso(*texto):
    print(f'[{time.time() - INICIO:6.1f} s]', *texto, flush=True)


def malla_densa(nombre, ruta):
    d = np.load(ruta)
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(d['v'].astype(float), [], d['c'])
    me.shade_smooth()
    me.materials.append(pedestal.material('Bronce', (.045, .04, .032), .9, .42))
    ob = bpy.data.objects.new(nombre, me)
    pedestal.coleccion('Pedestal').objects.link(ob)
    return ob


def solo(ob):
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob


def reducir(ob, triangulos, nombre, agudo=None):
    """Una copia con a lo sumo esos triángulos."""
    me = ob.data.copy()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-6)
    cuantos = len(bm.faces)
    bm.to_mesh(me)
    bm.free()
    copia = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(copia)
    solo(copia)
    if cuantos > triangulos:
        m = copia.modifiers.new('reducir', 'DECIMATE')
        m.ratio, m.use_collapse_triangulate = triangulos / cuantos, True
        bpy.ops.object.modifier_apply(modifier=m.name)
    copia.data.shade_smooth()
    if agudo:
        copia.data.set_sharp_from_angle(angle=math.radians(agudo))
    aviso(nombre, cuantos, '→', len(copia.data.polygons))
    return copia


def en_limpio(ob, lado):
    """Una copia rehecha en cubos de ese lado: sin huecos ni pliegues por dentro, para reducirla mucho sin perder una pata."""
    copia = bpy.data.objects.new(ob.name, ob.data.copy())
    bpy.context.scene.collection.objects.link(copia)
    solo(copia)
    m = copia.modifiers.new('cubos', 'REMESH')
    m.mode, m.voxel_size, m.adaptivity = 'VOXEL', lado, 0
    bpy.ops.object.modifier_apply(modifier=m.name)
    aviso('en limpio', lado, len(copia.data.polygons))
    return copia


def hornear_normales(denso, liviano, ruta):
    """El relieve de la malla densa, como normales en el marco del objeto sobre la liviana."""
    solo(liviano)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.0016, area_weight=.6)
    bpy.ops.object.mode_set(mode='OBJECT')
    im = bpy.data.images.new('normales', LADO_NORMALES, LADO_NORMALES, alpha=False)
    im.colorspace_settings.name = 'Non-Color'
    mat = bpy.data.materials.new('horno')
    mat.use_nodes = True
    n = mat.node_tree.nodes.new('ShaderNodeTexImage')
    n.image = im
    mat.node_tree.nodes.active = n
    liviano.data.materials.clear()
    liviano.data.materials.append(mat)
    s = bpy.context.scene
    s.render.engine, s.cycles.samples, s.cycles.device = 'CYCLES', 4, 'CPU'
    denso.select_set(True)
    bpy.context.view_layer.objects.active = liviano
    bpy.ops.object.bake(type='NORMAL', normal_space='OBJECT', use_selected_to_active=True, cage_extrusion=.012, max_ray_distance=.03, margin=6)
    im.filepath_raw, im.file_format = ruta, 'PNG'
    im.save()
    aviso('normales horneadas')


def sombra_de_contacto(objetos, nombre):
    """Cuánto cielo ve cada vértice (0…1), con todo el monumento puesto, salvo lo que esa pieza lleva encima."""
    s = bpy.context.scene
    s.render.engine, s.cycles.samples, s.cycles.device = 'CYCLES', 48, 'CPU'
    s.world = s.world or bpy.data.worlds.new('cielo')
    s.world.light_settings.distance = .45
    s.render.bake.target = 'VERTEX_COLORS'
    for o in objetos:
        for a in list(o.data.color_attributes):
            o.data.color_attributes.remove(a)
        o.data.color_attributes.new('cielo', 'FLOAT_COLOR', 'POINT')
        o.data.color_attributes.active_color_index = 0
        quitadas = [q for q in objetos if q.name in [f'{nombre} {n}' for n in ENCIMA.get(o.name.removeprefix(f'{nombre} '), ())]]
        for q in quitadas:
            q.hide_render = True
        solo(o)
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        for q in quitadas:
            q.hide_render = False
    aviso('cielo por vértice')


def sacar(o):
    """La malla en arreglos, con un vértice por cada posición, normal y punto de la textura distintos."""
    me = o.data
    me.calc_loop_triangles()
    nl, nt = len(me.loops), len(me.loop_triangles)
    vl, tl = np.empty(nl, np.int32), np.empty(nt * 3, np.int32)
    me.loops.foreach_get('vertex_index', vl)
    me.loop_triangles.foreach_get('loops', tl)
    pos, nor, ao = np.empty(len(me.vertices) * 3, np.float32), np.empty(nl * 3, np.float32), np.ones(len(me.vertices) * 4, np.float32)
    me.vertices.foreach_get('co', pos)
    me.corner_normals.foreach_get('vector', nor)
    if 'cielo' in me.color_attributes:
        me.color_attributes['cielo'].data.foreach_get('color', ao)
    uv = np.zeros(nl * 2, np.float32)
    if me.uv_layers and o.get('con_uv'):
        me.uv_layers.active.data.foreach_get('uv', uv)
    nor, uv = nor.reshape(-1, 3), uv.reshape(-1, 2)
    clave = np.column_stack([vl, np.round(uv * 16384).astype(np.int64), np.round(nor * (0 if o.get('con_uv') else 40)).astype(np.int64)])
    _, primero, vuelta = np.unique(clave, axis=0, return_index=True, return_inverse=True)
    return dict(pos=pos.reshape(-1, 3)[vl[primero]], nor=nor[primero], uv=uv[primero], cielo=ao.reshape(-1, 4)[vl[primero], 0], ind=vuelta.reshape(-1)[tl].reshape(-1, 3), mat=np.full(len(primero), o['mat'], np.uint8))


def junta(partes):
    base, q = 0, {k: [] for k in ('pos', 'nor', 'uv', 'cielo', 'ind', 'mat')}
    for p in partes:
        for k in q:
            q[k].append(p[k] + base if k == 'ind' else p[k])
        base += len(p['pos'])
    return {k: np.concatenate(v) for k, v in q.items()}


def estatua_hecha(nombre, carpeta):
    """La estatua ya reducida de ese nivel, para que dé sombra cuando solo se rehace el pedestal."""
    d = np.load(os.path.join(carpeta, f'{nombre}-estatua.npz'))
    me = bpy.data.meshes.new(f'{nombre} hecha')
    me.from_pydata(d['pos'].astype(float), [], d['ind'])
    ob = bpy.data.objects.new(me.name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def nivel(densos, topes, nombre, carpeta, normales=False):
    """Un nivel de detalle: la estatua por un lado y el pedestal con sus piezas por el otro. Sin la estatua densa, solo el pedestal."""
    livianos, entera = [], any(o.name == 'Estatua' for o in densos)
    hecha = None if entera else estatua_hecha(nombre, carpeta)
    for o in densos:
        if o.name not in topes and (nombre == 'media' and o.name.startswith('letras')):
            continue   # a media distancia las letras de los costados no se leen
        c = reducir(o, topes.get(o.name, 10 ** 9), f'{nombre} {o.name}', None if o.name in REDONDAS else 38)
        c['mat'], c['con_uv'] = MATERIALES[o.data.materials[0].name], False
        livianos.append(c)
        if o.name == 'Estatua' and normales:
            hornear_normales(o, c, os.path.join(carpeta, 'normales.png'))
            c['con_uv'] = True
    for o in densos:
        o.hide_render = True
    sombra_de_contacto(livianos, nombre)
    for o in densos:
        o.hide_render = False
    if entera:
        np.savez(os.path.join(carpeta, f'{nombre}-estatua.npz'), **sacar(livianos[0]))
    partes = {o.name: sacar(o) for o in livianos[entera:]}
    aviso('vértices:', ', '.join(f"{k.removeprefix(nombre + ' ')} {len(v['pos'])}" for k, v in partes.items()))
    np.savez(os.path.join(carpeta, f'{nombre}-pedestal.npz'), **junta(list(partes.values())))
    for o in (*livianos, *([] if entera else [hecha])):
        o.hide_render = True
    aviso(nombre, 'listo')


def principal(carpeta, estatua, *niveles):
    niveles = niveles or ('cerca', 'media', 'lejos')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    web = os.path.join(carpeta, 'web')
    os.makedirs(web, exist_ok=True)
    if estatua == 'pedestal':   # antes de empezar: si fallara a la mitad quedarían un nivel nuevo y otro viejo
        faltan = [n for n in niveles if n != 'lejos' and not os.path.exists(os.path.join(web, f'{n}-estatua.npz'))]
        if faltan:
            raise FileNotFoundError(f"falta la estatua ya reducida de {' y '.join(faltan)} en {web}: córrelo antes con el .npz de la estatua")
    pedestal.construir()
    letra = os.path.join(carpeta, 'RobotoSlab-Bold.ttf')
    placa.construir(letra)
    escudo.construir(bpy.data.fonts.load(letra, check_existing=True))
    escudo.construir_frente(os.path.join(carpeta, 'yelmo-relieve.npz'), os.path.join(carpeta, 'guirnalda-relieve.npz'))
    piezas = [o for o in bpy.data.objects if o.type == 'MESH']
    densa = None if estatua == 'pedestal' else malla_densa('Estatua', os.path.join(carpeta, estatua))
    aviso('escena', len(piezas), 'piezas')
    if 'cerca' in niveles:
        nivel([densa, *piezas] if densa else piezas, CERCA, 'cerca', web, normales=bool(densa))
    if 'media' in niveles:
        nivel([densa, *piezas] if densa else piezas, MEDIA, 'media', web)
    if 'lejos' not in niveles or not densa:
        return
    lejos = reducir(en_limpio(densa, .012), LEJOS['Estatua'], 'lejos Estatua')
    lejos['mat'], lejos['con_uv'] = 0, False
    np.savez(os.path.join(web, 'lejos-estatua.npz'), **sacar(lejos))
    aviso('todo listo')


if __name__ == '__main__':
    principal(*sys.argv[sys.argv.index('--') + 1:])
