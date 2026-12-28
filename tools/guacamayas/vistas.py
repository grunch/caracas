"""Vistas del modelo en Blender (Cycles), para compararlo con las fotos de referencia. No participa en lo que usa el sitio.

    .venv/bin/python tools/guacamayas/generar.py --blender CARPETA
    blender -b --factory-startup --python tools/guacamayas/vistas.py -- CARPETA/vuelo.npz salida.png lado,cabeza CARPETA/color-ararauna.png CARPETA/detalle.png

Las vistas y las texturas son opcionales; sin texturas, sale en arcilla. Las que empiezan por `posada` son para posada.npz.
Escribe salida-<vista>.png. Usa la GPU por OptiX si la hay; si no, la CPU.
"""
import sys

import bpy
import numpy as np
from mathutils import Vector

VISTAS = {  # desde dónde se mira (ave: +x izquierda, +y arriba, +z el pico), a qué punto y cuántos metros entran a lo ancho
    'lado': ((1, 0.05, 0), (0, -0.02, -0.25), 1.0),
    'arriba': ((0, 1, 0.001), (0, 0, -0.24), 1.15),
    'abajo': ((0, -1, 0.001), (0, 0, -0.24), 1.15),
    'frente': ((0.0, 0.1, 1), (0, 0, 0), 1.12),
    'tres': ((0.8, 0.55, 0.9), (0, 0, -0.15), 1.05),
    'atras': ((0.7, 0.6, -0.9), (0, 0, -0.2), 1.1),
    'cabeza': ((1, 0.08, 0.25), (0, 0.0, 0.125), 0.19),
    'cabeza3': ((0.75, 0.25, 0.9), (0, 0.0, 0.125), 0.19),
    'ala': ((0.35, 1, 0.1), (0.28, 0, -0.06), 0.6),
    'mano_abajo': ((0.2, -1, 0.25), (0.23, 0, 0.04), 0.22),
    'posada': ((1, 0.12, 0.35), (0, -0.05, -0.07), 0.85),
    'posada_cabeza': ((1, 0.12, 0.55), (0, 0.17, 0.055), 0.26),
    'posada_ala': ((1, 0.25, -0.35), (0, 0.0, -0.09), 0.48),
    'posada_frente': ((0.25, 0.1, 1), (0, -0.05, 0), 0.85),
    'posada_atras': ((0.7, 0.35, -0.9), (0, -0.05, -0.05), 0.85),
}


def a_blender(v):
    """Del marco del ave (y arriba) al de Blender (z arriba)."""
    v = np.asarray(v, float)
    return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1)


def material(color, detalle):
    m = bpy.data.materials.new('ave')
    m.use_nodes = True
    n, e = m.node_tree.nodes, m.node_tree.links
    piel = n['Principled BSDF']
    piel.inputs['Roughness'].default_value = 0.55
    piel.inputs['Specular IOR Level'].default_value = 0.25
    if not color:
        piel.inputs['Base Color'].default_value = (0.55, 0.5, 0.45, 1)
        return m
    img = n.new('ShaderNodeTexImage')
    img.image = bpy.data.images.load(color)
    salida = img.outputs['Color']
    if detalle:
        det = n.new('ShaderNodeTexImage')
        det.image = bpy.data.images.load(detalle)
        det.image.colorspace_settings.name = 'Non-Color'
        por = n.new('ShaderNodeMix')
        por.data_type, por.blend_type = 'RGBA', 'MULTIPLY'
        por.inputs['Factor'].default_value = 1.0
        doble = n.new('ShaderNodeVectorMath')
        doble.operation = 'SCALE'
        doble.inputs['Scale'].default_value = 1.35
        e.new(det.outputs['Color'], doble.inputs[0])
        e.new(salida, por.inputs['A'])
        e.new(doble.outputs[0], por.inputs['B'])
        salida = por.outputs['Result']
    e.new(salida, piel.inputs['Base Color'])
    return m


