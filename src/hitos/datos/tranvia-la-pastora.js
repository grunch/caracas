/**
 * El tranvía de La Pastora (#274), por las esquinas que nombra Cilento (2021), atadas al callejero del plano DCN de
 * 1936 (tools/geo/esquinas/1936-esquinas.json). Se dibuja con el signo de las redes de 1889 y 1911
 * (src/hitos/datos/tranvias.js): dos rieles al ras por las calles documentadas.
 *
 * Vive desde 1936 y sigue en 1946: 1889 y 1911 ya dibujan esta subida desde su propio plano. Ningún plano del catálogo
 * dibuja tranvías en 1936 ni en 1946, así que el trazado sale del texto de Cilento y de la línea roja del plano de 1911,
 * y su presencia en esas épocas, de la guía de 1933 y de Morrison (docs/tranvia-la-pastora.md).
 *
 * Cada tramo es «confirmado» o «provisional». Confirmado: une dos esquinas que Cilento nombra y que están en el
 * callejero de 1936, y el plano de 1911 dibuja la línea por esa calle. Provisional: falta alguna de las tres cosas, y el
 * tramo dice cuál en `motivo`.
 */
import { HIERRO, MARCO_TRANVIAS, rielesElectricos } from './tranvias.js'
import { ALTO_SUELO_M } from './trazado-suelo.js'

const CILENTO = 'Alfredo Cilento Sarli, «Caminos de hierro en Venezuela siglos XIX-XX. Ferrocarriles y tranvías», Tribuna del Investigador 22 (1-2), 2021, sección «Tranvías hacia el Norte»: https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5'
const P11 = 'plano de Razetti de 1911 (https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053) y su callejero, tools/geo/esquinas/1936-esquinas.json'
const P46 = 'plano DCN de 1946 (https://archive.org/details/WCWdb_18051)'
const GUIA33 = '«Plano esquemático de Caracas», Guía Comercial y Administrativa de Caracas, 1933 (https://fundaayc.com/wp-content/uploads/2023/09/1933-copia.jpg)'
const MORRISON = 'Allen Morrison, «Los tranvías de Caracas» (copia de 2025): https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'

/**
 * Las esquinas del recorrido, en píxeles del mosaico de 1936. `dcn` es el nombre en el callejero de 1936 (el punto es el
 * mismo); `cilento`, si Cilento la nombra.
 */
export const ESQUINAS_LA_PASTORA = Object.freeze({
  gradillas: Object.freeze({ nombre: 'Las Gradillas', dcn: 'Las Gradillas', px: [9043.0, 6951.0], cilento: true }),
  laTorre: Object.freeze({ nombre: 'La Torre', dcn: 'La Torre', px: [9088.0, 6754.0], cilento: false }),
  veroes: Object.freeze({ nombre: 'Veroes', dcn: 'Veroes', px: [9133.1, 6490.0], cilento: true }),
  jesuitas: Object.freeze({ nombre: 'Jesuitas', dcn: 'Jesuitas', px: [9189.5, 6229.0], cilento: true }),
  altagracia: Object.freeze({ nombre: 'Altagracia', dcn: 'Altagracia', px: [8731.8, 6140.0], cilento: true }),
  cajaDeAgua: Object.freeze({ nombre: 'Caja de Agua', dcn: 'Caja de Agua', px: [8838.1, 5583.3], cilento: true }),
  truco: Object.freeze({ nombre: 'Truco', dcn: 'El Truco', px: [8560.4, 5528.4], cilento: true }),
  guanabano: Object.freeze({ nombre: 'El Guanábano', dcn: 'Guanábano', px: [8590.0, 5267.0], cilento: true }),
  amadores: Object.freeze({ nombre: 'Los Amadores', dcn: 'Amadores', px: [8309.9, 5212.4], cilento: true }),
  urapal: Object.freeze({
    nombre: 'Urapal (la de Cilento)', dcn: null, px: [8140.0, 5180.0], cilento: true,
    nota: 'El cruce de la calle que baja por el este de la Plaza La Pastora con la que viene de Amadores, leído a ojo en el mosaico de 1936. El callejero de 1936 pone «Urapal» una cuadra más al oeste, en (8044.4, 5164.2); el plano de 1946 rotula «Urapal» junto a este cruce y «Pte. Miraflores» junto a aquel. Aquí dobla al norte la línea del plano de 1911, y desde aquí se «cruza al sur de la Plaza del Templo», como dice Cilento.',
  }),
  torrero: Object.freeze({ nombre: 'Torrero', dcn: 'Torrero', px: [7968.0, 4604.0], cilento: true }),
  negroPrimero: Object.freeze({ nombre: 'Negro Primero', dcn: 'Negro Primero', px: [7791.1, 4573.4], cilento: true }),
  natividad: Object.freeze({ nombre: 'La Natividad', dcn: 'La Natividad', px: [7538.9, 4528.2], cilento: true }),
})

