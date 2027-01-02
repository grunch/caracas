/**
 * Las medidas que necesita el material de cerca (material-detalle.js) de cada modelo: el coche eléctrico de 1911, el de
 * caballos de 1889 y el tiro de este último, que tiene su propio marco, más adelante que el del coche.
 */
import * as de1911 from './modelo/datos.js'
import * as de1889 from './modelo/datos-1889.js'

/** `punta`: el radio de las esquinas del techo. `cuerpo`: medio largo, medio ancho y hasta qué altura es macizo. */
export const ELECTRICO = Object.freeze({
  largo: de1911.LARGO_M, medioAlero: de1911.MEDIO_ALERO_M, punta: de1911.MEDIO_ALERO_M, techoX: 0, alero: de1911.ALERO_M,
  radioRueda: de1911.RADIO_RUEDA_M, mediaBatalla: de1911.MEDIA_BATALLA_M, cuerpo: [3.47, 0.965, 1.38], bajo: [2.9, 0.45],
})

const CABALLOS = {
  largo: de1889.LARGO_M, medioAlero: de1889.MEDIO_ALERO_M, punta: 0.3, techoX: 0, alero: de1889.ALERO_M,
  radioRueda: de1889.RADIO_RUEDA_M, mediaBatalla: de1889.MEDIA_BATALLA_M, cuerpo: [2.1, 0.72, 1.12],
}
export const DE_CABALLOS = Object.freeze({ ...CABALLOS, bajo: [1.75, 0.35] })

export const TIRO = Object.freeze({
  ...CABALLOS,
  techoX: -de1889.ENTRE_CENTROS_M, // el techo del coche, visto desde el tiro
  tiro: Object.freeze({ x: de1889.CABALLO_X_M, z: de1889.CABALLO_Y_M, fases: de1889.FASES, zancada: de1889.ZANCADA_M, cuadros: de1889.CUADROS }),
})
