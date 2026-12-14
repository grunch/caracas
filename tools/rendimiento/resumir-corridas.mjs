// Resume varias corridas de tests/e2e/medir-rendimiento.mjs de una misma variante (specs/10-rendimiento.md § 2, #663):
//   node tools/rendimiento/resumir-corridas.mjs corrida-1.json corrida-2.json … [--json]
// Imprime una tabla de Markdown con la mediana y el rango (mínimo – máximo) de cada número medido; con --json,
// el resumen como JSON. Las corridas tienen que ser de la misma variante: mismo sitio, época, GPU y teléfono.
import { readFileSync } from 'node:fs'
import { resumirCorridas, tablaDeCorridas } from './marcas-lib.mjs'

const args = process.argv.slice(2)
const archivos = args.filter((a) => !a.startsWith('--'))
if (!archivos.length) {
  console.error('Faltan los JSON de las corridas.')
  process.exit(2)
}
const corridas = archivos.map((a) => JSON.parse(readFileSync(a, 'utf8')))
const variante = (m) => JSON.stringify([m.año, m.conGpu, m.gpu, m.movil, m.ventana, m.liviano, m.calidad?.liviano, m.calidad?.minimo, m.url])
if (new Set(corridas.map(variante)).size > 1) {
  console.error('Las corridas no son de la misma variante (sitio, época, GPU, ventana, teléfono o calidad efectiva): no se resumen juntas.')
  process.exit(2)
}
const resumen = resumirCorridas(corridas)
console.log(args.includes('--json') ? JSON.stringify(resumen, null, 2) : tablaDeCorridas(resumen))
