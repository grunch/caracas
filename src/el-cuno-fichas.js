/**
 * Las fichas de El Cuño (#604): la Casa de Moneda (1889), el Cuartel del Cuño (1911) y la Escuela de Artes Plásticas
 * (desde 1936). Mismo formato que src/fichas-datos.js, que las importa por el nombre del archivo. Las marcas están en
 * src/el-cuno-datos.js y el dossier, en docs/el-cuno-integracion.md.
 */
const NO_ES_JESUITAS = 'No es la Real Casa de la Moneda de comienzos del siglo XIX, en la esquina de Jesuitas, que también dio el apodo de «el Cuño» a la casa de esa esquina: son dos casas distintas.'

export const FICHAS_EL_CUNO = Object.freeze({
  'casa-de-moneda-cuno': {
    textos: [
      [3, 'Frente a la esquina de Caja de Agua, junto al barranco del Catuche, el plano de Mestre de 1889 pinta un edificio y lo numera «20 Casa de Moneda». La casa venía de un contrato de 1885 aprobado por el Congreso en mayo de 1886, y según la exposición que los apoderados de su director presentaron en 1889, «en octubre de 1886 empezó á funcionar la Casa de Moneda», con oro de El Callao y plata importada. El 12 de junio de 1889 el Gobierno resolvió suspender la acuñación de plata. De esta casa le quedó al lugar el nombre de esquina del Cuño. Lo que ves es la planta del plano, de unos 2.000 metros cuadrados, levantada como volumen genérico.'],
    ],
    hoy: 'la esquina del Cuño, en Altagracia, frente a la esquina de Caja de Agua.',
    dudas: `El plano da la planta y el nombre; la altura no tiene fuente: los 10 metros (dos pisos de 5) son la regla con que el modelo levanta un edificio público sin alzado. El plano no dibuja patios. El nombre es el del edificio: en 1889 la casa dejó de acuñar plata y cerró oficialmente en 1890 (Torrealba). ${NO_ES_JESUITAS}`,
  },
  'cuartel-del-cuno': {
    textos: [
      [4, 'El plano de Razetti de 1911 pinta de rojo, en el mismo ángulo de la manzana, el «37 Cuartel del Cuño.—N. 4.—Caja de Agua»: un bloque de cinco lados con un chaflán sobre la calle del Catuche. Según Torrealba, tras años de abandono el edificio de la Casa de Moneda pasó en 1909 a cuartel militar, el «Cuartel del Cuño», donde en 1928 estuvieron presos Rómulo Betancourt, Jóvito Villalba y Prince Lara. Lo que ves es la planta del plano levantada como volumen genérico.'],
    ],
    hoy: 'la esquina del Cuño, en Altagracia, frente a la esquina de Caja de Agua.',
    dudas: `El plano da la planta y el nombre; la altura no tiene fuente: los 10 metros (dos pisos de 5) son la regla del volumen genérico. La planta de 1911 no es la de 1889: es más chica y empieza unos 20 metros más al sur, y no se sabe si el edificio cambió o si es la diferencia entre los dos planos. ${NO_ES_JESUITAS}`,
  },
  'escuela-artes-plasticas-cuno': {
    textos: [
      [5, 'En el edificio de El Cuño funcionó la Escuela de Artes Plásticas y Artes Aplicadas: según Torrealba, de 1936 a 1958. Carlos Cruz-Diez, que estudió ahí, la recuerda en la esquina de El Cuño, en la parroquia Altagracia, en el edificio que había sido sede de los «Chácharos», los policías andinos que Juan Vicente Gómez había traído a Caracas.'],
    ],
    hoy: 'la esquina del Cuño, en Altagracia, frente a la esquina de Caja de Agua.',
    dudas: 'Sin volumen propio: el plano de 1936 dibuja la cuadra edificada sin separar el edificio ni rotularlo, así que la marca va dentro de la planta del cuartel de 1911, sobre las casas que la ocupan en el modelo. Que la escuela estuviera ahí desde 1936 lo dice una sola fuente (Torrealba); Cruz-Diez no da años. Lo de Cruz-Diez está tomado de la edición en inglés de la conversación, sin citarlo textual. Otros usos del edificio, como un museo hacia 1933, no se pudieron verificar y no se muestran.',
  },
})
