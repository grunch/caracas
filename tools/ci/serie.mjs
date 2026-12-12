import { inicioDelIntento, trabajosDelIntento } from './inicio.mjs'
// Lee la salida paginada de la API de GitHub guardada por el operador. Sin token en el PR.
import { readFileSync } from 'node:fs'
import { percentil } from './metricas.mjs'

const series = new Map()
for (const archivo of process.argv.slice(2)) {
  const { run, jobs: listados } = JSON.parse(readFileSync(archivo, 'utf8'))
  const jobs = trabajosDelIntento(run, listados)
  const segundos = (a, b) => (Date.parse(b) - Date.parse(a)) / 1000
  const e2e = jobs.filter(j => j.name.startsWith('E2E ('))
  if (!jobs.length || jobs.some(j => !j.completed_at)) throw Error('Run incompleto en ' + archivo)
  const duracion = j => segundos(j.started_at, j.completed_at)
  const inicio = inicioDelIntento(run)
  const cola = j => segundos(inicio, j.started_at)
  const perfil = [run.event, run.conclusion, run.perfil ?? 'completo'].join('/')
  const datos = {
    espera: Math.max(...jobs.map(j => cola(j) + duracion(j))),
    consumo: jobs.reduce((s, j) => s + duracion(j), 0),
    cola: Math.max(...jobs.map(cola)),
    preparacion: e2e.map(j => j.steps.find(p => p.name === 'E2E')?.started_at
      ? segundos(j.started_at, j.steps.find(p => p.name === 'E2E').started_at) : null).filter(Number.isFinite),
  }
  if (!series.has(perfil)) series.set(perfil, [])
  series.get(perfil).push(datos)
}
for (const [perfil, filas] of series) {
  console.log(perfil, filas.length, 'runs · segundos')
  for (const campo of Object.keys(filas[0])) {
    const valores = filas.flatMap(f => f[campo])
    console.log(campo, { n: valores.length, p50: percentil(valores, 0.5), p95: percentil(valores, 0.95) })
  }
}
