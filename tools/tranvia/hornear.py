"""Arma el tranvía en Blender, hornea la luz y escribe los archivos del sitio.

  blender -b --factory-startup --python tools/tranvia/hornear.py -- --fuente <LiberationSerif-Bold.ttf> [--blend <copia.blend>]

Deja en src/tranvias-mov/modelo/ `cerca.pak` y `media.pak` (las mallas de cada distancia) y `datos.js` (las medidas y los
puestos libres que usa el visor). Cada malla lleva por vértice su posición, cuánto cielo ve, a qué eje gira, su normal, su
brillo y su color. El coche va en dos partes: «Coche», que es igual por los dos extremos, y «Frente» (la pértiga, los
respaldos y la gente), que se invierte al cambiar el sentido de la marcha. Los números van aparte, uno por coche.
"""
import argparse
import math
import sys
import time
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import coche  # noqa: E402
import empacar  # noqa: E402
import gente  # noqa: E402
import medidas as md  # noqa: E402
from taller import Taller  # noqa: E402

DESTINO = Path(__file__).resolve().parents[2] / 'src' / 'tranvias-mov' / 'modelo'
TRIANGULOS = {'cerca': {'gente': .42}, 'media': {'gente': .05, 'coche': .22, 'tiro': .25}}   # qué parte de los triángulos queda
MINIMO_A_REDUCIR = {'cerca': 60, 'media': 20}   # caras: una tabla no se reduce
CHICO_MEDIA = {'coche': .16, 'gente': .05, 'tiro': .12}    # m: lo más menudo no se dibuja a media distancia
PELAJE = 'pelaje'       # el atributo de color de las piezas pintadas punto por punto (caballo.py)
RAYOS, ALCANCE = 40, 2.6
INICIO = time.time()


def aviso(*texto):
    print(f'[{time.time() - INICIO:5.1f} s]', *texto, flush=True)


def preparar(ob, nivel, grupo):
    """Deja puestos los modificadores de ese nivel; False si a esa distancia la pieza no se dibuja."""
    for m in list(ob.modifiers):
        if m.name.startswith('reducir'):
            ob.modifiers.remove(m)
        else:
            m.show_viewport = nivel == 'cerca'
    if nivel == 'media':
        caja = np.array([v.co[:] for v in ob.data.vertices])
        lado = np.sort(caja.max(0) - caja.min(0))
        if lado[2] < CHICO_MEDIA[grupo] or (grupo == 'coche' and lado[1] < .03):
            return False
    razon = TRIANGULOS[nivel].get(grupo, 1)
    if razon < 1 and len(ob.data.polygons) > MINIMO_A_REDUCIR[nivel]:
        ob.modifiers.new('reducir', 'DECIMATE').ratio = razon
    return True


def malla_de(ob, grafo):
    """La pieza ya modificada, como arreglos por esquina de triángulo."""
    lista = ob.evaluated_get(grafo)
    ev = lista.to_mesh()
    ev.set_sharp_from_angle(angle=math.radians(ob['liso']))
    ev.calc_loop_triangles()
    n = len(ev.loop_triangles)
    giro = np.array(ob.matrix_world)
    vert, loop = np.zeros(n * 3, int), np.zeros(n * 3, int)
    ev.loop_triangles.foreach_get('vertices', vert)
    ev.loop_triangles.foreach_get('loops', loop)
    co, nor = np.zeros(len(ev.vertices) * 3), np.zeros(len(ev.loops) * 3)
    ev.vertices.foreach_get('co', co)
    ev.corner_normals.foreach_get('vector', nor)
    pos = co.reshape(-1, 3)[vert] @ giro[:3, :3].T + giro[:3, 3]
    nor = nor.reshape(-1, 3)[loop] @ giro[:3, :3].T
    nor /= np.maximum(np.linalg.norm(nor, axis=1, keepdims=True), 1e-9)
    uno = np.ones((len(pos), 1))
    color = uno * np.array(ob['color'])[None, :]
    if PELAJE in ev.color_attributes:   # un color por punto en lugar de uno por pieza
        c = np.zeros(len(ev.vertices) * 4)
        ev.color_attributes[PELAJE].data.foreach_get('color', c)
        color = c.reshape(-1, 4)[vert][:, :3]
    lista.to_mesh_clear()
    return np.hstack([pos, nor, color, uno * ob['brillo'], uno * ob['parte']])


