import { TANDAS, TANDAS_PR, comprobarIds, numeros } from './repartir.mjs'
import { seleccionar } from './plan.mjs'

// Unas cuatro specs por máquina: con la más lenta en cada puesto siguen bajo el tope del trabajo.
const SPECS_POR_TANDA = 4
const destinoPreliminar = env => env.GITHUB_EVENT_NAME === 'pull_request' &&
  env.GITHUB_BASE_REF && env.GITHUB_BASE_REF.toLowerCase() !== 'main'

export function decidir(propuesta, env) {
  const perfiles = (env.CI_PERFILES ?? '').split(',').map(p => p.trim())
  const pr = env.GITHUB_EVENT_NAME === 'pull_request'
  const activar = pr && env.CI_SELECTIVO === 'true' && env.CI_FORZAR !== 'true'
  if (activar && perfiles.includes('documentacion') && propuesta.perfil === 'documentacion') {
    return { perfil: 'documentacion', archivos: [], tandas: [] }
  }
  if (activar && perfiles.includes('pila') && propuesta.perfil === 'pila' && destinoPreliminar(env)) {
    const { archivos } = propuesta
    return { perfil: 'pila', archivos, tandas: numeros(Math.min(TANDAS_PR, Math.ceil(archivos.length / SPECS_POR_TANDA))) }
  }
  return planCompleto(env)
}

function planCompleto(env) {
  const cantidad = env.GITHUB_EVENT_NAME === 'pull_request' && env.CI_TANDAS !== String(TANDAS) ? TANDAS_PR : TANDAS
  return { perfil: 'completo', archivos: [], tandas: numeros(cantidad) }
}

// Comprobar otra vez en el job final, independientemente del planificador.
export function validarDestino(plan, env) {
  if (plan.perfil === 'completo') return
  if (plan.perfil === 'vigente' && ['pull_request', 'push', 'schedule'].includes(env.GITHUB_EVENT_NAME)) return
  if (plan.perfil === 'documentacion' && env.GITHUB_EVENT_NAME === 'pull_request') return
  if (plan.perfil === 'pila' && destinoPreliminar(env)) return
  throw Error('Perfil no permitido para el evento y la base del PR')
}

export function validarResultado({ plan, jobs, inventario, informes, sha, run }) {
  const docs = plan.perfil === 'documentacion'
  if (plan.perfil === 'vigente') {
    if (!Number.isSafeInteger(plan.previa) || jobs.plan !== 'success' ||
        [jobs.js, jobs.e2e, jobs.python].some(j => j !== 'skipped')) throw Error('Auditoría inválida')
    return
  }
  const sinNavegador = docs || (plan.perfil === 'pila' && !plan.archivos.length)
  const esperado = seSalta => seSalta ? 'skipped' : 'success'
  if (jobs.plan !== 'success' || jobs.js !== 'success' || jobs.python !== esperado(docs) || jobs.e2e !== esperado(sinNavegador)) {
    throw Error('Job fallido, cancelado o ausente: ' + JSON.stringify(jobs))
  }
  if (sinNavegador) {
    if (plan.tandas.length || informes.length || plan.archivos.length) throw Error('Plan sin navegador contradictorio')
    return
  }
  comprobarIds(plan.tandas, informes.map(i => i.tanda))
  const seleccion = seleccionar(plan, inventario)
  comprobarIds(seleccion.map(t => t.id), informes.flatMap(i => i.esperadas))
  const aprobados = new Set()
  for (const i of informes) {
    if (!sha || !run || i.sha !== sha || i.run !== run || i.estado !== 'passed' ||
        !i.muestra || i.muestra !== informes[0].muestra || !i.version || i.version !== informes[0].version) {
      throw Error('Informe incompleto o de otra revisión, versión o muestra')
    }
    comprobarIds(i.esperadas, [...new Set(i.intentos.map(t => t.id))])
    for (const t of i.intentos) if (t.estado === 'passed') aprobados.add(t.id)
  }
  if (plan.perfil === 'pila') {
    const cubiertos = new Set(seleccion.filter(t => aprobados.has(t.id)).map(t => t.archivo))
    for (const f of plan.archivos) if (!cubiertos.has(f)) throw Error('Sin cobertura efectiva en ' + f)
  }
}
