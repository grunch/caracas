"""El reparto de la textura: qué rectángulo le toca a cada parte del ave (en píxeles de una textura de 1024).

Las plumas grandes van en tiras acostadas, el haz y el envés de cada tipo a la misma distancia (`ENVES`): el
sombreador pinta el envés sumando esa distancia, y así una pluma es una sola lámina de triángulos.
"""
import numpy as np

LADO = 1024
TIPOS = ['primaria_ext', 'primaria_int', 'secundaria', 'timonera', 'timonera_ext', 'cobertera', 'cobertera_cola']
ALTO_TIRA = 36
ENVES = ALTO_TIRA * len(TIPOS)  # px del haz al envés

# (x, y, ancho, alto)
REGIONES = {
    **{t: (0, i * ALTO_TIRA, 512, ALTO_TIRA) for i, t in enumerate(TIPOS)},
    **{t + '_enves': (0, ENVES + i * ALTO_TIRA, 512, ALTO_TIRA) for i, t in enumerate(TIPOS)},
    'cuerpo': (512, 0, 512, 256),
    'cabeza': (512, 256, 336, 336),
    'pico_arriba': (848, 256, 176, 96),
    'pico_abajo': (848, 352, 176, 64),
    'ojo': (848, 416, 64, 64),
    'pata': (912, 416, 112, 64),
    'brazo': (0, 504, 448, 192),
    'brazo_enves': (0, 696, 448, 192),
    'ala_plegada': (448, 592, 576, 272),
}
MARGEN = 3.0  # px que cada isla deja libres en su borde, para que los niveles chicos no mezclen vecinas


def uv_en(region, u, v, margen=MARGEN):
    """De coordenadas locales 0…1 de una región a la textura entera (0…1, la `v` hacia abajo)."""
    x, y, w, h = REGIONES[region]
    u, v = np.asarray(u, float), np.asarray(v, float)
    return np.stack([(x + margen + u * (w - 2 * margen)) / LADO, (y + margen + v * (h - 2 * margen)) / LADO], -1)


def rejilla_de(region, escala=1.0, margen=MARGEN):
    """Las coordenadas locales (u, v) del centro de cada píxel de una región, a `escala` de la textura (se salen de 0…1 en el margen)."""
    x, y, w, h = REGIONES[region]
    W, H = int(round(w * escala)), int(round(h * escala))
    px, py = (np.arange(W) + 0.5) / escala, (np.arange(H) + 0.5) / escala
    u, v = np.meshgrid((px - margen) / (w - 2 * margen), (py - margen) / (h - 2 * margen))
    return u, v
