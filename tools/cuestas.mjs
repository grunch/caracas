// Uso desde la raíz con el paquete completo: node tools/cuestas.mjs
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decodificarPak} from '../src/pak.js'
import {crearCoords} from '../src/coords.js'
import {suprimirTechos,zonasDeSupresion} from '../src/hitos/suprimir.js'
import {HITOS} from '../src/hitos/datos/index.js'
import {prepararCasas} from '../src/ciudad.js'
import {esDePatio} from '../src/alas.js'
import {crearRelieve,decodificarRelieve,baseEnCuesta} from '../src/relieve.js'
const leerJson=p=>JSON.parse(readFileSync(p))
const comoBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
const pak = readFileSync('public/datos/ciudad.pak')
const datos = decodificarPak(comoBuffer(gunzipSync(pak)), {
  vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array, historia1946: Uint8Array, marcos: Float32Array,
  alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array,
})
const { plano } = leerJson('public/datos/ciudad.json')
const coords = crearCoords(plano)
const ciudad = { ...datos, vida: suprimirTechos(datos, zonasDeSupresion(HITOS)) }
const r=crearRelieve(decodificarRelieve(comoBuffer(readFileSync('public/datos/relieve.bin'))),coords.hoja)
const altura=(x,z)=>1.3*r.alturaEn(x,z)
const {casas}=prepararCasas(ciudad,coords)

// Misma población para las dos mediciones. Son las esquinas interiores
// del marco antes de recortar cada faldón, como en #982.
const años = [1772, 1843, 1889, 1911, 1936, 1946]
function desnivel(casa) {
  const { origen, eu, ev, alas } = casa.marco
  let alta = -Infinity
  for (const a of alas) {
    if (a.tipo < 3) continue
    for (const u of [a.u0, a.u1]) for (const v of [a.v0, a.v1]) {
      const [x, z] = origen.map((o, i) => o + u * eu[i] + v * ev[i])
      alta = Math.max(alta, altura(x, z))
    }
  }
  const base = altura(...casa.centro)
  return { antes: alta - base, despues: alta - baseEnCuesta(base, alta) }
}

console.table(años.map((año, i) => {
  const epoca = i + 1
  const vivas = casas.filter(c => c.huella && c.marco?.alas.some(a => a.tipo >= 3)
    && c.etapas.some(t => t.nace <= epoca && (!t.muere || t.muere > epoca)
      && esDePatio(t.estilo, c.semilla, t.nace)))
  const d = vivas.map(desnivel)
  const cuenta = (campo, limite) => d.filter(v => v[campo] > limite).length
  return { año, casas: d.length, tocaAntes: cuenta('antes', 2.3), tapaAntes: cuenta('antes', 3.5),
    tocaDespues: cuenta('despues', 2.3), tapaDespues: cuenta('despues', 3.5) }
}))
