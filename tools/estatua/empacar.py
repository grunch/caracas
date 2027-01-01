"""Los archivos del sitio: src/estatua/cerca.pak y media.pak (las mallas de cada distancia), src/estatua/normales.webp (el
relieve fino) y src/hitos/estatua-bolivar-malla.js (la silueta liviana que va con los demás hitos).

  python tools/estatua/empacar.py <carpeta de trabajo>/web
"""
import gzip
import json
import struct
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import medidas as md  # noqa: E402

PASO_POS = 1 / 4000   # metros por unidad: un cuarto de milímetro, hasta ±8,19 m
NIVELES = ('cerca', 'media')
RAIZ = Path(__file__).resolve().parents[2]


def al_sitio(p):
    """Del marco del modelo (Y al norte, Z arriba) al del hito: x al este, y arriba desde el pie de las gradas y z al sur, en metros."""
    p = np.asarray(p, float)
    return np.column_stack([p[:, 0], p[:, 2] - md.GRADAS[1]['pie'], -p[:, 1]]) * md.METROS


def cuantizar(m, con_uv):
    """Una malla en enteros: { parte: (arreglo, bytes por registro) }."""
    pos = al_sitio(m['pos']) / PASO_POS
    if np.abs(pos).max() > 32767:
        raise ValueError('una pieza se sale de la caja del monumento')
    cielo = np.round(np.clip(m['cielo'], 0, 1) * 255)
    nor = np.column_stack([m['nor'][:, 0], m['nor'][:, 2], -m['nor'][:, 1]])
    ancho = '<u2' if len(pos) < 65536 else '<u4'
    q = {
        'Pos': (np.column_stack([np.round(pos), cielo]).astype('<i2'), 8),
        'Nor': (np.column_stack([np.round(nor * 127), m['mat']]).astype(np.int8), 4),
        'Ind': (m['ind'].reshape(-1).astype(ancho), int(ancho[-1])),
    }
    return {**q, 'Uv': (np.round(np.clip(np.column_stack([m['uv'][:, 0], 1 - m['uv'][:, 1]]), 0, 1) * 65535).astype('<u2'), 4)} if con_uv else q


def pak(partes):
    """El contenedor que lee src/pak.js (lo escribe igual tools/pak.mjs): cabecera JSON y los bytes de cada parte, primero los
    bytes 0 de todos sus registros, después los 1… Sin fecha: con las mismas mallas sale el mismo archivo."""
    cabecera, cuerpos = [], []
    for nombre, (datos, registro) in partes.items():
        crudo = np.frombuffer(datos.tobytes(), np.uint8)
        cabecera.append({'nombre': nombre, 'bytes': len(crudo), 'registro': registro})
        cuerpos.append(crudo.reshape(-1, registro).T.tobytes())
    js = json.dumps({'partes': cabecera}, separators=(',', ':')).encode()
    return gzip.compress(struct.pack('<I', len(js)) + js + b''.join(cuerpos), 9, mtime=0)


def por_vecindad(unicas, ind):
    """La misma malla con las caras de vecina en vecina y los vértices numerados según aparecen: así comprime mejor."""
    de_vertice = {}
    for i, cara in enumerate(ind.tolist()):
        for v in cara:
            de_vertice.setdefault(v, []).append(i)
    vista, orden = np.zeros(len(ind), bool), []
    for semilla in range(len(ind)):
        pila = [semilla]
        while pila:
            i = pila.pop()
            if vista[i]:
                continue
            vista[i] = True
            orden.append(i)
            pila += [j for v in ind[i].tolist() for j in de_vertice[v] if not vista[j]]
    ind = ind[orden]
    _, primera = np.unique(ind.ravel(), return_index=True)
    usados = ind.ravel()[np.sort(primera)]
    nuevo = np.zeros(len(unicas), int)
    nuevo[usados] = np.arange(len(usados))
    return unicas[usados], nuevo[ind]


def diferencias(a):
    """Cada fila menos la anterior."""
    return np.diff(a, axis=0, prepend=np.zeros((1, a.shape[1]), a.dtype))


def modulo_lejos(m):
    """La silueta liviana, en centímetros enteros, para el lienzo de los hitos."""
    pos = np.round(al_sitio(m['pos']) * 100).astype(int)
    unicas, vuelta = np.unique(pos, axis=0, return_inverse=True)
    ind = vuelta.reshape(-1)[m['ind']]
    ind = ind[(ind[:, 0] != ind[:, 1]) & (ind[:, 1] != ind[:, 2]) & (ind[:, 0] != ind[:, 2])]
    unicas, ind = por_vecindad(unicas, ind)
    lista = lambda a: ','.join(map(str, a.reshape(-1).tolist()))
    return ('// Generado por tools/estatua/empacar.py: no se edita a mano (specs/19-estatua-bolivar.md).\n'
            '/** Van como diferencias, que comprimen mejor: cada número suma el de `paso` lugares antes. */\n'
            'const sumar = (a, paso) => { for (let i = paso; i < a.length; i++) a[i] += a[i - paso]; return a }\n'
            '/** Centímetros en el marco del monumento: x al este, y desde el pie de las gradas y z al sur. */\n'
            f'export const POSICIONES = sumar([{lista(diferencias(unicas))}], 3)\n'
            f'export const INDICES = sumar([{lista(diferencias(ind.reshape(-1, 1)))}], 1)\n')


def principal(web):
    import cv2
    web, destino = Path(web), RAIZ / 'src' / 'estatua'
    faltan = [f for f in (*(f'{n}-{p}.npz' for n in NIVELES for p in ('estatua', 'pedestal')), 'lejos-estatua.npz', 'normales.png') if not (web / f).exists()]
    if faltan:   # antes de escribir nada: si no, unos archivos del sitio quedarían nuevos y otros viejos
        raise FileNotFoundError(f"en {web} falta {', '.join(faltan)}: lo deja aligerar.py cuando corre con la escultura")
    destino.mkdir(exist_ok=True)
    archivos = [destino / 'normales.webp', RAIZ / 'src' / 'hitos' / 'estatua-bolivar-malla.js']
    for nivel in NIVELES:
        partes = {}
        for pieza in ('Estatua', 'Pedestal'):
            m = dict(np.load(web / f'{nivel}-{pieza.lower()}.npz'))
            for parte, dato in cuantizar(m, con_uv=nivel == 'cerca' and pieza == 'Estatua').items():
                partes[pieza + parte] = dato
            print(nivel, pieza, len(m['pos']), 'vértices', len(m['ind']), 'triángulos')
        archivos.append(destino / f'{nivel}.pak')
        archivos[-1].write_bytes(pak(partes))
    # las normales vienen en el marco del modelo; al sitio van giradas como las demás: (x, z, -y)
    n = cv2.cvtColor(cv2.imread(str(web / 'normales.png')), cv2.COLOR_BGR2RGB)
    n = np.dstack([n[..., 0], n[..., 2], 255 - n[..., 1]])
    cv2.imwrite(str(archivos[0]), cv2.cvtColor(n, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 70])
    archivos[1].write_text(modulo_lejos(dict(np.load(web / 'lejos-estatua.npz'))))
    for f in archivos:
        print(f.relative_to(RAIZ), round(f.stat().st_size / 1024), 'KiB')


if __name__ == '__main__':
    principal(sys.argv[1])
