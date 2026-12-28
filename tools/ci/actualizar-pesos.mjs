// Desde la raíz, pasar un directorio por run completo y confiable de main.
// Solo imprime el JSON propuesto. Revisar el diff antes de versionarlo.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { TANDAS, comprobarIds, numeros } from './repartir.mjs'
import { resumen, percentil } from './metricas.mjs'

const muestras = new Map()
const runs = new Set()
for (const dir of process.argv.slice(2)) {
  const informes = readdirSync(dir, { recursive: true }).filter(f => f.endsWith('metricas-e2e.json'))
    .map(f => JSON.parse(readFileSync(join(dir, f), 'utf8')))
  const primero = informes[0]
  if (informes.length !== TANDAS || !primero.run || runs.has(primero.run) ||
      informes.some(i => i.run !== primero.run || i.sha !== primero.sha || i.muestra !== primero.muestra ||
        i.version !== primero.version || i.estado !== 'passed' || i.evento === 'pull_request')) {
    throw Error('Run parcial, duplicado o no comparable en ' + dir)
  }
  runs.add(primero.run)
  comprobarIds(numeros(TANDAS), informes.map(i => i.tanda))
  const intentos = informes.flatMap(i => i.intentos)
  comprobarIds(informes.flatMap(i => i.esperadas), [...new Set(intentos.map(t => t.id))])
  const excluir = new Set(intentos.filter(t => t.estado !== 'passed' || t.intento).map(t => t.archivo))
  for (const [f, ms] of resumen(intentos).archivos) {
    if (excluir.has(f) || !(ms > 0)) continue
    if (!muestras.has(f)) muestras.set(f, [])
    muestras.get(f).push(ms)
  }
}
if (!muestras.size) throw Error('Sin muestras utilizables')
const pesos = JSON.parse(readFileSync('tools/ci/duraciones.json', 'utf8'))
for (const [f, ms] of muestras) pesos[f] = Math.max(1, Math.round(percentil(ms, 0.5) / 1000))
console.log(JSON.stringify(pesos, null, 2))
