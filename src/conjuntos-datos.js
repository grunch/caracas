/**
 * Las marcas de tres conjuntos institucionales, cada una con su hito: la Academia Militar de La Planicie (#345,
 * src/hitos/datos/academia-militar.js), el Seminario de Sabana del Blanco (#344, src/hitos/datos/seminario-sabana-blanco.js)
 * y el Cuartel Central de Bomberos de la plaza López (#347, src/hitos/datos/bomberos-plaza-lopez.js). El Observatorio
 * Cajigal (#346) no lleva marca: ningún plano calzado deja leer su planta y una marca sin edificio abriría un límite R9
 * (docs/conjuntos-integracion.md). Mismo formato que src/marcas-datos.js; las fichas van aparte (src/conjuntos-fichas.js).
 */
import { FAC_PLANICIE, GUIA_MUSEO } from './hitos/datos/academia-militar.js'
import { UCSAR } from './hitos/datos/seminario-sabana-blanco.js'
import { FAC_BOMBEROS } from './hitos/datos/bomberos-plaza-lopez.js'

const P11 = 'plano de Razetti de 1911'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'

export const MARCAS_CONJUNTOS = Object.freeze([
  { id: 'academia-militar', hito: 'academia-militar', nace: 4, nivel: 2, alto: 14,
    nombres: [
      [4, 'Academia Militar', 'La obra de Chataing y Rosales en La Planicie: Razetti la marca en rojo con el número 27.'],
      [5, 'Academia Militar', 'Así la rotula el plano de 1936; la escuela estaba cerrada desde 1928.'],
      [6, 'Academia Militar', 'La escuela volvió a La Planicie en 1945.'],
    ],
    fuente: `${P11} (bloque rojo 27 «Academia Militar.—Colina Cajigal, al Oeste de Caracas»); ${P36} y ${P46} (contorno rotulado «Academia Militar»); ${FAC_PLANICIE} (obra de 1904 a 1906, cierre del 19-4-1928 y regreso en 1945); ${GUIA_MUSEO}`,
    dudas: 'La planta es la del plano de 1936, leída a ojo; ninguna altura está publicada. La inauguración tiene cuatro fechas en las fuentes (1906, 1907, 1908 y 1910) y el uso entre 1928 y 1945 no está claro (docs/conjuntos-integracion.md).' },
  { id: 'seminario-sabana-blanco', hito: 'seminario-sabana-blanco', nace: 5, nivel: 3, alto: 11,
    nombres: [[5, 'Seminario', 'El seminario de Caracas, en Sabana del Blanco desde 1921.']],
    fuente: `${P36} y ${P46} (contorno rotulado «Seminario»); ${UCSAR} (mudanza de 1921)`,
    dudas: 'La planta es la del plano de 1936, leída a ojo; ninguna altura está publicada. Solo la mudanza de 1921 está cotejada; la fecha de la obra no (docs/conjuntos-integracion.md).' },
  { id: 'bomberos-plaza-lopez', hito: 'bomberos-plaza-lopez', nace: 6, nivel: 3, alto: 10,
    nombres: [[6, 'Cuartel Central de Bomberos', 'En la plaza López, inaugurado en 1937.']],
    fuente: `${P36} (rectángulo rayado «Cuartel de Bomberos», entonces en obra); ${P46} (el mismo bloque); ${FAC_BOMBEROS}`,
    dudas: 'La planta es la del plano de 1936, leída a ojo; ninguna altura está publicada. En 1936 no se dibuja: en marzo de ese año no estaba inaugurado (docs/conjuntos-integracion.md).' },
])
