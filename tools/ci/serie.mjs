import { pathToFileURL } from 'node:url'
import { inicioDelIntento, trabajosDelIntento } from './inicio.mjs'
// Lee la salida paginada de la API de GitHub guardada por el operador. Sin token en el PR.
import { readFileSync } from 'node:fs'
import { percentil } from './metricas.mjs'

const pasos = {
  instalacion: 'Run npm ci',
  muestra: 'Muestra de datos para los E2E',
  navegador: 'Navegador para Playwright',
  ejecucion: 'E2E',
}

// Un intento cancelado puede haber terminado la instalación pero no haber
// llegado al navegador. Cada paso aporta solo sus mediciones completas.
export function tiemposDePasos(jobs) {
  const e2e = jobs.filter(j => j.name.startsWith('E2E ('))
  return Object.fromEntries(Object.entries(pasos).map(([campo, nombre]) => {
    const valores = e2e.flatMap(j => (j.steps ?? [])
      .filter(s => s.name === nombre && s.conclusion === 'success')
      .map(s => (Date.parse(s.completed_at) - Date.parse(s.started_at)) / 1000)
      .filter(n => Number.isFinite(n) && n >= 0))
    return [campo, valores]
  }))
}

function matrizEntera(jobs) {
  const pares = jobs.map(j => /^E2E \(Playwright, tanda (\d+) de (\d+)\)$/.exec(j.name))
  if (pares.every(p => !p)) return jobs.length === 5 // formato histórico
  return pares.every(p => p && Number(p[2]) === jobs.length && Number(p[1]) >= 1 && Number(p[1]) <= jobs.length) &&
    new Set(pares.map(p => Number(p[1]))).size === jobs.length
}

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
        ...(j.steps ?? []).filter((p) => p.conclusion === 'failure' && p.completed_at),
      ].map((p) => segundos(inicio, p.completed_at)),
    )
  // El plan es la única dependencia de E2E. La diferencia incluye la
  // asignación del trabajo. Sin plan del mismo intento no hay medida.
  const plan = jobs.find(j => j.name === 'Plan de pruebas' && j.conclusion === 'success')
  const esperaTrasPlanE2E = plan ? e2e
    .filter(j => ['success', 'failure', 'timed_out'].includes(j.conclusion))
    .map(j => segundos(plan.completed_at, j.started_at))
    .filter(s => Number.isFinite(s) && s >= 0) : []
  const tandas = e2e.map(duracion)
  return {
    primerFallo: fallos.length ? [Math.min(...fallos)] : [],
    brecha:
      matrizEntera(e2e) && e2e.every((j) => j.conclusion === 'success')
        ? [Math.max(...tandas) - Math.min(...tandas)]
        : [],
    espera: Math.max(...jobs.map((j) => cola(j) + duracion(j))),
    consumo: jobs.reduce((s, j) => s + duracion(j), 0),
    colaInicial: Math.min(...jobs.map(cola)),
    cola: Math.max(...jobs.map(cola)),
    esperaTrasPlanE2E,
    ...tiemposDePasos(e2e),
    preparacion: e2e
      .map((j) =>
        j.steps?.find((p) => p.name === 'E2E')?.started_at
          ? segundos(
              j.started_at,
              j.steps?.find((p) => p.name === 'E2E').started_at,
            )
          : null,
      )
      .filter(Number.isFinite),
  }
}

// Cada fila de entrada corresponde a un intento del workflow. Los informes de Playwright
// son opcionales: sus denominadores se limitan a tandas realmente observadas.
export function incidenciasPorPerfil(muestras) {
  const perfiles = new Map()
  const vistos = new Set()
  for (const { run, informes = [] } of muestras) {
    const intento = run.run_attempt ?? 1
    const clave = run.id + '/' + intento
    if (!run.id || vistos.has(clave)) throw Error('Run sin identificador o intento duplicado: ' + clave)
    vistos.add(clave)
    const perfil = run.perfil ?? 'desconocido'
    const grupo = run.event + '/' + perfil
    if (!perfiles.has(grupo)) perfiles.set(grupo, {
      evento: run.event, perfil, intentos: 0, repetidos: 0, fallidos: 0, cancelados: 0,
      tandasObservadas: 0, pruebasEjecutadas: 0, omitidas: 0, reintentos: 0, intermitentes: 0,
    })
    const fila = perfiles.get(grupo)
    fila.intentos++
    if (intento > 1) fila.repetidos++
    if (['failure', 'timed_out'].includes(run.conclusion)) fila.fallidos++
    if (run.conclusion === 'cancelled') fila.cancelados++
    const tandas = new Set()
    for (const informe of informes) {
      if (String(informe.run) !== String(run.id) || Number(informe.intento) !== intento)
        throw Error('Informe de otro intento: ' + clave)
      if (tandas.has(informe.tanda)) throw Error('Informe duplicado para la tanda ' + informe.tanda)
      tandas.add(informe.tanda)
      fila.tandasObservadas++
      const pruebas = new Map()
      for (const prueba of informe.intentos) {
        if (!pruebas.has(prueba.id)) pruebas.set(prueba.id, [])
        pruebas.get(prueba.id).push(prueba)
        if (prueba.intento > 0) fila.reintentos++
      }
      for (const estados of pruebas.values()) {
        if (estados.every(p => p.estado === 'skipped')) { fila.omitidas++; continue }
        fila.pruebasEjecutadas++
        const fallos = estados.filter(p => ['failed', 'timedOut'].includes(p.estado))
        if (estados.some(p => p.estado === 'passed' && fallos.some(f => f.intento < p.intento)))
          fila.intermitentes++
      }
    }
  }
  return [...perfiles.values()]
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const archivos = process.argv.slice(2).filter(a => a !== '--incidencias')
  const muestras = archivos.map(a => JSON.parse(readFileSync(a, 'utf8')))
  if (process.argv.includes('--incidencias')) {
    console.log(JSON.stringify(incidenciasPorPerfil(muestras), null, 2))
    process.exit(0)
  }
  const series = new Map()
  for (const [i, { run, jobs: listados }] of muestras.entries()) {
    const archivo = archivos[i]
    const perfil = [run.event, run.conclusion, run.perfil ?? 'desconocido'].join(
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
