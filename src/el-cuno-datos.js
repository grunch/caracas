/**
 * Las marcas de El Cuño, frente a la esquina de Caja de Agua (#604): la Casa de Moneda de 1889, el Cuartel del Cuño de
 * 1911 y la Escuela de Artes Plásticas desde 1936. Mismo formato que src/marcas-datos.js; los hitos están en
 * src/hitos/datos/el-cuno.js, las fichas en src/el-cuno-fichas.js y las fuentes, en docs/el-cuno-integracion.md.
 * No es la Real Casa de la Moneda de la esquina de Jesuitas (marca casa-jesuitas, src/centro-fichas.js).
 */
const MESTRE = 'plano de Mestre de 1889 («20 Casa de Moneda»)'
const RAZETTI = 'plano de Razetti de 1911 («37 Cuartel del Cuño.—N. 4.—Caja de Agua»): https://maps.princeton.edu/catalog/princeton-05741v14j'
const RECOPILACION = 'Recopilación de leyes y decretos, t. XV, pp. 53–55: https://cidep.online/files/recopilacion/tomo-15-1890-1891.pdf#page=55'
const TORREALBA = 'Víctor Torrealba (2022): https://www.monedasdevenezuela.com/numismatica/la-triste-historia-de-la-casa-de-moneda-de-caracas-parte-ii/'
const CRUZ_DIEZ = 'Carlos Cruz-Diez en conversación con Ariel Jiménez (Fundación Cisneros), p. 12 del PDF: https://www.moma.org/momaorg/shared/pdfs/docs/learn/archives/Conversaciones_Diez-Jimenez.pdf#page=12'

/**
 * El punto de la marca de la escuela: dentro del bloque n.º 37 de 1911 (src/hitos/datos/el-cuno.js), sobre la fila de
 * casas genéricas del oeste de la manzana. El centro del bloque ([8930, 5472]) cae en el patio de la manzana del modelo
 * y la marca quedaba sobre suelo vacío (#604, tools/solares-vacios.mjs): medición en docs/el-cuno-georreferencia.json
 * (escuela1936).
 */
export const PUNTO_ESCUELA_PX = Object.freeze([8900, 5462])

export const MARCAS_EL_CUNO = Object.freeze([
  { id: 'casa-de-moneda-cuno', hito: 'casa-de-moneda-cuno', nace: 3, muere: 4, nivel: 3, alto: 12,
    nombre: 'Casa de Moneda',
    nota: 'La casa de moneda que empezó a acuñar en 1886, frente a la esquina de Caja de Agua: la del Cuño.',
    fuente: `${MESTRE}; ${RECOPILACION}; ${TORREALBA}`,
    dudas: 'Volumen genérico: el plano da la planta, no la altura (los 10 m son estimados). En junio de 1889 se suspendió la acuñación de plata: el nombre es el del edificio, no dice que acuñara ese año. No es la Real Casa de la Moneda de la esquina de Jesuitas.' },
  { id: 'cuartel-del-cuno', hito: 'cuartel-del-cuno', nace: 4, muere: 5, nivel: 3, alto: 12,
    nombre: 'Cuartel del Cuño',
    nota: 'La antigua Casa de Moneda, cuartel desde 1909, frente a la esquina de Caja de Agua.',
    fuente: `${RAZETTI}; ${TORREALBA}`,
    dudas: 'Volumen genérico: el plano da la planta, no la altura (los 10 m son estimados). La planta de 1911 no coincide con la de 1889: no se sabe si el edificio cambió o si es la diferencia entre los dos planos.' },
  { id: 'escuela-artes-plasticas-cuno', x: PUNTO_ESCUELA_PX[0], y: PUNTO_ESCUELA_PX[1], nace: 5, nivel: 3, alto: 12,
    nombre: 'Escuela de Artes Plásticas',
    nota: 'La Escuela de Artes Plásticas y Aplicadas, en el edificio de El Cuño.',
    fuente: `${TORREALBA} (la escuela, de 1936 a 1958); ${CRUZ_DIEZ}`,
    dudas: 'Sin volumen propio: el plano de 1936 dibuja la cuadra edificada sin separar el edificio ni rotularlo, así que el punto va dentro de la planta del cuartel de 1911, sobre las casas genéricas que la ocupan en el modelo. Que la escuela estuviera ahí desde 1936 lo dice una sola fuente (Torrealba); Cruz-Diez, que estudió ahí, la recuerda en la esquina de El Cuño sin dar años.' },
])
