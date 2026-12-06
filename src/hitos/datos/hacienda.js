/**
 * El Ministerio de Hacienda en la esquina de Carmelitas, de 1889 a 1946, como volumen genérico (#565, #566): la planta
 * es el recuadro rayado «Minist. de Hacienda» del plano DCN de 1936, con sus dos patios; la altura no tiene fuente y es
 * la que el generador le da a un edificio rayado (src/hitos/volumen-generico.js). Sin esto, el solar del convento
 * quedaba baldío desde que su hito muere (1889): las casas genéricas de la cuadra se heredan de 1772, cuando el
 * convento ocupaba el solar, y ninguna época lo vuelve a edificar (#565).
 *
 * Contornos en píxeles del mosaico de 1936, leídos en el plano (0,5 m por píxel); el marco va derecho con el plano.
 */
import { volumenGenerico } from '../volumen-generico.js'

/** El recuadro rayado, simplificado a cinco lados (el ángulo noroeste va achaflanado en el plano). */
export const CONTORNO_HACIENDA_PX = Object.freeze([[8741, 6263], [8830, 6280], [8829, 6416], [8699, 6393], [8722, 6272]])
/** Los dos patios que el plano de 1936 deja en blanco dentro del rayado. */
export const PATIOS_HACIENDA_PX = Object.freeze([
  Object.freeze([[8726, 6354], [8747, 6354], [8747, 6376], [8726, 6376]]),
  Object.freeze([[8787, 6363], [8812, 6363], [8812, 6388], [8787, 6388]]),
])

const ZAWISZA = 'Leszek Zawisza, Diccionario de Historia de Venezuela, Fundación Empresas Polar: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/chataing-alejandro/'
const CIEV = 'Fundación CIEV, «El convento de carmelitas descalzas de Caracas, una historia del siglo XVIII» (sin autor ni fecha): https://fundacionciev.com/convento-carmelitas-descalzas-caracas'
const FAC = 'Fundación Arquitectura y Ciudad (2013, sin fuentes): https://fundaayc.com/2013/11/04/1953-efectos-urbanos-asociados-a-la-inauguracion-de-la-avenida-urdaneta/'

export const hacienda = volumenGenerico({
  // Nace en 1889, cuando muere el hito del convento: el plano de Mestre ya numera ahí el «Mº de Hacienda» (18), en un
  // recuadro del mismo tamaño en el ángulo de la cuadra. Vive hasta 1946: el palacio se demolió en 1953 (FAC).
  id: 'ministerio-hacienda', nombre: 'Ministerio de Hacienda (volumen genérico)', x: 8765, y: 6340, nace: 3, muere: 0,
  exterior: CONTORNO_HACIENDA_PX, patios: PATIOS_HACIENDA_PX,
  fuente: `plano de Mestre de 1889 (18 «Mº de Hacienda»: recuadro de unos 62 × 62 m en el ángulo de la cuadra); plano de Razetti de 1911 (6 «Ministerio de Hacienda — Norte 4, esquina Carmelitas»); plano DCN de 1936 (recuadro rayado «Minist. de Hacienda» con dos patios, de donde sale la planta), contrastado con el de 1946, que repite el contorno; ${CIEV} (el edificio pasa a ser sede del Ministerio de Hacienda tres años después de la exclaustración de 1874); ${ZAWISZA} (en 1907 Chataing «construye el vistoso palacio del Ministerio de Hacienda en la esquina de Carmelitas, sobre los muros del antiguo edificio»); ${FAC} (demolido en 1953)`,
  verificar: [
    'Planta: el recuadro rayado del plano de 1936 simplificado a cinco lados, y sus dos patios como rectángulos de unos 10,5 × 11 m y 12,5 × 12,5 m; no es mensura. La raya blanca que cruza el rayado de este a oeste no se modela. El plano de 1946 dibuja el mismo contorno.',
    'En 1889 y 1911 va la misma planta. Los planos de Mestre (18) y de Razetti (6) dibujan un recuadro del mismo tamaño en el mismo ángulo, dentro del error de su calce (7,8 y 6,9 m RMS, fuentes/derivados/1889/calzado.json y 1911/calzado.json), pero sin el interior: los patios de 1889 y de 1911 no se ven en ningún plano. Que el palacio de 1907 se levantara «sobre los muros del antiguo edificio» (Zawisza) apoya que el contorno no cambió; el CIEV dice en cambio que el convento se demolió en 1907.',
    'No es el palacio de Chataing ni el convento reformado: ninguna fuente consultada da sus pisos, su fachada ni su cubierta (docs/carmelitas-integracion.md § Pendiente).',
  ],
})
