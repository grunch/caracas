/**
 * La marca de la Escuela Politécnica en la esquina de El Mamey (#597). Mismo formato que src/marcas-datos.js; la
 * ficha va aparte (src/escuela-politecnica-fichas.js) y el hito, en src/hitos/datos/escuela-politecnica.js.
 */
const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'
const P11 = 'plano de Razetti de 1911'
const DECRETO = 'decreto de 14 de marzo de 1884: https://cidep.online/files/recopilacion/tomo-11-1884.pdf#page=62'
const LANDAETA = 'Landaeta Rosales, La antigua Calle del Comercio de Caracas (1907), p. 16: https://upload.wikimedia.org/wikipedia/commons/2/2d/La_antigua_Calle_del_Comercio_de_Caracas_%28IA_laantiguacallede00land%29.pdf#page=22'
const FAC = 'Fundación Arquitectura y Ciudad: https://fundaayc.com/2024/08/25/sabia-usted-121/'

export const MARCAS_POLITECNICA = Object.freeze([
  { id: 'escuela-politecnica', hito: 'escuela-politecnica', nace: 3, muere: 4, nivel: 3, alto: 9,
    nombre: 'Escuela Politécnica',
    nota: 'La escuela que creó Guzmán Blanco en 1884, en la antigua quinta de Páez de la esquina de El Mamey.',
    fuente: `${P89} (n.º 44 «Escuela Politécnica»); ${P11} (n.º 38 «Cuartel de Artillería», en el mismo ángulo: otra marca de otra época); ${DECRETO}; ${LANDAETA}; ${FAC}`,
    dudas: 'La planta es la del plano de 1889, llevada a la manzana del modelo porque en ese borde el calce corre la ciudad unos 47 m al norte. La altura (7 m) es estimada. Que el bloque sea la casa de Páez misma no está comprobado.' },
])
