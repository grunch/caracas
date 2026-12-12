import { sello } from './noche.mjs'
import { appendFileSync, readFileSync, readdirSync } from 'node:fs'
import { validarResultado } from './resultado.mjs'

const env = process.env
const jobs = { plan: env.PLAN, js: env.JS, python: env.PYTHON, e2e: env.E2E }
if (jobs.plan !== 'success') throw Error('No hay plan válido')
const plan = JSON.parse(env.CI_PLAN)
const leer = ruta => JSON.parse(readFileSync(ruta, 'utf8'))
if (plan.perfil === 'vigente' && env.GITHUB_EVENT_NAME !== 'schedule') throw Error('Reutilización fuera de horario')
const sinInformes = ['documentacion', 'vigente'].includes(plan.perfil) || jobs.js !== 'success' || jobs.e2e !== 'success'
const inventario = sinInformes ? [] : leer('inventario/lista.json')
const informes = sinInformes ? [] : readdirSync('informes', { recursive: true })
  .filter(f => f.endsWith('metricas-e2e.json')).map(f => leer('informes/' + f))
validarResultado({ plan, jobs, inventario, informes, sha: env.GITHUB_SHA, run: env.GITHUB_RUN_ID })
console.log('Plan verificado', plan.perfil, '· tandas', informes.length,
  '· pruebas', informes.reduce((n, i) => n + i.esperadas.length, 0))

if (plan.perfil === 'completo' && env.GITHUB_REF === 'refs/heads/main' && env.GITHUB_OUTPUT) {
  const [primero] = informes
  const clave = sello(env, primero.release, primero.muestra)
  if (clave && informes.every(i => i.release === primero.release && i.imagen === env.ImageVersion && i.node === process.version)) {
    appendFileSync(env.GITHUB_OUTPUT, 'sello=' + clave + '\n')
  }
}
