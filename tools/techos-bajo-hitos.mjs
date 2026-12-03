// La puerta de #466: ningún hito queda dibujado encima de una casa genérica. Por hito y por época en que está
// en pie, cuenta las casas genéricas que tienen techo dentro de su planta, con los hitos puestos
// (suprimirTechos) y, si se pide, también sin ellos.
//
// Los techos son los que dibuja el visor (tools/cubiertas-lib.mjs: la geometría de src/ciudad.js con los pisos
// de la época); la planta, la del hito en píxeles del mosaico (src/hitos/plantas.js). La altura no se mira, así
// que no hace falta el relieve: lo que se compara son áreas en píxeles del plano.
//
// Uso: node tools/techos-bajo-hitos.mjs [--sin-hitos] [--json <salida>]
//        --sin-hitos  mide también la ciudad sin aplicar los hitos (la columna de referencia)
//        --json       escribe el informe
// Sale con 1 si algún hito tiene una casa genérica con techo dentro de su planta en alguna época en que vive.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { decodificarPak } from '../src/pak.js'
import { crearCoords } from '../src/coords.js'
import { suprimirTechos, zonasDeSupresion, compartenArea } from '../src/hitos/suprimir.js'
import { hitosConPlanta } from '../src/hitos/plantas.js'
import { HITOS } from '../src/hitos/datos/index.js'
import { AÑOS_DE_EPOCA } from '../src/fichas.js'
import { desempacarVida } from '../src/vida.js'
import { visibleEn } from '../src/epocas.js'
import { cubiertasDeEpoca, huellasSha256, prepararCubiertas } from './cubiertas-lib.mjs'

const args = process.argv.slice(2)
const conReferencia = args.includes('--sin-hitos')
const json = args.includes('--json') ? args[args.indexOf('--json') + 1] : null
const desconocido = args.find((a) => a.startsWith('--') && !['--sin-hitos', '--json'].includes(a))
if (desconocido) {
  console.error(`techos-bajo-hitos: no conozco ${desconocido}`)
  process.exit(2)
}

const comoBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
const pak = readFileSync('public/datos/ciudad.pak')
const datos = decodificarPak(comoBuffer(gunzipSync(pak)), {
  vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array, marcos: Float32Array,
  alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array,
})
const coords = crearCoords(JSON.parse(readFileSync('public/datos/ciudad.json', 'utf8')).plano)
const sinAltura = () => 0 // solo se miran px y py: la planta y los techos se comparan en el plano

const cajaDe = (poligono) => [
  Math.min(...poligono.map((v) => v[0])), Math.min(...poligono.map((v) => v[1])),
  Math.max(...poligono.map((v) => v[0])), Math.max(...poligono.map((v) => v[1])),
]
const cajasSePisan = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3]
const vive = ({ nace, muere }, e) => visibleEn(nace ?? 0, muere ?? 0, e)

// Un hito puede traer varias plantas (una por etapa, plantaPorEpoca): cada una con su vida y sus polígonos.
const plantas = hitosConPlanta().map((h) => {
  const poligonos = h.planta.map((p) => ({ puntos: p, caja: cajaDe(p) }))
  return { id: h.id, nace: h.nace ?? 0, muere: h.muere ?? 0, poligonos, caja: cajaDe(h.planta.flat()) }
})

/** Las casas genéricas con techo dentro de la planta de cada hito en pie en la época `e`. */
function casasBajoLosHitos(ciudad, epoca, preparada) {
  const { triangulos } = cubiertasDeEpoca(ciudad, coords, { epoca, altura: sinAltura, preparada })
  const vivas = plantas.filter((p) => vive(p, epoca))
  const porHito = new Map(vivas.map((p) => [p.id, new Set()]))
  for (const { techo, puntos } of triangulos) {
    const triangulo = puntos.map(([px, py]) => [px, py])
    const caja = cajaDe(triangulo)
    for (const planta of vivas) {
      if (porHito.get(planta.id).has(techo) || !cajasSePisan(caja, planta.caja)) continue
      for (const { puntos: poligono, caja: cajaPoligono } of planta.poligonos) {
        if (!cajasSePisan(caja, cajaPoligono)) continue
        if (compartenArea(triangulo, poligono)) { porHito.get(planta.id).add(techo); break }
      }
    }
  }
  return porHito
}

