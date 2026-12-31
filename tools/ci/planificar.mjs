import { appendFileSync, readFileSync } from 'node:fs'
import { decidir } from './resultado.mjs'
import { clasificar, completo, propuestaDelPR } from './plan.mjs'
import { anterior, arbol, sha256 } from './sello.mjs'

const env = process.env
async function leer(ruta) {
  const r = await fetch(env.GITHUB_API_URL + '/repos/' + env.GITHUB_REPOSITORY + ruta, {
    headers: { Authorization: 'Bearer ' + env.GITHUB_TOKEN }, signal: AbortSignal.timeout(5000),
  })
  if (!r.ok) throw Error('HTTP ' + r.status)
  return r.json()
}
function proponer() {
  if (process.argv.length > 2) return clasificar(process.argv.slice(2))
  if (env.GITHUB_EVENT_NAME !== 'pull_request') return completo('Ejecución fuera de PR')
  return propuestaDelPR(JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')), sufijo => leer('/pulls' + sufijo))
}

const propuesta = await proponer()
let plan = decidir(propuesta, env)
const previa = plan.perfil === 'completo' && await anterior(env, {
  contenido: arbol, muestra: () => sha256(readFileSync('public/datos/manifiesto.json')), leer: ruta => leer('/actions/' + ruta),
})
if (previa) plan = { perfil: 'vigente', previa, archivos: [], tandas: [] }
const json = JSON.stringify(propuesta)
console.log(json)
if (env.GITHUB_OUTPUT) {
  if (previa) appendFileSync(env.GITHUB_STEP_SUMMARY,
    'Ya verificado en ' + env.GITHUB_SERVER_URL + '/' + env.GITHUB_REPOSITORY + '/actions/runs/' + previa + '\n')
  const { perfil, archivos } = propuesta
  appendFileSync(env.GITHUB_OUTPUT, 'plan=' + JSON.stringify(plan) + '\n')
  appendFileSync(env.GITHUB_OUTPUT, 'perfil=' + plan.perfil + '\n')
  appendFileSync(env.GITHUB_OUTPUT, 'navegador=' + (plan.tandas.length > 0) + '\n')
  // Una matriz de relleno evita evaluar una matriz vacía cuando no hay E2E.
  appendFileSync(env.GITHUB_OUTPUT, 'tandas=' + JSON.stringify(plan.tandas.length ? plan.tandas : [1]) + '\n')
  appendFileSync(env.GITHUB_OUTPUT, 'propuesta=' + JSON.stringify({ perfil, archivos }) + '\n')
  const seguro = json.replace(/[^a-zA-Z0-9 .,:/_→"-]/g, ' ').slice(0, 6000)
  appendFileSync(env.GITHUB_STEP_SUMMARY, '### Plan efectivo · ' + plan.perfil + ' · propuesta en observación\n\n' + seguro + '\n')
}
