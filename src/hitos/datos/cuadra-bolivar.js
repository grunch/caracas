/**
 * La Cuadra de Bolívar (issue #369): la casa de campo de la familia Bolívar junto al Guaire, entre las esquinas
 * de Bárcenas y Las Piedras (hoy Oeste 18 con Sur 2, parroquia Santa Teresa). Juan Vicente Bolívar y Ponte
 * adquirió la posesión en 1750 «en terrenos de la finca El Palmito cerca del río Guaire»; muerto en 1786, su
 * viuda María de la Concepción Palacios «decidió edificar en la posesión una casa campestre» (Diccionario de
 * Historia de Venezuela). Por eso **no se dibuja en 1772**: la casa es posterior. Nace en 1843, la primera
 * época del mapa después de construida.
 *
 * La planta: el lote que el plano de Razetti de 1911 dibuja como figura propia entre huertas (sus dos muros
 * medianeros) y lo que el plano DCN de 1936 deja edificado dentro de él (una crujía sobre la calle, el blanco
 * del patio y otra crujía al fondo). Los dos planos no dibujan lo mismo por dentro; lo que se levanta es el
 * reparto de 1936, que es el plano base y no arrastra error de calce (docs/cuadra-bolivar-georreferencia.json).
 * Es una envolvente de un solo nivel con techo de tejas, lo que describe la Guía de arquitectura de Caracas;
 * ninguna altura está publicada. Lo que no tiene fuente queda en `verificar`.
 *
 * El marco: el origen es el centro del lote; el eje corre por la calle de Bárcenas a Las Piedras (al este);
 * a = metros sobre el eje, b = metros a su derecha (el sur, hacia el fondo del lote).
 */
import { rectanguloPx } from './marco.js'

/** El centro del lote y la dirección de la calle, en píxeles del mosaico de 1936 (0,5 m por píxel). */
export const MARCO = Object.freeze({ x: 8454.5, y: 9204.4, eje: Object.freeze([0.98489, 0.17316]) })
/** El lote edificado: 54 m de frente (los medianeros de 1911) por 27 m de fondo (lo edificado en 1936). */
export const LOTE = Object.freeze({ largo: 54, ancho: 27 })
/** El patio: el blanco que el plano de 1936 deja entre las dos crujías, abierto a los dos medianeros. */
export const PATIO = Object.freeze({ a0: -27, a1: 27, b0: -8, b1: 6 })
export const ALTO_M = 4.2 // estimado: un nivel de casa colonial, como la Casa Natal; sin medida publicada

const [norte, sur] = [-LOTE.ancho / 2, LOTE.ancho / 2]
const [oeste, este] = [-LOTE.largo / 2, LOTE.largo / 2]
/**
 * Las dos crujías que el plano de 1936 deja edificadas: la de la calle (5,5 m de fondo) y la del patio
 * posterior (7,5 m), las dos con la cumbrera a lo largo de la calle. Entre ellas, el patio ajardinado.
 */
export const CRUJIAS = Object.freeze([
  { nombre: 'calle', a0: oeste, a1: este, b0: norte, b1: PATIO.b0 },
  { nombre: 'fondo', a0: oeste, a1: este, b0: PATIO.b1, b1: sur },
].map(Object.freeze))

const cuerpos = CRUJIAS.map(({ a0, a1, b0, b1 }) => ({
  tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, alto: ALTO_M,
  largo: a1 - a0, ancho: b1 - b0, altoTecho: (b1 - b0) * 0.3,
}))

