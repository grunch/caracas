// Propone los pesos de tools/ci/duraciones.json a partir de informes de E2E (docs/ci-playwright.md § Cómo se eligieron
// los pesos). Se pasa uno o más directorios. Sirve cualquier corrida, también las de PR y las que quedaron incompletas.
// Solo imprime el JSON: revisar el diff antes de versionarlo.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { percentil, resumen } from './metricas.mjs'

// Con menos informes, la mediana de un test diría más de las máquinas que le tocaron que del test.
const INFORMES_PARA_COMPARAR = 3
const suma = valores => valores.reduce((a, b) => a + b, 0)
const medianas = pares => new Map([...Map.groupBy(pares, ([clave]) => clave)]
  .map(([clave, v]) => [clave, { veces: v.length, ms: percentil(v.map(([, ms]) => ms), 0.5) }]))

// Los archivos corren de uno en uno: si la tanda se cortó, solo pudo quedar a medias el último.
const aMedias = ({ estado, enCurso, intentos }) => estado === 'incompleto' ? (enCurso ?? intentos.at(-1))?.archivo : null
const fallo = t => !['passed', 'skipped'].includes(t.estado) || t.intento

/** Los segundos de cada archivo en una máquina normal. Las de GitHub tardan entre 0,7 y 2,1 veces eso, así que cada
 * tiempo se divide por la lentitud de su máquina: lo que tardaron sus tests frente a la mediana de esos mismos tests. */
export function medirPesos(informes) {
  const pasaron = informes.map(i => i.intentos.filter(t => t.estado === 'passed' && !t.intento))
  const normal = medianas(pasaron.flat().map(t => [t.id, t.ms]))
  const medidas = informes.flatMap((informe, i) => {
    const comunes = pasaron[i].filter(t => normal.get(t.id).veces >= INFORMES_PARA_COMPARAR)
    const lentitud = suma(comunes.map(t => t.ms)) / suma(comunes.map(t => normal.get(t.id).ms))
    if (!(lentitud > 0)) return []
    const descartados = new Set([aMedias(informe), ...informe.intentos.filter(fallo).map(t => t.archivo)])
    return resumen(informe.intentos).archivos.filter(([f, ms]) => ms > 0 && !descartados.has(f)).map(([f, ms]) => [f, ms / lentitud])
  })
  return Object.fromEntries([...medianas(medidas)].map(([f, { ms }]) => [f, Math.max(1, Math.round(ms / 1000))]))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const informes = process.argv.slice(2).flatMap(dir => readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(readFileSync(join(dir, f), 'utf8'))))
  const medidos = medirPesos(informes)
  if (!Object.keys(medidos).length) throw Error('Sin muestras utilizables')
  const pesos = { ...JSON.parse(readFileSync('tools/ci/duraciones.json', 'utf8')), ...medidos }
  console.log(JSON.stringify(Object.fromEntries(Object.keys(pesos).filter(f => existsSync(f)).sort().map(f => [f, pesos[f]])), null, 2))
}
