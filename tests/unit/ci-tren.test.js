import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { cadena, correr, cuerpo, enRojo, faltas, numerosDe, tren, unir } from '../../tools/ci/tren.mjs'

const conChecks = (...nodes) => ({ commits: { nodes: [{ commit: { statusCheckRollup: { contexts: { nodes } } } }] } })
const check = (name, conclusion, corrida, job = 1, startedAt = '1') =>
  ({ name, conclusion, startedAt, detailsUrl: 'https://example.com/runs/' + corrida + '/job/' + job })
const pr = (number, base, head, mas = {}) => ({
  number, title: 'feat: parte ' + number, body: '', baseRefName: base, headRefName: head, headRefOid: '',
  isDraft: false, isCrossRepository: false, reviewDecision: '', labels: { nodes: [{ name: 'calidad:ok' }] },
  reviewThreads: { totalCount: 0, nodes: [] }, commits: { nodes: [{ commit: { statusCheckRollup: null } }] }, ...mas,
})
const numeros = prs => prs.map(p => p.number)

test('la cadena baja de la punta a main y sale en el orden en que se fusiona', () => {
  const abiertos = [pr(3, 'b', 'c'), pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(9, 'main', 'suelto')]
  expect(numeros(cadena([3], abiertos))).toEqual([1, 2, 3])
  expect(numeros(cadena([2], abiertos))).toEqual([1, 2])
  // Dos ramas que salen del mismo PR y uno suelto: el común entra una vez.
  expect(numeros(cadena([3, 4, 9], [...abiertos, pr(4, 'a', 'd')]))).toEqual([1, 2, 3, 4, 9])
})

