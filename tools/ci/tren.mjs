// El tren junta una pila de PR en una rama, la prueba una sola vez y la fusiona entera (docs/ci-playwright.md § El tren).
//
//   node tools/ci/tren.mjs 1235              ensaya: qué PR entran, qué le falta a cada uno y si chocan
//   node tools/ci/tren.mjs 1235 --armar      crea o pone al día la rama tren/1235 y su PR en borrador
//   node tools/ci/tren.mjs 1235 --fusionar   con «resultado para main» en verde, fusiona el tren y con él sus PR
//
// Si main avanzó después de armar, --fusionar se detiene. Con --sin-probar-la-suma sigue y la prueba queda para main.
// Un check en rojo de cualquiera de los PR pide una causa escrita en la descripción del tren.
// 1235 es el último PR de la pila; se admiten varios. No toca el directorio de trabajo ni reescribe ninguna rama:
// las fusiones se calculan con `git merge-tree`.
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const REPO = 'repos/{owner}/{repo}/'
const CHECK = 'resultado para main'
const USO = 'Uso: node tools/ci/tren.mjs <último PR de la pila>… [--armar | --fusionar [--sin-probar-la-suma]]'
const PEDIDO = `query($owner:String!,$name:String!){repository(owner:$owner,name:$name){pullRequests(states:OPEN,first:100){
  pageInfo{hasNextPage} nodes{number title body isDraft isCrossRepository baseRefName headRefName headRefOid reviewDecision
  labels(first:50){nodes{name}} reviewThreads(first:100){totalCount nodes{isResolved}}
  commits(last:1){nodes{commit{statusCheckRollup{contexts(first:100){nodes{
    ... on CheckRun{name conclusion startedAt detailsUrl} ... on StatusContext{context state createdAt targetUrl}}}}}}}}}}}`

export const correr = (programa, cwd) => (...args) => {
  const r = spawnSync(programa, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 26 })
  if (r.error) throw r.error
  return { estado: r.status, salida: r.stdout.trim(), error: r.stderr.trim() }
}
const exigir = r => {
  if (r.estado !== 0) throw Error(r.error || r.salida)
  return r.salida
}

/** Los PR desde main hasta cada punta, en el orden en que se fusionan. `yaEntro(rama)`: su PR ya está en main. */
export function cadena(puntas, abiertos, yaEntro = () => false) {
  const orden = []
  for (const punta of puntas) {
    const tramo = []
    let pr = abiertos.find(p => p.number === punta)
    if (!pr) throw Error('#' + punta + ' no es un PR abierto')
    while (pr && !orden.includes(pr)) {
      if (tramo.includes(pr)) throw Error('Las bases de los PR forman un ciclo en #' + pr.number)
      tramo.unshift(pr)
      const { number, baseRefName: base } = pr
      pr = base === 'main' ? null : abiertos.find(p => p.headRefName === base)
      if (!pr && base !== 'main' && !yaEntro(base)) {
        throw Error('#' + number + ' sale de ' + base + ', que no es main ni tiene un PR abierto')
      }
    }
    orden.push(...tramo)
  }
  return orden
}

function sinRevisar({ reviewDecision, reviewThreads: { totalCount, nodes } }) {
  const abiertos = nodes.filter(h => !h.isResolved).length
  return [
    reviewDecision === 'CHANGES_REQUESTED' && 'tiene cambios pedidos',
    abiertos && abiertos + (abiertos === 1 ? ' hilo' : ' hilos') + ' sin resolver',
    totalCount > nodes.length && 'hilos sin leer (más de ' + nodes.length + ')',
  ].filter(Boolean)
}
export const faltas = pr => [
  pr.isCrossRepository && 'viene de un fork, va por separado',
  pr.isDraft && 'está en borrador',
  // El triaje la pone a todo PR que pasa, también a los exentos.
  !pr.labels.nodes.some(e => e.name === 'calidad:ok') && 'no tiene calidad:ok',
  ...sinRevisar(pr),
].filter(Boolean)
function exigirCompletos(prs, revisar = faltas) {
  const mal = prs.filter(p => revisar(p).length)
  if (mal.length) throw Error(mal.map(p => '#' + p.number + ': ' + revisar(p).join(', ')).join('\n'))
}

