"""Lo que se lleva el sitio: las cuatro mallas en un .pak, el esqueleto en un módulo de JS y las dos texturas."""
import gzip
import json
import struct

import numpy as np

import anatomia as A
import atlas
import posada
import vuelo
from especies import ESPECIES, ORDEN

PASO_POS = 1 / 32000  # metros por unidad: 0,03 mm, hasta ±1,02 m
MALLAS = (('vuelo0', vuelo, 0), ('vuelo1', vuelo, 1), ('posada0', posada, 0), ('posada1', posada, 1))


def cuantizar(j):
    """Los atributos de una malla en enteros: { parte: (arreglo, bytes por registro) }."""
    pos = np.column_stack([j['pos'], j['dobla']]) / PASO_POS
    if np.abs(pos).max() > 32767:
        raise ValueError('una pieza se sale de la caja del ave')
    nor = np.column_stack([np.round(j['nor'] * 127), j['mat']])
    hue = np.column_stack([j['ha'], j['hb'], np.round(j['peso'] * 255), np.zeros(len(j['pos']))])
    return {
        'Pos': (np.round(pos).astype('<i2'), 8), 'Nor': (nor.astype(np.int8), 4),
        'Uv': (np.round(np.clip(j['uv'], 0, 1) * 65535).astype('<u2'), 4), 'Hue': (hue.astype(np.uint8), 4),
        'Ind': (j['caras'].astype('<u2'), 2),
    }


def pak(partes):
    """El contenedor que lee src/pak.js (lo escribe igual tools/pak.mjs): cabecera JSON y los bytes de cada parte,
    primero los bytes 0 de todos sus registros, después los 1… Sin fecha: con las mismas mallas sale el mismo archivo."""
    cabecera, cuerpos = [], []
    for nombre, (datos, registro) in partes.items():
        crudo = np.frombuffer(datos.tobytes(), np.uint8)
        cabecera.append({'nombre': nombre, 'bytes': len(crudo), 'registro': registro})
        cuerpos.append(crudo.reshape(-1, registro).T.tobytes())
    js = json.dumps({'partes': cabecera}, separators=(',', ':')).encode()
    return gzip.compress(struct.pack('<I', len(js)) + js + b''.join(cuerpos), 9, mtime=0)


def empacar_mallas():
    partes = {}
    for nombre, modulo, nivel in MALLAS:
        for parte, dato in cuantizar(modulo.armar(nivel).junta()).items():
            partes[nombre + parte] = dato
    return pak(partes)


def esqueleto():
    """Los huesos del vuelo: nombre, padre, dónde gira cada uno y hacia dónde apunta (grados hacia atrás desde el costado)."""
    hombro, codo, muneca, _ = A.articulaciones()
    padre = {'cabeza': 'cuerpo', 'cola': 'cuerpo', 'pata_i': 'cuerpo', 'pata_d': 'cuerpo'}
    pivote = {'cuerpo': np.zeros(3), 'cabeza': np.array([0, -0.004, 0.076]), 'cola': A.RAIZ_COLA, 'pata_i': np.array([0.020, -0.026, -0.084])}
    rumbo = {}
    for p in vuelo.timoneras():
        n = vuelo.HUESOS[p.hueso]
        padre[n], pivote[n] = 'cola', p.raiz
    padre |= {'humero_i': 'cuerpo', 'antebrazo_i': 'humero_i', 'mano_i': 'antebrazo_i'}
    pivote |= {'humero_i': hombro, 'antebrazo_i': codo, 'mano_i': muneca}
    rumbo |= {'humero_i': -A.RUMBO_HUMERO, 'antebrazo_i': -A.RUMBO_ANTEBRAZO, 'mano_i': -A.RUMBO_MANO}
    grados = np.concatenate([A.RUMBO_PRIMARIAS, A.RUMBO_SECUNDARIAS, A.RUMBO_TERCIARIAS])
    for p, g in zip(vuelo.plumas_de_vuelo(), grados):
        n = vuelo.HUESOS[p.hueso]
        padre[n] = {'p': 'mano_i', 's': 'antebrazo_i', 't': 'humero_i'}[n[0]]
        pivote[n], rumbo[n] = p.raiz, g
    espejo = vuelo.espejo_de_huesos(vuelo.HUESOS)
    filas = []
    for i, n in enumerate(vuelo.HUESOS):
        izq = n if n in pivote else vuelo.HUESOS[int(np.flatnonzero(espejo == i)[0])]
        del_otro = n not in pivote
        p = pivote[izq] * ([-1, 1, 1] if del_otro else [1, 1, 1])
        jefe = padre.get(izq)
        if del_otro and jefe and jefe.endswith('_i'):
            jefe = jefe[:-2] + '_d'
        filas.append((n, vuelo.HUESOS.index(jefe) if jefe else -1, p, float(rumbo.get(izq, 0.0))))
    return filas


def modulo_js():
    """src/guacamayas/esqueleto-datos.js"""
    filas = esqueleto()
    num = lambda x: f'{x:.4f}'.rstrip('0').rstrip('.').replace('-0.', '-.').replace('0.', '.', 1) if abs(x) < 1 else f'{x:.2f}'.rstrip('0').rstrip('.')
    limpio = lambda x: '0' if num(x) in ('-', '', '-.') or abs(x) < 5e-5 else num(x)
    puntos = ', '.join('[' + ', '.join(limpio(v) for v in p) + ']' for _, _, p, _ in filas)
    metros = lambda z, y: f'[0, {limpio(y * 1e-3)}, {limpio(z * 1e-3)}]'
    return '\n'.join([
        '// Generado por tools/guacamayas/generar.py: no se edita a mano (specs/18-guacamayas.md).',
        '/** Los huesos de la guacamaya en vuelo; la posada usa los cinco primeros. */',
        f"export const HUESOS = '{' '.join(f[0] for f in filas)}'.split(' ')",
        '/** De quién cuelga cada hueso (−1: del ave). */',
        f"export const PADRES = [{', '.join(str(f[1]) for f in filas)}]",
        '/** Dónde gira cada uno: metros en el marco del ave (x su izquierda, y arriba, z el pico). */',
        f'export const PIVOTES = [{puntos}]',
        '/** Hacia dónde apunta cada hueso y cada pluma con el ala abierta: grados desde el costado hacia la cola. */',
        f"export const RUMBOS = [{', '.join(limpio(f[3]) for f in filas)}]",
        '/** Posada: dónde giran la cabeza (la base del cuello) y la cola; el origen es el punto donde agarra. */',
        f'export const PIVOTES_POSADA = {{ cabeza: {metros(*A.CUELLO_POSADA_GIRA)}, cola: {metros(*(A.OJO_POSADA + A.RAIZ_COLA_POSADA[[2, 1]]))} }}',
        '/** Las especies, en el orden de los cuadros de la textura de color (2 × 2), con su tamaño frente a la azul y amarilla. */',
        'export const ESPECIES = [',
        *[f"  {{ clave: '{e}', nombre: '{ESPECIES[e]['nombre']}', cientifico: '{ESPECIES[e]['cientifico']}', escala: {ESPECIES[e]['escala']} }}," for e in ORDEN],
        ']',
        '/** Lo que hay que saber para leer la malla: metros por unidad de posición y cuánto baja el envés en la textura. */',
        f'export const PASO_POS = 1 / {round(1 / PASO_POS)}',
        f'export const ENVES = {atlas.ENVES} / {atlas.LADO}',
        '',
    ])