test('una base sin PR no se cuela en el tren, salvo que su PR ya esté en main', () => {
  const abiertos = [pr(2, 'a', 'b')]
  expect(() => cadena([2], abiertos)).toThrow(/#2 sale de a/)
  expect(numeros(cadena([2], abiertos, rama => rama === 'a'))).toEqual([2])
  expect(() => cadena([7], abiertos)).toThrow(/#7/)
  expect(() => cadena([1], [pr(1, 'b', 'a'), pr(2, 'a', 'b')])).toThrow(/ciclo/)
})

test('dice qué le falta a cada PR para entrar', () => {
  expect(faltas(pr(1, 'main', 'a'))).toEqual([])
  // El triaje le pone calidad:ok a todo PR que pasa, también a los exentos: la exención sola no dice que pasó.
  expect(faltas(pr(1, 'main', 'a', { labels: { nodes: [{ name: 'calidad:exento' }] } }))).toEqual(['no tiene calidad:ok'])
  for (const [cambio, motivo] of [
    [{ isDraft: true }, /borrador/], [{ isCrossRepository: true }, /fork/], [{ labels: { nodes: [] } }, /calidad:ok/],
    [{ reviewDecision: 'CHANGES_REQUESTED' }, /cambios pedidos/],
    [{ reviewThreads: { totalCount: 2, nodes: [{ isResolved: true }, { isResolved: false }] } }, /1 hilo/],
    [{ reviewThreads: { totalCount: 101, nodes: [{ isResolved: true }] } }, /hilos sin leer/],
  ]) expect(faltas(pr(1, 'main', 'a', cambio)).join()).toMatch(motivo)
})

test('la descripción lista los PR y conserva los issues que cierran', () => {
  const texto = cuerpo([
    pr(1, 'main', 'a', { body: 'Closes #50\n<!-- Fixes #51 -->' }),
    pr(2, 'a', 'b', { body: 'resolves #52 y closes #50. Ver #53' }),
  ])
  expect(numerosDe(texto)).toEqual([1, 2])
  expect(texto.match(/^Closes #\d+$/gm)).toEqual(['Closes #50', 'Closes #52'])
})

test('junta en una línea los checks en rojo de cada corrida, cada uno con su enlace', () => {
  expect(enRojo(pr(1, 'main', 'a'))).toEqual([])
  expect(enRojo(pr(1, 'main', 'a', conChecks(
    check('E2E 1', 'SUCCESS', 7), check('E2E 2', 'FAILURE', 7, 22, '3'), check('E2E 3', 'CANCELLED', 7, 23, '4'),
    check('E2E 4', null, 7), check('E2E 5', 'SKIPPED', 7), check('resultado', 'FAILURE', 7, 29, '9'),
    { context: 'revisor', state: 'ERROR', createdAt: '5', targetUrl: 'https://example.com/revision' },
    { context: 'otro', state: 'PENDING', createdAt: '5', targetUrl: 'https://example.com/otro' },
  )))).toEqual([
    '#1 E2E 2: https://example.com/runs/7/job/22 · E2E 3: https://example.com/runs/7/job/23 · resultado: https://example.com/runs/7/job/29',
    '#1 revisor: https://example.com/revision',
  ])
  // De un check repetido cuenta la última vez, haya acabado mejor o peor.
  const veces = (...dos) => enRojo(pr(1, 'main', 'a', conChecks(...dos)))
  expect(veces(check('T', 'SUCCESS', 8, 2, '2'), check('T', 'CANCELLED', 7, 1, '1'))).toEqual([])
  expect(veces(check('T', 'FAILURE', 8, 2, '2'), check('T', 'SUCCESS', 7, 1, '1'))).toHaveLength(1)
  expect(veces(check('T', null, 8, 2, '2'), check('T', 'FAILURE', 7, 1, '1'))).toEqual([])
})

test('la descripción pide la causa de cada check en rojo y conserva las que ya se escribieron', () => {
  const e2e = (...jobs) => pr(1, 'main', 'a', conChecks(...jobs.map((job, i) => check('E2E ' + i, 'FAILURE', 7, job))))
  const prs = [e2e(70, 71), pr(2, 'a', 'b', conChecks(check('JS', 'FAILURE', 8, 80)))]
  const [uno, dos] = prs.flatMap(enRojo).map(r => r + ' · Causa:')
  const texto = cuerpo(prs)
  expect(texto).toContain('- [ ] ' + uno + '\n- [ ] ' + dos)
  expect(cuerpo([pr(1, 'main', 'a')])).not.toMatch(/\[ \]/)
  expect(numerosDe(texto)).toEqual([1, 2])

  // GitHub guarda con \r\n lo que se edita en la web.
  const visto = texto.replace('- [ ] ' + uno, '- [x] ' + uno + ' La máquina era lenta.').replaceAll('\n', '\r\n')
  expect(cuerpo(prs, visto)).toContain('- [x] ' + uno + ' La máquina era lenta.\n- [ ] ' + dos)
  // Otro intento es otro fallo: hay que volver a mirarlo, aunque de la corrida se repita un solo trabajo.
  for (const otra of [e2e(72, 73), e2e(70, 73), e2e(72, 71), e2e(70)]) {
    expect(cuerpo([otra], visto)).toContain('- [ ] ' + enRojo(otra)[0] + ' · Causa:')
  }
})

// Un repositorio de verdad con su remoto: lo que se prueba es que las fusiones no choquen.
let raiz, git, g
beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'caracas-tren-'))
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', join(raiz, 'remoto')])
  execFileSync('git', ['clone', '-q', join(raiz, 'remoto'), join(raiz, 'copia')], { stdio: 'ignore' })
  git = correr('git', join(raiz, 'copia'))
  g = (...args) => {
    const r = git(...args)
    if (r.estado !== 0) throw Error(args.join(' ') + '\n' + r.error)
    return r.salida
  }
  g('config', 'user.name', 'Prueba')
  g('config', 'user.email', 'prueba@example.com')
  g('config', 'commit.gpgsign', 'false')
  g('checkout', '-q', '-b', 'main')
  guardar({ plan: 'uno\ndos\ntres\n', codigo: 'base\n' }, 'inicio')
  g('push', '-q', 'origin', 'main')
})
afterEach(() => rmSync(raiz, { recursive: true, force: true }))

