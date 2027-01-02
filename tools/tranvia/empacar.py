"""Las mallas del tranvía en el contenedor .pak del sitio (src/pak.js). No necesita Blender."""
import gzip
import json
import struct

import numpy as np

import medidas as md
import medidas_1889 as m89
import paso

PASO_POS = 1 / 4000   # metros por unidad: hasta ±8,19 m
UNIDAD_HUESO = 8000   # partes de radián y de metro en la tabla de huesos: hasta ±4,09


def al_sitio(p):
    """Del marco del taller (y a la izquierda, z arriba) al del visor: x adelante, y arriba, z a la derecha."""
    return np.column_stack([p[:, 0], p[:, 2], -p[:, 1]])


def cuantizar(mallas):
    """{ nombre: (vértices, cielo, triángulos) } → { parte: (arreglo, bytes por registro) }."""
    partes = {}
    for nombre, (u, cielo, ind) in mallas.items():
        pos = np.round(al_sitio(u[:, :3]) / PASO_POS)
        if np.abs(pos).max() > 32767:
            raise ValueError(f'{nombre}: una pieza se sale de la caja del tranvía')
        extra = np.round(np.clip(cielo, 0, 1) * 255) + 256 * u[:, 10]
        partes[f'{nombre}Pos'] = (np.column_stack([pos, extra]).astype('<i2'), 8)
        partes[f'{nombre}Nor'] = (np.round(np.column_stack([al_sitio(u[:, 3:6]), u[:, 9]]) * 127).astype(np.int8), 4)
        partes[f'{nombre}Col'] = (np.column_stack([np.round(np.clip(u[:, 6:9], 0, 1) * 255), np.zeros(len(u))]).astype(np.uint8), 4)
        partes[f'{nombre}Ind'] = (ind.reshape(-1).astype('<u4'), 4)
    return partes


def pak(partes):
    """Cabecera JSON y los bytes de cada parte, primero los bytes 0 de todos sus registros, después los 1… Sin fecha."""
    cabecera, cuerpos = [], []
    for nombre, (datos, registro) in partes.items():
        crudo = np.frombuffer(datos.tobytes(), np.uint8)
        cabecera.append({'nombre': nombre, 'bytes': len(crudo), 'registro': registro})
        cuerpos.append(crudo.reshape(-1, registro).T.tobytes())
    js = json.dumps({'partes': cabecera}, separators=(',', ':')).encode()
    return gzip.compress(struct.pack('<I', len(js)) + js + b''.join(cuerpos), 9, mtime=0)


def datos():
    """Lo que el visor necesita saber del coche, ya en su marco."""
    redondo = lambda v: round(v, 4)
    return {
        'NUMEROS': list(md.NUMEROS), 'LARGO_M': md.LARGO, 'RADIO_RUEDA_M': md.RADIO_RUEDA, 'MEDIA_BATALLA_M': md.BATALLA / 2,
        'PISO_M': md.PISO, 'ASIENTO_M': redondo(md.ASIENTO), 'ESTRIBO_Z_M': md.ESTRIBO_Y,
        'MEDIO_ALERO_M': md.MEDIO_ALERO, 'ALERO_M': md.ALERO,
        # dónde queda la cadera de quien se sienta y hacia dónde mira (1: la marcha; -1: atrás)
        'PUESTOS': [{'x': redondo(md.BANCOS[b]['x'] - .06 * md.BANCOS[b]['mira']), 'z': redondo(-md.PUESTOS_Y[p]), 'mira': md.BANCOS[b]['mira']} for b, p in md.libres()],
    }


def datos_1889():
    """Lo mismo para el tranvía de caballos, y lo que hace falta para mover el tiro."""
    return {
        'LETREROS': list(m89.LETREROS), 'LARGO_M': m89.LARGO, 'RADIO_RUEDA_M': m89.RADIO_RUEDA, 'MEDIA_BATALLA_M': m89.BATALLA / 2,
        'MEDIO_ALERO_M': m89.MEDIO_ALERO, 'ALERO_M': m89.ALERO, 'MEDIO_ANCHO_M': m89.MEDIO_ANCHO, 'PISO_M': m89.PISO,
        'LARGO_TIRO_M': m89.LARGO_TIRO, 'ENTRE_CENTROS_M': m89.ENTRE_CENTROS, 'GANCHO_M': round(m89.GANCHO, 4),
        'CABALLO_X_M': m89.CABALLO_X, 'CABALLO_Y_M': m89.CABALLO_Y, 'FASES': list(m89.FASES),
        'ZANCADA_M': paso.ZANCADA, 'CUADROS': paso.CUADROS, 'HUESOS': len(paso.HUESOS), 'UNIDAD_HUESO': UNIDAD_HUESO,
    }


def modulo_datos(valores=None, guion='hornear.py'):
    lineas = [f'export const {k} = {json.dumps(v, ensure_ascii=False)}' for k, v in (valores or datos()).items()]
    return (f'// Generado por tools/tranvia/{guion}: no se edita a mano (docs/tranvia-modelo.md).\n'
            '// Metros, en el marco del coche: x hacia la marcha, y desde el riel y z a la derecha.\n' + '\n'.join(lineas) + '\n')
