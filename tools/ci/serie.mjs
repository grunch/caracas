import { pathToFileURL } from 'node:url'
import { inicioDelIntento, trabajosDelIntento } from './inicio.mjs'
// Lee la salida paginada de la API de GitHub guardada por el operador. Sin token en el PR.
import { readFileSync } from 'node:fs'
import { percentil } from './metricas.mjs'

export function tiempos(run, listados, archivo = 'entrada') {
  const jobs = trabajosDelIntento(run, listados)
  const segundos = (a, b) => (Date.parse(b) - Date.parse(a)) / 1000
  const e2e = jobs.filter((j) => j.name.startsWith('E2E ('))
  if (!jobs.length || jobs.some((j) => !j.completed_at))
    throw Error('Run incompleto en ' + archivo)
  const duracion = (j) => segundos(j.started_at, j.completed_at)
  const inicio = inicioDelIntento(run)
  const cola = (j) => segundos(inicio, j.started_at)
  const fallos = jobs
    .filter((j) => ['failure', 'timed_out'].includes(j.conclusion))
    .flatMap((j) =>
      [
        j,
        ...j.steps.filter((p) => p.conclusion === 'failure' && p.completed_at),
      ].map((p) => segundos(inicio, p.completed_at)),
    )
  const tandas = e2e.map(duracion)
  return {
    primerFallo: fallos.length ? [Math.min(...fallos)] : [],
    brecha:
      e2e.length === 5 && e2e.every((j) => j.conclusion === 'success')
        ? [Math.max(...tandas) - Math.min(...tandas)]
        : [],
    espera: Math.max(...jobs.map((j) => cola(j) + duracion(j))),
    consumo: jobs.reduce((s, j) => s + duracion(j), 0),
    colaInicial: Math.min(...jobs.map(cola)),
    cola: Math.max(...jobs.map(cola)),
    preparacion: e2e
      .map((j) =>
        j.steps.find((p) => p.name === 'E2E')?.started_at
          ? segundos(
              j.started_at,
              j.steps.find((p) => p.name === 'E2E').started_at,
            )
          : null,
      )
      .filter(Number.isFinite),
  }
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const series = new Map()
  for (const archivo of process.argv.slice(2)) {
    const { run, jobs: listados } = JSON.parse(readFileSync(archivo, 'utf8'))
    const perfil = [run.event, run.conclusion, run.perfil ?? 'completo'].join(
      '/',
    )
    const datos = tiempos(run, listados, archivo)
    if (!series.has(perfil)) series.set(perfil, [])
    series.get(perfil).push(datos)
  }
  for (const [perfil, filas] of series) {
    console.log(perfil, filas.length, 'runs · segundos')
    for (const campo of Object.keys(filas[0])) {
      const valores = filas.flatMap((f) => f[campo])
      console.log(campo, {
        n: valores.length,
        p50: percentil(valores, 0.5),
        p95: percentil(valores, 0.95),
      })
    }
  }
}