def juntar(nivel, grupos):
    """{ nombre: [(taller, grupo)] } → { nombre: esquinas }. La escena se evalúa una sola vez."""
    puestas = {nombre: [ob for t, g in lista for ob in t.piezas if preparar(ob, nivel, g)] for nombre, lista in grupos.items()}
    grafo = bpy.context.evaluated_depsgraph_get()
    return {nombre: np.vstack([m for m in (malla_de(ob, grafo) for ob in obs) if len(m)]) for nombre, obs in puestas.items()}


def soldar(m):
    """Un vértice por cada combinación distinta; saca los triángulos sin área."""
    clave = np.column_stack([np.round(m[:, :3] * 4000), np.round(m[:, 3:6] * 90), np.round(m[:, 6:10] * 255), m[:, 10]]).astype(np.int32)
    _, primera, vuelta = np.unique(clave, axis=0, return_index=True, return_inverse=True)
    orden = np.argsort(primera)   # en el orden en que aparecen: comprime mejor
    lugar = np.empty(len(orden), int)
    lugar[orden] = np.arange(len(orden))
    ind = lugar[vuelta.reshape(-1)].reshape(-1, 3)
    u = m[primera[orden]]
    a, b, c = (u[ind[:, k], :3] for k in range(3))
    return u, ind[np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-9]


def cielo(u, arbol):
    """Cuánto cielo ve cada vértice: rayos repartidos en su media esfera, con más peso hacia la normal."""
    oro = math.pi * (3 - math.sqrt(5))
    rayos = []
    for i in range(RAYOS):
        z = math.sqrt((i + .5) / RAYOS)   # coseno
        r = math.sqrt(1 - z * z)
        rayos.append((r * math.cos(oro * i), r * math.sin(oro * i), z))
    memoria, salida = {}, np.zeros(len(u))
    for k, (x, y, z, nx, ny, nz) in enumerate(u[:, :6].tolist()):
        clave = (round(x, 3), round(y, 3), round(z, 3), round(nx, 1), round(ny, 1), round(nz, 1))
        if clave not in memoria:
            n = Vector((nx, ny, nz))
            a = n.orthogonal().normalized()
            b = n.cross(a)
            o = Vector((x, y, z)) + n * .006
            libre = 0
            for p, q, w in rayos:
                d = a * p + b * q + n * w
                golpe = arbol.ray_cast(o, d, ALCANCE)
                libre += 1 if golpe[0] is None else min(1, golpe[3] / ALCANCE) ** 1.5
            memoria[clave] = libre / RAYOS
        salida[k] = memoria[clave]
    return salida


def principal():
    args = argparse.ArgumentParser()
    args.add_argument('--fuente', required=True)
    args.add_argument('--blend')
    args = args.parse_args(sys.argv[sys.argv.index('--') + 1:])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    fuente = bpy.data.fonts.load(args.fuente)
    fijo, gira, pasaje = Taller('Coche'), Taller('Se invierte'), Taller('Gente')
    coche.armar(fijo, gira, fuente)
    gente.armar(pasaje)
    numeros = {}
    for n in md.NUMEROS:
        numeros[n] = Taller(f'N.º {n}')
        coche.numeros(numeros[n], n, fuente)
    for t in (fijo, gira, pasaje, *numeros.values()):
        for ob in t.piezas:
            ob.data.shade_smooth()
    aviso('armado')
    DESTINO.mkdir(exist_ok=True)
    for nivel in ('cerca', 'media'):
        grupos = {'Coche': [(fijo, 'coche')], 'Frente': [(gira, 'coche'), (pasaje, 'gente')]}
        if nivel == 'cerca':
            grupos |= {f'N{n}': [(t, 'coche')] for n, t in numeros.items()}
        partes = juntar(nivel, grupos)
        aviso(nivel, 'evaluado')
        if nivel == 'cerca':   # la sombra se hornea contra lo detallado, en los dos niveles
            tope = np.vstack([partes['Coche'], partes['Frente']])[:, :3]
            arbol = BVHTree.FromPolygons(tope.tolist(), np.arange(len(tope)).reshape(-1, 3).tolist())
        hechas = {}
        for nombre, m in partes.items():
            u, ind = soldar(m)
            ve = np.ones(len(u)) if nombre.startswith('N') else cielo(u, arbol)
            hechas[nombre] = (u, ve, ind)
            aviso(nivel, nombre, len(u), 'vértices', len(ind), 'triángulos')
        ruta = DESTINO / f'{nivel}.pak'
        ruta.write_bytes(empacar.pak(empacar.cuantizar(hechas)))
        aviso(ruta.name, round(ruta.stat().st_size / 1024), 'KiB')
    (DESTINO / 'datos.js').write_text(empacar.modulo_datos())
    if args.blend:
        bpy.ops.wm.save_as_mainfile(filepath=args.blend)


if __name__ == '__main__':
    principal()