const leer = archivo => readFileSync(join(raiz, 'copia', archivo), 'utf8')
function guardar(archivos, mensaje) {
  for (const [archivo, texto] of Object.entries(archivos)) writeFileSync(join(raiz, 'copia', archivo), texto)
  g('add', ...Object.keys(archivos))
  g('commit', '-q', '-m', mensaje)
  return g('rev-parse', 'HEAD')
}
/** Tres ramas apiladas que tocan la misma línea del plan, como hace cada PR de una pila. */
function pila() {
  const shas = ['a', 'b', 'c'].map(rama => {
    g('checkout', '-q', '-b', rama)
    const sha = guardar({ plan: 'uno ' + rama + '\ndos\ntres\n', [rama]: rama + '\n' }, 'parte ' + rama)
    g('push', '-q', 'origin', rama)
    return sha
  })
  g('checkout', '-q', 'main')
  return shas
}
const contiene = (punta, sha) => git('merge-base', '--is-ancestor', sha, punta).estado === 0

test('la pila entra entera sobre main sin tocar el directorio de trabajo', () => {
  const [a, b, c] = pila()
  const antes = g('rev-parse', 'HEAD')
  const punta = unir('main', [a, b, c].map((sha, i) => ({ sha, nombre: '#' + i, titulo: 'parte (#' + i + ')' })), git)
  expect([a, b, c].every(sha => contiene(punta, sha))).toBe(true)
  // Lo que se prueba es exactamente lo que tenía la punta de la pila.
  expect(g('rev-parse', punta + '^{tree}')).toBe(g('rev-parse', c + '^{tree}'))
  expect(g('log', '--first-parent', '--format=%s', 'main..' + punta).split('\n')).toEqual(['parte (#2)', 'parte (#1)', 'parte (#0)'])
  expect([g('rev-parse', 'HEAD'), g('status', '--porcelain')]).toEqual([antes, ''])
  // Repetirlo no agrega commits.
  expect(unir(punta, [{ sha: b, nombre: '#1', titulo: 'x' }], git)).toBe(punta)
})

test('tras un squash, el choque se resuelve una vez en la rama siguiente y el resto entra limpio', () => {
  const [a, b, c] = pila()
  // GitHub fusiona «a» con squash: main tiene su texto, pero no su commit.
  g('merge', '-q', '--squash', a)
  g('commit', '-q', '-m', 'a con squash')
  const main = guardar({ plan: 'uno a corregido\ndos\ntres\n' }, 'otro cambio en la misma línea')
  const ramas = [{ sha: b, nombre: '#2', titulo: 'b' }, { sha: c, nombre: '#3', titulo: 'c' }]
  const choques = (...lista) => {
    const vistos = []
    unir(main, lista, git, r => vistos.push(r.texto))
    return vistos
  }
  // El ensayo los lista todos de una vez en lugar de parar en el primero.
  expect(choques(...ramas)).toEqual(['#2 choca en plan', '#3 choca en plan'])

  g('checkout', '-q', 'b')
  git('merge', '-q', 'main')
  const resuelta = guardar({ plan: 'uno b corregido\ndos\ntres\n' }, 'poner al día b')
  g('checkout', '-q', 'main')
  // «c» sigue saliendo de la «b» vieja y toca la misma línea: ese sí es un choque real, y se nombra.
  expect(choques({ ...ramas[0], sha: resuelta }, ramas[1])).toEqual(['#3 choca en plan'])
  // Si «c» toca otra cosa, no hace falta actualizarla.
  g('checkout', '-q', '-b', 'd', b)
  const d = guardar({ codigo: 'd\n' }, 'parte d')
  g('checkout', '-q', 'main')
  const punta = unir(main, [{ ...ramas[0], sha: resuelta }, { sha: d, nombre: '#4', titulo: 'd' }], git)
  expect(g('show', punta + ':plan')).toBe('uno b corregido\ndos\ntres')
  expect(g('show', punta + ':codigo')).toBe('d')
})

