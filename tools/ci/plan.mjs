// Lista positiva y deliberadamente corta. Una ruta sin regla amplía la ejecución.
const plan = 'specs/07-plan-de-implementacion.md'
const basicas = ['entrada', 'marcas', 'buscador', 'manzanas-modernas', 'capturas-referencia']
const grupos = {
  fichas: ['fichas', 'fichas-por-partes', 'edificios'],
  yerbera: ['hitos', 'a-pie', 'fichas', 'suelo-moderno-1946'],
  buscador: ['accesibilidad', 'telefono'],
}
const spec = nombre => 'tests/e2e/' + nombre + '.spec.js'

export function completo(motivo) {
  return { perfil: 'completo', archivos: [], motivos: [motivo] }
}

export function clasificar(rutas, bajas = []) {
  if (!rutas.length || bajas.length) return completo('Sin diff fiable o con archivos eliminados o movidos')
  const motivos = []
  const archivos = new Set()
  for (const ruta of rutas) {
    let grupo
    if (ruta === plan || ruta === 'README.md' || /^docs\/[a-zA-Z0-9_-]+\.md$/.test(ruta)) grupo = 'documentacion'
    else if (ruta === 'src/yerbera-fichas.js') grupo = 'fichas'
    else if (ruta === 'src/hitos/datos/yerbera.js') grupo = 'yerbera'
    else if (ruta === 'src/buscador/buscador.css') grupo = 'buscador'
    else if (/^tests\/e2e\/[a-zA-Z0-9_-]+\.spec\.js$/.test(ruta)) grupo = 'prueba'
    else return completo('Ruta sin regla o compartida · ' + ruta)
    motivos.push(ruta + ' → ' + grupo)
    if (grupo === 'documentacion') continue
    for (const nombre of basicas) archivos.add(spec(nombre))
    if (grupo === 'prueba') archivos.add(ruta)
    else for (const nombre of grupos[grupo]) archivos.add(spec(nombre))
  }
  return { perfil: archivos.size ? 'parcial' : 'documentacion', archivos: [...archivos].sort(), motivos }
}

export function seleccionar(propuesta, inventario) {
  if (propuesta.perfil === 'completo') return inventario
  if (propuesta.perfil === 'documentacion') return []
  const disponibles = new Set(inventario.map(t => t.archivo))
  if (propuesta.perfil !== 'parcial' || !propuesta.archivos.length ||
      propuesta.archivos.some(f => !disponibles.has(f))) throw Error('Selección E2E inválida')
  return inventario.filter(t => propuesta.archivos.includes(t.archivo))
}

// El endpoint de archivos da el diff acumulado contra el destino real, también en PR apilados.
// Si se mueve la base o la cabeza mientras paginamos, no se utiliza el resultado.
export async function cambiosDelPR(pr, leer) {
  const n = pr.changed_files
  if (!Number.isInteger(n) || n < 1 || n > 3000) throw Error('Cantidad de rutas no verificable')
  async function verificar() {
    const actual = await leer('')
    if (!pr.base.sha || !pr.head.sha || actual.base.sha !== pr.base.sha ||
        actual.head.sha !== pr.head.sha || actual.changed_files !== n) throw Error('Cambió el PR')
  }
  await verificar()
  const rutas = [], bajas = []
  for (let p = 1; p <= Math.ceil(n / 100); p++) {
    const pagina = await leer('/files?per_page=100&page=' + p)
    for (const { filename, previous_filename, status } of pagina) {
      if (!filename || !['renamed', 'removed', 'added', 'modified'].includes(status)) throw Error('Cambio desconocido')
      rutas.push(filename)
      if (status === 'removed') bajas.push(filename)
      if (status === 'renamed') {
        if (!previous_filename) throw Error('Falta la ruta anterior')
        bajas.push(previous_filename)
      }
    }
  }
  if (rutas.length !== n || new Set(rutas).size !== n) throw Error('Diff incompleto o repetido')
  await verificar()
  return { rutas: [...rutas, ...bajas], bajas }
}
