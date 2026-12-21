// La puerta de #799 (R2 de specs/13): ninguna casa de 1772 con techo en el núcleo de calzada de las calles de 1772 que
// dibuja el sitio (public/plano/calles-1772.png: los tramos medibles de tools/geo/referencias/1772-calles-1936.json,
// con el núcleo de tools/calles-epoca-lib.mjs). Los techos son los que dibuja el visor en 1772 (tools/cubiertas-lib.mjs)
// con los hitos puestos (suprimirTechos), como tools/techos-bajo-hitos.mjs; la altura no se mira.
//
// Uso: node tools/techos-en-calzada-1772.mjs [--json <salida>]
// Sale con 1 si alguna casa tiene AREA_MINIMA_M2 o más de techo sobre la calzada.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { decodificarPak } from '../src/pak.js'
import { crearCoords } from '../src/coords.js'
import { suprimirTechos, zonasDeSupresion } from '../src/hitos/suprimir.js'
import { HITOS } from '../src/hitos/datos/index.js'
import { cubiertasDeEpoca } from './cubiertas-lib.mjs'
import { tramosDibujables, NUCLEO_M } from './calles-epoca-lib.mjs'
import { metrosEnCalzada, invasiones, AREA_MINIMA_M2 } from './techos-en-calzada-1772-lib.mjs'

const EPOCA_1772 = 1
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
const malas = invasiones(metrosEnCalzada(triangulos, ejes, { nucleoM: NUCLEO_M, metro: plano.metro }))

if (json) {
  writeFileSync(json, `${JSON.stringify({
    alcance: 'Casas en pie en 1772, con los hitos puestos, con techo en el núcleo de calzada de las calles de 1772 que dibuja el sitio (#799).',
    pak_sha256: createHash('sha256').update(pak).digest('hex'), nucleoM: NUCLEO_M, areaMinimaM2: AREA_MINIMA_M2, casas: malas,
  }, null, 2)}\n`)
}
for (const { techo, m2 } of malas) console.log(`techo ${techo}: ${m2} m² sobre la calzada de 1772`)
console.log(`${malas.length} casas de 1772 con ${AREA_MINIMA_M2} m² o más de techo sobre el núcleo de calzada (${ejes.length} tramos, ${NUCLEO_M} m)`)
if (malas.length) process.exitCode = 1
