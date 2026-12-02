/**
 * Los edificios civiles: palacios y la Universidad. Plantas: los recuadros rayados y rotulados del plano de
 * 1936; alzados: las imágenes de fuentes/imagenes cuando las hay (Casa Amarilla ~1875, fachada neogótica de
 * 1880, panorámica de ~1903). Lo demás va en `verificar`.
 */
import { teatroMunicipal } from './teatro-municipal.js'
import { casaAmarilla } from './casa-amarilla.js'
import { capitolio } from './capitolio.js'
import { palacioArzobispal } from './palacio-arzobispal.js'
import { hospitalVargas } from './hospital-vargas.js'
import { hospitalCivilHoyo } from './hospital-civil-hoyo.js'
import { hospitalCaridad } from './hospital-caridad.js'
import { hospitalLinares } from './hospital-linares.js'
import { universidad } from './universidad.js'
import { EJE_DAMERO, rectanguloPx } from './marco.js'

const PLANO = 'Plano de Caracas de 1936'
const eje = EJE_DAMERO

const miraflores = { x: 7958, y: 6360, eje }
const MIRAFLORES = { ancho: 64, fondo: 56 } // incluye explanada, escaleras y marquesinas

export const civiles = Object.freeze([
  teatroMunicipal,
  casaAmarilla,
  capitolio,
  palacioArzobispal,
  hospitalVargas,
  hospitalCivilHoyo,
  hospitalCaridad,
  hospitalLinares,
  universidad, // #254: desde 1889, con el fondo completo, los patios y la torre del observatorio (universidad.js)
  Object.freeze({
    id: 'miraflores', nombre: 'Palacio de Miraflores', ...miraflores, nace: 4, muere: 0,
    planta: [rectanguloPx(miraflores, MIRAFLORES.ancho, MIRAFLORES.fondo)], suprime: [rectanguloPx(miraflores, MIRAFLORES.ancho, MIRAFLORES.fondo)],
    patio: true, // crujías y galerías alrededor de un patio abierto (src/hitos/miraflores-modelo.js)
    fuente: `${PLANO} (recuadro "Palacio Miraflores"); panorámica de ~1903 desde El Calvario (fuentes/imagenes); estudio aprobado en miraflores, referencias y límites en specs/08-miraflores.md`,
    verificar: [
      'Modelo procedural aprobado: cuatro accesos, patio con arcadas y fuente, mansarda central y pabellones; medidas aproximadas.',
      'Se conserva el centro y eje del hito anterior; posición fina y orientación contra levantamiento pendientes de verificar.',
      'Pendientes buhardillas, terrazas interiores, cuerpos posteriores asimétricos y ornamentación; no representa interiores transitables.',
      'La planta del plano es más irregular que el rectángulo modelado; el basamento con muro de contención lo da solo el relieve.',
      'Va desde la época de 1911; si ya estaba en pie en 1889, a verificar.',
    ],
    partes: [{ tipo: 'miraflores' }],
  }),
])
