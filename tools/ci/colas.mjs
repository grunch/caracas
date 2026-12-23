// Proyección de tandas con varios PR listos a la vez. No cambia la selección del workflow.
// node tools/ci/colas.mjs plazas preparacionSegundos directorioPorRun...
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cargasPorTanda } from './comparar-tandas.mjs'
import { percentil } from './metricas.mjs'

const valido = n => Number.isFinite(n) && n >= 0

// En segundos. Una tanda no se interrumpe y todas las de un PR se encolan juntas.
export function simularCola(filas, plazas, preparar) {
  if (!Number.isSafeInteger(plazas) || plazas < 1 || !valido(preparar) || !filas.length) {
    throw Error('Faltan ejecuciones o la capacidad y la preparación no son válidas')
  }
  const libres = Array(Math.min(plazas, filas.flat().length)).fill(0)
  return filas.map(tiempos => {
    if (!tiempos.length || !tiempos.every(valido)) throw Error('Duración de tanda inválida')
    let fin = 0, consumo = 0
    const espera = tiempos.map(t => {
      const inicio = Math.min(...libres)
      const puesto = libres.indexOf(inicio)
      libres[puesto] += t + preparar
      consumo += t + preparar
      fin = Math.max(fin, libres[puesto])
      return inicio
    })
    return { espera, fin, consumo }
  })
}

// Una rotación por PR para que la posición de llegada no favorezca a un informe.
export function serieConCola(series, plazas, preparar) {
  if (!series[0]?.length || series.some(f => f.length !== series[0].length)) throw Error('Faltan alternativas')
  return series[0].map((muestra, i) => {
    const filas = series.map(s => s[i])
    if (filas.some(f => f.length !== muestra.length)) throw Error('Cantidades de tandas incompatibles')
    const turnos = filas.flatMap((_, j) => simularCola([...filas.slice(j), ...filas.slice(0, j)], plazas, preparar))
    return {
      tandas: muestra.length, n: turnos.length,
      fin: turnos.map(t => t.fin), espera: turnos.map(t => Math.max(...t.espera)),
      consumo: turnos.map(t => t.consumo),
    }
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [plazas, preparar, ...dirs] = process.argv.slice(2)
  const leer = archivo => JSON.parse(readFileSync(archivo, 'utf8'))
  const pesos = leer('tools/ci/duraciones.json')
  const runs = new Set()
  let perfil
  const series = dirs.map(dir => {
    const informes = readdirSync(dir, { recursive: true }).filter(a => a.endsWith('metricas-e2e.json'))
      .map(a => leer(join(dir, a)))
    const cargas = cargasPorTanda(informes, pesos)
    const { run, muestra, version, evento } = informes[0]
    const identidad = JSON.stringify([muestra, version, evento])
    perfil ??= identidad
    if (runs.has(run) || perfil !== identidad) throw Error('Ejecuciones repetidas o no comparables')
    runs.add(run)
    return cargas.map(ms => ms.map(t => t / 1000))
  })
  const par = valores => [.5, .95].map(p => Math.round(percentil(valores, p)))
  for (const { tandas, n, fin, espera, consumo } of serieConCola(series, Number(plazas), Number(preparar))) {
    console.log(JSON.stringify({ plazas: Number(plazas), tandas, n, fin: par(fin), espera: par(espera), consumo: par(consumo) }))
  }
}