const rect = ({ a0, a1, b0, b1 }) => rectanguloPx(MARCO, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const techado = CRUJIAS.map(rect)
// lo que el hito reserva: el lote entero, patio incluido, sin holgura
const lote = [rectanguloPx(MARCO, LOTE.largo, LOTE.ancho)]

const DHV = 'Ildefonso Méndez Salcedo, «Cuadra Bolívar», Diccionario de Historia de Venezuela, Fundación Empresas Polar: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/cuadra-bolivar/'
const GUIA = 'Guía de arquitectura y paisaje de Caracas, ficha 70 «Cuadra de Bolívar, 1750» (firma MIP): https://guiaccs.com/obras/cuadra-de-bolivar/'
const FAC = 'Fundación Arquitectura y Ciudad, «1963• Proyecto de restauración de la Cuadra de Bolívar» (firma HVH, 15-9-2022): https://fundaayc.com/2022/09/15/1963-proyecto-de-restauracion-de-la-cuadra-de-bolivar/'
const OSM = 'OpenStreetMap, way 230383776 «Casa Colonial de la Familia Bolívar», addr:street «Avenida Oeste 18» (© OpenStreetMap contributors, ODbL 1.0): https://www.openstreetmap.org/way/230383776'

export const cuadraBolivar = Object.freeze({
  // Nace en 1843: la casa campestre la manda a edificar la viuda después de 1786 (DHV), y en 1789 el Cabildo
  // le concede el agua; 1843 es la primera época del mapa posterior. No muere: sigue en pie, hoy museo.
  id: 'cuadra-bolivar', nombre: 'Cuadra de Bolívar', ...MARCO, nace: 2, muere: 0,
  planta: techado, suprime: lote, sinArboles: lote, solarCompleto: true,
  // Una envolvente: dos crujías de un nivel con teja a los lados del patio. Sin corredores, pileta, zaguán,
  // caballeriza ni cocina de leña: ninguna vista de época con licencia, y la casa de hoy es reconstrucción.
  partes: cuerpos,
  fuente: `${DHV} (posesión «adquirida en 1750 por Juan Vicente Bolívar y Ponte en terrenos de la finca El Palmito cerca del río Guaire»; «Muerto Bolívar y Ponte en 1786», su viuda María de la Concepción Palacios «decidió edificar en la posesión una casa campestre»; paja de agua concedida el 30 de julio de 1789; «una buena parte del terreno fue parcelada y vendida»; usos de ebanistería, embotelladora, lavandería, casa de vecindad y depósito de materiales; traspaso a la Nación el 12 de mayo de 1941; Monumento Histórico Nacional en 1959; restauración decretada en 1963 e inauguración como museo el 26 de julio de 1967; reinaugurada el 24 de junio de 1971); ${GUIA} («casa colonial en esquina con patio, que perteneció al padre del Libertador», «de planta rectangular y grandes dimensiones», «un patio ajardinado medianero con una pileta central y corredores de caña y madera que dan acceso a las habitaciones», «la cuadra o caballeriza con salida directa a la calle, ubicada en el patio posterior», «de techo de tejas y un solo nivel»; dirección «Oeste 18 con Sur 2, de Barcenas a Piedra, Parroquia Santa Teresa»); ${FAC} (la casa «ubicada entre las esquinas de Piedras y Bárcenas (Av. Oeste 18 con Sur 2)»; en la esquina de Bárcenas «se hallaba una cochera», donde «originalmente estaba ubicada la cocina, los lavaderos y las caballerizas»); figura propia entre huertas del plano de Razetti de 1911 y reparto de lo edificado del plano DCN de 1936; ${OSM}`,
  verificar: [
    'Alturas sin fuente: ninguna está medida ni publicada. Va un nivel de 4,2 m (±1 m) con tejados de teja a dos aguas de 1,6 a 2,2 m; la Guía solo dice «de techo de tejas y un solo nivel».',
    'El plano de 1911 y el de 1936 no dibujan lo mismo por dentro: Razetti dibuja la casa como una franja edificada de unos 12 m de fondo sobre la calle, con un patio chico al oeste y huerta detrás; el DCN de 1936 deja una crujía de 5,5 m sobre la calle, 14 m de blanco y otra crujía de 7,5 m al fondo. Se levanta el reparto de 1936 (plano base, 0,5 m por píxel, sin error de calce) y la diferencia queda declarada. El fondo de la crujía trasera va con ±2 m.',
    'La planta se lleva hacia atrás a 1843 y a 1889 sin prueba de que la casa no cambió: el plano de Jesurún de 1843 no dibuja el interior de las manzanas y el de Mestre de 1889 tampoco traza esta casa.',
    'Ningún plano rotula la casa: en 1936 era propiedad privada (casa de vecindad y depósito) y el DCN solo raya los edificios públicos. La identificación del lote se apoya en la dirección de las fuentes escritas y en la huella de hoy de OpenStreetMap, cuyo centro de área cae 9,7 m del centro del lote del modelo (7,4 m al este y 6,3 m al norte) y que mide 61,7 × 32,5 m (2.032 m²) contra 54 × 27 (1.458 m²). Es trazado a mano sobre imágenes, no mensura.',
    'El terreno fue parcelado y vendido en parte (DHV) y el Centro Simón Bolívar compró en 1963 «las construcciones existentes hasta la esquina de Bárcenas» para recuperar «la antigua extensión»: la extensión de 1843, la de 1936 y la de hoy no tienen por qué coincidir, y ninguna fuente dice cuánto se perdió ni cuándo. El modelo usa una sola planta para las cinco épocas.',
    'La casa de hoy es una reconstrucción de los años sesenta: la Fundación Arquitectura y Ciudad cuenta que «siguiendo el trazado de las bases de las fundaciones se pudo demoler paredes y rehacer muros» y que los techos de caña y mangle y las tejas se rehicieron con material de otras edificaciones. Las fotos actuales no prueban las fachadas de época, y no se usan.',
    'Corredores de caña y madera, pileta del patio, cocina de leña con campana, caballeriza con salida a la calle y zaguán no se dibujan: la Guía los describe en la casa restaurada, sin planta ni medidas.',
    'La huerta que el plano de 1911 raya al sur del lote (el resto de la posesión) no se modela: no se halló su extensión en ninguna fuente.',
  ],
})