const epocas = AÑOS_DE_EPOCA.map((año, epoca) => ({ año, epoca }))
const medir = (vida) => {
  const ciudad = { ...datos, vida }
  const preparada = prepararCubiertas(ciudad, coords)
  return epocas.map(({ año, epoca }) => ({ año, epoca, porHito: casasBajoLosHitos(ciudad, epoca, preparada) }))
}

// Las zonas salen de HITOS, como en el visor (src/main.js): hitosConPlanta() no lleva `solarCompleto`, y sin esa
// bandera la supresión usa el umbral del 25 % de pisaLaZona en vez de compartenArea y deja casas en pie.
const vida = suprimirTechos(datos, zonasDeSupresion(HITOS))
const conHitos = medir(vida)
const sinHitos = conReferencia ? medir(datos.vida) : null

const filas = []
for (const planta of plantas) {
  for (const { año, epoca, porHito } of conHitos) {
    if (!vive(planta, epoca)) continue
    const con = porHito.get(planta.id).size
    const sin = sinHitos?.find((m) => m.epoca === epoca).porHito.get(planta.id).size ?? null
    filas.push({ hito: planta.id, año, epoca, muere: planta.muere, conLosHitos: con, ...(sin === null ? {} : { sinLosHitos: sin }) })
  }
}

// La puerta del #466 es sobre los hitos que MUEREN: antes no había manera de que escondieran una casa que los
// sobrevive, y quedaban dibujados encima. Los que no mueren también pueden tener casas debajo, pero por otro
// motivo (el umbral del 25 % de pisaLaZona, el alero que entra en la planta, la rama del solar sin fachada):
// eso se mide y se informa, y es su propio defecto.
const malas = filas.filter((f) => f.conLosHitos > 0 && f.muere > 0)
const deLosQueNoMueren = filas.filter((f) => f.conLosHitos > 0 && !f.muere)

// Los techos a los que los hitos les dejaron un hueco de épocas: desaparecen mientras el hito está en pie y
// vuelven después (src/vida.js). La otra mitad del #466.
const huecos = new Map()
for (let t = 0; t < vida.length; t++) {
  const { hueco } = desempacarVida(vida[t])
  if (hueco) huecos.set(hueco, (huecos.get(hueco) ?? 0) + 1)
}
const porHueco = [...huecos].map(([hueco, techos]) => ({
  epocasTapadas: AÑOS_DE_EPOCA.filter((_, e) => (hueco >> e) & 1), techos,
}))

const informe = {
  alcance: 'Por hito y época en que está en pie, las casas genéricas con techo dentro de su planta (#466). Las alturas no se miran: lo que se compara son áreas en píxeles del plano. Las zonas de supresión salen de HITOS, como en src/main.js.',
  pak_sha256: createHash('sha256').update(pak).digest('hex'),
  huellas_sha256: huellasSha256(datos),
  plantas: plantas.length,
  filas,
  conCasasDebajo: malas,
  conCasasDebajoDeHitoQueNoMuere: deLosQueNoMueren,
  techosConHueco: porHueco,
}
if (json) writeFileSync(json, `${JSON.stringify(informe, null, 2)}\n`)

for (const f of filas.filter((x) => x.conLosHitos > 0 || (x.sinLosHitos ?? 0) > 0)) {
  const sin = f.sinLosHitos === undefined ? '' : ` (sin los hitos: ${f.sinLosHitos})`
  console.log(`${f.hito}${f.muere ? ' (muere)' : ''} · ${f.año}: ${f.conLosHitos} casas genéricas con techo dentro de la planta${sin}`)
}
for (const { epocasTapadas, techos } of porHueco) console.log(`${techos} techos con hueco: faltan en ${epocasTapadas.join(', ')} y vuelven después`)
console.log(`${plantas.length} plantas de hito · ${filas.length} pares hito-época medidos`)
console.log(`${malas.length} pares de hito que muere con casas debajo (la puerta del #466)`)
console.log(`${deLosQueNoMueren.length} pares de hito que no muere con casas debajo (otro defecto: el umbral de pisaLaZona y los aleros)`)
if (malas.length) process.exitCode = 1
