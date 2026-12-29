/**
 * Lo que se pisa en la época, sin DOM ni three.js: junta la calle tal como se dibuja, los puentes (src/puentes-andar.js) y
 * los pisos de los hitos (src/pisos-andar.js). La usan el modo a pie (src/a-pie-modo.js) y el de manejar
 * (src/manejar-modo.js), para que los pies y las ruedas vayan sobre lo que se ve y no sobre el relieve de debajo.
 */
import { crearPisos } from './pisos-andar.js'
import { crearSuperficie } from './puentes-andar.js'
import { sueloDibujadoEn } from './relieve.js'

const SUBIR_S = 0.12 // lo que se tarda en subir o bajar un bordillo (constante de tiempo)
const SUBIR_M = 0.3 // … o en recorrer, si va más rápido: así las ruedas no se atrasan con la velocidad
const LLEGO_M = 0.001

/**
 * `suelo(x, z)`: el relieve; `hoja` y `U`: la malla con que se dibuja la calle, que se aparta decímetros de él. →
 * { superficie, alzaEn(x, z) }: la calle y los puentes, y cuánto hay que subir de ahí al piso del hito (0 si no hay).
 */
export function crearPisada({ puentes, pisos, epoca, aMundo, suelo, hoja = null, U = null }) {
  const dibujado = (x, z) => {
    const m = U?.uMallaSuelo?.value
    return sueloDibujadoEn(suelo, hoja, m && [m.x, m.y], x, z)
  }
  const superficie = crearSuperficie(puentes, { epoca, aMundo, suelo: dibujado })
  const piso = crearPisos(pisos, { epoca, aMundo, suelo, dibujado })
  return Object.freeze({
    superficie,
    alzaEn(x, z) {
      const alto = piso.alturaEn(x, z)
      return alto === null ? 0 : alto - superficie.alturaEn(x, z)
    },
  })
}

/** Lleva el alza hacia su `meta` de a poco, sin salto, en `dt` segundos y los `metros` andados; al llegar, vale la meta justa. */
export function acercarAlza(alza, meta, dt, metros = 0) {
  const falta = meta - alza
  return Math.abs(falta) > LLEGO_M ? alza + falta * (1 - Math.exp(-Math.max(dt / SUBIR_S, metros / SUBIR_M))) : meta
}
