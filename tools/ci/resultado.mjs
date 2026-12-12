import { comprobarIds } from './repartir.mjs'
import { seleccionar } from './plan.mjs'

// Doble opt-in. Las ejecuciones manuales y de main siempre prueban todo.
export function decidir(propuesta, env) {
  const perfiles = (env.CI_PERFILES ?? '').split(',').map(p => p.trim())
  const activar = env.GITHUB_EVENT_NAME === 'pull_request' && env.CI_SELECTIVO === 'true' &&
    env.CI_FORZAR !== 'true' && perfiles.includes(propuesta.perfil)
  if (activar && propuesta.perfil === 'documentacion') return { perfil: 'documentacion', archivos: [], tandas: [] }
  if (activar && propuesta.perfil === 'parcial' && propuesta.archivos.length) {
    const cantidad = Math.min(5, Math.ceil(propuesta.archivos.length / 3))
    return { perfil: 'parcial', archivos: propuesta.archivos, tandas: Array.from({ length: cantidad }, (_, i) => i + 1) }
  }
  return { perfil: 'completo', archivos: [], tandas: [1, 2, 3, 4, 5] }
}

export function validarResultado({ plan, jobs, inventario, informes, sha, run }) {
  const docs = plan.perfil === 'documentacion'
  if (plan.perfil === 'vigente') {
    if (!Number.isSafeInteger(plan.previa) || jobs.plan !== 'success' ||
        [jobs.js, jobs.e2e, jobs.python].some(j => j !== 'skipped')) throw Error('Auditoría inválida')
    return
  }
  const esperado = docs ? 'skipped' : 'success'
  if (jobs.plan !== 'success' || jobs.js !== 'success' || jobs.python !== esperado || jobs.e2e !== esperado) {
    throw Error('Job fallido, cancelado o ausente: ' + JSON.stringify(jobs))
  }
  if (docs) {
    if (plan.tandas.length || informes.length || plan.archivos.length) throw Error('Plan documental contradictorio')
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
  if (plan.perfil === 'parcial') {
    const cubiertos = new Set(seleccion.filter(t => aprobados.has(t.id)).map(t => t.archivo))
    for (const f of plan.archivos) if (!cubiertos.has(f)) throw Error('Sin cobertura efectiva en ' + f)
  }
}
