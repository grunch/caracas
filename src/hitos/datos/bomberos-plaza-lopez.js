/**
 * El Cuartel Central de Bomberos de la plaza López (hoy plaza España) (#347): inaugurado el 5-7-1937 y en uso
 * hasta 1952, cuando se demolió para abrir la avenida Urdaneta. Solo en 1946: en marzo de 1936, cuando se
 * fotografió el plano DCN, no estaba inaugurado. La planta es el rectángulo rayado que ese plano rotula «Cuartel
 * de Bomberos» al este de la plaza (lo dibujaron al restituirlo, de marzo a diciembre de 1936, cuando era una obra),
 * con el patio que deja en blanco; el plano de 1946 dibuja el mismo bloque, sin rótulo, unos 3 m más al norte
 * (docs/conjuntos-georreferencia.json). Envolvente de techo plano: la altura no tiene fuente (`verificar`).
 *
 * El marco va derecho con el plano: a = metros al este del origen, b = metros al sur. El origen es un punto del
 * patio. El bloque es un trapecio: el lado norte va con la calle y el oeste con la plaza, inclinado.
 */
import { METRO } from './marco.js'

export const MARCO = Object.freeze({ x: 10221, y: 6740, eje: [1, 0] })

/** Las esquinas del bloque y del patio, [a, b] en metros del marco, leídas sobre el plano de 1936. */
export const BLOQUE = Object.freeze({ noroeste: [-10, -22], noreste: [15, -21], sureste: [9.5, 20], suroeste: [-15, 17.5] })
export const PATIO = Object.freeze({ noroeste: [-3.5, -7.5], noreste: [5.5, -7.5], sureste: [4, 8.5], suroeste: [-5, 8.5] })

/** El punto del lado oeste (o este) del bloque a la altura b: los dos lados están inclinados. */
const ladoOeste = (b) => BLOQUE.noroeste[0] + ((BLOQUE.suroeste[0] - BLOQUE.noroeste[0]) * (b - BLOQUE.noroeste[1])) / (BLOQUE.suroeste[1] - BLOQUE.noroeste[1])
const ladoEste = (b) => BLOQUE.noreste[0] + ((BLOQUE.sureste[0] - BLOQUE.noreste[0]) * (b - BLOQUE.noreste[1])) / (BLOQUE.sureste[1] - BLOQUE.noreste[1])
const [bN, bS] = [PATIO.noroeste[1], PATIO.suroeste[1]]

/** Cinco piezas convexas: las cuatro alrededor del patio y el cuerpo que el plano dibuja dentro, pegado al ala este. */
export const PIEZAS = Object.freeze([
  [BLOQUE.noroeste, BLOQUE.noreste, [ladoEste(bN), bN], [ladoOeste(bN), bN]], // norte, sobre la calle
  [[ladoOeste(bS), bS], [ladoEste(bS), bS], BLOQUE.sureste, BLOQUE.suroeste], // sur
  [[ladoOeste(bN), bN], PATIO.noroeste, PATIO.suroeste, [ladoOeste(bS), bS]], // oeste, sobre la plaza
  [PATIO.noreste, [ladoEste(bN), bN], [ladoEste(bS), bS], PATIO.sureste], // este
  [[0.5, -3], [5.1, -3], [4.3, 4.5], [-0.3, 4.5]], // el cuerpo dentro del patio, que deja el blanco en C del plano
])

export const ALTO_M = 8 // estimado: ninguna fuente da pisos ni alturas
const HOLGURA_M = 1

const aPixeles = ([a, b]) => [MARCO.x + a / METRO, MARCO.y + b / METRO]
const H = HOLGURA_M
// la reserva: el trapecio con su holgura, y 3 m más al norte, donde lo dibuja el plano de 1946
const reserva = [[BLOQUE.noroeste[0] - H, BLOQUE.noroeste[1] - 3 - H], [BLOQUE.noreste[0] + H, BLOQUE.noreste[1] - 3 - H],
  [BLOQUE.sureste[0] + H, BLOQUE.sureste[1] + H], [BLOQUE.suroeste[0] - H, BLOQUE.suroeste[1] + H]].map(aPixeles)

export const FAC_BOMBEROS = 'Fundación Arquitectura y Ciudad, «1937• Inauguración del Cuartel Central de Bomberos»: https://fundaayc.com/2025/03/27/1937-inauguracion-del-cuartel-central-de-bomberos/'
export const BALLET = 'Cámara de Caracas, «El ballet de las estatuas»: https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/el-ballet-de-las-estatuas/'

export const bomberosPlazaLopez = Object.freeze({
  id: 'bomberos-plaza-lopez', nombre: 'Cuartel Central de Bomberos', ...MARCO, nace: 6, muere: 0,
  planta: PIEZAS.map((pieza) => pieza.map(aPixeles)),
  suprime: [reserva], sinArboles: [reserva], solarCompleto: true,
  partes: [{ tipo: 'prismas', poligonos: PIEZAS.map((pieza) => pieza.map(([a, b]) => [a, b])), alto: ALTO_M }],
  fuente: `plano DCN de 1936 (rectángulo rayado rotulado «Cuartel de Bomberos», al este de la plaza España, con un patio en blanco); plano DCN de 1946 (el mismo bloque, sin rótulo); ${FAC_BOMBEROS} («ubicado en la esquina de Plaza López de Caracas (hoy Plaza España)»; inaugurado por López Contreras el 5 de julio de 1937; «La estación permaneció allí hasta el año 1952»; demolido para la avenida Urdaneta); ${BALLET} (Colón, «desplazado por un cuartel de bomberos», fue a Los Caobos)`,
  verificar: [
    'Altura sin fuente: ninguna de las consultadas da pisos ni metros. Los 8 m son un estimado; la foto de la fachada que publica la Fundación Arquitectura y Ciudad no tiene licencia establecida y no se usa.',
    'Planta del plano DCN de 1936 leída a ojo, no mensura: un trapecio de unos 25 × 40 m. El blanco del patio tiene forma de C; se dibuja como un patio de unos 9 × 16 m con un cuerpo de unos 4,6 × 7,5 m dentro, pegado al ala este.',
    'En 1936 no se dibuja: el plano se fotografió en marzo de 1936 y el cuartel se inauguró el 5-7-1937. El rayado y el rótulo de ese plano son de la restitución (de marzo a diciembre de 1936), cuando era una obra; el tejido de 1936 sigue siendo el del plano. No se encontró la fecha del comienzo de la obra.',
    'El plano de 1946 dibuja el bloque unos 3 m más al norte (calce de 1946: RMS 2,07 m); la planta es la de 1936, más detallada, y la reserva cubre las dos.',
    'Arquitecto, fachada, torre de prácticas o portones: sin fuente. Techo plano: es la envolvente.',
  ],
})
