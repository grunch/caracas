// La puerta de #448: ningún árbol muere sin un hito que lo tape. Por época, los árboles que vivirían en ella
// (arboles.bin) y que la supresión de los hitos (src/hitos/suprimir-arboles.js) deja muertos sin que ninguna
// reserva (`sinArboles`) en pie los cubra en esa época.
//
// Uso: node tools/arboles-bajo-hitos.mjs [--json <salida>]
// Sale con 1 si queda algún árbol huérfano en alguna época.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { decodificarArboles } from '../src/arboles.js'
import { suprimirArbolesDeHitos } from '../src/hitos/suprimir-arboles.js'
import { puntoEnPoligono } from '../src/hitos/suprimir.js'
import { poligonosConVida } from '../src/hitos/datos/fases-geometricas.js'
import { HITOS } from '../src/hitos/datos/index.js'
import { AÑOS_DE_EPOCA } from '../src/fichas.js'
import { EPOCAS_DE_VIDA } from '../src/vida.js'

const args = process.argv.slice(2)
const json = args.includes('--json') ? args[args.indexOf('--json') + 1] : null
const desconocido = args.find((a) => a.startsWith('--') && a !== '--json')
if (desconocido) {
  console.error(`arboles-bajo-hitos: no conozco ${desconocido}`)
  process.exit(2)
}

const bin = readFileSync('public/datos/arboles.bin')
const datos = decodificarArboles(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength))
const salida = suprimirArbolesDeHitos(datos, HITOS)
const zonas = HITOS.flatMap((h) => poligonosConVida(h, 'sinArboles').map((z) => ({ ...z, hito: h.id })))

const visible = (nace, muere, e) => nace <= e && (!muere || muere > e)
/** Las épocas en pie de cada lugar, después de la supresión: un lugar puede tener varias instancias (#448). */
const enPiePorLugar = new Map()
for (let i = 0; i < salida.n; i++) {
  const clave = `${salida.x[i]},${salida.y[i]}`
  let mascara = enPiePorLugar.get(clave) ?? 0
  for (let e = 0; e < EPOCAS_DE_VIDA; e++) if (visible(salida.nace[i], salida.muere[i], e)) mascara |= 1 << e
  enPiePorLugar.set(clave, mascara)
}

const huerfanos = []
const suprimidos = []
for (let i = 0; i < datos.n; i++) {
  const punto = [datos.x[i], datos.y[i]]
  const enPie = enPiePorLugar.get(`${punto[0]},${punto[1]}`) ?? 0
  for (let e = 0; e < EPOCAS_DE_VIDA; e++) {
    if (!visible(datos.nace[i], datos.muere[i], e) || (enPie >> e) & 1) continue
    const dueños = zonas.filter((z) => z.desde <= e && (!z.hasta || z.hasta > e) && puntoEnPoligono(punto, z.poligono))
    const caso = { arbol: i, x: punto[0], y: punto[1], silvestre: Boolean(datos.silvestre[i]), año: AÑOS_DE_EPOCA[e], epoca: e }
    if (dueños.length) suprimidos.push({ ...caso, hitos: [...new Set(dueños.map((z) => z.hito))] })
    else huerfanos.push(caso)
  }
}

const porAño = new Map()
for (const h of huerfanos) porAño.set(h.año, (porAño.get(h.año) ?? 0) + 1)
const informe = {
  alcance: 'Por época, los árboles que vivirían y que la supresión de los hitos deja muertos sin ninguna reserva en pie que los tape (#448).',
  arboles_sha256: createHash('sha256').update(bin).digest('hex'),
  arbolesEnElBin: datos.n,
  arbolesDespuesDeSuprimir: salida.n,
  suprimidosConDueño: suprimidos.length,
  huerfanos,
}
if (json) writeFileSync(json, `${JSON.stringify(informe, null, 2)}\n`)

console.log(`${datos.n} árboles en el bin → ${salida.n} instancias con los hitos puestos (${salida.n - datos.n} tramos que vuelven)`)
console.log(`${suprimidos.length} muertes de árbol con su reserva en pie`)
for (const [año, cuantos] of [...porAño].sort()) console.log(`huérfanos en ${año}: ${cuantos}`)
console.log(`${huerfanos.length} árboles huérfanos (épocas sin dueño) en total`)
if (huerfanos.length) process.exitCode = 1
