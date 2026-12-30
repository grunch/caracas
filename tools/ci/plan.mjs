// Lista positiva y deliberadamente corta. Una ruta sin regla amplía la ejecución.
const basicas = ['entrada', 'marcas', 'buscador', 'manzanas-modernas', 'capturas-referencia']
const grupos = {
  fichas: ['fichas', 'fichas-por-partes', 'edificios'],
  yerbera: ['hitos', 'a-pie', 'fichas', 'suelo-moderno-1946'],
  buscador: ['accesibilidad', 'telefono'],
  graficos: ['graficos'],
  hitos: ['hitos'],
  guacamayas: ['guacamayas'],
  visor: ['visor'],
  interfaz: ['telefono', 'accesibilidad'],
  pruebas: [],
}
const spec = nombre => 'tests/e2e/' + nombre + '.spec.js'

export function completo(motivo) {
  return { perfil: 'completo', archivos: [], motivos: [motivo] }
}

// La rama de destino debe ser la cabeza exacta de otro PR abierto del proyecto.
export function esPila({ base, head }, candidatos) {
  const repo = base.repo?.full_name
  return Boolean(repo && base.ref && base.ref !== 'main' && head.repo?.full_name === repo &&
    candidatos.some(p => p.state === 'open' && p.head?.repo?.full_name === repo &&
      p.head.ref === base.ref && p.head.sha === base.sha))
}

// Solo para una señal previa a integrar. Los helpers compartidos y la infraestructura
// quedan fuera de la lista y por lo tanto disparan el plan completo.
function grupoDePila(ruta) {
  if (/^tests\/unit\/.+\.test\.js$/.test(ruta) ||
      /^docs\/capturas\/.+\.(png|jpg|webp)$/.test(ruta)) return 'pruebas'
  if (/^src\/(graficos|shader)\//.test(ruta)) return 'graficos'
  if (/^src\/hitos\//.test(ruta)) return 'hitos'
  if (/^src\/guacamayas\//.test(ruta)) return 'guacamayas'
  if (/^src\/buscador\//.test(ruta)) return 'buscador'
  if (/^src\/[^/]+-fichas\.js$/.test(ruta)) return 'fichas'
  if (/^src\/[^/]+\.css$/.test(ruta)) return 'interfaz'
  if (/^src\/[^/]+\.js$/.test(ruta)) return 'visor'
}

export function clasificar(rutas, bajas = [], pila = false) {
  if (!rutas.length) return completo('Sin diff fiable')
  // El sitio no usa ningún .md: cambiar, borrar o mover solo Markdown no necesita navegador, build ni pytest.
  // Los tests que leen esos textos corren en el job JS (.github/workflows/ci.yml).
  if ([...rutas, ...bajas].every(ruta => ruta.endsWith('.md'))) {
    return { perfil: 'documentacion', archivos: [], motivos: rutas.map(ruta => ruta + ' → documentacion') }
  }
  if (bajas.length) return completo('Con archivos eliminados o movidos')
  const motivos = []
  const archivos = new Set()
  for (const ruta of rutas) {
    let grupo
    if (ruta.endsWith('.md')) grupo = 'documentacion'
    else if (ruta === 'src/yerbera-fichas.js') grupo = 'fichas'
    else if (ruta === 'src/hitos/datos/yerbera.js') grupo = 'yerbera'
    else if (ruta === 'src/buscador/buscador.css') grupo = 'buscador'
    else if (/^tests\/e2e\/[a-zA-Z0-9_-]+\.spec\.js$/.test(ruta)) grupo = 'prueba'
    else if (pila) grupo = grupoDePila(ruta)
    if (!grupo) return completo('Ruta sin regla o compartida · ' + ruta)
    motivos.push(ruta + ' → ' + grupo)
    if (grupo === 'documentacion') continue
    for (const nombre of basicas) archivos.add(spec(nombre))
    if (grupo === 'prueba') archivos.add(ruta)
    else for (const nombre of grupos[grupo]) archivos.add(spec(nombre))
  }
  return { perfil: 'parcial', archivos: [...archivos].sort(), motivos, pila }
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
        actual.head.sha !== pr.head.sha || actual.base.ref !== pr.base.ref ||
        actual.changed_files !== n) throw Error('Cambió el PR')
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

export async function propuestaDelPR(evento, env, leer) {
  const pr = evento.pull_request
  try {
    const { rutas, bajas } = await cambiosDelPR(pr, ruta => leer('/' + evento.number + ruta))
    let pila = false
    if (pr.base.ref !== 'main' && pr.base.ref === env.GITHUB_BASE_REF && pr.base.repo?.full_name === env.GITHUB_REPOSITORY) {
      const head = env.GITHUB_REPOSITORY_OWNER + ':' + pr.base.ref
      pila = esPila(pr, await leer('?state=open&head=' + encodeURIComponent(head)))
    }
    return clasificar(rutas, bajas, pila)
  } catch {
    return completo('No fue posible verificar el diff acumulado')
  }
}