const tramo = (t) => Object.freeze({ ...t, fuentes: Object.freeze(t.fuentes) })

// Por el medio de las calles del plano de 1936: la del este de la plaza, la del sur, la del oeste y la que sube a Torrero.
const VUELTA_DE_LA_PLAZA = Object.freeze([[8145.2, 5032.2], [8145, 5024], [8068.5, 5019.5], [8078.5, 4939], [8079, 4900],
  [8072, 4872], [8058.2, 4831.4], [8044.5, 4791.7], [8024.2, 4739.5], [8003.5, 4687.5], [7983.1, 4635.3]])

/**
 * La ida, de la Plaza Bolívar a La Pastora. `via`: puntos de paso entre las dos esquinas (píxeles del mosaico), donde la
 * calle no es recta: la esquina de La Torre, vértices de la línea roja del plano de 1911
 * (src/hitos/datos/tranvias-vias.js) y, donde esa línea caía sobre casas, el medio de la calle del plano de 1936.
 */
export const IDA_LA_PASTORA = Object.freeze([
  tramo({ desde: 'gradillas', hasta: 'veroes', via: [[9088.0, 6754.0]], estado: 'confirmado', fuentes: ['cilento', 'plano1911', 'plano1889'],
    nota: 'Por el costado este de la Plaza Bolívar y la esquina de La Torre, que Cilento no nombra.' }),
  tramo({ desde: 'veroes', hasta: 'jesuitas', estado: 'confirmado', fuentes: ['cilento', 'plano1911', 'plano1889'],
    nota: 'En el callejero, el rótulo de Jesuitas está cortado por la costura de las hojas («Jes»).' }),
  tramo({ desde: 'jesuitas', hasta: 'altagracia', estado: 'confirmado', fuentes: ['cilento', 'plano1911', 'plano1889'],
    nota: '«cruzar por dos cuadras al oeste, hasta Altagracia».' }),
  tramo({ desde: 'altagracia', hasta: 'cajaDeAgua', estado: 'confirmado', fuentes: ['cilento', 'plano1911', 'plano1889'],
    nota: '«otras dos cuadras hacia el norte, hasta Caja de Agua».' }),
  tramo({ desde: 'cajaDeAgua', hasta: 'truco', estado: 'confirmado', fuentes: ['cilento', 'plano1911'],
    nota: 'La línea de 1889 no pasa por Truco: de Caja de Agua sube en diagonal hasta El Guanábano.' }),
  tramo({ desde: 'truco', hasta: 'guanabano', estado: 'confirmado', fuentes: ['cilento', 'plano1911'],
    nota: 'En el callejero, el punto de El Guanábano está puesto a mano (el rótulo no se detectó).' }),
  tramo({ desde: 'guanabano', hasta: 'amadores', via: [[8510, 5249], [8417, 5232]], estado: 'confirmado', fuentes: ['cilento', 'plano1911', 'plano1889'],
    nota: '«para volver al oeste a Los Amadores».' }),
  tramo({ desde: 'amadores', hasta: 'urapal', estado: 'provisional', fuentes: ['cilento', 'plano1911', 'plano1946'],
    motivo: 'La esquina que Cilento llama Urapal no es la «Urapal» del callejero de 1936, que queda una cuadra al oeste; se toma el cruce donde dobla la línea de 1911, que el plano de 1946 rotula Urapal.' }),
  tramo({ desde: 'urapal', hasta: 'torrero', via: VUELTA_DE_LA_PLAZA, estado: 'provisional', fuentes: ['cilento', 'plano1911', 'plano1936'],
    motivo: 'Ninguna de las vueltas alrededor de la Plaza La Pastora es una esquina del callejero: salen de la línea de 1911 («cruzar al sur de la Plaza del Templo»), llevadas al medio de las calles del plano de 1936. Del templo a Torrero esa línea tiene un hueco, y el tramo sigue la calle de 1936.' }),
  tramo({ desde: 'torrero', hasta: 'negroPrimero', estado: 'confirmado', fuentes: ['cilento', 'plano1911'],
    nota: 'Cilento dice «otras dos cuadras al oeste»; en el plano de 1936, de Torrero a Negro Primero hay una.' }),
  tramo({ desde: 'negroPrimero', hasta: 'natividad', via: [[7776.4, 4567.5], [7717.1, 4557.3], [7666.2, 4549.5], [7618.9, 4541.2], [7580, 4533.5]], estado: 'provisional', fuentes: ['cilento', 'plano1911'],
    motivo: 'Cilento hace terminar el recorrido en Negro Primero «en su ruta hasta la esquina de La Natividad»; la línea de 1911 sí sigue hasta La Natividad.' }),
])

