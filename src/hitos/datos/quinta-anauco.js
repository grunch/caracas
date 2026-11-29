/**
 * La Quinta de Anauco (issue #262): la casa de campo de los Mijares de Solórzano, de hacia 1797, en las riberas del
 * Anauco (hoy el Museo de Arte Colonial, en San Bernardino). La planta es el bloque con patio que dibuja el plano
 * DCN de 1936 (docs/quinta-anauco-georreferencia.json), contrastado con el de 1946 y con la huella de OpenStreetMap;
 * las épocas salen de la fuente escrita (docs/quinta-anauco-integracion.md): la casa está en pie desde 1797 y no
 * sufrió el terremoto de 1812, así que nace en 1843, la primera época del mapa después de construida. Ningún plano
 * anterior a 1936 llega a este lugar: la planta de 1936 se lleva hacia atrás, y la ficha de cada época lo dice.
 * Es una envolvente de un piso con tejado de teja (el IPC habla de «techos rojos producto de las tejas»); ninguna
 * altura está publicada. Lo que no tiene fuente queda en `verificar`.
 *
 * El marco: el origen es el centro del bloque; el eje corre a lo largo de la casa hacia el norte (ligeramente al
 * este); a = metros sobre el eje, b = metros a su derecha (el este). No tiene constructor propio: se arma con la
 * parte `cuerpo` de src/hitos/partes.js, como la Casa Natal.
 */
import { rectanguloPx } from './marco.js'

/** El centro y el eje del bloque leídos en el mosaico de 1936 (0,5 m por píxel). */
export const MARCO = Object.freeze({ x: 12328.4, y: 5514.6, eje: Object.freeze([0.132, -0.991]) })
/** El bloque y el patio que dibuja el plano de 1936, en metros del marco. */
export const BLOQUE = Object.freeze({ largo: 68.8, ancho: 28.3 })
export const PATIO = Object.freeze({ a0: -13.1, a1: 3.9, b0: -9.1, b1: 7.9 }) // 17 × 17 m, hacia el sur del centro
export const ALTO_M = 4.5 // estimado: un piso de casa de campo colonial, como la Casa Natal (4,2 a 5 m); sin medida
const ALTO_TECHO_ANCHA = 2.4 // las crujías anchas, con el caballete atravesado
const ALTO_TECHO_ANGOSTA = 1.3 // las dos crujías del patio, con el caballete a lo largo y sin alero al patio

const medio = BLOQUE.ancho / 2
const [norte, sur] = [BLOQUE.largo / 2, -BLOQUE.largo / 2]
const mitadNorte = (PATIO.a1 + norte) / 2
/**
 * Lo techado: el bloque menos el patio. El cuerpo del norte (30,5 m sin patio en el plano) se parte en dos crujías
 * para que el tejado no pase de 2,4 m: el plano no dibuja su interior. `cumbrera: 'b'` corre atravesada (con alero);
 * `'a'`, a lo largo de la casa, sin alero (da al patio y al costado).
 */
export const CRUJIAS = Object.freeze([
  { nombre: 'sur', a0: sur, a1: PATIO.a0, b0: -medio, b1: medio, cumbrera: 'b' },
  { nombre: 'oeste', a0: PATIO.a0, a1: PATIO.a1, b0: -medio, b1: PATIO.b0, cumbrera: 'a' },
  { nombre: 'este', a0: PATIO.a0, a1: PATIO.a1, b0: PATIO.b1, b1: medio, cumbrera: 'a' },
  { nombre: 'norte-1', a0: PATIO.a1, a1: mitadNorte, b0: -medio, b1: medio, cumbrera: 'b' },
  { nombre: 'norte-2', a0: mitadNorte, a1: norte, b0: -medio, b1: medio, cumbrera: 'b' },
].map(Object.freeze))

const cuerpos = CRUJIAS.map(({ a0, a1, b0, b1, cumbrera }) => {
  const [la, lb] = [a1 - a0, b1 - b0]
  const comun = { tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, alto: ALTO_M }
  return cumbrera === 'b'
    ? { ...comun, giro: Math.PI / 2, largo: lb, ancho: la, altoTecho: ALTO_TECHO_ANCHA }
    : { ...comun, largo: la, ancho: lb, altoTecho: ALTO_TECHO_ANGOSTA, alero: 0 }
})

