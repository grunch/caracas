"""El pedestal en Blender: el dado de granito con sus molduras, el plinto de bronce y las dos gradas."""
import bpy
import medidas as md


def objeto(nombre, vertices, caras, material=None, coleccion=None, suave=35):
    """Un objeto de malla nuevo (si ya existía uno con ese nombre, lo reemplaza)."""
    viejo = bpy.data.objects.get(nombre)
    if viejo:
        bpy.data.meshes.remove(viejo.data) if viejo.type == 'MESH' else bpy.data.objects.remove(viejo)
    malla = bpy.data.meshes.new(nombre)
    malla.from_pydata(vertices, [], caras)
    malla.update()
    ob = bpy.data.objects.new(nombre, malla)
    (coleccion or bpy.context.scene.collection).objects.link(ob)
    if material:
        malla.materials.append(material)
    if suave:
        malla.set_sharp_from_angle(angle=suave * 3.14159265 / 180)
        for p in malla.polygons:
            p.use_smooth = True
    return ob


def coleccion(nombre):
    c = bpy.data.collections.get(nombre)
    if not c:
        c = bpy.data.collections.new(nombre)
        bpy.context.scene.collection.children.link(c)
    return c


def material(nombre, color, metal=0.0, rugoso=0.5):
    m = bpy.data.materials.get(nombre) or bpy.data.materials.new(nombre)
    m.use_nodes = True
    m.diffuse_color, m.metallic, m.roughness = (*color, 1), metal, rugoso
    p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value, p.inputs['Roughness'].default_value = metal, rugoso
    return m


def construir():
    c = coleccion('Pedestal')
    negro, claro = material('granito negro', (0.018, 0.02, 0.022), 0, 0.18), material('granito claro', (0.42, 0.40, 0.37), 0, 0.75)
    bronce = material('bronce', (0.045, 0.04, 0.032), 0.9, 0.42)
    perfil = md.BASA + md.CORNISA
    v, f = md.tornear(md.DADO, perfil)
    objeto('dado', v, f, negro, c)
    v, f = md.tapa(md.DADO, md.CORNISA[-1][0], md.CORONA)
    objeto('corona', v, f, negro, c)
    v, f = md.tornear(md.PLINTO, [(0, md.CORONA - 0.01), (0, md.PLINTO_ALTO - 0.004), (-0.004, md.PLINTO_ALTO)])
    objeto('plinto', v, f, bronce, c)
    v, f = md.tapa(md.PLINTO, -0.004, md.PLINTO_ALTO)
    objeto('plinto alto', v, f, bronce, c)
    objeto('grada alta', *md.grada(md.GRADAS[0]), claro, c)
    objeto('grada baja', *md.grada(md.GRADAS[1], md.GRADAS[0]['pie']), claro, c)
