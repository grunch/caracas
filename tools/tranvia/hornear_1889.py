"""Arma el tranvía de caballos de 1889 en Blender, hornea la luz y escribe los archivos del sitio.

  blender -b --factory-startup --python tools/tranvia/hornear_1889.py -- --fuente <LiberationSerif-Bold.ttf> [--blend <copia.blend>]

Deja en src/tranvias-mov/modelo/ `caballos-cerca.pak`, `caballos-media.pak` y `datos-1889.js`. Las mallas del coche son
como las del eléctrico (hornear.py). El «Tiro» (los dos caballos, su arnés, la lanza y las riendas) lleva además a qué dos
huesos sigue cada vértice, y la tabla «Huesos» trae el ciclo del paso, cuadro por cuadro.
"""
import argparse
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix
from mathutils.bvhtree import BVHTree

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import arnes  # noqa: E402
import caballo  # noqa: E402
import coche_1889  # noqa: E402
import empacar  # noqa: E402
import gente_1889  # noqa: E402
import hornear  # noqa: E402
import medidas_1889 as md  # noqa: E402
import paso  # noqa: E402
from taller import Taller  # noqa: E402

PELAJES = ('tordo', 'zaino')    # el de la izquierda y el de la derecha
PIEL_QUEDA = {'cerca': .125, 'media': .017}     # qué parte de los triángulos del cuerpo queda


def caballos(t):
    """Los dos caballos en el marco del tiro; cada pieza recuerda de cuál es."""
    malla = caballo.cuerpo()
    for k, (tipo, lado) in enumerate(zip(PELAJES, (1, -1))):
        desde = len(t.piezas)
        arbol = caballo.armar(t, tipo, malla)
        arnes.arnes(t, arbol, -lado)
        for ob in t.piezas[desde:]:
            ob['caballo'] = k
            ob.matrix_world = Matrix.Translation((md.CABALLO_X, lado * md.CABALLO_Y, 0)) @ ob.matrix_world


def armar(fuente):
    """Todo el tranvía: { grupo: taller }."""
    g = {n: Taller(n) for n in ('Coche', 'Respaldos', 'Gente', 'Tiro')}
    coche_1889.armar(g['Coche'], g['Respaldos'])
    gente_1889.armar(g['Gente'])
    caballos(g['Tiro'])
    arnes.lanza(g['Tiro'], md.GANCHO, md.CABALLO_X, md.CABALLO_Y)
    arnes.riendas(g['Tiro'], [(x - md.ENTRE_CENTROS, y, z) for x, y, z in md.MANOS], md.CABALLO_X, md.CABALLO_Y)
    for clave, nombre in md.LETREROS.items():
        g[f'N{clave}'] = Taller(f'N{clave}')
        coche_1889.letrero(g[f'N{clave}'], nombre, fuente)
    for t in g.values():
        for ob in t.piezas:
            ob.data.shade_smooth()
    return g


def quedarse(ob, nivel):
    """La reducción de la piel, que tiene muchos más triángulos que cualquier otra pieza."""
    for m in [m for m in ob.modifiers if m.name.startswith('reducir')]:
        ob.modifiers.remove(m)
    ob.modifiers.new('reducir', 'DECIMATE').ratio = PIEL_QUEDA[nivel]


def con_huesos(ob, m):
    """Agrega a las esquinas de una pieza del tiro sus dos huesos, el peso del segundo y la fase de su caballo."""
    if 'sigue' not in ob:
        return np.hstack([m, np.zeros((len(m), 4))])
    k = ob['caballo']
    propio = m[:, :3] - (md.CABALLO_X, (1, -1)[k] * md.CABALLO_Y, 0)
    return np.hstack([m, paso.pesos(ob['sigue'], propio), np.full((len(m), 1), md.FASES[k])])


def juntar(nivel, g):
    """{ malla: esquinas }, con los modificadores de ese nivel puestos."""
    grupos = {'Coche': [(g['Coche'], 'coche')], 'Frente': [(g['Respaldos'], 'coche'), (g['Gente'], 'gente')]}
    if nivel == 'cerca':
        grupos |= {n: [(t, 'coche')] for n, t in g.items() if n.startswith('N')}
    partes = hornear.juntar(nivel, grupos)
    quedan = [ob for ob in g['Tiro'].piezas if hornear.preparar(ob, nivel, 'tiro')]
    for ob in quedan:
        if hornear.PELAJE in ob.data.color_attributes:
            quedarse(ob, nivel)
    grafo = bpy.context.evaluated_depsgraph_get()
    partes['Tiro'] = np.vstack([con_huesos(ob, m) for ob, m in ((ob, hornear.malla_de(ob, grafo)) for ob in quedan) if len(m)])
    return partes


def arbol_de(*mallas):
    p = np.vstack(mallas)[:, :3]
    return BVHTree.FromPolygons(p.tolist(), np.arange(len(p)).reshape(-1, 3).tolist())


def escribir(g, aviso=print):
    arboles = None
    for nivel in ('cerca', 'media'):
        partes = juntar(nivel, g)
        if arboles is None:     # la sombra se hornea contra lo detallado, en los dos niveles
            coche = arbol_de(partes['Coche'], partes['Frente'])
            arboles = {'Coche': coche, 'Frente': coche, 'Tiro': arbol_de(partes['Tiro'])}
        hechas, extra = {}, {}
        for nombre, m in partes.items():
            u, ind = hornear.soldar(m)
            ve = np.ones(len(u)) if nombre.startswith('N') else hornear.cielo(u, arboles[nombre])
            hechas[nombre] = (u, ve, ind)
            aviso(nivel, nombre, len(u), 'vértices', len(ind), 'triángulos')
        h = hechas['Tiro'][0][:, 11:15] * (1, 1, 255, 256)
        extra['TiroHue'] = (np.round(h).astype(np.uint8), 4)
        extra['Huesos'] = (np.round(paso.tabla().reshape(-1, 3) * empacar.UNIDAD_HUESO).astype('<i2'), 6)
        ruta = hornear.DESTINO / f'caballos-{nivel}.pak'
        ruta.write_bytes(empacar.pak(empacar.cuantizar(hechas) | extra))
        aviso(ruta.name, round(ruta.stat().st_size / 1024), 'KiB')
    (hornear.DESTINO / 'datos-1889.js').write_text(empacar.modulo_datos(empacar.datos_1889(), 'hornear_1889.py'))


def principal():
    args = argparse.ArgumentParser()
    args.add_argument('--fuente', required=True)
    args.add_argument('--blend')
    args = args.parse_args(sys.argv[sys.argv.index('--') + 1:])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    g = armar(bpy.data.fonts.load(args.fuente))
    hornear.aviso('armado')
    escribir(g, hornear.aviso)
    if args.blend:
        bpy.ops.wm.save_as_mainfile(filepath=args.blend)


if __name__ == '__main__':
    principal()