const rect = ({ a0, a1, b0, b1 }) => rectanguloPx(MARCO, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const techado = CRUJIAS.map(rect)
// lo que el hito reserva: el bloque mismo, sin holgura; el anexo del oeste y los árboles del plano son ajenos
const bloque = [rectanguloPx(MARCO, BLOQUE.largo, BLOQUE.ancho)]

const DHV = 'Carlos F. Duarte, «Quinta de Anauco», Diccionario de Historia de Venezuela, Fundación Empresas Polar: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/q/quinta-de-anauco/'
const IPC = 'IPC, Catálogo del Patrimonio Cultural Venezolano 2004-2007, municipio Libertador, «Lo construido», p. 82: https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf'
const OSM = 'OpenStreetMap, way 232072818 «Quinta de Anauco» (© OpenStreetMap contributors, ODbL 1.0): https://www.openstreetmap.org/way/232072818'

export const quintaAnauco = Object.freeze({
  // Nace en 1843: la casa se terminó «durante 1797» (probable) y «no sufrió daño alguno» en 1812 (DHV); 1843 es la
  // primera época posterior. No muere: sigue en pie (Monumento Histórico Nacional desde 1978).
  id: 'quinta-anauco', nombre: 'Quinta de Anauco', ...MARCO, nace: 2, muere: 0,
  planta: techado, suprime: bloque, sinArboles: bloque, solarCompleto: true,
  // Una envolvente: cinco crujías de un piso con teja alrededor del patio. Sin corredores, columnas, zaguán ni portón.
  partes: cuerpos,
  fuente: `${DHV} (Juan Javier Mijares de Solórzano adquirió un terreno de media fanegada junto a la estancia heredada de su madre, «vendido por 125 pesos el 9 de diciembre de 1796» —que él fuera el comprador de esa venta es lectura nuestra—; las casas «debieron terminarse durante 1797»; sin daño en 1812; arrendada en 1825 y comprada en 1827 por el marqués del Toro; Bolívar se hospedó del 2 al 5-7-1827; «Quinta de Anauco» desde esa época; de los Eraso desde enero de 1860; Monumento Histórico Nacional el 24-1-1978); ${IPC} (casa de campo de 1797; «techos rojos producto de las tejas» describe la casa de hoy; sede del Museo de Arte Colonial desde el 12-10-1961); bloque con patio del plano DCN de 1936, contrastado con el de 1946; ${OSM} (la huella actual, a 5 m del bloque del plano; su centro es además una de las anclas del calce, así que no es comprobación independiente)`,
  verificar: [
    'Alturas sin fuente: ninguna está medida ni publicada. Va un piso de 4,5 m (±1 m) con tejados de 1,3 a 2,4 m; el IPC solo dice que los techos son de teja, y lo dice de la casa de hoy.',
    'La planta es la del plano de 1936 (68,8 × 28,3 m, con un patio de 17 × 17 m), leída a 0,5 m por píxel, no mensura. Se lleva hacia atrás hasta 1843 sin prueba de que la casa no cambió: ningún plano anterior la dibuja (el de 1843 termina 370 m al oeste; en el de 1889 el lugar lo tapa el título; el de 1911 dibuja ahí el relieve).',
    'El plano de 1936 dibuja un solo patio; el cuerpo del norte (30,5 m) va partido en dos crujías para que el tejado no pase de 2,4 m: su interior no lo dibuja el plano. Wikipedia habla de «dos patios internos» y «varios niveles», pero ese texto es el que el IPC (p. 82) dedica a la Quinta Anauco Arriba, otra casa: no se usa.',
    'La fecha de 1797 es probable («debieron terminarse durante 1797», DHV), no documentada. El IPC la da por segura.',
    'La extensión de la finca no se conoce: el DHV solo cuantifica la media fanegada comprada en 1796, junto a una estancia heredada. La huerta, la alameda de palmas que describe Lisboa en 1852 (citado por Wikipedia, sin leer) y los cultivos no se modelan: los árboles alrededor son los que dibuja el plano de 1936 en todas las épocas.',
    'El anexo de 7 × 14 m que el plano de 1936 dibuja 7 m al oeste de la casa no se modela: función y fecha desconocidas.',
    'Corredores, columnas, zaguán, portón, el «pabellón de la Marquesa» de dos plantas al fondo (Wikipedia, sin fuente) y la fuente del patio traída en 1942 no se dibujan: sin vista de época con licencia.',
    'La restauración de 1958 a 1961 y la de 2001-2002 (Wikipedia) son posteriores a las épocas del mapa; la huella actual de OpenStreetMap (67,5 × 28,7 m) mide lo mismo que el bloque del plano de 1936 (a menos de 1,5 m por lado) y cae 5 m al sureste, dentro del error del calce (6 m en esta ancla); como el centro de esa huella es una de las anclas del calce (tools/geo/gcp/1936-wgs84.json), la coincidencia no es una comprobación independiente.',
  ],
})
