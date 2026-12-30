/**
 * Los pisos de los hitos que se pisan a pie: a qué altura se dibuja cada uno sobre el terreno y dónde. Salen de las
 * mismas `partes` que arman la geometría (src/hitos/partes.js), sin construirla. Los usa src/pisos-andar.js para que la
 * vista a pie vaya a la altura de una persona sobre el pavimento que se ve y no sobre el relieve que hay debajo.
 * tests/unit/pisos-andar.test.js los compara con la geometría de cada hito que se camina.
 *
 * `apoyo`: sobre qué va el piso, como en el shader (src/hitos/material.js).
 * - 'relieve': el terreno bajo cada punto (en una terraza de src/relieve.js, su plano).
 * - 'ancla': plano a la cota del centro del hito donde el terreno baja; donde sube, lo sigue.
 * - 'dibujado': el suelo tal como se dibuja, con la malla de la hoja.
 */
import { HITOS } from './datos/index.js'
import { pisosDeModelos } from './pisos-modelo.js'

export function pisosParaCaminar(hitos = HITOS) {
  return pisosDeModelos(hitos)
}
