// El sello dice que la suite completa ya pasó sobre un contenido: el mismo código (el árbol de git, no el commit),
// los mismos datos y la misma máquina. Lo deja final.mjs como nombre de un artefacto y lo busca planificar.mjs,
// para que main no repita lo que su PR acaba de probar.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'

export const sha256 = datos => createHash('sha256').update(datos).digest('hex')
export const arbol = () => execFileSync('git', ['rev-parse', 'HEAD^{tree}'], { encoding: 'utf8' }).trim()

export function sello(env, contenido, release, muestra) {
  if (!env.ImageVersion || !contenido || !release || !muestra) return null
  const clave = [contenido, env.ImageVersion, process.version, release, muestra, env.CI_REPARTO || 'ponderado']
  return 'completo-' + sha256(JSON.stringify(clave))
}

// El CI de un fork puede dejar un artefacto con cualquier nombre: solo vale el de una corrida de este repositorio.
export function reutilizable(env, run) {
  return String(run.id) !== env.GITHUB_RUN_ID && run.path === '.github/workflows/ci.yml' &&
    run.head_repository?.full_name === env.GITHUB_REPOSITORY &&
    run.status === 'completed' && run.conclusion === 'success'
}

export async function anterior(env, { contenido, muestra, leer }) {
  // Una corrida a pedido se hace siempre: quien la pide quiere repetir la suite.
  if (!['pull_request', 'push', 'schedule'].includes(env.GITHUB_EVENT_NAME) || env.CI_FORZAR === 'true') return null
  try {
    const clave = sello(env, contenido(), env.CI_RELEASE, muestra())
    if (!clave) throw Error('falta el release, la muestra o la imagen de la máquina')
    const { artifacts } = await leer('artifacts?per_page=10&name=' + clave)
    for (const { expired, workflow_run } of artifacts) {
      if (expired) continue
      const run = await leer('runs/' + workflow_run.id)
      if (reutilizable(env, run)) return run.id
    }
  } catch (e) {
    // Una anotación en la corrida: un sello que nunca sirve no falla, solo cuesta.
    console.log('::warning title=La suite se repite::No se pudo comprobar si este contenido ya había pasado: ' + e.message)
  }
  return null
}
