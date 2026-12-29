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
import { jardineras } from './datos/plaza-bolivar.js'

const ALTO_LOSA_M = 0.25 // el de la parte `terraza` (src/hitos/partes.js) y el del pavimento de la Plaza Bolívar
const ALTO_JARDINERA_M = ALTO_LOSA_M + jardineras.alto

/** Los hitos con modelo propio que ocupan su terraza entera: la altura de su piso, medida en su geometría. */
const ALTO_DE_MODELO_M = Object.freeze({
  'plaza-bolivar': ALTO_LOSA_M,
  capitolio: 0.12,
  'nuevo-circo': 0.12,
  'circo-metropolitano': 0.12,
  concordia: 0.18,
})

const rectangulo = (ancho, fondo) => [[-ancho / 2, -fondo / 2], [ancho / 2, -fondo / 2], [ancho / 2, fondo / 2], [-ancho / 2, fondo / 2]]

/** El piso de una parte: { alto, apoyo, poligonos } en metros del marco del hito, o null si no es un piso. */
function pisoDeParte({ tipo, alto, ...medidas }) {
  if (tipo === 'terraza') return { alto: ALTO_LOSA_M, apoyo: 'ancla', poligonos: [rectangulo(medidas.ancho, medidas.fondo)] }
  // los rieles van empotrados en la calzada: no se sube a cada uno
  if (tipo === 'suelo' && !medidas.soloCaraSuperior) return { alto, apoyo: 'dibujado', poligonos: medidas.triangulos }
  if (tipo === 'prismas' && medidas.sobreTerreno) return { alto: alto + (medidas.h ?? 0), apoyo: 'relieve', poligonos: medidas.poligonos }
  // el solar de La Rotunda comparte el plano de apoyo de la plaza que vino después (src/relieve.js)
  if (tipo === 'conjunto-rotunda' && medidas.estado === 'solar') return { alto: 0.08, apoyo: 'relieve', poligonos: [rectangulo(44, 124)] }
  if (tipo === 'plaza-bolivar' && medidas.capa === 'jardin') return { alto: ALTO_JARDINERA_M, apoyo: 'relieve', poligonos: jardineras.poligonos }
  return null
}

/** → [{ marco: { x, y, eje }, nace, muere, alto, apoyo, poligonos }]: épocas, metros y el marco del hito en píxeles. */
export function pisosParaCaminar(hitos = HITOS) {
  return hitos.flatMap((h) => {
    const marco = { x: h.x, y: h.y, eje: h.eje }
    const vida = ({ nace = h.nace ?? 0, muere = h.muere ?? 0 } = {}) => ({ nace, muere })
    const alto = ALTO_DE_MODELO_M[h.id]
    const entero = h.terraza && alto ? [{ marco, ...vida(), alto, apoyo: 'relieve', poligonos: [rectangulo(h.terraza.ancho, h.terraza.fondo)] }] : []
    const partes = h.partes.flatMap((parte) => {
      const piso = pisoDeParte(parte)
      return piso ? [{ marco, ...vida(parte), ...piso }] : []
    })
    return [...entero, ...partes]
  })
}
