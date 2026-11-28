/**
 * Los museos de Los Caobos (#261): Bellas Artes y Ciencias, de Carlos Raúl Villanueva. Las dos plantas son los
 * contornos rayados del plano DCN de 1936 (docs/museos-georreferencia.json), contrastados con el de 1946; las
 * épocas salen de las fuentes escritas (docs/museos-integracion.md). Son envolventes de techo plano: de ninguno
 * de los dos hay alturas publicadas, y lo que no tiene fuente no se dibuja y queda en `verificar`.
 *
 * El marco de cada hito va derecho con el plano (eje hacia el este): a = metros al este del origen, b = metros
 * al sur. Los contornos se escriben en píxeles del mosaico de 1936, tal como se leyeron.
 */
import { METRO } from './marco.js'

const DHV = 'Efraín Subero y Roldán Esteva Grillet, «Museos», Diccionario de Historia de Venezuela, Fundación Empresas Polar: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/m/museos/'
const CCS_MBA = 'CCS Guía de arquitectura, ficha 75 «Museo de Bellas Artes» (firma WNA): https://guiaccs.com/obras/museo-de-bellas-artes/'
const CCS_CIENCIAS = 'CCS Guía de arquitectura, ficha 74 «Museo de Ciencias» (firma WNA/IGV): https://guiaccs.com/obras/museo-de-ciencias/'
const P36 = 'contorno rayado del plano DCN de 1936, contrastado con el de 1946'
const ALTURAS = 'Alturas sin fuente: ninguna está medida ni publicada.'

/** De píxeles del mosaico a metros del marco de un hito derecho con el plano. */
const aMetros = ({ x, y }) => ([px, py]) => [(px - x) * METRO, (py - y) * METRO]
// --- Museo de Bellas Artes: un anillo de seis alas alrededor del patio en abanico ---
const mba = { x: 12863, y: 8006, eje: [1, 0] } // el medio del patio
/** El contorno exterior y el del patio, simplificados a seis vértices cada uno, en píxeles del plano de 1936. */
export const CONTORNO_MBA_PX = Object.freeze({
  exterior: Object.freeze([[12826, 7942], [12866, 7950], [12907, 8016], [12910, 8064], [12824, 8058], [12800, 8014]]),
  patio: Object.freeze([[12846, 7983], [12868, 7985], [12882, 8010], [12880, 8030], [12860, 8028], [12848, 8003]]),
})
/** Las seis alas: cada una va de un lado del contorno exterior al lado del patio que tiene enfrente. */
const ALAS_MBA_PX = CONTORNO_MBA_PX.exterior.map((v, i, ext) => {
  const j = (i + 1) % ext.length
  return [v, ext[j], CONTORNO_MBA_PX.patio[j], CONTORNO_MBA_PX.patio[i]]
})
export const ALTO_MBA_M = 8 // estimado: un piso alto de salas; sin medida publicada
// lo que el hito reserva: el contorno exterior (con el patio), sin holgura, para no tocar nada vecino
const recintoMba = [CONTORNO_MBA_PX.exterior]

export const bellasArtes = Object.freeze({
  // Nace en 1936: el plano de ese año dibuja la sede y el Diccionario de Historia de Venezuela la da por
  // concluida ese mismo año; se inauguró el 20 de febrero de 1938 (la marca de 1936 dice «sin inaugurar»).
  id: 'bellas-artes', nombre: 'Museo de Bellas Artes', ...mba, nace: 5, muere: 0,
  planta: ALAS_MBA_PX,
  suprime: recintoMba, sinArboles: recintoMba, solarCompleto: true,
  // Una envolvente: el anillo de salas con el patio abierto. Sin pórtico, columnatas ni relieves.
  partes: [{ tipo: 'prismas', poligonos: ALAS_MBA_PX.map((ala) => ala.map(aMetros(mba))), alto: ALTO_MBA_M }],
  fuente: `${DHV} (decreto del 24 de julio de 1935; proyecto contratado con Carlos Raúl Villanueva en 1936; la obra «concluyó el mismo año»; inaugurado el 20 de febrero de 1938); ${CCS_MBA} (geometría radial; «patio abierto en forma de abanico»; pórtico de acceso entre cuatro columnas; dos fachadas laterales como columnatas; tres relieves de Francisco Narváez; «ampliado en 1952»); ${P36}`,
  verificar: [
    `${ALTURAS} Los 8 m son una estimación de un piso alto de salas (la guía CCS no dice cuántos pisos tiene); tolerancia ±2 m.`,
    'Planta de unos 55 × 61 m: el contorno rayado del plano de 1936 simplificado a seis lados por fuera y seis en el patio (0,5 m por píxel), no mensura. Los entrantes y salientes de menos de 4 m y las cuatro rendijas en blanco que el plano dibuja dentro del rayado no se modelan.',
    'El plano se restituyó de fotos de marzo de 1936 y el proyecto se contrató ese año: el contorno puede ser el del proyecto o el de la obra, no el de un edificio terminado en marzo. Se dibuja en 1936 porque el Diccionario de Historia de Venezuela da la obra por concluida ese año.',
    'No se modelan el pórtico de cuatro columnas, las dos columnatas laterales ni los relieves de Narváez: la guía CCS los nombra, pero no dice en qué lado van ni cuánto miden, y no hay vista de época con licencia.',
    'La ampliación de 1952 y el edificio nuevo de los años setenta son posteriores a las épocas del mapa: no entran. El plano de 1946 dibuja el mismo contorno que el de 1936.',
  ],
})