const EN_ROJO = ['FAILURE', 'ERROR', 'CANCELLED', 'TIMED_OUT', 'STARTUP_FAILURE', 'ACTION_REQUIRED']
/** Los checks en rojo de un PR, una línea por corrida: suelen compartir la causa. Lleva el enlace de cada uno, que cambia
 * con cada intento: si alguno se repite y vuelve a fallar, la línea es otra. */
export function enRojo(pr) {
  const checks = pr.commits.nodes.flatMap(n => n.commit.statusCheckRollup?.contexts.nodes ?? []).map(c => ({
    nombre: c.name ?? c.context, estado: c.conclusion ?? c.state, url: c.detailsUrl ?? c.targetUrl ?? '', hora: c.startedAt ?? c.createdAt ?? '',
  })).sort((a, b) => a.hora.localeCompare(b.hora))
  const ultimos = [...new Map(checks.map(c => [c.nombre, c])).values()]
  return [...Map.groupBy(ultimos.filter(c => EN_ROJO.includes(c.estado)), c => c.url.split('/job/')[0]).values()]
    .map(cs => '#' + pr.number + ' ' + cs.map(c => c.nombre + (c.url && ': ' + c.url)).join(' · '))
}
const pideCausa = rojo => rojo + ' · Causa:'
const casilla = (texto, rojo) => texto.split(/\r?\n/).find(l => /^- \[[ xX]\] /.test(l) && l.startsWith(pideCausa(rojo), 6))
function exigirCausas(prs, texto) {
  const sinCausa = prs.flatMap(enRojo).filter(r => {
    const l = casilla(texto, r) ?? ''
    return !/^- \[[xX]\]/.test(l) || !l.slice(6 + pideCausa(r).length).trim()
  })
  if (sinCausa.length) {
    throw Error('Hay checks en rojo sin explicar:\n' + sinCausa.join('\n') +
      '\nVer qué pasó, escribir la causa en la descripción del tren y marcar la casilla')
  }
}