/** Un GitHub de mentira con lo justo: guarda los PR y anota cada escritura. */
function github(prs, verde = () => true) {
  const escrituras = []
  const estado = new Map(prs.map(p => [p.number, { ...p, state: 'OPEN' }]))
  for (const p of prs) {
    execFileSync('git', ['-C', join(raiz, 'remoto'), 'symbolic-ref', 'refs/pull/' + p.number + '/head', 'refs/heads/' + p.headRefName])
  }
  const abiertos = () => [...estado.values()].filter(p => p.state === 'OPEN')
  const remoto = ref => git('ls-remote', 'origin', ref).salida.split('\t')[0]
  function api(ruta, campos = {}, metodo = 'GET') {
    if (ruta === 'graphql') {
      return { data: { repository: { pullRequests: { pageInfo: { hasNextPage: false },
        nodes: abiertos().map(p => ({ ...p, headRefOid: p.atrasada ?? remoto('refs/heads/' + p.headRefName) })) } } } }
    }
    if (metodo !== 'GET') escrituras.push([metodo, ruta.replace('repos/{owner}/{repo}/', ''), campos])
    if (ruta.includes('/check-runs')) {
      return { check_runs: [{ started_at: '1', status: 'completed', conclusion: verde() ? 'success' : 'failure', app: { slug: 'github-actions' } }] }
    }
    if (ruta.endsWith('/pulls') && metodo === 'POST') {
      estado.set(100, pr(100, campos.base, campos.head, { ...campos, isDraft: true, state: 'OPEN', labels: { nodes: [] } }))
      return { number: 100, html_url: 'https://example.com/100' }
    }
    if (ruta.endsWith('/labels')) estado.get(100).labels = { nodes: campos.labels.map(name => ({ name })) }
    if (ruta.endsWith('/merge')) {
      const n = Number(ruta.match(/pulls\/(\d+)/)[1])
      if (estado.get(n).isDraft) throw Error('Sigue en borrador')
      g('merge', '-q', '--no-ff', '-m', campos.commit_title, campos.sha)
      g('push', '-q', 'origin', 'main')
      // GitHub da por fusionado todo PR hacia main cuya cabeza ya se alcanza desde main.
      for (const p of abiertos()) {
        if (p.baseRefName === 'main' && contiene('main', remoto('refs/heads/' + p.headRefName))) p.state = 'MERGED'
      }
      return { merged: true, sha: g('rev-parse', 'main') }
    }
    const m = ruta.match(/pulls\/(\d+)$/)
    if (m) {
      const p = estado.get(Number(m[1]))
      if (metodo === 'PATCH') Object.assign(p, campos.base && { baseRefName: campos.base }, campos.body && { body: campos.body })
      return { number: p.number, merged: p.state === 'MERGED', head: { sha: remoto('refs/heads/' + p.headRefName) } }
    }
    if (ruta.includes('state=closed')) return []
    return {}
  }
  return { api, listo: n => { estado.get(n).isDraft = false }, escrituras, estado }
}
const usar = (hub, ...args) => {
  const lineas = []
  tren(args, { git, api: hub.api, listo: hub.listo, decir: t => lineas.push(t), pausa: () => {} })
  return lineas.join('\n')
}

