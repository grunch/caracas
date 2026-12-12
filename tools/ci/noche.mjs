import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export function sello(env, release, muestra) {
  if (!env.ImageVersion || !env.GITHUB_SHA || !release || !muestra) return null
  const clave = [env.GITHUB_SHA, env.ImageVersion, process.version, release, muestra, env.CI_REPARTO || 'ponderado']
  return 'completo-' + createHash('sha256').update(JSON.stringify(clave)).digest('hex')
}

export function reutilizable(env, run) {
  return String(run.id) !== env.GITHUB_RUN_ID && run.head_sha === env.GITHUB_SHA &&
    run.head_branch === 'main' && run.path === '.github/workflows/ci.yml' &&
    ['schedule', 'push', 'workflow_dispatch'].includes(run.event) &&
    run.status === 'completed' && run.conclusion === 'success'
}

export async function anterior(env) {
  if (env.GITHUB_EVENT_NAME !== 'schedule' || env.GITHUB_REF !== 'refs/heads/main' ||
      env.CI_FORZAR === 'true' || !env.CI_RELEASE) return null
  try {
    const hash = createHash('sha256').update(readFileSync('public/datos/manifiesto.json')).digest('hex')
    const clave = sello(env, env.CI_RELEASE, hash)
    if (!clave) return null
    async function api(ruta) {
      const r = await fetch(env.GITHUB_API_URL + '/repos/' + env.GITHUB_REPOSITORY + '/actions/' + ruta, {
        headers: { Authorization: 'Bearer ' + env.GITHUB_TOKEN }, signal: AbortSignal.timeout(5000),
      })
      if (!r.ok) throw Error('HTTP ' + r.status)
      return r.json()
    }
    const { workflow_runs } = await api('workflows/ci.yml/runs?branch=main&status=success&head_sha=' + env.GITHUB_SHA)
    for (const run of workflow_runs.filter(r => reutilizable(env, r)).slice(0, 3)) {
      const { artifacts } = await api('runs/' + run.id + '/artifacts')
      if (artifacts.some(a => !a.expired && a.name === clave)) return run.id
    }
  } catch { console.warn('No se pudo comprobar la ejecución previa. Se probará todo.') }
  return null
}