const linea = p => '#' + p.number + ' ' + p.title
export function cuerpo(prs, previo = '') {
  const rojos = prs.flatMap(enRojo).map(r => casilla(previo, r) ?? '- [ ] ' + pideCausa(r))
  const cierra = prs.flatMap(p => [...p.body.replace(/<!--[\s\S]*?-->/g, '')
    .matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)/gi)].map(m => 'Closes #' + m[1]))
  return [
    'Este PR solo junta una pila para probarla y fusionarla de una vez (docs/ci-playwright.md § El tren). Cada parte se revisa en su PR.',
    '', ...prs.map(p => '- ' + linea(p)), '',
    ...(rojos.length ? ['Checks en rojo. Antes de fusionar, escribir la causa al final de cada línea y marcar la casilla:', '', ...rojos, ''] : []),
    'Se fusiona con `node tools/ci/tren.mjs <punta> --fusionar`. Nunca con squash: GitHub no daría por fusionados los PR de la lista.',
    ...(cierra.length ? ['', ...new Set(cierra)] : []), '', '@coderabbitai ignore',
  ].join('\n')
}
export const numerosDe = texto => [...texto.matchAll(/^- #(\d+) /gm)].map(m => Number(m[1]))

// La rama antes que refs/pull: después de un push, esa referencia y la API tardan unos segundos en ponerse al día.
const refDe = p => p.isCrossRepository ? 'refs/pull/' + p.number + '/head' : 'refs/heads/' + p.headRefName
function conUltimaVersion(prs, git) {
  const ramas = new Map(exigir(git('ls-remote', '--heads', 'origin')).split('\n').map(l => l.split('\t').reverse()))
  return prs.map(p => ({ ...p, headRefOid: (!p.isCrossRepository && ramas.get(refDe(p))) || p.headRefOid }))
}

const contiene = (git, punta, sha) => git('merge-base', '--is-ancestor', sha, punta).estado === 0

/** Fusiona cada rama sobre la anterior, sin directorio de trabajo, y devuelve el último commit.
 * Si `alChocar` no corta, sigue con las marcas de conflicto puestas: solo sirve para ensayar. */
export function unir(base, ramas, git, alChocar) {
  return ramas.reduce((punta, { sha, nombre, titulo }) => {
    if (contiene(git, punta, sha)) return punta
    const r = git('merge-tree', '--write-tree', '--name-only', '--no-messages', '-z', punta, sha)
    const [arbol, ...archivos] = r.salida.split('\0').filter(Boolean)
    if (r.estado === 1) alChocar({ punta, sha, texto: nombre + ' choca en ' + archivos.join(', ') })
    else exigir(r)
    return exigir(git('commit-tree', arbol, '-p', punta, '-p', sha, '-m', titulo))
  }, base)
}
const comoRamas = prs => prs.map(p => ({
  sha: p.headRefOid, nombre: '#' + p.number + ' (' + p.headRefName + ')', titulo: p.title + ' (#' + p.number + ')',
}))

/** GitHub da por fusionado todo PR abierto cuya última versión llega a main: también entran los que la pila ya contiene. */
function conContenidos(prs, abiertos, puntas, main, git) {
  const commits = new Set(exigir(git('rev-list', ...puntas, '--not', main)).split('\n'))
  return [...abiertos.filter(p => !prs.includes(p) && commits.has(p.headRefOid)), ...prs]
}

/** El tren solo lleva main, sus PR y las fusiones. Quitar un PR de la lista no saca sus commits de la rama. */
function exigirSoloSuyo({ git, ver, tren, rama }, punta, main, prs) {
  const cerrados = numerosDe(tren?.body ?? '').filter(n => !prs.some(p => p.number === n)).map(ver)
  const rehacer = '\nPara rehacer el tren: cerrar su PR, borrar la rama ' + rama + ' y repetir --armar'
  const fuera = cerrados.filter(p => !p.merged)
  if (fuera.length) throw Error('El tren todavía lleva los cambios de #' + fuera.map(p => p.number).join(', #') + ', que salió de la pila.' + rehacer)
  if (cerrados.length) exigir(git('fetch', '-q', 'origin', ...cerrados.map(p => 'refs/pull/' + p.number + '/head')))
  const ajenos = exigir(git('log', '--no-merges', '--format=%h %s', punta, '--not', main,
    ...prs.map(p => p.headRefOid), ...cerrados.map(p => p.head.sha)))
  if (ajenos) throw Error('La rama del tren lleva commits que no son de main ni de sus PR:\n' + ajenos + rehacer)
}

function ensayar({ prs, git, main, punta, decir }) {
  const choques = []
  unir(main, comoRamas(prs), git, c => choques.push('  ' + c.texto))
  decir(choques.length ? 'Chocan ' + choques.length + ' de ' + prs.length + ':\n' + choques.join('\n') : 'Sin choques')
  decir('Para probarlos de una vez: node tools/ci/tren.mjs ' + punta + ' --armar')
}

function armar(todo) {
  const { prs, git, api, main, rama, tren, decir } = todo
  exigirCompletos(prs.filter(p => p.isCrossRepository))
  const previa = exigir(git('ls-remote', 'origin', 'refs/heads/' + rama)).split('\t')[0]
  if (previa) {
    exigir(git('fetch', '-q', 'origin', 'refs/heads/' + rama))
    exigirSoloSuyo(todo, previa, main, prs)
  }
  const nuevas = [{ sha: main, nombre: 'main', titulo: "Merge branch 'main' into " + rama }, ...comoRamas(prs)]
    .filter(r => !contiene(git, previa || main, r.sha))
  const punta = unir(previa || main, nuevas, git, ({ punta, sha, texto }) => {
    const copia = '../' + rama.replace('/', '-')
    // Con la última rama que ya contiene a la que choca, los choques de las siguientes salen en la misma fusión.
    const ultima = nuevas.findLast(r => contiene(git, r.sha, sha))?.sha ?? sha
    throw Error([texto, 'Se resuelve una sola vez, en la rama del tren y sin tocar las de la pila:',
      '  git worktree add --detach ' + copia + ' ' + punta + ' && cd ' + copia, '  git merge ' + ultima + '   # resolver y confirmar',
      '  git push origin HEAD:refs/heads/' + rama, 'Después, repetir --armar.'].join('\n'))
  })
  if (punta !== previa) exigir(git('push', '-q', 'origin', punta + ':refs/heads/' + rama))
  const texto = { title: 'ci: tren de ' + prs.length + ' PR, del #' + prs[0].number + ' al #' + prs.at(-1).number, body: cuerpo(prs, tren?.body) }
  const rojos = prs.flatMap(enRojo).length
  if (rojos) decir(rojos + (rojos === 1 ? ' corrida' : ' corridas') + ' en rojo: antes de fusionar hay que escribir la causa en la descripción del tren')
  if (tren) {
    api(REPO + 'pulls/' + tren.number, texto, 'PATCH')
    decir('El tren #' + tren.number + (punta === previa ? ' ya está al día: no se repite el CI' : ' suma lo nuevo de ' + nuevas.map(r => r.nombre).join(', ')))
    return
  }
  // En borrador, los revisores automáticos no repiten sobre la suma lo que ya revisaron por partes.
  const creado = api(REPO + 'pulls', { ...texto, head: rama, base: 'main', draft: true }, 'POST')
  api(REPO + 'issues/' + creado.number + '/labels', { labels: ['calidad:exento'] }, 'POST')
  decir('Tren armado: ' + creado.html_url)
}

/** Todo lo que se comprueba antes de escribir nada. Devuelve los PR que entran. */
function revisar(todo) {
  const { git, api, rama, tren, sinProbar } = todo
  const abiertos = todo.abiertos.filter(p => p !== tren)
  const listados = numerosDe(tren.body).map(n => abiertos.find(p => p.number === n)).filter(Boolean)
  exigir(git('fetch', '-q', 'origin', 'main', ...[tren, ...listados].map(refDe)))
  const main = exigir(git('rev-parse', 'origin/main'))
  const prs = conContenidos(listados, abiertos, [tren.headRefOid], main, git)
  exigirCompletos(prs)
  exigirCausas(prs, tren.body)
  // El tren es un borrador, sin triaje propio: el estándar y el tope de líneas los cumplió cada PR.
  exigirCompletos([tren], sinRevisar)
  const viejo = prs.find(p => !contiene(git, tren.headRefOid, p.headRefOid))
  if (viejo) throw Error('#' + viejo.number + ' cambió después de armar el tren. Repetir --armar y esperar el CI')
  exigirSoloSuyo(todo, tren.headRefOid, main, prs)
  const [ultima] = api(REPO + 'commits/' + tren.headRefOid + '/check-runs?check_name=' + encodeURIComponent(CHECK)).check_runs
    .filter(c => c.app.slug === 'github-actions').sort((a, b) => b.started_at.localeCompare(a.started_at))
  if (ultima?.conclusion !== 'success') throw Error('«' + CHECK + '» no está en verde en #' + tren.number)
  unir(tren.headRefOid, [{ sha: main, nombre: 'main', titulo: 'ensayo' }], git,
    choque => { throw Error(choque.texto + '. Repetir --armar y esperar el CI') })
  if (!sinProbar && !contiene(git, tren.headRefOid, main)) {
    throw Error('main avanzó después de armar el tren y la suma no se ha probado. Con --armar se prueba, con otra suite ' +
      'completa. Con --fusionar --sin-probar-la-suma se prueba después, en el push a main')
  }
  return prs
}

function fusionar(todo) {
  const { api, ver, listo, rama, tren, decir, pausa } = todo
  if (!tren) throw Error('No hay un tren abierto en ' + rama + '. Se crea con --armar')
  const prs = revisar(todo)
  // Primero las bases: GitHub da por fusionado un PR cuando su cabeza llega a la rama a la que apunta, no después.
  for (const p of prs) if (p.baseRefName !== 'main') api(REPO + 'pulls/' + p.number, { base: 'main' }, 'PATCH')
  if (tren.isDraft) listo(tren.number)
  const { sha } = api(REPO + 'pulls/' + tren.number + '/merge', {
    merge_method: 'merge', sha: tren.headRefOid,
    commit_title: tren.title + ' (#' + tren.number + ')', commit_message: prs.map(linea).join('\n'),
  }, 'PUT')
  decir('Tren #' + tren.number + ' fusionado en ' + sha.slice(0, 8))
  let faltan = prs.map(p => p.number)
  for (let i = 0; i < 10 && faltan.length; i++) {
    if (i) pausa()
    faltan = faltan.filter(n => !ver(n).merged)
  }
  decir(faltan.length ? 'GitHub todavía no marca como fusionados: #' + faltan.join(', #') : 'Entraron ' + prs.length + ' PR')
}

const ACCIONES = { '--ensayar': ensayar, '--armar': armar, '--fusionar': fusionar }

export function tren(args, { git, api, listo, decir, pausa }) {
  const puntas = args.filter(a => /^\d+$/.test(a)).map(Number)
  const [orden = '--ensayar', ...resto] = args.filter(a => !/^\d+$/.test(a))
  const accion = ACCIONES[orden]
  const sinProbar = accion === fusionar && resto.join() === '--sin-probar-la-suma'
  if (!puntas.length || !accion || (resto.length && !sinProbar)) throw Error(USO)
  const { pageInfo, nodes } = api('graphql', { query: PEDIDO }).data.repository.pullRequests
  if (pageInfo.hasNextPage) throw Error('Hay más de 100 PR abiertos y solo se leyeron los primeros')
  const abiertos = conUltimaVersion(nodes, git)
  const rama = 'tren/' + puntas.join('-')
  const ver = n => api(REPO + 'pulls/' + n)
  const comun = { abiertos, git, api, ver, listo, decir, pausa, rama, punta: puntas.join(' '), tren: abiertos.find(p => p.headRefName === rama) }
  if (accion === fusionar) return fusionar({ ...comun, sinProbar })

  const yaEntro = base => api(REPO + 'pulls?state=closed&per_page=100&head={owner}%3A' + encodeURIComponent(base)).some(p => p.merged_at)
  const pila = cadena(puntas, abiertos, yaEntro)
  exigir(git('fetch', '-q', 'origin', 'main', ...pila.map(refDe)))
  const main = exigir(git('rev-parse', 'origin/main'))
  const prs = conContenidos(pila, abiertos.filter(p => p !== comun.tren), pila.map(p => p.headRefOid), main, git)
  decir('Tren de ' + prs.length + ' PR sobre main ' + main.slice(0, 8))
  for (const p of prs) {
    const rojos = enRojo(p)
    decir('  ' + linea(p) + ' · ' + (faltas(p).length ? 'falta: ' + faltas(p).join(', ') : rojos.length ? 'con checks en rojo' : 'listo'))
    for (const r of rojos) decir('      en rojo: ' + r.slice(r.indexOf(' ') + 1))
  }
  return accion({ ...comun, prs, main })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const gh = (args, input) => {
    const r = spawnSync('gh', args, { input, encoding: 'utf8', maxBuffer: 1 << 26 })
    if (r.error) throw r.error
    return exigir({ estado: r.status, salida: r.stdout, error: r.stderr })
  }
  // gh completa {owner} y {repo} con el repositorio del directorio actual.
  const api = (ruta, campos, metodo = 'GET') => JSON.parse(ruta === 'graphql'
    ? gh(['api', ruta, '-f', 'query=' + campos.query, '-F', 'owner={owner}', '-F', 'name={repo}'])
    : gh(['api', ruta, '--method', metodo, ...(campos ? ['--input', '-'] : [])], campos && JSON.stringify(campos)))
  try {
    tren(process.argv.slice(2), {
      git: correr('git'), api, decir: console.log, listo: n => gh(['pr', 'ready', String(n)]),
      pausa: () => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3000),
    })
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