/** El regreso: los mismos tramos al revés, sin tocar la ida. */
export function regresoDe(ida) {
  return [...ida].reverse().map(({ desde, hasta, via }) => (via ? { desde: hasta, hasta: desde, via: [...via].reverse() } : { desde: hasta, hasta: desde }))
}

/**
 * El regreso. Cilento: «En su viaje de regreso, los tranvías de La Pastora tenían un desvío de Urapal a Los Amadores,
 * otro, de Truco a Caja de Agua y el último entre Altagracia y Jesuitas». Las tres son cuadras de la ida, y él mismo
 * llama «desvío» a los apartaderos de las demás líneas (las de El Paraíso y Palo Grande tenían «su primer desvío de
 * Reducto a Miranda y otro de Angelitos a Jesús», y de Angelitos a Jesús es parte de su recorrido): son apartaderos de
 * la vía única, no otras calles. Los dos sentidos van por las mismas calles, así que no se guardan dos trazados.
 */
export const REGRESO_LA_PASTORA = Object.freeze({
  mismasCalles: true,
  tramos: Object.freeze(regresoDe(IDA_LA_PASTORA)),
  desvios: Object.freeze([
    Object.freeze({ entre: ['urapal', 'amadores'], cita: '«un desvío de Urapal a Los Amadores»' }),
    Object.freeze({ entre: ['truco', 'cajaDeAgua'], cita: '«otro, de Truco a Caja de Agua»' }),
    Object.freeze({ entre: ['altagracia', 'jesuitas'], cita: '«el último entre Altagracia y Jesuitas»' }),
  ]),
})

/** El eje de una lista de tramos encadenados: la esquina de salida, los puntos de paso y la de llegada de cada uno. */
export function ejeDeTramos(tramos, esquinas) {
  const punto = (clave) => {
    if (!esquinas[clave]) throw new Error(`ejeDeTramos: no hay una esquina «${clave}»`)
    return esquinas[clave].px
  }
  return tramos.flatMap((t, i) => {
    if (i > 0 && tramos[i - 1].hasta !== t.desde) throw new Error(`ejeDeTramos: el tramo ${i} sale de «${t.desde}» y el anterior llega a «${tramos[i - 1].hasta}»`)
    const cuerpo = [...(t.via ?? []), punto(t.hasta)]
    return i === 0 ? [punto(t.desde), ...cuerpo] : cuerpo
  })
}