test('ensayar no escribe nada y avisa de lo que falta', () => {
  pila()
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b', { isDraft: true }), pr(3, 'b', 'c')])
  const salida = usar(hub, '3')
  expect(salida).toMatch(/3 PR/)
  expect(salida).toMatch(/#2 .*falta: está en borrador/)
  expect(salida).toMatch(/Sin choques/)
  expect(hub.escrituras).toEqual([])
  expect(g('ls-remote', '--heads', 'origin')).not.toMatch(/tren/)
})

test('armar sube una rama que solo avanza, abre un borrador y volver a armar suma lo nuevo', () => {
  pila()
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c')])
  usar(hub, '3', '--armar')
  const remota = () => g('ls-remote', 'origin', 'refs/heads/tren/3').split('\t')[0]
  const primera = remota()
  expect(hub.escrituras[0]).toMatchObject(['POST', 'pulls', { head: 'tren/3', base: 'main', draft: true }])
  expect(hub.escrituras[1]).toEqual(['POST', 'issues/100/labels', { labels: ['calidad:exento'] }])

  // Sin novedades no hay commit nuevo, que relanzaría la suite completa.
  expect(usar(hub, '3', '--armar')).toMatch(/ya está al día/)
  expect(remota()).toBe(primera)

  // Una corrección en la rama de abajo entra sin actualizar las de arriba ni reescribir la del tren.
  g('checkout', '-q', 'a')
  const correccion = guardar({ a: 'a corregida\n' }, 'corregir a')
  g('push', '-q', 'origin', 'a')
  g('checkout', '-q', 'main')
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/#1 cambió/)
  usar(hub, '3', '--armar')
  expect(contiene(remota(), primera) && contiene(remota(), correccion)).toBe(true)
  expect(g('show', remota() + ':a')).toBe('a corregida')
})

test('recién subida una corrección, la toma aunque la API todavía muestre la versión anterior', () => {
  const [a] = pila()
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c')])
  usar(hub, '3', '--armar')
  g('checkout', '-q', 'a')
  const correccion = guardar({ a: 'a corregida\n' }, 'corregir a')
  g('push', '-q', 'origin', 'a')
  g('checkout', '-q', 'main')
  hub.estado.get(1).atrasada = a
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/#1 cambió/)
  expect(usar(hub, '3', '--armar')).toMatch(/suma lo nuevo de #1 \(a\)$/)
  expect(contiene(g('ls-remote', 'origin', 'refs/heads/tren/3').split('\t')[0], correccion)).toBe(true)
})

test('si main avanzó y ahora choca, fusionar se detiene antes de escribir nada', () => {
  pila()
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c')])
  usar(hub, '3', '--armar')
  guardar({ plan: 'uno main\ndos\ntres\n' }, 'main toca la misma línea')
  g('push', '-q', 'origin', 'main')
  const antes = hub.escrituras.length
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/main choca en plan.*--armar/)
  expect(hub.escrituras).toHaveLength(antes)
  expect([1, 2, 3].map(n => hub.estado.get(n).state)).toEqual(['OPEN', 'OPEN', 'OPEN'])
})

test('si main avanzó, la suma se prueba o se fusiona sin probar, pero solo a propósito', () => {
  pila()
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c')])
  usar(hub, '3', '--armar')
  const avanzar = texto => {
    guardar({ codigo: texto }, 'main cambia otra cosa')
    g('push', '-q', 'origin', 'main')
  }
  avanzar('main\n')
  const antes = hub.escrituras.length
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/la suma no se ha probado/)
  expect(hub.escrituras).toHaveLength(antes)
  expect(usar(hub, '3', '--armar')).toMatch(/suma lo nuevo de main$/)
  expect(g('show', g('ls-remote', 'origin', 'refs/heads/tren/3').split('\t')[0] + ':codigo')).toBe('main')

  avanzar('main otra vez\n')
  usar(hub, '3', '--fusionar', '--sin-probar-la-suma')
  expect([leer('codigo'), leer('c')]).toEqual(['main otra vez\n', 'c\n'])
  expect([1, 2, 3].map(n => hub.estado.get(n).state)).toEqual(['MERGED', 'MERGED', 'MERGED'])
})

