/**
 * El Teatro Nacional, en la esquina de Cipreses (#256): inaugurado el 11 de junio de 1905, obra de Alejandro
 * Chataing. La planta es el recuadro rayado «Teatro Nacional» del plano DCN de 1936, en su lugar y con su giro
 * (queda dentro de la manzana del mapa); el volumen, lo que describen el catálogo del IPC (citado por IAM
 * Venezuela) y la Guía de arquitectura de Caracas. Va desde 1911. Ninguna altura está medida.
 * El Teatro Principal no se dibuja: ninguna fuente da su número de pisos (docs/teatros-integracion.md). El
 * Teatro Caracas sí, desde que apareció la reseña del Diario de Avisos de 1854 (docs/teatro-caracas-integracion.md).
 */
import { rectanguloPx } from './marco.js'

const IAM = 'https://iamvenezuela.org/2015/08/teatro-nacional/'
const GUIA = 'https://guiaccs.com/obras/teatro-nacional/'
const ZINC = 0x9aa3a6 // TONO.ZINC (src/hitos/piezas.js): los datos no cargan las piezas

/** Recuadro del plano de 1936 (lados de 48,2, 25,0, 48,6 y 25,1 m): el rectángulo medio. */
export const TEATRO_NACIONAL = Object.freeze({
  largo: 48.4, ancho: 25, // de la fachada (este) al fondo (oeste), y de norte a sur
  vestibulo: 8, // fondo del primer cuerpo; sin fuente
  patio: 15, // «el patio, de 15 metros de diámetro» (Guía)
  niveles: 3, altoNivel: 4.6, // «de tres niveles» (IPC); el alto, proporción
  atrio: 7.4, calleSur: 6.2, // lo que queda libre hasta el borde de la manzana del mapa, al este y al sur
})
const T = TEATRO_NACIONAL
// El medio de la fachada, sobre el lado este del recuadro: entre (8837, 7950) y (8827, 7999) del plano de 1936.
// +a entra hacia el oeste (a lo largo del teatro) y +b queda a la derecha de quien entra: al norte.
const marco = { x: 8832, y: 7974.5, eje: [-0.9764, -0.2161] }

const ALTO_VESTIBULO = 2 * T.altoNivel
const ALTO_SALA = T.niveles * T.altoNivel
const largoSala = T.largo - T.vestibulo
const aSala = T.vestibulo + largoSala / 2
const AFUERA = [-1, 0] // la fachada mira hacia −a: al este, a la avenida Sur
const recuadro = rectanguloPx(marco, T.largo, T.ancho, T.largo / 2, 0)
// la reserva suma el atrio de delante y la franja hasta la calle del sur: sin casas entre el teatro y sus calles
const reserva = rectanguloPx(marco, T.largo + T.atrio, T.ancho + T.calleSur, (T.largo - T.atrio) / 2, -T.calleSur / 2)

/** Una hilera de vanos de un costado, en el cuerpo de la sala. */
const costado = (lado, piso) => ({
  tipo: 'ventanas', a: aSala, b: (lado * T.ancho) / 2, mira: [0, lado], largo: largoSala * 0.9, n: 7,
  y: piso * T.altoNivel + T.altoNivel * 0.2, ancho: 1.3, alto: T.altoNivel * 0.55, arco: false,
})

