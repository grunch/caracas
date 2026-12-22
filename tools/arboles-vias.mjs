// Los árboles que tapan el tren (#554): copia un arboles.bin sin las épocas en que la copa de cada árbol cae sobre
// la vía de una ruta con tren o sobre el lecho de una vía de los hitos (tools/arboles-vias-lib.mjs), y sin los que en
// 1772 quedan plantados en el agua de esa época (tools/arboles-agua-lib.mjs, #977).
//
// Uso: node tools/arboles-vias.mjs <entrada.bin> <salida.bin> [--informe <informe.json>]
import { readFileSync, writeFileSync } from 'node:fs'
import { decodificarArboles } from '../src/arboles.js'
import { codificarArboles } from './arboles-lib.mjs'
import { lineasDeRutas, lineasDeHitos, retirarArbolesDeVias, holguraM, MARGEN_M } from './arboles-vias-lib.mjs'
import { retirarArbolesDelAgua } from './arboles-agua-lib.mjs'
import { METRO } from '../src/hitos/datos/marco.js'
import { AÑOS_DE_EPOCA } from '../src/fichas.js'
import { EPOCAS_DE_VIDA } from '../src/vida.js'
import { visibleEn } from '../src/epocas.js'

const HOLGURA_MINIMA_M = 1 // la medida de la salida: ninguna copa a menos de esto del lecho

const args = process.argv.slice(2)
const informe = args.includes('--informe') ? args[args.indexOf('--informe') + 1] : null
const [entrada, salida] = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--informe')
if (!entrada || !salida) {
  console.error('uso: node tools/arboles-vias.mjs <entrada.bin> <salida.bin> [--informe <informe.json>]')
  process.exit(2)
}

const bin = readFileSync(entrada)
const datos = decodificarArboles(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength))
const arboles = Array.from({ length: datos.n }, (_, i) => ({
  x: datos.x[i], y: datos.y[i], r: datos.radio[i] / METRO, nace: datos.nace[i], muere: datos.muere[i], silvestre: Boolean(datos.silvestre[i]),
}))
const lineas = [...lineasDeRutas(), ...lineasDeHitos()]
const { arboles: sinVias, retiradosPorEpoca } = retirarArbolesDeVias(arboles, lineas, { metro: METRO })
const cauces = JSON.parse(readFileSync(new URL('./geo/referencias/1772-cauces.json', import.meta.url), 'utf8'))
const EPOCA_1772 = AÑOS_DE_EPOCA.indexOf(1772)
const { arboles: quedan, retirados: enElAgua } = retirarArbolesDelAgua(sinVias, cauces.reserva, EPOCA_1772)
writeFileSync(salida, codificarArboles(quedan, METRO))

const enPie = (lista, e) => lista.filter((a) => visibleEn(a.nace, a.muere, e))
const vivaEn = (l, e) => visibleEn(l.nace, l.muere, e)
const porEpoca = AÑOS_DE_EPOCA.slice(0, EPOCAS_DE_VIDA).map((año, e) => {
  const lineasEn = lineas.filter((l) => vivaEn(l, e))
  const cerca = enPie(quedan, e).filter((a) => lineasEn.some((l) => holguraM(a, l, METRO) < HOLGURA_MINIMA_M)).length
  return { año, antes: enPie(arboles, e).length, retirados: retiradosPorEpoca[e], retiradosDelAgua: e === EPOCA_1772 ? enElAgua : 0, despues: enPie(quedan, e).length, aMenosDe1m: cerca }
})
console.table(porEpoca)
console.log(`${entrada} → ${salida}: ${datos.n} → ${quedan.length} instancias (margen ${MARGEN_M} m); ${enElAgua} fuera del agua de 1772`)
if (informe) {
  writeFileSync(informe, `${JSON.stringify({
    alcance: 'Por época, los árboles en pie antes y después de retirar los que tapan la vía (#554), los retirados por la vía (retirados) y por estar en el agua de 1772 (retiradosDelAgua, #977), y los que quedan con la copa a menos de 1 m del lecho.',
    entrada, margenM: MARGEN_M, instanciasAntes: datos.n, instanciasDespues: quedan.length, porEpoca,
  }, null, 1)}\n`)
}
const fallan = porEpoca.filter((p) => p.aMenosDe1m > 0)
if (fallan.length) {
  console.error(`arboles-vias: quedan copas a menos de ${HOLGURA_MINIMA_M} m del lecho en ${fallan.map((p) => p.año).join(', ')}`)
  process.exit(1)
}