test('un choque se resuelve una vez en la rama del tren, sin tocar las de la pila', () => {
  const [, , c] = pila()
  guardar({ plan: 'uno main\ndos\ntres\n' }, 'main toca la misma línea')
  g('push', '-q', 'origin', 'main')
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c')])
  expect(usar(hub, '3')).toMatch(/Chocan 3 de 3/)
  let aviso
  try { usar(hub, '3', '--armar') } catch (e) { aviso = e.message }
  expect(aviso).toMatch(/^#1 \(a\) choca en plan\n/)
  expect(hub.escrituras).toEqual([])

  // Los pasos que da el aviso, tal cual: propone la punta, que ya contiene a las demás.
  const punta = aviso.match(/--detach \S+ (\w+)/)[1]
  expect(aviso).toContain('git merge ' + c)
  g('checkout', '-q', '--detach', punta)
  git('merge', '-q', c)
  guardar({ plan: 'uno main y c\ndos\ntres\n' }, 'resolver en el tren')
  g('push', '-q', 'origin', 'HEAD:refs/heads/tren/3')
  g('checkout', '-q', 'main')
  usar(hub, '3', '--armar')
  usar(hub, '3', '--fusionar')
  expect(leer('plan')).toBe('uno main y c\ndos\ntres\n')
  expect([1, 2, 3].map(n => hub.estado.get(n).state)).toEqual(['MERGED', 'MERGED', 'MERGED'])
})

test('fusionar exige el CI en verde y mete todos los PR de una vez', () => {
  pila()
  let verde = false
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c')], () => verde)
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/--armar/)
  usar(hub, '3', '--armar')
  const probado = g('rev-parse', g('ls-remote', 'origin', 'refs/heads/tren/3').split('\t')[0] + '^{tree}')
  hub.escrituras.length = 0
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/resultado para main/)
  expect(hub.escrituras).toEqual([])

  verde = true
  usar(hub, '3', '--fusionar')
  // Las bases cambian antes de fusionar: después GitHub ya no los daría por fusionados.
  expect(hub.escrituras.map(e => e.slice(0, 2).join(' '))).toEqual(['PATCH pulls/2', 'PATCH pulls/3', 'PUT pulls/100/merge'])
  expect(hub.escrituras.at(-1)[2]).toMatchObject({ merge_method: 'merge' })
  expect([1, 2, 3, 100].map(n => hub.estado.get(n).state)).toEqual(['MERGED', 'MERGED', 'MERGED', 'MERGED'])
  expect(g('rev-parse', 'main^{tree}')).toBe(probado)
  expect(leer('c')).toBe('c\n')
})

test('no fusiona si a un PR del tren le quedó algo pendiente o se cerró sin fusionar', () => {
  pila()
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c')])
  usar(hub, '3', '--armar')
  hub.estado.get(2).reviewThreads = { totalCount: 1, nodes: [{ isResolved: false }] }
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/#2.*1 hilo/)
  hub.estado.get(2).reviewThreads = { totalCount: 0, nodes: [] }
  hub.estado.get(100).reviewDecision = 'CHANGES_REQUESTED'
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/#100: tiene cambios pedidos/)
  hub.estado.get(100).reviewDecision = ''
  hub.estado.get(2).state = 'CLOSED'
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/lleva los cambios de #2/)
  // Si entró por su cuenta mientras se probaba el tren, no estorba.
  hub.estado.get(2).state = 'MERGED'
  expect(() => usar(hub, '3', '--fusionar')).not.toThrow()
})

