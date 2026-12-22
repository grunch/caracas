// La puerta de #799 y #970 (R2 y R4 de specs/13): ninguna casa de 1772 con techo en el núcleo de calzada de las calles de 1772 que
// dibuja el sitio (public/plano/calles-1772.png: los tramos medibles de tools/geo/referencias/1772-calles-1936.json,
// con el núcleo de tools/calles-epoca-lib.mjs), ni con paredes dentro de su ancho documentado (8,4 m, menos 0,2 m de
// roce por lado; el alero sí vuela sobre la calle). Los techos son los que dibuja el visor en 1772 (tools/cubiertas-lib.mjs)
// con los hitos puestos (suprimirTechos), como tools/techos-bajo-hitos.mjs; la altura no se mira.
//
// Uso: node tools/techos-en-calzada-1772.mjs [--json <salida>]
// Sale con 1 si alguna casa tiene AREA_MINIMA_M2 o más en uno de los dos.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { ShapeUtils, Vector2 } from 'three'
import { decodificarPak } from '../src/pak.js'
import { crearCoords } from '../src/coords.js'
import { suprimirTechos, zonasDeSupresion } from '../src/hitos/suprimir.js'
import { HITOS } from '../src/hitos/datos/index.js'
import { cubiertasDeEpoca } from './cubiertas-lib.mjs'
import { tramosDibujables, NUCLEO_M } from './calles-epoca-lib.mjs'
import { ANCHO_CALLE_1772_M } from './manzanas-1772-lib.mjs'
import { metrosEnCalzada, invasiones, AREA_MINIMA_M2 } from './techos-en-calzada-1772-lib.mjs'

const EPOCA_1772 = 1
const ROCE_M = 0.2 // lo que la vectorización mueve una pared, a cada lado
const ANCHO_LIBRE_M = ANCHO_CALLE_1772_M - 2 * ROCE_M
const args = process.argv.slice(2)
const json = args.includes('--json') ? args[args.indexOf('--json') + 1] : null
const desconocido = args.find((a) => a.startsWith('--') && a !== '--json')
if (desconocido) {
  console.error(`techos-en-calzada-1772: no conozco ${desconocido}`)
  process.exit(2)
}

const comoBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
const pak = readFileSync('public/datos/ciudad.pak')
const datos = decodificarPak(comoBuffer(gunzipSync(pak)), {
  vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array, historia1946: Uint8Array, marcos: Float32Array,
  alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array,
})
const { plano } = JSON.parse(readFileSync('public/datos/ciudad.json', 'utf8'))
const coords = crearCoords(plano)
const ciudad = { ...datos, vida: suprimirTechos(datos, zonasDeSupresion(HITOS)) }
const { triangulos } = cubiertasDeEpoca(ciudad, coords, { epoca: EPOCA_1772, altura: () => 0 })
const ejes = tramosDibujables(JSON.parse(readFileSync('tools/geo/referencias/1772-calles-1936.json', 'utf8'))).map((t) => t.puntos)
const medir = (tris, nucleoM) => invasiones(metrosEnCalzada(tris, ejes, { nucleoM, metro: plano.metro }))
const malas = medir(triangulos, NUCLEO_M)
// las paredes: la huella de las casas que siguen en pie, triangulada. El alero vuela sobre la calle; la pared no
const enPie = new Set(triangulos.map((t) => t.techo))
const huellas = [...enPie].flatMap((techo) => {
  const [inicio, n] = datos.techos.subarray(techo * 4, techo * 4 + 2)
  const anillo = Array.from({ length: n }, (_, k) => [datos.vertices[2 * (inicio + k)], datos.vertices[2 * (inicio + k) + 1]])
  return ShapeUtils.triangulateShape(anillo.map(([x, y]) => new Vector2(x, y)), []).map((t) => ({ techo, puntos: t.map((k) => anillo[k]) }))
})
const estrechan = medir(huellas, ANCHO_LIBRE_M)

if (json) {
  writeFileSync(json, `${JSON.stringify({
    alcance: 'Casas en pie en 1772, con los hitos puestos, con techo en el núcleo de calzada (casas, #799) o con paredes en el ancho documentado de la calle (estrechan, #970).',
    pak_sha256: createHash('sha256').update(pak).digest('hex'), nucleoM: NUCLEO_M, anchoLibreM: ANCHO_LIBRE_M, areaMinimaM2: AREA_MINIMA_M2, casas: malas, estrechan,
  }, null, 2)}\n`)
}
for (const { techo, m2 } of malas) console.log(`techo ${techo}: ${m2} m² sobre la calzada de 1772`)
console.log(`${malas.length} casas de 1772 con ${AREA_MINIMA_M2} m² o más de techo sobre el núcleo de calzada (${ejes.length} tramos, ${NUCLEO_M} m)`)
for (const { techo, m2 } of estrechan) console.log(`techo ${techo}: ${m2} m² de casa dentro del ancho de la calle`)
console.log(`${estrechan.length} casas de 1772 con paredes dentro de los ${ANCHO_LIBRE_M} m de la calle (R4)`)
if (malas.length || estrechan.length) process.exitCode = 1
