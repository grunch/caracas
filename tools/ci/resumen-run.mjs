// Resumen de tiempos del run en el propio workflow (#672, fase 0): espera hasta el último check, primer
// fallo, minutos de runner (cancelados incluidos) y los cinco archivos E2E más lentos, por evento y perfil.
// Lo corre el job `resultado`, que todavía no terminó: queda fuera de la cuenta y se dice.
import { appendFileSync, existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { inicioDelIntento, trabajosDelIntento } from './inicio.mjs'
import { tiemposDePasos } from './serie.mjs'
import { percentil, resumen } from './metricas.mjs'

const POR_PAGINA = 100
const LENTOS = 5
// Plazo total de los pedidos a la API (run y páginas de trabajos, cuerpos incluidos): la telemetría no decide
// nada y no puede comerse el tope de 5 minutos del job resultado. El paso tiene además su propio tope en ci.yml.
const PLAZO_API_MS = 30_000
const segundos = (a, b) => (Date.parse(b) - Date.parse(a)) / 1000

function archivosDe(informe) {
  if (Array.isArray(informe.archivos)) return informe.archivos
  return resumen(informe.intentos ?? []).archivos
}

function reintentosDe(informe) {
  if (Number.isFinite(informe.reintentos)) return informe.reintentos
  return (informe.intentos ?? []).filter((t) => t.intento > 0).length
}

function masLentos(informes) {
  const total = new Map()
  for (const informe of informes)
    for (const [archivo, ms] of archivosDe(informe)) total.set(archivo, (total.get(archivo) ?? 0) + ms)
  return [...total].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, LENTOS)
}

/** ¿El informe es de este run y de este intento? Al repetir solo lo fallido se descargan también los de antes. */
const delIntento = (run) => (i) => String(i.run) === String(run.id) && Number(i.intento) === (run.run_attempt ?? 1)

/** La tanda de un job E2E por su nombre en ci.yml («E2E (Playwright, tanda N de M)»), o null. */
const tandaDelJob = (nombre) => {
  const m = /^E2E \(Playwright, tanda (\d+) de \d+\)$/.exec(nombre)
  return m ? Number(m[1]) : null
}

/** Tandas que corrieron en este intento sin dejar informe (canceladas antes de que el reportero escribiera). */
function tandasSinInforme(trabajos, informes) {
  const conInforme = new Set(informes.map((i) => Number(i.tanda)))
  return trabajos.map((j) => tandaDelJob(j.name)).filter((t) => t !== null && !conInforme.has(t)).sort((a, b) => a - b)
}

export function resumenDelRun({ run, jobs, informes: todos = [], plan = null, propuesta = null, actual = 'resultado' }) {
  const inicio = inicioDelIntento(run)
  const informes = todos.filter(delIntento(run))
  const trabajos = trabajosDelIntento(run, jobs).filter((j) => j.name !== actual)
  const terminados = trabajos.filter((j) => j.completed_at && j.started_at)
  const fallos = terminados
    .filter((j) => ['failure', 'timed_out'].includes(j.conclusion))
    .flatMap((j) => [j, ...(j.steps ?? []).filter((p) => p.conclusion === 'failure' && p.completed_at)])
    .map((p) => segundos(inicio, p.completed_at))
  return {
    evento: run.event,
    intento: run.run_attempt ?? 1,
    perfil: plan?.perfil ?? 'desconocido',
    propuesto: propuesta?.perfil ?? null,
    espera: terminados.length ? Math.max(...terminados.map((j) => segundos(inicio, j.completed_at))) : null,
    primerFallo: fallos.length ? Math.min(...fallos) : null,
    consumo: terminados.reduce((s, j) => s + segundos(j.started_at, j.completed_at), 0),
    cancelados: terminados.filter((j) => j.conclusion === 'cancelled').map((j) => j.name),
    sinTerminar: trabajos.filter((j) => !j.completed_at).map((j) => j.name),
    reintentos: informes.reduce((s, i) => s + reintentosDe(i), 0),
    informesDeOtroIntento: todos.length - informes.length,
    informesIncompletos: informes.filter((i) => i.estado === 'incompleto').map((i) => i.tanda),
    tandasSinInforme: tandasSinInforme(trabajos, informes),
    pasos: tiemposDePasos(trabajos),
    lentos: masLentos(informes),
  }
}

const seguro = (texto) => String(texto).replace(/[^a-zA-Z0-9._/ (),-]/g, '_')
const decimal = (n, d = 1) => n.toFixed(d).replace('.', ',')
function duracion(s) {
  if (s === null) return '—'
  const total = Math.round(s)
  return Math.floor(total / 60) + ' min ' + (total % 60) + ' s'
}

