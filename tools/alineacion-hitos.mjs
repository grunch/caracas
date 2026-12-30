// La puerta de #961 (R3 y R13 de specs/13): ningún hito se sale de la línea de fachada de sus vecinas, se hunde detrás
// de ella ni tiene casas genéricas entre él y su calle, en ninguna de las épocas en que está en pie. Lo que ya fallaba
// está en specs/reglas/alineacion-hitos.json: la puerta falla con lo nuevo y con lo que empeora, y avisa de lo resuelto.
//
// Los techos son los que dibuja el visor (tools/cubiertas-lib.mjs) con los hitos puestos (suprimirTechos). Los ejes, los
// de 1772 para 1772 y los de 1936 para las demás: el eje es solo la regla con que se comparan el hito y sus vecinas.
// Una plaza (`transitable`) no tiene fachada: no se mide.
//
// Uso: node tools/alineacion-hitos.mjs [--json <salida>] [--registrar] [--hito <id>]
//        --json       escribe todas las filas
//        --registrar  reescribe el registro con lo que falla hoy
//        --hito       imprime todos los frentes de ese hito, fallen o no
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { parseArgs } from 'node:util'
import { decodificarPak } from '../src/pak.js'
import { crearCoords } from '../src/coords.js'
import { suprimirTechos, zonasDeSupresion } from '../src/hitos/suprimir.js'
import { depurarCunas1772 } from '../src/manzanas/cunas-1772.js'
import { hitosConPlanta } from '../src/hitos/plantas.js'
import { HITOS } from '../src/hitos/datos/index.js'
import { AÑOS_DE_EPOCA } from '../src/fichas.js'
import { visibleEn } from '../src/epocas.js'
import { cubiertasDeEpoca, prepararCubiertas } from './cubiertas-lib.mjs'
import { tramosDibujables } from './calles-epoca-lib.mjs'
import { ALCANCE_M, clasificar, compararConRegistro, entradaDeRegistro, frentesDeHito, plantasEnPie, redondearFrente, sinVuelo, tocaCaja } from './alineacion-hitos-lib.mjs'

const REGISTRO = 'specs/reglas/alineacion-hitos.json'
const EPOCA_1772 = 1
/** Las casas del tramo que sigue también dan la línea: hasta dónde se buscan alrededor del hito. */
const ENTORNO_M = 250

const { values: args } = parseArgs({ options: { json: { type: 'string' }, registrar: { type: 'boolean' }, hito: { type: 'string' } } })
const leerJson = (ruta) => JSON.parse(readFileSync(ruta, 'utf8'))
const comoBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
const pak = readFileSync('public/datos/ciudad.pak')
const empaquetados = decodificarPak(comoBuffer(gunzipSync(pak)), {
  vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array, historia1946: Uint8Array, marcos: Float32Array,
  alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array,
})
const { plano } = leerJson('public/datos/ciudad.json')
const coords = crearCoords(plano)
// sin las cuñas que el visor retira al cargar (#1051): si no, la puerta ve una casa que nadie ve
const { datos } = depurarCunas1772(empaquetados, plano.metro)
const ciudad = { ...datos, vida: suprimirTechos(datos, zonasDeSupresion(HITOS)) }
const preparada = prepararCubiertas(ciudad, coords)
const ejes1772 = tramosDibujables(leerJson('tools/geo/referencias/1772-calles-1936.json'))
const ejes1936 = leerJson('public/datos/calles-1936.json').ejes.map((puntos, i) => ({ tramo: `C1936-${i}`, puntos }))

const plantas = hitosConPlanta().filter((h) => !h.transitable)
const vive = ({ nace, muere }, e) => visibleEn(nace ?? 0, muere ?? 0, e)
const cajaCon = (puntos, m) => {
  const [xs, ys, d] = [puntos.map((p) => p[0]), puntos.map((p) => p[1]), m / plano.metro]
  return [Math.min(...xs) - d, Math.min(...ys) - d, Math.max(...xs) + d, Math.max(...ys) + d]
}

