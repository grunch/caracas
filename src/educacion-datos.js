/**
 * Las marcas de tres edificios de la educación (#356, #360, #375), con su hito (src/hitos/datos/educacion.js). Mismo
 * formato que src/marcas-datos.js; las fichas van aparte (src/educacion-fichas.js). Las lecturas de los planos están
 * en docs/educacion-georreferencia.json. Las de Tarbes y del liceo llevan su punto sobre el edificio de su época: el
 * origen de esos dos hitos es una esquina del marco, fuera de la planta o en su borde.
 *
 * El Palacio de Educación nace como marca en 1936, antes que su hito (1946): ese año el plano rotula el ministerio
 * sobre un edificio rayado que puede ser la casona del Conde de San Javier o la obra empezada, y no se modela; el par
 * queda registrado como límite R9 en specs/reglas/limites-1936.json.
 */
const P11 = 'plano de Razetti de 1911'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'
const GUIACCS_TARBES = 'https://guiaccs.com/obras/colegio-san-jose-de-tarbes/'
const FAC_TARBES = 'https://fundaayc.com/2025/07/21/1902-colegio-san-jose-de-tarbes-el-paraiso/'
const GUIACCS_FT = 'https://guiaccs.com/obras/liceo-fermin-toro/'
const FAC_FT = 'https://fundaayc.com/2019/05/27/1946-inauguracion-del-liceo-fermin-toro/'
const FAC_PEN = 'https://fundaayc.com/2016/10/07/1938-palacio-de-educacion-nacional/'
const FAC_DEMOLICION = 'https://fundaayc.com/2024/12/15/sabia-usted-127/'

export const MARCAS_EDUCACION = Object.freeze([
  // Dos filas con el mismo hito: en 1911 el calce de Razetti deja la masa del colegio unos 86 m al noreste de donde la
  // dibuja el plano de 1936, y el nombre va sobre el edificio de cada época
  { id: 'colegio-tarbes-1911', hito: 'colegio-tarbes', x: 6436.6, y: 10398.3, nace: 4, muere: 5, nivel: 3, alto: 11,
    nombres: [[4, 'Colegio San José de Tarbes', 'El colegio de las Hermanas de San José de Tarbes, en El Paraíso: Razetti le pone el número 35.']],
    fuente: `${P11} (n.º 35 «Colegio San José de Tarbes.—Av. de El Paraíso», masa roja en cruz); Guía de Arquitectura de Caracas: ${GUIACCS_TARBES}; Fundación Arquitectura y Ciudad: ${FAC_TARBES}`,
    dudas: 'La masa va donde la deja el calce de 1911, unos 86 m al noreste del cuerpo que dibuja el plano de 1936. La obra es de 1889 según la Fundación Arquitectura y Ciudad y de 1895 según guiaccs. Alturas sin fuente (docs/educacion-integracion.md).' },
  { id: 'colegio-tarbes', hito: 'colegio-tarbes', x: 6303, y: 10471, nace: 5, nivel: 3, alto: 11,
    nombres: [[5, 'Colegio San José de Tarbes', 'El colegio de las Hermanas de San José de Tarbes: dos plantas alrededor de un patio.']],
    fuente: `${P36} y ${P46} (el cuerpo con patio en la avenida de El Paraíso); Guía de Arquitectura de Caracas: ${GUIACCS_TARBES}; Fundación Arquitectura y Ciudad: ${FAC_TARBES}`,
    dudas: 'La planta es la del plano de 1936, leída a ojo. Alturas sin fuente. Las alas sueltas del plano no se modelan (docs/educacion-integracion.md).' },
  { id: 'liceo-fermin-toro', hito: 'liceo-fermin-toro', x: 7903, y: 6847, nace: 6, nivel: 3, alto: 14,
    nombres: [[6, 'Liceo Fermín Toro', 'De Cipriano Domínguez, construido entre 1943 y 1946; se inauguró el 15 de diciembre de 1946.']],
    fuente: `${P46} (cuerpo longitudinal con tres alas y el auditorio al sur, entre Marcos Parra y Solís); Guía de Arquitectura de Caracas: ${GUIACCS_FT}; Fundación Arquitectura y Ciudad: ${FAC_FT}`,
    dudas: 'Planta leída a ojo en el plano de 1946, que sale de fotos aéreas de ese año: no se sabe si la obra estaba terminada cuando se tomaron. Alturas sin fuente (docs/educacion-integracion.md).' },
  { id: 'palacio-educacion', hito: 'palacio-educacion', nace: 5, nivel: 3, alto: 18,
    nombres: [
      [5, 'Ministerio de Educación Nacional', 'El plano de 1936 rotula «MIN. DE EDUCACION» un edificio rayado en esta esquina: la casona vieja o la obra nueva.'],
      [6, 'Palacio de Educación Nacional', 'Art déco, de cuatro pisos, terminado en 1938.'],
    ],
    fuente: `${P36} (rectángulo rayado con el rótulo «MIN. DE EDUCACION» en el ángulo noreste de la esquina del Conde); Fundación Arquitectura y Ciudad: ${FAC_PEN} (obra de 1935 a 1938, cuatro pisos) y ${FAC_DEMOLICION} (la demolición de la casona, primera fase de la obra)`,
    dudas: 'En 1936 no se sabe si el edificio que el plano raya es la casona del Conde de San Javier o la obra empezada: no se modela nada ese año (límite R9). En 1946 la planta es ese mismo rectángulo, porque el plano de 1946 no dibuja ninguno. Alturas sin fuente (docs/educacion-integracion.md).' },
])