def cargar(ruta, color, detalle):
    d = np.load(ruta)
    caras = d['caras']
    pos, uv = d['pos'], d['uv'].copy()
    malla = bpy.data.meshes.new('ave')
    malla.from_pydata(a_blender(pos).tolist(), [], caras.tolist())
    capa = malla.uv_layers.new(name='uv')
    bucle = caras.ravel()
    uvb = uv[bucle].copy()
    uvb[:, 1] = 1 - uvb[:, 1]
    capa.data.foreach_set('uv', uvb.ravel().astype(np.float32))
    malla.polygons.foreach_set('use_smooth', np.ones(len(caras), bool))
    malla.normals_split_custom_set_from_vertices(a_blender(d['nor']).tolist())
    malla.materials.append(material(color, detalle))
    obj = bpy.data.objects.new('ave', malla)
    bpy.context.scene.collection.objects.link(obj)
    if color:
        # el envés de las plumas: la misma lámina, apenas por debajo, con la tira del envés
        env = caras[(d['mat'][caras] == 1).all(1)][:, ::-1]
        uv2 = uv.copy()
        uv2[:, 1] += float(d['enves'])
        m2 = bpy.data.meshes.new('enves')
        m2.from_pydata(a_blender(pos - d['nor'] * 2.5e-4).tolist(), [], env.tolist())
        c2 = m2.uv_layers.new(name='uv')
        u2 = uv2[env.ravel()].copy()
        u2[:, 1] = 1 - u2[:, 1]
        c2.data.foreach_set('uv', u2.ravel().astype(np.float32))
        m2.polygons.foreach_set('use_smooth', np.ones(len(env), bool))
        m2.materials.append(malla.materials[0])
        bpy.context.scene.collection.objects.link(bpy.data.objects.new('enves', m2))


def encender_gpu():
    """Prende las GPU que dibujan por OptiX. Devuelve si hay alguna: sin ella, dibuja la CPU, más despacio."""
    p = bpy.context.preferences.addons['cycles'].preferences
    try:
        p.compute_device_type = 'OPTIX'
    except TypeError:  # este Blender no trae OptiX (en Mac, por ejemplo)
        return False
    p.get_devices()
    for disp in p.devices:
        disp.use = disp.type == 'OPTIX'
    return any(disp.use for disp in p.devices)


def escena():
    s = bpy.context.scene
    for o in list(s.collection.all_objects):
        bpy.data.objects.remove(o)
    s.render.engine = 'CYCLES'
    s.cycles.device = 'GPU' if encender_gpu() else 'CPU'
    s.cycles.samples = 48
    s.cycles.use_denoising = True
    s.view_settings.view_transform = 'Standard'
    s.world = bpy.data.worlds.new('cielo')
    s.world.use_nodes = True
    fondo = s.world.node_tree.nodes['Background']
    fondo.inputs[0].default_value = (0.55, 0.66, 0.78, 1)
    fondo.inputs[1].default_value = 0.75
    sol = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN'))
    sol.data.energy, sol.data.angle = 3.2, 0.02
    sol.rotation_euler = Vector((0.45, 0.55, -0.75)).to_track_quat('-Z', 'Y').to_euler()
    s.collection.objects.link(sol)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    s.collection.objects.link(cam)
    s.camera = cam
    return s, cam


def principal():
    args = sys.argv[sys.argv.index('--') + 1:]
    ruta, salida = args[0], args[1]
    vistas = (args[2] if len(args) > 2 else 'lado,arriba,frente,tres').split(',')
    color = args[3] if len(args) > 3 else None
    detalle = args[4] if len(args) > 4 else None
    s, cam = escena()
    cargar(ruta, color, detalle)
    s.render.resolution_x, s.render.resolution_y = 900, 640
    for v in vistas:
        desde, a, ancho = VISTAS[v]
        dirv = Vector(a_blender(desde).tolist()).normalized()
        blanco = Vector(a_blender(a).tolist())
        cam.data.lens, cam.data.sensor_width = 85, 36
        dist = ancho * cam.data.lens / cam.data.sensor_width
        cam.data.clip_start = 0.01
        cam.location = blanco + dirv * dist
        cam.rotation_euler = (-dirv).to_track_quat('-Z', 'Y').to_euler()
        s.render.filepath = salida.replace('.png', f'-{v}.png')
        bpy.ops.render.render(write_still=True)


principal()
