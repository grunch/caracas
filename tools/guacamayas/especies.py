"""El plumaje de cada especie, zona por zona (sRGB 0–255), y su tamaño frente a la azul y amarilla.

Los colores siguen las descripciones y las fotos con licencia libre que lista specs/18-guacamayas.md. La
azul y amarilla es la más común en Caracas; las otras tres se ven menos.
"""
import numpy as np

ESPECIES = {
    'ararauna': {
        'nombre': 'guacamaya azul y amarilla', 'cientifico': 'Ara ararauna', 'escala': 1.0,
        'piel': (236, 226, 216), 'lineas': (22, 22, 22), 'fuerza_lineas': 1.0, 'iris': (222, 214, 150),
        'pico_arriba': (34, 33, 35), 'pico_abajo': (30, 29, 31), 'pico_punta': (24, 23, 25), 'pata': (74, 70, 68),
        'frente': (118, 146, 52), 'corona': (42, 120, 172), 'banda': (18, 21, 21), 'cuello': (252, 160, 14),
        'pecho': (248, 178, 20), 'vientre': (243, 172, 26), 'lomo': (38, 116, 174), 'rabadilla': (44, 138, 190), 'subcaudal': (46, 146, 170),
        'menores': (46, 138, 168), 'medianas': (30, 116, 190), 'filo': (36, 104, 176), 'mayores': (34, 116, 198), 'mayores_filo': (66, 158, 208),
        'vuelo': (36, 84, 178), 'vuelo_filo': (44, 132, 200), 'vuelo_dentro': (34, 36, 46), 'secundaria': (32, 104, 192),
        'enves': (206, 160, 44), 'enves_dentro': (232, 184, 62), 'enves_punta': (98, 80, 40), 'enves_coberteras': (240, 178, 36), 'enves_menores': (244, 176, 30),
        'timonera': (34, 110, 190), 'timonera_punta': (40, 88, 160), 'timonera_dentro': (40, 58, 84), 'timonera_enves': (190, 148, 44), 'timonera_enves_punta': (112, 90, 40),
    },
    'chloropterus': {
        'nombre': 'guacamaya roja y verde', 'cientifico': 'Ara chloropterus', 'escala': 1.05,
        'piel': (236, 224, 214), 'lineas': (150, 30, 28), 'fuerza_lineas': 0.8, 'iris': (224, 216, 160),
        'pico_arriba': (226, 214, 192), 'pico_abajo': (30, 28, 30), 'pico_punta': (84, 72, 62), 'pata': (78, 72, 70),
        'frente': (172, 22, 22), 'corona': (170, 22, 22), 'banda': (166, 20, 22), 'cuello': (172, 22, 22),
        'pecho': (176, 20, 20), 'vientre': (160, 20, 22), 'lomo': (150, 26, 26), 'rabadilla': (74, 156, 206), 'subcaudal': (80, 156, 200),
        'menores': (172, 24, 22), 'medianas': (88, 128, 52), 'filo': (170, 26, 24), 'mayores': (40, 116, 164), 'mayores_filo': (74, 142, 112),
        'vuelo': (30, 84, 168), 'vuelo_filo': (40, 120, 190), 'vuelo_dentro': (44, 36, 44), 'secundaria': (36, 110, 184),
        'enves': (160, 48, 38), 'enves_dentro': (178, 56, 42), 'enves_punta': (92, 40, 38), 'enves_coberteras': (174, 28, 26), 'enves_menores': (176, 24, 22),
        'timonera': (158, 28, 26), 'timonera_punta': (58, 112, 176), 'timonera_dentro': (128, 28, 30), 'timonera_enves': (160, 44, 36), 'timonera_enves_punta': (112, 48, 46),
    },
    'macao': {
        'nombre': 'guacamaya bandera', 'cientifico': 'Ara macao', 'escala': 0.98,
        'piel': (240, 230, 222), 'lineas': (236, 214, 206), 'fuerza_lineas': 0.35, 'iris': (226, 218, 160),
        'pico_arriba': (230, 220, 200), 'pico_abajo': (30, 28, 30), 'pico_punta': (64, 56, 50), 'pata': (78, 72, 70),
        'frente': (212, 40, 24), 'corona': (216, 42, 24), 'banda': (214, 40, 24), 'cuello': (218, 46, 26),
        'pecho': (218, 42, 24), 'vientre': (206, 38, 24), 'lomo': (204, 42, 26), 'rabadilla': (96, 168, 208), 'subcaudal': (92, 160, 200),
        'menores': (214, 44, 26), 'medianas': (242, 184, 34), 'filo': (210, 44, 26), 'mayores': (240, 188, 40), 'mayores_filo': (96, 142, 56),
        'vuelo': (32, 78, 168), 'vuelo_filo': (40, 104, 184), 'vuelo_dentro': (42, 38, 48), 'secundaria': (32, 90, 178),
        'enves': (196, 66, 34), 'enves_dentro': (214, 86, 40), 'enves_punta': (112, 48, 38), 'enves_coberteras': (212, 52, 28), 'enves_menores': (214, 44, 26),
        'timonera': (208, 40, 26), 'timonera_punta': (196, 46, 34), 'timonera_dentro': (180, 36, 28), 'timonera_enves': (202, 60, 34), 'timonera_enves_punta': (176, 54, 36),
    },
    'severus': {
        'nombre': 'maracaná', 'cientifico': 'Ara severus', 'escala': 0.56,
        'piel': (240, 234, 216), 'lineas': (30, 34, 28), 'fuerza_lineas': 0.55, 'iris': (226, 206, 120),
        'pico_arriba': (32, 31, 32), 'pico_abajo': (28, 27, 28), 'pico_punta': (22, 21, 22), 'pata': (72, 68, 64),
        'frente': (96, 52, 38), 'corona': (36, 120, 84), 'banda': (74, 74, 40), 'cuello': (52, 124, 46),
        'pecho': (62, 128, 46), 'vientre': (64, 126, 44), 'lomo': (44, 112, 42), 'rabadilla': (50, 118, 50), 'subcaudal': (60, 124, 72),
        'menores': (48, 118, 44), 'medianas': (42, 112, 52), 'filo': (52, 112, 60), 'mayores': (36, 104, 92), 'mayores_filo': (50, 122, 62),
        'vuelo': (34, 88, 150), 'vuelo_filo': (42, 116, 140), 'vuelo_dentro': (36, 38, 44), 'secundaria': (36, 100, 128),
        'enves': (148, 60, 46), 'enves_dentro': (166, 72, 52), 'enves_punta': (84, 46, 44), 'enves_coberteras': (170, 44, 34), 'enves_menores': (96, 120, 48),
        'timonera': (112, 62, 46), 'timonera_punta': (46, 96, 150), 'timonera_dentro': (84, 50, 44), 'timonera_enves': (150, 60, 46), 'timonera_enves_punta': (112, 56, 50),
    },
}
ORDEN = tuple(ESPECIES)  # el orden de los cuadros de la textura de color: 2 × 2


def rgb(especie, zona):
    return np.array(ESPECIES[especie][zona], float) / 255.0
