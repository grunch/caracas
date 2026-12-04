/**
 * El paseo de El Calvario como lo dibuja el plano de Mestre de 1889 (#436): los caminos en zigzag y la explanada, los
 * jardines y el abanico de la escalinata del este. Es **solo suelo**, como la huella del Hipódromo de 1889
 * (src/hitos/datos/ocio-1889.js): prismas de 15 cm que siguen el terreno vértice a vértice. La capilla de Lourdes y el
 * Arco de la Federación ya son hitos (src/hitos/datos/calvario.js); las estatuas no se levantan, porque ninguna fuente
 * da sus medidas.
 *
 * El trazado sale del plano calzado con tools/geo/calvario_paseo.py (src/hitos/datos/calvario-paseo-trazado.js). El
 * cerro está mal calzado en 1889 (la capilla queda 25 m corrida, la punta del estanque 63 m): el script lo lleva al
 * mosaico con una semejanza ajustada a cuatro puntos del cerro y recorta lo que cae en la capilla o en una manzana de
 * 1889. Las cifras están en docs/calvario-paseo-georreferencia.json.
 *
 * Vive solo en la época de 1889: los planos de 1911, 1936 y 1946 dibujan otros caminos (el paseo se rehízo), y no se
 * modelan aquí.
 */
import { ShapeUtils, Vector2 } from 'three'
import { METRO } from './marco.js'
import { PASEO_1889 } from './calvario-paseo-trazado.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'
const P36 = 'plano DCN de 1936 (el escaneo base)'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti)'
const ALMANDOZ = 'Arturo Almandoz Marte, «Retratos, hitos y bastidores: obras públicas e impresiones viajeras en la Caracas guzmancista, I», El Archivo (2021): https://elarchivo.org/retratos-hitos-y-bastidores-obras-publicas-e-impresiones-viajeras-en-la-caracas-guzmancista-i/'

export const ALTO_SUELO_M = 0.15 // una losa a ras, como la huella del Hipódromo: lo justo para que el suelo no la tape
export const LADO_MAXIMO_M = 16 // ningún triángulo con un lado más largo: cada vértice toma su cota (el relieve va en celdas de unos 24 m)
const TIERRA = 0xb39a72 // TONO.TIERRA de src/hitos/piezas.js (los datos no cargan las piezas)
const PIEDRA = 0x8a8378 // TONO.PIEDRA
const MAT_JARDIN = 3 // MAT.JARDIN de src/hitos/lienzo.js; con el color [0, 0, −1], césped liso, sin canteros
const CESPED = Object.freeze([0, 0, -1])

/** El marco del hito: la capilla de Lourdes, con el eje al este (a hacia el este, b hacia el sur, en metros). */
export const MARCO_PASEO = Object.freeze({ x: 7370, y: 6990, eje: Object.freeze([1, 0]) })

const aMetros = ([px, py]) => [(px - MARCO_PASEO.x) * METRO, (py - MARCO_PASEO.y) * METRO]
const pares = (plano) => Array.from({ length: plano.length / 2 }, (_, i) => [plano[2 * i], plano[2 * i + 1]])
const largo = ([a0, b0], [a1, b1]) => Math.hypot(a1 - a0, b1 - b0)

/** Parte el triángulo por la mitad de su lado más largo hasta que ningún lado pase de `lado` metros. */
export function partirTriangulo(triangulo, lado = LADO_MAXIMO_M) {
  const listos = []
  const pendientes = [triangulo]
  while (pendientes.length) {
    const t = pendientes.pop()
    const lados = [0, 1, 2].map((i) => largo(t[i], t[(i + 1) % 3]))
    const i = lados.indexOf(Math.max(...lados))
    if (lados[i] <= lado) { listos.push(t); continue }
    const [p, q, r] = [t[i], t[(i + 1) % 3], t[(i + 2) % 3]]
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
    pendientes.push([p, m, r], [m, q, r])
  }
  return listos
}

/** Un polígono [contorno, ...huecos] (anillos planos en píxeles) en triángulos de metros del marco, de lado acotado. */
export function triangularPoligono([contorno, ...huecos], lado = LADO_MAXIMO_M) {
  const [c, hs] = [pares(contorno).map(aMetros), huecos.map((h) => pares(h).map(aMetros))]
  const todos = [...c, ...hs.flat()]
  const v = (anillo) => anillo.map(([a, b]) => new Vector2(a, b))
  return ShapeUtils.triangulateShape(v(c), hs.map(v)).flatMap(([i, j, k]) => partirTriangulo([todos[i], todos[j], todos[k]], lado))
}

const triangulos = (poligonos) => poligonos.flatMap((p) => triangularPoligono(p))
const suelo = (poligonos, medidas) => ({ tipo: 'prismas', poligonos: triangulos(poligonos), alto: ALTO_SUELO_M, sobreTerreno: true, ...medidas })

export const paseoCalvario = Object.freeze({
  // Nace en 1889 y muere en 1911: es el trazado del plano de Mestre; el de Razetti dibuja otros caminos.
  id: 'calvario-paseo', nombre: 'Paseo de El Calvario', ...MARCO_PASEO, nace: 3, muere: 4,
  // se camina, como una plaza; no reserva nada: el trazado ya viene sin las manzanas de 1889 ni la capilla
  // planta vacía: los pasos de retiro (hitosConPlanta) no lo ven y no retira manzanas
  planta: [], transitable: true,
  partes: [
    suelo(PASEO_1889.caminos, { color: TIERRA }),
    suelo(PASEO_1889.jardines, { color: CESPED, mat: MAT_JARDIN }),
    suelo(PASEO_1889.escalinata, { color: PIEDRA }),
  ],
  fuente: `${P89} (el cerro de El Calvario con sus caminos en zigzag y la explanada en el papel crema entre dos líneas, los jardines en verde y un abanico rayado al este, al pie del cerro); ${P11} (otros caminos, con el rótulo «EL CALVARIO»); ${P36} (la capilla, el pie del Viaducto Unión y el abanico de las «Escalinatas», que sirven para calzar el cerro); ${ALMANDOZ} (el paseo, inaugurado en 1873)`,
  verificar: [
    'Trazado leído por color sobre el plano de 1889 calzado, con un calce local de cuatro puntos (capilla, pie del Viaducto Unión, escalinata y punta del estanque): residuos de 3 a 4 m; dejando uno fuera, de 5 a 15 m. Los puntos de 1936 se toman por fijos, aunque el paseo pudo cambiar entre 1889 y 1936.',
    'Que el abanico rayado del este sea la escalinata es inferencia: el plano de 1889 no lo rotula; el de 1936 rotula «Escalinatas» el mismo abanico.',
    'No se levantan las estatuas, las balaustradas ni los muros de las terrazas: ninguna fuente consultada da sus medidas. Las terrazas no se nivelan: el suelo sigue el terreno de hoy.',
    'Lo que el trazado pisa de una manzana de 1889 o de la capilla se recorta: el calce local no es exacto.',
  ],
})

export const calvarioPaseo = Object.freeze([paseoCalvario])
