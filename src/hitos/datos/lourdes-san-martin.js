/**
 * La capilla de la Inmaculada Concepción de Palo Grande (#341), hoy iglesia de Nuestra Señora de Lourdes:
 * la «capilla del centavo» que los Hijos de María Inmaculada empezaron en 1922 frente a la plaza Italia y
 * que IAM Venezuela da por culminada en 1936. El plano DCN de 1936 la dibuja con el símbolo de iglesia, con
 * su escalinata hacia la plaza (docs/lourdes-san-martin-georreferencia.json, -integracion.md).
 * El origen es el pie de la fachada, al este, y el eje entra en la nave hacia el oeste.
 */
import { rectanguloPx } from './marco.js'

const IAM = 'IAM Venezuela, «Centenarias del Guarataro: la Iglesia Nuestra Señora de Lourdes y la Plaza Italia» (30-4-2023), copia de la Wayback Machine del 8-3-2025: https://web.archive.org/web/20250308091702/https://iamvenezuela.org/2023/04/centenarias-del-guarataro-la-iglesia-nuestra-senora-de-lourdes-y-la-plaza-italia/'
const RED = 'Red de Patrimonio, «Los templos tripochos de Caracas: Lourdes, Juan, Anna» (18-2-2020): https://www.redpatrimonio-ve.com/post/los-tripochos-templarios-de-caracas-lourdes-juan-anna'

/** El pie de la fachada este, en el medio del muro: píxeles del mosaico de 1936 (0,5 m por píxel). */
export const MARCO = Object.freeze({ x: 5711, y: 8806, eje: [-0.9979, 0.0649] })

/** El cuerpo de las tres naves, con el tamaño del contorno interior del plano DCN de 1936. */
export const NAVES = Object.freeze({ largo: 35, ancho: 13 })
/** El solar: la escalinata del atrio (12 m hacia la plaza) más el cuerpo y el fondo del lote. */
export const RESERVA = Object.freeze({ largo: 51, ancho: 20, centro: 13.5 })
/** Las dos torres con balaústres y agujas que describe IAM, sobre las naves laterales. */
export const TORRES = Object.freeze({ lado: 3.2, alto: 13, altoCampanas: 4, altoAguja: 6 })

export const ALTO_M = 10
const ALTO_TECHO_M = 4 // tejado bajo sobre una nave de 13 m

const plantaNaves = [rectanguloPx(MARCO, NAVES.largo, NAVES.ancho, NAVES.largo / 2, 0)]
const recinto = [rectanguloPx(MARCO, RESERVA.largo, RESERVA.ancho, RESERVA.centro, 0)]

export const lourdesSanMartin = Object.freeze({
  id: 'lourdes-san-martin', nombre: 'Capilla de la Inmaculada Concepción de Palo Grande', ...MARCO, nace: 5, muere: 0,
  planta: plantaNaves, suprime: recinto, sinArboles: recinto, solarCompleto: true,
  partes: [{
    tipo: 'iglesia', ...NAVES, alto: ALTO_M, altoTecho: ALTO_TECHO_M, fachada: 'neogotica',
    torres: {
      n: 2, lado: TORRES.lado,
      cuerpos: [{ alto: TORRES.alto, vanos: 'ventana' }, { alto: TORRES.altoCampanas, vanos: 'arco' }],
      remate: { tipo: 'aguja', alto: TORRES.altoAguja },
    },
  }],
  fuente: `${IAM} (iniciada en 1922, culminada en 1936; neogótico de tres naves, rosetón, dos torres con balaústres, agujas y un pináculo; esquina de Palo Grande, av. San Martín); ${RED} (obra iniciada en 1922 y primera misa de diciembre de 1924); contorno y símbolo de iglesia del plano DCN de 1936`,
  verificar: [
    'Alturas sin fuente: ninguna está medida ni publicada; salen de la proporción con el ancho leído del plano y de la capacidad de «unas 220 personas» que da IAM.',
    'Planta de 35 × 13 m: contorno leído a ojo sobre el plano de 1936 (0,5 m por píxel), no mensura. Las tres naves y el deambulatorio van dentro de una sola envolvente.',
    'Va solo desde 1936 y 1946. IAM la da «culminada en 1936» sin decir el mes, y el corte del mapa es marzo de ese año: que estuviera terminada en marzo no está probado. Antes de 1936 no se dibuja, aunque la obra venía de 1922 y hay una foto de la revista Élite fechada en 1927 «en construcción» que no se pudo cotejar.',
    'La escalinata del atrio que el plano dibuja rayada entre la fachada y la plaza Italia se reserva, pero no se modela: nada publica su traza ni su altura.',
    'El sótano de la imprenta, el altar de mármol de los años 50, los vitrales y el deambulatorio no se dibujan.',
  ],
})