export const EJE_LA_PASTORA = Object.freeze(ejeDeTramos(IDA_LA_PASTORA, ESQUINAS_LA_PASTORA))

export const tranviaLaPastora = Object.freeze({
  // Nace con la época de 1936 (índice 5; en 1889 y 1911 la dibuja su plano) y no muere: sigue en 1946.
  id: 'tranvia-la-pastora', nombre: 'Tranvía de La Pastora (1936 y 1946)', ...MARCO_TRANVIAS, nace: 5, muere: 0,
  planta: [], transitable: true, // es suelo: no retira manzanas ni reserva nada, y se camina
  partes: [{ tipo: 'suelo', soloCaraSuperior: true, alto: ALTO_SUELO_M, color: HIERRO, triangulos: rielesElectricos(MARCO_TRANVIAS, EJE_LA_PASTORA) }],
  fuente: `${CILENTO} («El tranvía de La Pastora hacía su recorrido desde la esquina de Las Gradillas hasta la de Veroes y Jesuitas», dos cuadras al oeste hasta Altagracia, dos al norte hasta Caja de Agua, al oeste a Truco, al norte a El Guanábano, al oeste a Los Amadores y Urapal, al norte «para cruzar al sur de la Plaza del Templo», dos cuadras a Torrero y al oeste a Negro Primero, «en su ruta hasta la esquina de La Natividad»; los desvíos del regreso; verificó las rutas en el mapa de Morrison); ${P11} (la línea roja de «Tranvías Eléctricos» pasa a menos de 15 m de todo tramo confirmado); ${P36} (las esquinas; el plano no dibuja tranvías); ${P46} (rotula «Urapal» junto al cruce del este de la plaza); ${GUIA33} (la tabla «Tranvías urbanos» trae una línea «Plaza Bolívar – La Pastora» y el plano dibuja una línea gruesa que sube en zigzag hasta La Pastora); ${MORRISON} (la guía de 1933 muestra once líneas; Catia pasa a trolebús en 1938 y El Paraíso cierra en 1941; en los años cuarenta los tranvías se reemplazan uno a uno por autobuses; el sistema cierra el 13-8-1947 y los rieles quedan en las calles)`,
  verificar: [
    'Los tramos de Gradillas a Los Amadores y de Torrero a Negro Primero son confirmados: Cilento nombra sus esquinas, están en el callejero de 1936 y el plano de 1911 dibuja la línea por esa calle. Son provisionales los de Los Amadores a Urapal, de Urapal a Torrero (las vueltas de la Plaza La Pastora salen del plano de 1911, y del templo a Torrero se sigue la calle de 1936) y de Negro Primero a La Natividad (Cilento termina en Negro Primero «en su ruta hasta» La Natividad).',
    'En 1936 la línea es probable: la guía de 1933 la nombra en su tabla y dibuja la subida en zigzag, pero la reproducción consultada mide 690 px de ancho y no deja distinguir el signo del tranvía del de los autobuses; el plano de 1936 no dibuja tranvías, y el primer reemplazo que fecha Morrison es de 1938 (Catia).',
    'En 1946 la franja es provisional: ninguna fuente consultada fecha el fin del servicio a La Pastora (Morrison dice que en los años cuarenta los tranvías se reemplazaron uno a uno y que el sistema cerró el 13-8-1947); lo que se dibuja son los rieles, que según Morrison quedaron en las calles.',
    'La trocha de 1,067 m procede de Cilento. El ancho gráfico de cada cabeza es estimado. No se dibujan los apartaderos del regreso, ni postes ni catenaria.',
    'El calce de 1911 cae a un lado de la calle de 1936 en la Plaza La Pastora, de ahí a Torrero y hasta La Natividad: el eje va por el medio de la calle de 1936 (docs/tranvias-dcn.md).',
  ],
})
