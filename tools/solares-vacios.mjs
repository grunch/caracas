// La guardia del #566: ninguna marca de edificio cae sobre un solar vacío sin decirlo. Por época, mira qué hay bajo
// el punto de cada marca sin `clase` en pie: un techo de casa genérica como lo dibuja el visor
// (tools/cubiertas-lib.mjs, con los hitos puestos: suprimirTechos), la planta de un hito en pie o su recinto. Si no
// hay nada, el límite R9 de esa marca en specs/reglas/limites-<año>.json tiene que decirlo con el tipo «solar vacío»
// y su motivo.
//
// Uso: node tools/solares-vacios.mjs [--json <salida>]
// Sale con 1 si queda algún solar vacío sin su límite.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { decodificarPak } from '../src/pak.js'
import { crearCoords } from '../src/coords.js'
import { suprimirTechos, zonasDeSupresion } from '../src/hitos/suprimir.js'
import { hitosConPlanta } from '../src/hitos/plantas.js'
import { HITOS } from '../src/hitos/datos/index.js'
import { MARCAS } from '../src/marcas-datos.js'
import { AÑOS_DE_EPOCA } from '../src/fichas.js'
import { cubiertasDeEpoca, prepararCubiertas } from './cubiertas-lib.mjs'
import { huellasEnPie, marcasDeEdificio, queHayBajo, recintosEnEpoca, solaresSinLimite, solaresVaciosEnEpoca } from './solares-vacios-lib.mjs'

const args = process.argv.slice(2)
const json = args.includes('--json') ? args[args.indexOf('--json') + 1] : null
const desconocido = args.find((a, i) => a.startsWith('--') && a !== '--json' && args[i - 1] !== '--json')
if (desconocido) {
  console.error(`solares-vacios: no conozco ${desconocido}`)
  process.exit(2)
}

const comoBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
const pak = readFileSync('public/datos/ciudad.pak')
const datos = decodificarPak(comoBuffer(gunzipSync(pak)), {
  vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array, historia1946: Uint8Array, marcos: Float32Array,
  alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array,
})
const coords = crearCoords(JSON.parse(readFileSync('public/datos/ciudad.json', 'utf8')).plano)
const ciudad = { ...datos, vida: suprimirTechos(datos, zonasDeSupresion(HITOS)) }
const preparada = prepararCubiertas(ciudad, coords)
const plantas = hitosConPlanta()
const marcas = marcasDeEdificio(MARCAS, HITOS)
const limitesPorAño = Object.fromEntries(AÑOS_DE_EPOCA.slice(1).map((año) =>
  [año, JSON.parse(readFileSync(`specs/reglas/limites-${año}.json`, 'utf8')).marcas]))

const huellaDe = (t) => {
  const [inicio, n] = [datos.techos[t * 4], datos.techos[t * 4 + 1]]
  return Array.from({ length: n }, (_, k) => [datos.vertices[(inicio + k) * 2], datos.vertices[(inicio + k) * 2 + 1]])
}
const hitoVive = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)

const vacios = []
for (let epoca = 1; epoca < AÑOS_DE_EPOCA.length; epoca++) {
  const { triangulos } = cubiertasDeEpoca(ciudad, coords, { epoca, altura: () => 0, preparada })
  const recintos = recintosEnEpoca(plantas, epoca)
  const huellas = huellasEnPie(triangulos, huellaDe)
  const hitosEnPie = new Set(HITOS.filter((h) => hitoVive(h, epoca)).map((h) => h.id))
  vacios.push(...solaresVaciosEnEpoca(marcas, { epoca, triangulos, recintos, huellas, hitosEnPie }))
}
const sinLimite = solaresSinLimite(vacios, limitesPorAño, AÑOS_DE_EPOCA)

if (json) {
  writeFileSync(json, `${JSON.stringify({
    alcance: 'Por época, qué hay bajo el punto de cada marca de edificio (sin clase): techo de casa genérica (con los hitos puestos), planta o recinto de un hito en pie, o nada (#566).',
    pak_sha256: createHash('sha256').update(pak).digest('hex'),
    vacios: vacios.map((v) => ({ ...v, año: AÑOS_DE_EPOCA[v.epoca] })),
    sinLimite,
  }, null, 2)}\n`)
}
for (const v of vacios) {
  const falta = sinLimite.some((s) => s.id === v.id && s.epoca === v.epoca)
  console.log(`${v.id} · ${AÑOS_DE_EPOCA[v.epoca]}: solar vacío${falta ? ' SIN límite «solar vacío»' : ' (con su límite)'}`)
}
console.log(`${marcas.length} marcas de edificio · ${vacios.length} pares marca-época sobre suelo vacío · ${sinLimite.length} sin su límite`)
if (sinLimite.length) process.exitCode = 1
