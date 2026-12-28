"""Genera la guacamaya del sitio en src/guacamayas/: la malla (guacamaya.pak), el esqueleto y las dos texturas.

    .venv/bin/python tools/guacamayas/generar.py
    .venv/bin/python tools/guacamayas/generar.py --blender CARPETA   # en su lugar, lo que dibuja vistas.py

Con el mismo código sale siempre lo mismo: el azar tiene semilla fija.
"""
import argparse
from pathlib import Path

import cv2
import numpy as np

import atlas
import exportar
import posada
import texturas
import vuelo
from plumaje import pintar_todo

DESTINO = Path(__file__).resolve().parents[2] / 'src' / 'guacamayas'


def para_el_sitio(destino=DESTINO):
    destino.mkdir(parents=True, exist_ok=True)
    (destino / 'guacamaya.pak').write_bytes(exportar.empacar_mallas())
    (destino / 'esqueleto-datos.js').write_text(exportar.modulo_js(), encoding='utf8')
    for nombre, (img, calidad) in texturas.archivos(pintar_todo()).items():
        (destino / nombre).write_bytes(texturas.comprimir(img, calidad))
    for nombre in ('guacamaya.pak', 'esqueleto-datos.js', 'detalle.webp', 'colores.webp'):
        print(f'{(destino / nombre).stat().st_size / 1024:8.1f} kB  {nombre}')


def para_blender(carpeta):
    """Las dos posturas (vuelo.npz, posada.npz) y las texturas enteras y sin pérdida (detalle.png, color-<especie>.png)."""
    carpeta.mkdir(parents=True, exist_ok=True)
    for modulo in (vuelo, posada):
        np.savez(carpeta / f'{modulo.__name__}.npz', enves=atlas.ENVES / atlas.LADO, **modulo.armar(0).junta())
    detalle, colores = texturas.componer(pintar_todo())
    imagenes = {'detalle': detalle} | {f'color-{e}': np.round(c[..., ::-1] * 255).astype(np.uint8) for e, c in colores.items()}
    for nombre, img in imagenes.items():
        if not cv2.imwrite(str(carpeta / f'{nombre}.png'), img):
            raise OSError(f'no se pudo escribir {nombre}.png en {carpeta}')


if __name__ == '__main__':
    opciones = argparse.ArgumentParser(description='Genera la guacamaya del sitio.')
    opciones.add_argument('--blender', type=Path, metavar='CARPETA', help='escribe ahí lo que dibuja vistas.py, en vez de los archivos del sitio')
    carpeta = opciones.parse_args().blender
    if carpeta:
        para_blender(carpeta)
    else:
        para_el_sitio()
