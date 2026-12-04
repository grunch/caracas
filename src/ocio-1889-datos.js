/**
 * Marcas del Hipódromo (#365) y del Circo de Puente Nuevo (#366), los dos lugares de espectáculo que solo dibuja el
 * plano de Mestre de 1889. Mismo formato que src/marcas-datos.js; las fichas van aparte (src/ocio-1889-fichas.js), y
 * los hitos de huella, en src/hitos/datos/ocio-1889.js.
 */
const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'
const P11 = 'plano de Razetti de 1911'
const PARROQUIA_ADENTRO = 'Parroquia adentro (Fundación para la Comunicación Popular CCS): https://igvsb.gob.ve/adminigvsb/pdf/pdf_1671731115.pdf'
const ESTIMULO = 'El Estímulo, «El viejo Nuevo Circo de Caracas»: https://elestimulo.com/el-viejo-nuevo-circo-de-caracas/'

export const MARCAS_OCIO_1889 = Object.freeze([
  { id: 'hipodromo-1889', hito: 'hipodromo-1889', nace: 3, muere: 4, nivel: 3,
    nombres: [[3, 'Hipódromo', 'Así rotula el plano de 1889 la pista al noreste de San Bernardino, donde después estuvo Sarría.']],
    fuente: `${P89} (41 «Hipódromo»); ${P11} (el terreno, ya con las manzanas de «SARRIA»); el Hipódromo de Sarría de 1878, con gradas: ${PARROQUIA_ADENTRO}`,
    dudas: 'Solo se dibuja la huella: la pista de tierra y, en color de losa, los dos cuerpos que el plano pinta como edificio en las puntas, sin alzado (ninguna fuente da su altura). Que sea el de Sarría es inferencia por el lugar: el plano de 1911 rotula «SARRIA» el mismo terreno.' },
  { id: 'circo-puente-nuevo', hito: 'circo-puente-nuevo', nace: 3, muere: 4, nivel: 3,
    nombres: [[3, 'Circo de Puente Nuevo', 'La plaza de toros de 1880 entre Puente Nuevo y Maderero.']],
    fuente: `${P89} (28 «Circo»); inaugurado el 19-12-1880 entre las esquinas de Puente Nuevo y Maderero: ${ESTIMULO}; «Circo de Tablas de Maderero»: ${PARROQUIA_ADENTRO}`,
    dudas: 'Solo se dibuja la huella del anillo y el ruedo, sin graderío (ninguna fuente da su altura). Que el n.º 28 sea este circo es inferencia por las esquinas; la fecha en que dejó de funcionar no se halló: el plano de 1911 ya no lo dibuja.' },
])