export const teatroNacional = Object.freeze({
  id: 'teatro-nacional', nombre: 'Teatro Nacional', ...marco, nace: 4, muere: 0,
  planta: [recuadro], suprime: [reserva], sinArboles: [reserva], solarCompleto: true,
  partes: [
    // «tres cuerpos»: el del vestíbulo y las escaleras, de dos pisos y azotea con antepecho…
    { tipo: 'cuerpo', a: T.vestibulo / 2, b: 0, giro: Math.PI / 2, largo: T.ancho, ancho: T.vestibulo, alto: ALTO_VESTIBULO, techo: 'plano' },
    // …y la sala (platea, palcos y galería: tres niveles) con el escenario, bajo una cubierta de armaduras metálicas
    { tipo: 'cuerpo', a: aSala, b: 0, largo: largoSala, ancho: T.ancho, alto: ALTO_SALA, altoTecho: 3.2, teja: ZINC },
    // la fachada: tres puertas de medio punto abajo y tres vanos adintelados arriba…
    { tipo: 'ventanas', a: 0, b: 0, mira: AFUERA, largo: 9, n: 3, y: 0, ancho: 2, alto: T.altoNivel * 0.82, arco: true },
    { tipo: 'ventanas', a: 0, b: 0, mira: AFUERA, largo: 9, n: 3, y: T.altoNivel + 0.9, ancho: 1.6, alto: T.altoNivel * 0.6, arco: false },
    // …entre «dos pares de columnas pareadas» sobre un podio, que llevan los mascarones (no se modelan)
    ...[-6.9, -5.5, 5.5, 6.9].map((b) => ({ tipo: 'cuerpo', a: -0.45, b, largo: 0.8, ancho: 0.8, alto: ALTO_VESTIBULO, techo: 'plano' })),
    // «rematando al centro en un relieve que representa el escudo de Venezuela»
    { tipo: 'remateConEscudo', a: 0, b: 0, h: ALTO_VESTIBULO, mira: AFUERA, ancho: 6, alto: 2.2 },
    // los costados: dos pisos de vanos adintelados
    ...[-1, 1].flatMap((lado) => [0, 1].map((piso) => costado(lado, piso))),
  ],
  fuente: `Recuadro rayado «Teatro Nacional» del plano DCN de 1936, contrastado con el del plano de Razetti de 1911 («Teatro Nacional — Av. Sur — Esquina Los Cipreses») y con el de 1946; Catálogo del Patrimonio Cultural Venezolano 2004–2007 del IPC, citado por IAM Venezuela (${IAM}): planta rectangular de tres niveles, platea en herradura, fachada con dos pares de columnas pareadas que llevan los mascarones de la tragedia y la comedia, tres vanos de medio punto abajo y tres adintelados arriba, antepecho con balaustres y escudo al centro; Guía de arquitectura y paisaje de Caracas (${GUIA}): tres cuerpos, patio de 15 m de diámetro, cubierta sobre armaduras metálicas; inauguración el 11-6-1905: Fundación Arquitectura y Ciudad, https://fundaayc.com/2025/07/21/1905-inauguracion-del-teatro-nacional/`,
  verificar: [
    'Alturas sin fuente: ninguna está medida. Los tres niveles de la sala son los del IPC y los dos pisos del frente, los de su fachada; los 4,6 m por nivel, proporción.',
    'Planta de 48,4 × 25 m (1.210 m²): el rectángulo medio del recuadro del plano de 1936. La Fundación Arquitectura y Ciudad da 1.310 m² para el teatro, sin fuente.',
    'Hacia dónde mira la fachada no lo dice ninguna fuente escrita: va al este porque el recuadro es largo de este a oeste, el plano deja un atrio de unos 7 m entre su lado este y la avenida Sur, y la leyenda de 1911 lo pone sobre esa avenida.',
    'Lugar: el del recuadro de 1936, que cae entero dentro de la manzana del mapa (U1772-0077). El frente sur de esa manzana queda unos 6 m al sur del que dibuja el plano: la reserva llega hasta él para que no queden casas entre el teatro y la calle.',
    'El reparto en vestíbulo (8 m) y sala con escenario no está medido: la Guía solo da el diámetro del patio (15 m). La sala y el escenario van bajo un solo tejado, sin torre de tramoya; el color de zinc es interpretación de «armaduras metálicas».',
    'El descrito es el edificio de hoy, restaurado en 2011. Que la fachada sea la de 1905 no está probado con una vista fechada y con licencia; la marquesina de hierro y vidrio que el IPC describe y la restauración quitó no se modela, porque no se halló desde cuándo estuvo.',
    'Los mascarones (Ángel Cabré), las balaustradas, las pilastras y el podio no se modelan; las columnas van como pilares cuadrados, de a dos. Color: la cal de los demás hitos; Wikipedia, sin cita, dice que el original era crema.',
    'Va igual en 1911, 1936 y 1946: no se halló ninguna reforma anterior a 1949.',
  ],
})
