import { anterior } from './noche.mjs'
import { appendFileSync, readFileSync } from 'node:fs'
import { decidir } from './resultado.mjs'
import { cambiosDelPR, clasificar, completo } from './plan.mjs'

const env = process.env
async function proponer() {
  if (process.argv.length > 2) return clasificar(process.argv.slice(2))
  if (env.GITHUB_EVENT_NAME !== 'pull_request') return completo('Ejecución fuera de PR')
  const evento = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8'))
  const url = env.GITHUB_API_URL + '/repos/' + env.GITHUB_REPOSITORY + '/pulls/' + evento.number
  try {
    const { rutas, bajas } = await cambiosDelPR(evento.pull_request, async sufijo => {
      const r = await fetch(url + sufijo, {
        headers: { Authorization: 'Bearer ' + env.GITHUB_TOKEN }, signal: AbortSignal.timeout(5000),
      })
      if (!r.ok) throw Error('HTTP ' + r.status)
      return r.json()
    })
    return clasificar(rutas, bajas)
  } catch {
    return completo('No fue posible verificar el diff acumulado')
  }
}

const propuesta = await proponer()
const previa = await anterior(env)
const plan = previa ? { perfil: 'vigente', previa, archivos: [], tandas: [] } : decidir(propuesta, env)
const json = JSON.stringify(propuesta)
console.log(json)
if (env.GITHUB_OUTPUT) {
  if (previa) appendFileSync(env.GITHUB_STEP_SUMMARY,
    'Ya verificado en ' + env.GITHUB_SERVER_URL + '/' + env.GITHUB_REPOSITORY + '/actions/runs/' + previa + '\n')
  const { perfil, archivos } = propuesta
  appendFileSync(env.GITHUB_OUTPUT, 'plan=' + JSON.stringify(plan) + '\n')
  appendFileSync(env.GITHUB_OUTPUT, 'perfil=' + plan.perfil + '\n')
  // Una matriz de relleno evita evaluar una matriz vacía en la ruta documental.
  appendFileSync(env.GITHUB_OUTPUT, 'tandas=' + JSON.stringify(plan.tandas.length ? plan.tandas : [1]) + '\n')
  appendFileSync(env.GITHUB_OUTPUT, 'propuesta=' + JSON.stringify({ perfil, archivos }) + '\n')
  const seguro = json.replace(/[^a-zA-Z0-9 .,:/_→"-]/g, ' ').slice(0, 6000)
  appendFileSync(env.GITHUB_STEP_SUMMARY, '### Plan efectivo · ' + plan.perfil + ' · propuesta en observación\n\n' + seguro + '\n')
}
