"""Las medidas del tranvía de caballos de 1889 y quién va en cada puesto, en metros. No necesita Blender.

El coche es el Stephenson abierto del Tranvía Bolívar que se ve en la estación del Ferrocarril Central, en la postal que
reproduce Morrison. La postal no trae medidas. Se estimaron con la alzada de los animales (1,4 m) y con la trocha de 750 mm,
que sí tiene fuente, en la otra postal de un Stephenson visto de frente: 1,7 m de techo, 2,7 m de alto, cuatro postes por
costado a unos 78 cm. Queda una duda de 15 a 20 cm en el largo y en el alto.

Marco del coche: x hacia adelante, y a la izquierda, z arriba desde la cabeza del riel. Es igual por los dos extremos.
Marco del tiro: lo mismo, con el origen a `ENTRE_CENTROS` por delante del centro del coche.
"""
TROCHA = .75
RADIO_RUEDA = .3
BATALLA = 1.5
LARGO = 4.7               # el techo, de punta a punta
PISO = .66
ESTRIBO = .34
ESTRIBO_Y = .93           # el centro de la tabla
ASIENTO = PISO + .44
MEDIO_ANCHO = .74         # la caja, hasta la cara de los postes
ALERO = 2.5
MEDIO_ALERO = .88
FLECHA = .24              # cuánto sube el techo al centro
CUERPO = 1.24             # hasta dónde llega el techo recto; después, la visera
FRENTE = 2.1              # el salpicadero
POSTES = (-1.17, -.39, .39, 1.17)
BANCOS = POSTES           # los cuatro miran hacia la marcha: el respaldo se pasa de lado
PUESTOS_Y = (-.46, 0, .46)

LARGO_TIRO = 3.0
ENTRE_CENTROS = 3.9
GANCHO = FRENTE + .1 - ENTRE_CENTROS     # dónde se engancha la lanza, en el marco del tiro
CABALLO_X = -.3
CABALLO_Y = .4
FASES = (0, .44)          # no van al mismo paso

CONDUCTOR_X = 1.7
MANOS = ((2.0, .1, PISO + 1.13), (2.0, .045, PISO + 1.13))    # por dónde tiene las riendas, en el marco del coche

# Quién va sentado: (banco, puesto, figura)
PASAJEROS = (
    (0, 0, 'señor'), (0, 2, 'obrero'),
    (1, 0, 'señora'), (1, 1, 'muchacho'), (1, 2, 'joven'),
    (2, 1, 'caballero'), (2, 2, 'señorita'),
    (3, 0, 'señor'),
)
# Las dos empresas que nombra Morrison. El letrero de la postal no se alcanza a leer.
LETREROS = {'BOLIVAR': 'TRANVIA BOLIVAR', 'CARACAS': 'TRANVIA CARACAS'}
