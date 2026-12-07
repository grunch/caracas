/**
 * La Quinta Guzmán del plano de 1889 (#603), al suroeste del Cuartel San Carlos, solo en la época de 1889.
 *
 * El plano de Mestre de 1889 rotula «Quinta Guzman» junto a una planta exenta y girada, sin color de edificio
 * público: es lo único dibujado junto al rótulo, inmediatamente al sureste. R. J. Lovera De Sola sitúa la «Quinta
 * Guzmán», donde Antonio Leocadio Guzmán pasó sus últimos tiempos, «en los alrededores del Cuartel San Carlos». La
 * planta se leyó sobre el plano calzado (docs/quinta-guzman-georreferencia.json).
 *
 * El plano de 1936 vuelve a escribir «Quinta Guzmán» unos 140 m más al norte, sin una planta que se le pueda
 * atribuir: es un topónimo y no se copia ahí la casa de 1889. Altura, cubierta y linderos no tienen fuente.
 */
import { rectanguloPx } from './marco.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre), rótulo «Quinta Guzman» y la planta exenta a su sureste, calzado al mosaico de 1936 (RMS LOO 7,81 m)'
const P36 = 'plano DCN de 1936: rótulo «Quinta Guzmán» unos 140 m al norte, sin planta atribuible'
export const LOVERA = 'R. J. Lovera De Sola, «A un siglo de Antonio Leocadio Guzmán», Boletín de la Academia Nacional de la Historia 68 (270), 1985, p. 489: https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/1985/vol68/no270/15.pdf#page=13'
export const GARCIA = 'José García de la Concha, Reminiscencias (1962), «El Barrio de la Trinidad», transcrito por María F. Sigillo: https://mariafsigillo.blogspot.com/2011/06/el-barrio-de-la-trinidad.html'

/** El marco: el centro de la planta leída y su eje (el promedio de los lados norte y sur, unos 12° al norte del este). */
export const MARCO_QUINTA = Object.freeze({ x: 8981.75, y: 5235.75, eje: Object.freeze([0.9789, -0.2044]) })

export const MEDIDAS_QUINTA = Object.freeze({
  ancho: 23, // sobre el eje: el promedio de los lados norte y sur del plano
  fondo: 20.5, // el promedio de los lados oeste y este
  alto: 5, // estimado: ninguna fuente consultada da los pisos de la quinta
  altoTecho: 2.5, // estimado
})
export const RESGUARDO_M = 2 // alrededor de la casa: sin casas genéricas ni árboles pegados a sus paredes

const { ancho, fondo, alto, altoTecho } = MEDIDAS_QUINTA
const planta = rectanguloPx(MARCO_QUINTA, ancho, fondo)
const reserva = rectanguloPx(MARCO_QUINTA, ancho + 2 * RESGUARDO_M, fondo + 2 * RESGUARDO_M)

export const quintaGuzman = Object.freeze({
  id: 'quinta-guzman', nombre: 'Quinta Guzmán', ...MARCO_QUINTA, nace: 3, muere: 4,
  planta: [planta], suprime: [reserva], sinArboles: [reserva],
  partes: [{ tipo: 'cuerpo', largo: ancho, ancho: fondo, alto, techo: 'cuatro', altoTecho }],
  fuente: `${P89}; ${P36}; ${LOVERA}; ${GARCIA}; ver docs/quinta-guzman-integracion.md`,
  verificar: [
    `Planta: el cuadrilátero de Mestre (477 m², casi un paralelogramo) levantado como un rectángulo de ${ancho} × ${fondo} m con su centro y su eje; leído a escala 1:5.000 sobre un calce con RMS de 7,81 m, no es mensura.`,
    'Que la planta sea la casa de la quinta se apoya en que es lo único dibujado junto al rótulo; el plano no dibuja linderos ni otras construcciones de la propiedad.',
    `Altura (${alto} m) y techo a cuatro aguas estimados: ninguna fuente consultada da pisos, fachada ni cubierta. La casa de dos pisos que García de la Concha menciona en el sector es la de la imprenta de Guzmán, no se dice que sea la quinta.`,
    'Solo en 1889: el plano de 1936 escribe «Quinta Guzmán» unos 140 m más al norte, sin planta que se le pueda atribuir, y no se marca. No se proyecta a 1843 ni a 1911 por el nombre.',
  ],
})
