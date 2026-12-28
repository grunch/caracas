"""Arma las dos texturas del sitio: el detalle (gris, 1024) y el color de las cuatro especies (2 × 2 cuadros)."""
import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt

import atlas
from especies import ORDEN
from pintura import NEUTRO

LADO_COLOR = 384  # px por especie: la cara todavía muestra sus hileras de plumitas


def mas_cercano(pintado):
    """Para cada píxel, las coordenadas (fila, columna) del píxel pintado más cercano: él mismo, si lo está."""
    return distance_transform_edt(~pintado, return_distances=False, return_indices=True)


def componer(partes):
    """(detalle 1024 × 1024 en 0…255, { especie: color 1024 × 1024 × 3 en 0…1 }). Lo que ninguna parte cubre toma el
    color de lo pintado más cercano: así los niveles chicos de la textura no ensucian el borde de las plumas."""
    detalle = np.full((atlas.LADO, atlas.LADO), NEUTRO)
    pintado = np.zeros((atlas.LADO, atlas.LADO), bool)
    colores = {e: np.zeros((atlas.LADO, atlas.LADO, 3)) for e in ORDEN}
    for region, (d, color) in partes.items():
        x, y, w, h = atlas.REGIONES[region]
        zona = (slice(y, y + h), slice(x, x + w))
        detalle[zona] = np.clip(d * NEUTRO, 0, 1)
        pintado[zona] = True
        for e in ORDEN:
            colores[e][zona] = np.clip(np.broadcast_to(color(e), (h, w, 3)), 0, 1)
    filas, columnas = mas_cercano(pintado)
    return np.round(detalle * 255).astype(np.uint8), {e: c[filas, columnas] for e, c in colores.items()}


def cuadros(colores, lado):
    """Los cuatro colores en una sola imagen de 2 × 2, reducidos promediando en luz lineal."""
    img = np.zeros((2 * lado, 2 * lado, 3), np.uint8)
    for i, e in enumerate(ORDEN):
        lineal = np.clip(colores[e], 0, 1) ** 2.2
        chico = cv2.resize(lineal.astype(np.float32), (lado, lado), interpolation=cv2.INTER_AREA) ** (1 / 2.2)
        y, x = divmod(i, 2)
        img[y * lado:(y + 1) * lado, x * lado:(x + 1) * lado] = np.round(np.clip(chico, 0, 1) * 255)
    return img


def comprimir(img, calidad):
    """La imagen (RGB o gris) en WebP."""
    ok, datos = cv2.imencode('.webp', img if img.ndim == 2 else img[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, calidad])
    if not ok:
        raise OSError('no se pudo comprimir la textura')
    return datos.tobytes()


def archivos(partes):
    """Las dos texturas del sitio: { archivo: (imagen, calidad) }."""
    detalle, colores = componer(partes)
    return {'detalle.webp': (detalle, 72), 'colores.webp': (cuadros(colores, LADO_COLOR), 90)}
