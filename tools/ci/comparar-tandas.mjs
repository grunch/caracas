// node tools/ci/comparar-tandas.mjs <directorios con todos los informes de cada ejecución>
// Simula solo el trabajo dentro de los archivos. La cola y la preparación se miden en serie.mjs.
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { comprobarIds, comprobarTandas, repartir } from './repartir.mjs'
import { resumen } from './metricas.mjs'

export function cargasPorTanda(informes, pesos) {
  comprobarTandas(informes, process.env.CI_TANDAS_HISTORICAS === '5' ? 5 : undefined)
  const tiempos = new Map()
  const ids = informes.flatMap(i => i.esperadas)
  comprobarIds(ids, [...new Set(ids)])
  for (const i of informes) {
    const claves = ['run', 'intento', 'sha', 'muestra', 'version', 'evento']
    if (i.estado !== 'passed' || claves.some(k => !i[k] || i[k] !== informes[0][k])) {
      throw Error('Informes incompletos o de distintos intentos')
    }
    comprobarIds(i.esperadas, [...new Set(i.intentos.map(t => t.id))])
    const medidas = new Map(resumen(i.intentos).archivos)
    for (const archivo of new Set(i.intentos.map(t => t.archivo))) {
      if (!archivo || tiempos.has(archivo)) throw Error('Archivo ausente o repartido en varias tandas')
      // Un archivo omitido sigue ocupando su sitio en el reparto de Playwright.
      tiempos.set(archivo, medidas.get(archivo) ?? 0)
    }
  }
  const cantidades = tiempos.size >= 8 ? [4, 5, 6, 8] : [4, 5, 6]
  return cantidades.map(cantidad => {
    const grupos = repartir([...tiempos.keys()], pesos, cantidad)
    if (grupos?.length !== cantidad) throw Error('Faltan pesos o archivos para la comparación')
    return grupos.map(g => g.archivos.reduce((s, f) => s + tiempos.get(f), 0))
  })
}

export function compararTandas(informes, pesos) {
  return cargasPorTanda(informes, pesos).map(ms => {
    const cantidad = ms.length
    const maximoMs = Math.max(...ms)
    return { cantidad, maximoMs, brechaMs: maximoMs - Math.min(...ms), totalMs: ms.reduce((a, b) => a + b, 0) }
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const leer = ruta => JSON.parse(readFileSync(ruta, 'utf8'))
  const pesos = leer('tools/ci/duraciones.json')
  for (const dir of process.argv.slice(2)) {
    const informes = readdirSync(dir, { recursive: true }).filter(f => f.endsWith('metricas-e2e.json'))
      .map(f => leer(join(dir, f)))
    const comparacion = compararTandas(informes, pesos)
    const { run, muestra, version, release } = informes[0]
    console.log(JSON.stringify({ run, muestra, version, release, comparacion }))
  }
}
