"""Las medidas del tranvía y quién va en cada puesto, en metros. No necesita Blender.

El coche es el n.º 35 de la foto de fábrica que publicó *Brill Magazine* en febrero de 1910 (p. 53), reproducida por
Morrison: abierto, de ocho bancos, sobre un bastidor de dos ejes. La foto no trae medidas. La escala sale del paso entre
bancos (31 pulgadas, el corriente en los coches abiertos de Brill) y la comprueba el paso entre ejes, que da 6 pies. El
ancho sale del n.º 12 visto de frente. Todo es estimado, con unos 10 cm de duda. La trocha (1067 mm) sí tiene fuente.

Marco: x hacia adelante, y a la izquierda, z arriba desde la cabeza del riel. El coche es igual por los dos extremos.
"""
TROCHA = 1.067
RADIO_RUEDA = .38
BATALLA = 1.83
LARGO = 7.7
PISO = 1.04
ESTRIBO = .62
ESTRIBO_Y = 1.13          # el centro de la tabla
ASIENTO = PISO + .46
MEDIO_ANCHO = .95         # la caja, hasta la cara de los postes
ALERO = 3.2
MEDIO_ALERO = 1.13
LINTERNA = (3.47, 3.8)    # el pie y el tope de sus ventanas
MAMPARO = 2.3
FRENTE = 3.5              # el salpicadero
HILO = 5.4                # la altura del hilo (src/hitos/tendido-tranvia.js)
HILO_Y = .35              # hay dos hilos, a este tanto del eje

POSTES = (-MAMPARO, -1.19, -.4, .4, 1.19, MAMPARO)
# Ocho bancos. «gira»: el respaldo se pasa de un lado a otro al cambiar de sentido; los demás miran siempre igual
BANCOS = (
    {'x': -2.55, 'mira': -1, 'gira': False}, {'x': -2.05, 'mira': 1, 'gira': False},
    {'x': -1.19, 'mira': 1, 'gira': True}, {'x': -.4, 'mira': 1, 'gira': True},
    {'x': .4, 'mira': 1, 'gira': True}, {'x': 1.19, 'mira': 1, 'gira': True},
    {'x': 2.05, 'mira': -1, 'gira': False}, {'x': 2.55, 'mira': 1, 'gira': False},
)
PUESTOS_Y = (-.63, -.21, .21, .63)

# Quién va sentado: (banco, puesto, figura). Al llegar al extremo la gente cambia con el coche: pasa al puesto opuesto
# por el centro. Por eso los puestos libres que se ofrecen a quien sube lo están en los dos sentidos.
PASAJEROS = (
    (0, 1, 'obrero'), (0, 2, 'joven'),
    (1, 0, 'señora'), (1, 1, 'señor'), (1, 3, 'muchacho'),
    (2, 0, 'caballero'), (2, 2, 'señorita'),
    (3, 1, 'señor'), (3, 2, 'señora'), (3, 3, 'obrero'),
    (4, 0, 'joven'), (4, 3, 'caballero'),
    (5, 1, 'señorita'), (5, 2, 'muchacho'),
    (6, 1, 'obrero'), (6, 2, 'señora'),
)


def opuesto(banco, puesto):
    """El mismo puesto visto desde el otro sentido de la marcha."""
    return len(BANCOS) - 1 - banco, len(PUESTOS_Y) - 1 - puesto


def libres():
    """Los puestos vacíos vaya el coche hacia donde vaya."""
    ocupados = {(b, p) for b, p, _ in PASAJEROS}
    ocupados |= {opuesto(b, p) for b, p in ocupados}
    return [(b, p) for b in range(len(BANCOS)) for p in range(len(PUESTOS_Y)) if (b, p) not in ocupados]


# Los que se leen en las fotos de coches de este diseño, uno por línea para que no salgan todos iguales
NUMEROS = ('35', '15', '27', '31', '12', '2')
