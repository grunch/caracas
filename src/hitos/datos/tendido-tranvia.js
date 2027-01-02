/**
 * Postes y catenaria del tranvía eléctrico (#274), solo en los lugares donde una postal los muestra. Cada tramo corre
 * sobre los rieles que el sitio ya dibuja en su época. De la postal se toma que había tendido, de qué lado iban los
 * postes y cómo era el apoyo; la separación, las alturas y el largo de cada tramo son estimados.
 * Lectura de cada postal y límites en docs/tranvias-dcn.md § Postes y catenaria.
 */
import { aMetrosDelMarco } from './trazado-suelo.js'
import { CALCE_HIERRO } from './puentes-guaire.js'

const postal = (n) => `http://www.tramz.com/ve/cs/cs${n}.jpg`
const VANO_RECTO_M = 25
const VANO_CURVA_M = 14
/** Del eje de la vía al poste, a la derecha (1) o a la izquierda (-1) del sentido en que va el eje. */
const DERECHA = 1, IZQUIERDA = -1

const PIE = Object.freeze({
  'plaza-bolivar': 'Plaza Bolívar, hacia 1908', 'estacion-caracas': 'Calle de la Estación Caracas, sin fecha',
  'puente-hierro': 'Puente de Hierro, sin fecha', 'las-flores': 'Las Flores, publicada en 1937',
})
const QUE_ESQUINA = 'El pie de la postal dice «Plaza Bolívar», no qué esquina. Se dibuja en la cuadra de Las Gradillas a Las Monjas, del lado edificado.'
const EN_EL_PUENTE = 'El hilo sigue el eje del tablero. Los rieles se apartan de él hasta 1,05 m en 1911 y 1,55 m en 1936.'

export const TRAMOS = Object.freeze([
  // Los ejes de 1911 son los de Razetti y los de 1936, los del DCN: el calce los separa hasta 9 m en esta cuadra.
  { id: 'plaza-bolivar-1911', lugar: 'plaza-bolivar', nace: 4, muere: 5, postal: postal('07'),
    eje: [[9045, 6943], [9031, 6941], [9019, 6935], [8968, 6918], [8913, 6905]], lado: IZQUIERDA, separacion: 3, vano: VANO_RECTO_M, duda: QUE_ESQUINA },
  { id: 'plaza-bolivar', lugar: 'plaza-bolivar', nace: 5, muere: 0, postal: postal('07'),
    eje: [[9024.3, 6947.4], [8865.7, 6917.7]], lado: IZQUIERDA, separacion: 3, vano: VANO_RECTO_M, duda: QUE_ESQUINA },
  // La postal mira al oeste, hacia la Academia Militar: los postes van al norte de la vía.
  { id: 'estacion-caracas-1911', lugar: 'estacion-caracas', nace: 4, muere: 5, postal: postal('12'),
    eje: [[7291, 6660], [7110, 6636]], lado: DERECHA, separacion: 2.5, vano: VANO_RECTO_M },
  { id: 'estacion-caracas', lugar: 'estacion-caracas', nace: 5, muere: 0, postal: postal('12'),
    eje: [[7300, 6657], [7200, 6648], [7120, 6634]], lado: DERECHA, separacion: 2.5, vano: VANO_RECTO_M },
  // La postal mira al norte y los postes van al este. El puente se demolió en 1937.
  { id: 'puente-hierro', lugar: 'puente-hierro', nace: 4, muere: 6, postal: postal('09'),
    eje: CALCE_HIERRO.cabezas, lado: IZQUIERDA, separacion: 3.4, vano: VANO_RECTO_M, rasanteUnica: true, duda: EN_EL_PUENTE },
  // Postal de 1937, desde el portal del túnel al norte: el poste va al oeste de la curva. El tramo empieza pasada la
  // bifurcación de El Paraíso, cuya vía ocuparía el lugar de los postes.
  { id: 'las-flores', lugar: 'las-flores', nace: 5, muere: 0, postal: postal('28'),
    eje: [[9380.6, 9920], [9385, 9940], [9426, 9998]], lado: DERECHA, separacion: 3, vano: VANO_CURVA_M },
].map(Object.freeze))

const fuenteDe = (t) => `Postal de la colección de Allen Morrison, «Los tranvías de Caracas» (copia de 2025): https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html. ${PIE[t.lugar]}: ${t.postal}. Solo consulta: todos los derechos reservados.`
const ESTIMADO = 'La separación de los postes, las alturas, los grosores y el largo del tramo son estimados: la postal no trae medidas.'
const SIGUE = 'Que el tendido siguiera igual en las épocas posteriores a la postal se infiere de que la línea seguía siendo eléctrica.'

/** Un hito por tramo, anclado en su primer apoyo: la ola de época y las baldosas lo tratan donde está. */
export const tendidoTranvia = Object.freeze(TRAMOS.map((t) => {
  const marco = { x: t.eje[0][0], y: t.eje[0][1], eje: [1, 0] }
  return Object.freeze({
    id: `tendido-${t.id}`, nombre: 'Postes y catenaria del tranvía eléctrico', ...marco, nace: t.nace, muere: t.muere,
    planta: [], transitable: true, enBuscador: [], // no es un lugar: sin esto, el buscador lo ofrecería
    partes: [{
      tipo: 'tendidoTranvia', puntos: t.eje.map(aMetrosDelMarco(marco)), lado: t.lado, separacion: t.separacion,
      vano: t.vano, rasanteUnica: t.rasanteUnica ?? false,
    }],
    fuente: fuenteDe(t),
    verificar: [ESTIMADO, ...(t.duda ? [t.duda] : []), ...(t.muere === 5 ? [] : [SIGUE])],
  })
}))