const filas = AÑOS_DE_EPOCA.flatMap((año, epoca) => {
  if (epoca < EPOCA_1772) return []
  const { triangulos } = cubiertasDeEpoca(ciudad, coords, { epoca, altura: () => 0, preparada })
  const planos = sinVuelo(triangulos).map(({ techo, puntos }) => ({ techo, puntos: puntos.map(([x, y]) => [x, y]) }))
  const ejes = epoca === EPOCA_1772 ? ejes1772 : ejes1936
  return plantasEnPie(plantas, (h) => vive(h, epoca)).flatMap((h) => {
    const caja = cajaCon(h.planta.flat(), ENTORNO_M)
    return frentesDeHito({
      poligonos: h.planta, metro: plano.metro,
      triangulos: planos.filter((t) => tocaCaja(t.puntos, caja)),
      ejes: ejes.filter((e) => tocaCaja(e.puntos, caja)),
    }).map((f) => ({ hito: h.id, año, ...f, fallas: clasificar(f) }))
  })
})

const imprimir = (fila) => {
  const f = redondearFrente(fila)
  const linea = f.saleM === null ? 'sin vecinas' : f.saleM >= 0 ? `sale ${f.saleM} m` : `hundido ${-f.saleM} m`
  const delante = f.delante.length ? ` · delante: ${f.delante.map((d) => `techo ${d.techo} (${d.frenteM} m)`).join(', ')}` : ''
  console.log(`${f.hito} · ${f.año} · ${f.tramo}: ${linea}${f.lineaDeContinuacion ? " (referencia del tramo contiguo)" : ""}, a ${f.hitoM} m del eje, ${f.frenteM} m de frente${delante}${f.fallas.length ? ` · ${f.fallas.join(', ')}` : ''}`)
}
if (args.hito) filas.filter((f) => f.hito === args.hito).forEach(imprimir)
if (args.json) writeFileSync(args.json, `${JSON.stringify({ pak_sha256: createHash('sha256').update(pak).digest('hex'), alcanceM: ALCANCE_M, filas: filas.map(redondearFrente) }, null, 1)}\n`)

const conFalla = filas.filter((f) => f.fallas.length)
if (args.registrar) {
  // un frente por línea: el diff de un arreglo son sus frentes
  const cabeza = {
    alcance: 'Los frentes de hito que ya fallaban la puerta de #961 (tools/alineacion-hitos.mjs). No son excepciones aceptadas, sino deuda medida: la puerta falla con lo que no está aquí y con lo que empeora. Al arreglar un hito, se saca su fila con --registrar.',
    pak_sha256: createHash('sha256').update(pak).digest('hex'),
  }
  const frentes = conFalla.map((f) => JSON.stringify(entradaDeRegistro(f)))
  writeFileSync(REGISTRO, `${JSON.stringify(cabeza, null, 1).slice(0, -2)},\n "frentes": [\n  ${frentes.join(',\n  ')}\n ]\n}\n`)
}
const { nuevas, resueltas } = compararConRegistro(filas, leerJson(REGISTRO).frentes)
nuevas.forEach(imprimir)
if (resueltas.length) console.log(`ya no fallan, sácalas con --registrar: ${resueltas.join(', ')}`)
for (const año of AÑOS_DE_EPOCA.slice(EPOCA_1772)) {
  const de = (clase) => conFalla.filter((f) => f.año === año && f.fallas.includes(clase)).length
  console.log(`${año}: ${filas.filter((f) => f.año === año).length} frentes · ${de('sale')} salen · ${de('hundido')} hundidos · ${de('calzada')} en la calzada · ${de('casa delante')} con casas delante`)
}
console.log(`${nuevas.length} frentes que fallan y no están en el registro, o empeoraron`)
if (nuevas.length) process.exitCode = 1