// --- Museo de Ciencias: un frente curvo sobre la plaza circular y un cuerpo detrás ---
const ciencias = { x: 12747, y: 8141, eje: [1, 0] } // el medio del frente, sobre la plaza
const PLAZA_PX = [12745, 8068] // el centro de la plaza circular que el plano dibuja al norte
/** El frente: una corona circular centrada en la plaza, entre dos radios (px), partida en tramos convexos. */
export const FRENTE_CIENCIAS = Object.freeze({ radioInterior: 73, radioExterior: 104, desdeGrados: 46, hastaGrados: 136, tramos: 8 })
const enArco = (radio, grados) => [PLAZA_PX[0] + radio * Math.cos((grados * Math.PI) / 180), PLAZA_PX[1] + radio * Math.sin((grados * Math.PI) / 180)]
const TRAMOS_FRENTE_PX = Array.from({ length: FRENTE_CIENCIAS.tramos }, (_, i) => {
  const { radioInterior: ri, radioExterior: re, desdeGrados: g0, hastaGrados: g1, tramos } = FRENTE_CIENCIAS
  const [a, b] = [g0 + ((g1 - g0) * i) / tramos, g0 + ((g1 - g0) * (i + 1)) / tramos]
  return [enArco(ri, a), enArco(re, a), enArco(re, b), enArco(ri, b)]
})
/** Los dos cuerpos de atrás, como los dibuja el plano de 1936 (px): el del medio y el del fondo, más ancho. */
export const FONDO_CIENCIAS_PX = Object.freeze({
  medio: Object.freeze([[12712, 8168], [12762, 8170], [12758, 8216], [12704, 8213]]),
  fondo: Object.freeze([[12690, 8213], [12766, 8218], [12764, 8250], [12686, 8243]]),
})
const CUERPOS_CIENCIAS_PX = [...TRAMOS_FRENTE_PX, FONDO_CIENCIAS_PX.medio, FONDO_CIENCIAS_PX.fondo]
export const ALTO_CIENCIAS_M = 11 // estimado: «dos plantas» según la guía CCS; sin medida publicada
// lo que el hito reserva: el frente (de punta a punta, con la cuerda que cierra su lado cóncavo, que es plaza) y los
// dos cuerpos de atrás, sin holgura: al oeste hay un quiosco suelto de 23 m² que no es del museo
const FRENTE_ENTERO_PX = [TRAMOS_FRENTE_PX[0][0], ...TRAMOS_FRENTE_PX.map((t) => t[1]), TRAMOS_FRENTE_PX.at(-1)[2], TRAMOS_FRENTE_PX.at(-1)[3]]
const recintoCiencias = [FRENTE_ENTERO_PX, FONDO_CIENCIAS_PX.medio, FONDO_CIENCIAS_PX.fondo]

export const museoCiencias = Object.freeze({
  // Nace en 1946. El plano de 1936 ya dibuja este contorno, rayado, con el rótulo «Museo de Arqueología»; pero la
  // guía CCS fecha el edificio en 1938 y el museo se inauguró el 24 de julio de 1940: en 1936 era proyecto u obra,
  // y no se dibuja como terminado.
  id: 'museo-ciencias', nombre: 'Museo de Ciencias', ...ciencias, nace: 6, muere: 0,
  planta: CUERPOS_CIENCIAS_PX,
  suprime: recintoCiencias, sinArboles: recintoCiencias, solarCompleto: true,
  // Una envolvente de dos plantas: sin la columnata curva, los relieves ni el lucernario.
  partes: [{ tipo: 'prismas', poligonos: CUERPOS_CIENCIAS_PX.map((c) => c.map(aMetros(ciencias))), alto: ALTO_CIENCIAS_M }],
  fuente: `${CCS_CIENCIAS} («Museo de Ciencias, 1938», de Carlos Raúl Villanueva; «inaugurado en 1940»; «un museo vertical de dos plantas»; frente con dos alas, vacío central de doble altura y espacio posterior; «monumental columnata curva que reproduce la forma circular de la planta»; tres relieves de Francisco Narváez); ${DHV} (el Museo de Ciencias se inauguró el 24 de julio de 1940); ${P36}, que lo rotulan «Museo de Arqueología»`,
  verificar: [
    `${ALTURAS} Los 11 m son una estimación para las «dos plantas» de la guía CCS; tolerancia ±3 m.`,
    'El plano de 1936 ya dibuja el edificio, rayado y con nombre, pero la guía CCS lo fecha en 1938 y las dos fuentes ponen la inauguración en 1940. No se sabe si el plano dibuja el proyecto o una obra empezada: en 1936 el mapa no lo levanta, y la ficha del Museo de Bellas Artes de ese año lo dice.',
    'Los planos de 1936 y de 1946 lo rotulan «Museo de Arqueología»; el Diccionario de Historia de Venezuela llama «Museo de Arqueología e Historia Natural» (desde 1917) al antecesor del Museo de Ciencias inaugurado en 1940. No se halló cuándo cambió el nombre en el uso: la marca lleva el nombre de 1940 y cita el rótulo.',
    'Frente: una corona circular de 36,5 a 52 m de radio alrededor del centro de la plaza, de unos 74 m de punta a punta; es la curva que mejor sigue el rayado, no una medida. Los dos cuerpos de atrás (unos 26 × 23 m y 39 × 16 m) son cuadriláteros leídos en el plano. Los entrantes y salientes de menos de 4 m no se modelan.',
    'No se modelan la columnata curva, los tres relieves de Narváez, el lucernario ni el patio de luz: sin medidas ni vista de época con licencia. La foto consultada es actual (Commons: Ifigenia76, 2010, CC BY-SA 4.0) y no prueba el aspecto de 1946.',
  ],
})

export const museos = Object.freeze([bellasArtes, museoCiencias])