test('un check en rojo no entra hasta que alguien escriba la causa', () => {
  pila()
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b', conChecks(check('E2E', 'FAILURE', 7, 70))), pr(3, 'b', 'c')])
  const [rojo] = enRojo(hub.estado.get(2))
  expect(usar(hub, '3')).toContain('en rojo: ' + rojo.replace('#2 ', ''))
  expect(usar(hub, '3', '--armar')).toMatch(/1 corrida en rojo/)
  const tren = hub.estado.get(100)
  const antes = hub.escrituras.length
  const anotar = texto => { tren.body = tren.body.replace(/^- \[.\] #2 .*$/m, texto) }
  // Ni sin mirar, ni con la casilla marcada a ciegas, ni con la causa a medio confirmar.
  const linea = rojo + ' · Causa:'
  for (const texto of ['- [ ] ' + linea, '- [x] ' + linea, '- [ ] ' + linea + ' La máquina era lenta.', '']) {
    anotar(texto)
    expect(() => usar(hub, '3', '--fusionar'), texto).toThrow(/en rojo sin explicar[\s\S]*#2 E2E/)
    if (!texto) tren.body += '\n- [ ] ' + linea
  }
  expect(hub.escrituras).toHaveLength(antes)
  anotar('- [x] ' + linea + ' La máquina era lenta.')
  usar(hub, '3', '--armar')
  usar(hub, '3', '--fusionar')
  expect([1, 2, 3].map(n => hub.estado.get(n).state)).toEqual(['MERGED', 'MERGED', 'MERGED'])
})

test('un PR que sale de la pila no deja sus cambios escondidos en el tren', () => {
  pila()
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c')])
  usar(hub, '3', '--armar')
  hub.estado.get(2).state = 'CLOSED'
  hub.estado.get(3).baseRefName = 'main'
  const antes = hub.escrituras.length
  expect(() => usar(hub, '3', '--armar')).toThrow(/lleva los cambios de #2[\s\S]*rehacer/)
  expect(hub.escrituras).toHaveLength(antes)
})

test('un PR abierto que la pila ya contiene entra en la lista y también tiene que estar completo', () => {
  pila()
  const hub = github([pr(1, 'main', 'a', { reviewThreads: { totalCount: 1, nodes: [{ isResolved: false }] } }), pr(3, 'main', 'c')])
  expect(usar(hub, '3')).toMatch(/2 PR[\s\S]*#1 .*falta: 1 hilo/)
  usar(hub, '3', '--armar')
  expect(numerosDe(hub.estado.get(100).body)).toEqual([1, 3])
  // Aunque alguien lo borre de la descripción.
  hub.estado.get(100).body = '- #3 x'
  expect(() => usar(hub, '3', '--fusionar')).toThrow(/#1: 1 hilo/)
})

test('un commit subido directo al tren no entra: se arregla en el PR que corresponde', () => {
  pila()
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c')])
  usar(hub, '3', '--armar')
  g('fetch', '-q', 'origin', 'tren/3')
  g('checkout', '-q', '--detach', 'FETCH_HEAD')
  guardar({ codigo: 'parche\n' }, 'parche sin PR')
  g('push', '-q', 'origin', 'HEAD:refs/heads/tren/3')
  g('checkout', '-q', 'main')
  for (const orden of ['--fusionar', '--armar']) expect(() => usar(hub, '3', orden), orden).toThrow(/no son de main ni de sus PR[\s\S]*parche sin PR/)
})

test('un PR suelto que entró con squash mientras se probaba el tren no estorba', () => {
  pila()
  g('checkout', '-q', '-b', 'suelto')
  guardar({ suelto: 'x\n' }, 'suelto')
  g('push', '-q', 'origin', 'suelto')
  g('checkout', '-q', 'main')
  const hub = github([pr(1, 'main', 'a'), pr(2, 'a', 'b'), pr(3, 'b', 'c'), pr(9, 'main', 'suelto')])
  usar(hub, '3', '9', '--armar')
  g('merge', '-q', '--squash', 'suelto')
  g('commit', '-q', '-m', 'suelto con squash')
  g('push', '-q', 'origin', 'main')
  hub.estado.get(9).state = 'MERGED'
  usar(hub, '3', '9', '--fusionar', '--sin-probar-la-suma')
  expect([1, 2, 3].map(n => hub.estado.get(n).state)).toEqual(['MERGED', 'MERGED', 'MERGED'])
})

test('explica el uso ante argumentos que no entiende', () => {
  for (const args of [[], ['--armar'], ['3', '--forzar'], ['x'], ['3', '--fusionar', '--ya'], ['3', '--armar', '--sin-probar-la-suma']]) {
    expect(() => tren(args, {})).toThrow(/Uso/)
  }
})