export function markdownDelResumen(r) {
  const lineas = [
    '### Tiempos del run · ' + seguro(r.evento) + ' · perfil ' + seguro(r.perfil),
    '',
    'Intento ' + r.intento + (r.propuesto ? ' · propuesta en observación: ' + seguro(r.propuesto) : ''),
    '',
    '- Espera hasta el último check · ' + duracion(r.espera) + ' (desde el arranque del intento, cola incluida, sin el job resultado)',
    '- Primer fallo · ' + duracion(r.primerFallo),
    '- Minutos de runner · ' + decimal(r.consumo / 60) + ' (cancelados incluidos: ' + (r.cancelados.map(seguro).join(', ') || 'ninguno') + ')',
    '- Reintentos de Playwright · ' + r.reintentos,
  ]
  const nombres = { instalacion: 'Instalación', muestra: 'Muestra', navegador: 'Navegador', ejecucion: 'Pruebas' }
  const filas = Object.entries(r.pasos ?? {}).filter(([, valores]) => valores.length)
  if (filas.length) {
    lineas.push('', '#### Pasos E2E completados con éxito, en segundos', '',
      '| Paso | n | p50 | p95 |', '|---|---:|---:|---:|')
    for (const [campo, v] of filas)
      lineas.push(`| ${nombres[campo]} | ${v.length} | ${percentil(v, .5)} | ${percentil(v, .95)} |`)
    lineas.push('')
  }
  if (r.sinTerminar.length) lineas.push('- Resumen parcial: sin terminar ' + r.sinTerminar.map(seguro).join(', '))
  if (r.informesDeOtroIntento) lineas.push('- Informes de otro intento, sin contar · ' + r.informesDeOtroIntento)
  if (r.informesIncompletos.length) lineas.push('- Informes incompletos de las tandas ' + r.informesIncompletos.join(', '))
  if (r.tandasSinInforme.length) lineas.push('- Tandas sin informe de Playwright (fuera de reintentos y lentos) · ' + r.tandasSinInforme.join(', '))
  if (r.lentos.length) {
    lineas.push('', 'Archivos E2E más lentos (todas las tandas):', '')
    for (const [archivo, ms] of r.lentos) lineas.push('- ' + seguro(archivo).replace(/[ (),]/g, '_') + ' · ' + decimal(ms / 1000) + ' s')
  }
  return lineas.join('\n') + '\n'
}

// Los trabajos de un intento, por páginas. Una lista más corta que total_count no se acepta.
export async function leerJobs({ api, repo, run, intento, token, pedir = fetch, signal }) {
  const jobs = []
  for (let pagina = 1; ; pagina++) {
    const url = api + '/repos/' + repo + '/actions/runs/' + run + '/attempts/' + intento +
      '/jobs?per_page=' + POR_PAGINA + '&page=' + pagina
    const r = await pedir(url, { headers: token ? { Authorization: 'Bearer ' + token } : {}, signal })
    if (!r.ok) throw Error('HTTP ' + r.status + ' al leer los trabajos')
    const datos = await r.json()
    jobs.push(...datos.jobs)
    if (jobs.length >= datos.total_count) return jobs
    if (!datos.jobs.length) throw Error('Lista de trabajos incompleta: ' + jobs.length + ' de ' + datos.total_count)
  }
}

export function leerInformes(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { recursive: true })
    .filter((f) => String(f).endsWith('metricas-e2e.json'))
    .map((f) => JSON.parse(readFileSync(join(dir, String(f)), 'utf8')))
}

export async function principal(env, pedir = fetch) {
  const api = env.GITHUB_API_URL, repo = env.GITHUB_REPOSITORY, token = env.GITHUB_TOKEN
  const signal = AbortSignal.timeout(PLAZO_API_MS)
  const r = await pedir(api + '/repos/' + repo + '/actions/runs/' + env.GITHUB_RUN_ID, {
    headers: { Authorization: 'Bearer ' + token }, signal,
  })
  if (!r.ok) throw Error('HTTP ' + r.status + ' al leer el run')
  const run = await r.json()
  const jobs = await leerJobs({ api, repo, run: run.id, intento: run.run_attempt ?? 1, token, pedir, signal })
  const datos = resumenDelRun({
    actual: env.GITHUB_EVENT_NAME === 'pull_request'
      ? (env.GITHUB_BASE_REF === 'main' ? 'resultado para main' : 'resultado preliminar') : 'resultado',
    run, jobs, informes: leerInformes(env.CI_INFORMES || 'resumen'),
    plan: env.CI_PLAN ? JSON.parse(env.CI_PLAN) : null,
    propuesta: env.CI_PROPUESTA ? JSON.parse(env.CI_PROPUESTA) : null,
  })
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, markdownDelResumen(datos))
  return datos
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) console.log(JSON.stringify(await principal(process.env)))
