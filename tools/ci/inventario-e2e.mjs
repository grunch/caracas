#!/usr/bin/env node
// Inventario de tests/e2e/*.spec.js por necesidad de navegador (#672, fase 3). Para cada test(...) lee señales
// del texto (page.evaluate y window.lab.*, canvas y WebGL, capturas, interacción, red, waitForTimeout) y lo
// clasifica en a (navegador real), b (lógica pura, migrable a vitest) o c (mixta). Es una lectura del código,
// no de la ejecución: los límites están en docs/inventario-e2e-672.md.
//
//   node tools/ci/inventario-e2e.mjs                          # resumen legible
//   node tools/ci/inventario-e2e.mjs --json inventario.json   # además, el JSON completo
//   node tools/ci/inventario-e2e.mjs --json -                 # solo el JSON, por la salida estándar
//   node tools/ci/inventario-e2e.mjs --dir otra/carpeta --duraciones otro.json
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { posix } from 'node:path'

const PALABRAS_ANTES_DE_REGEX = new Set([
  'return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await',
])
const SIGNOS_ANTES_DE_REGEX = '(,=:[!&|?{};+-*%<>~^'

/** Si una `/` abre una regex según lo último significativo que se leyó (código, no comentarios ni espacios). */
function abreRegex(previo) {
  if (!previo) return true
  if (/[\w$]$/.test(previo)) return PALABRAS_ANTES_DE_REGEX.has(previo.match(/[\w$]+$/)[0])
  return SIGNOS_ANTES_DE_REGEX.includes(previo.at(-1))
}

/** Fin de una cadena '…' o "…" que empieza en `i`. */
function finDeCadena(f, i) {
  let j = i + 1
  while (j < f.length && f[j] !== f[i] && f[j] !== '\n') j += f[j] === '\\' ? 2 : 1
  return j
}

/** Fin de una regex que empieza en `i` (la `/` de cierre fuera de una clase […]), con sus banderas. */
function finDeRegex(f, i) {
  let j = i + 1
  let enClase = false
  while (j < f.length && f[j] !== '\n') {
    if (f[j] === '\\') j++
    else if (f[j] === '[') enClase = true
    else if (f[j] === ']') enClase = false
    else if (f[j] === '/' && !enClase) break
    j++
  }
  j++
  while (j < f.length && /[a-z]/.test(f[j])) j++
  return j - 1
}

const blanco = (texto) => texto.replace(/[^\n]/g, ' ')

/**
 * Recorre la fuente y devuelve dos copias del mismo largo: `limpio`, sin comentarios, y `mascara`, además sin el
 * contenido de cadenas, plantillas y regex (las expresiones ${…} de las plantillas quedan). Las posiciones
 * coinciden con las de la fuente y los saltos de línea se conservan, así que las líneas también.
 */
export function escanear(f) {
  const limpio = []
  const mascara = []
  const pila = [] // una entrada por plantilla abierta en una expresión ${…}: cuántas llaves van abiertas
  let previo = ''
  let enPlantilla = false
  let i = 0
  const poner = (desde, hasta, { comentario = false, contenido = false } = {}) => {
    const trozo = f.slice(desde, hasta + 1)
    limpio.push(comentario ? blanco(trozo) : trozo)
    mascara.push(comentario || contenido ? blanco(trozo) : trozo)
  }
  while (i < f.length) {
    const c = f[i]
    if (enPlantilla) {
      if (c === '`') { poner(i, i); enPlantilla = false; previo = ')'; i++; continue }
      if (c === '$' && f[i + 1] === '{') { poner(i, i + 1); pila.push(0); enPlantilla = false; previo = '{'; i += 2; continue }
      const j = c === '\\' ? i + 1 : i
      poner(i, j, { contenido: true }); i = j + 1; continue
    }
    if (c === '/' && f[i + 1] === '/') {
      const j = f.indexOf('\n', i)
      const fin = j < 0 ? f.length - 1 : j - 1
      poner(i, fin, { comentario: true }); i = fin + 1; continue
    }
    if (c === '/' && f[i + 1] === '*') {
      const j = f.indexOf('*/', i + 2)
      const fin = j < 0 ? f.length - 1 : j + 1
      poner(i, fin, { comentario: true }); i = fin + 1; continue
    }
    if (c === "'" || c === '"') {
      const j = finDeCadena(f, i)
      poner(i, i); poner(i + 1, j - 1, { contenido: true }); poner(j, j); previo = ')'; i = j + 1; continue
    }
    if (c === '/' && abreRegex(previo)) {
      const j = finDeRegex(f, i)
      poner(i, i); poner(i + 1, j - 1, { contenido: true }); poner(j, j); previo = ')'; i = j + 1; continue
    }
    if (c === '`') { poner(i, i); enPlantilla = true; i++; continue }
    if (pila.length && c === '{') pila[pila.length - 1]++
    if (pila.length && c === '}') {
      if (pila.at(-1) === 0) { pila.pop(); poner(i, i); enPlantilla = true; i++; continue }
      pila[pila.length - 1]--
    }
    poner(i, i)
    if (!/\s/.test(c)) previo = /[\w$]/.test(c) && /[\w$]$/.test(previo) ? previo + c : c
    i++
  }
  return { limpio: limpio.join(''), mascara: mascara.join('') }
}

/** La fuente sin comentarios, del mismo largo y con las mismas líneas. */
export const sinComentarios = (fuente) => escanear(fuente).limpio

/** Posición del paréntesis que cierra el que abre en `i`, contando sobre la máscara. */
function cierre(mascara, i) {
  let profundidad = 0
  for (let j = i; j < mascara.length; j++) {
    if ('([{'.includes(mascara[j])) profundidad++
    else if (')]}'.includes(mascara[j]) && --profundidad === 0) return j
  }
  return mascara.length - 1
}

const lineaDe = (texto, i) => texto.slice(0, i).split('\n').length

/** Tramos de la máscara que son el cuerpo de un for (…) o de un .forEach/.map(…): lo que se declara ahí se repite. */
function rangosDeBucles(mascara) {
  const rangos = []
  for (const m of mascara.matchAll(/(?<![\w$.])for\s*\(|\.(?:forEach|map)\s*\(/g)) {
    const abre = m.index + m[0].length - 1
    const fin = cierre(mascara, abre)
    if (m[0].startsWith('.')) { rangos.push([abre, fin]); continue }
    const siguiente = fin + 1 + mascara.slice(fin + 1).match(/^\s*/)[0].length
    rangos.push([fin, mascara[siguiente] === '{' ? cierre(mascara, siguiente) : finDeSentencia(mascara, siguiente)])
  }
  return rangos
}

const DECLARACION = /(?<![\w$.])test(?:\.(skip|only|fixme|fail))?\s*\(/g
const GANCHO = /(?<![\w$.])test\.(?:beforeEach|beforeAll|afterEach|afterAll)\s*\(/g

/** Cada test(…) declarado (también test.skip/only/fixme/fail con título): título, línea, modo, cuerpo y parámetros. */
export function extraerPruebas(fuente, escaneo = escanear(fuente)) {
  const { limpio, mascara } = escaneo
  const pruebas = []
  const bucles = rangosDeBucles(mascara)
  for (const m of mascara.matchAll(DECLARACION)) {
    const abre = m.index + m[0].length - 1
    const k = abre + 1 + (mascara.slice(abre + 1).match(/^\s*/)[0].length)
    if (!`'"\``.includes(mascara[k])) continue // test.skip(condición, motivo): no declara una prueba
    const finTitulo = mascara.indexOf(mascara[k], k + 1)
    const fin = cierre(mascara, abre)
    const resto = limpio.slice(finTitulo + 1, fin)
    pruebas.push({
      titulo: limpio.slice(k + 1, finTitulo),
      linea: lineaDe(fuente, m.index),
      modo: m[1] ?? 'normal',
      enBucle: bucles.some(([desde, hasta]) => desde < m.index && m.index < hasta),
      cuerpo: limpio.slice(finTitulo + 1, fin + 1), // el callback, sin el título: el nombre no decide el grupo
      parametros: resto.slice(0, Math.max(0, resto.search(/=>|\)\s*\{/))),
    })
  }
  return pruebas
}

/** Ayudantes definidos en el archivo: function nombre(…) {…} y const nombre = (…) => …. */
function ayudantesLocales({ limpio, mascara }) {
  const ayudantes = new Map()
  const guardar = (nombre, desde, hasta) => ayudantes.set(nombre, (ayudantes.get(nombre) ?? '') + limpio.slice(desde, hasta + 1))
  for (const m of mascara.matchAll(/(?<![\w$.])function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/g)) {
    const llave = mascara.indexOf('{', cierre(mascara, m.index + m[0].length - 1))
    guardar(m[1], m.index, cierre(mascara, llave))
  }
  const flecha = /(?<![\w$.])(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/g
  for (const m of mascara.matchAll(flecha)) guardar(m[1], m.index, finDeSentencia(mascara, m.index + m[0].length))
  return ayudantes
}

/** Fin de la sentencia que sigue en `i`: el primer ; o salto de línea fuera de paréntesis, tras algo de código. */
function finDeSentencia(mascara, i) {
  let profundidad = 0
  let hayCodigo = false
  for (let j = i; j < mascara.length; j++) {
    const c = mascara[j]
    if ('([{'.includes(c)) profundidad++
    else if (')]}'.includes(c)) profundidad--
    if (profundidad < 0) return j - 1
    if (profundidad === 0 && hayCodigo && (c === ';' || c === '\n')) return j
    if (!/\s/.test(c)) hayCodigo = true
  }
  return mascara.length - 1
}

const menciona = (texto, nombre) => new RegExp(`(?<![\\w$.])${nombre.replace(/\$/g, '\\$')}(?![\\w$])`).test(texto)

/** Los ayudantes que alcanza un texto, siguiendo las llamadas entre ellos. */
function alcanzados(texto, ayudantes) {
  const vistos = new Set()
  const pendientes = [texto]
  while (pendientes.length) {
    const actual = pendientes.pop()
    for (const [nombre, cuerpo] of ayudantes) {
      if (vistos.has(nombre) || !menciona(actual, nombre)) continue
      vistos.add(nombre)
      pendientes.push(cuerpo)
    }
  }
  return [...vistos].sort()
}

/**
 * Nombres importados: los de src/ o tools/ (lógica del sitio) y los de módulos relativos de tests/e2e, cada uno con
 * su nombre en el módulo y la ruta de ese módulo.
 */
function importados(limpio) {
  const src = []
  const relativos = []
  for (const m of limpio.matchAll(/import\s+([^'"]*?)\s+from\s*['"]([^'"]+)['"]/g)) {
    const nombres = m[1].replace(/[{}]/g, ',').split(',')
      .map((n) => n.trim().split(/\s+as\s+/))
      .filter((partes) => /^[A-Za-z_$][\w$]*$/.test(partes.at(-1)))
      .map((partes) => ({ local: partes.at(-1), original: partes[0], modulo: m[2] }))
    if (/(^|\/)(src|tools)\//.test(m[2])) src.push(...nombres.map((n) => n.local))
    else if (m[2].startsWith('.')) relativos.push(...nombres)
  }
  return { src, relativos }
}

/**
 * Los ayudantes del archivo más los importados de módulos vecinos que se conocen (`modulos`: ruta → fuente). Del
 * módulo vecino entra el ayudante con el nombre local que le da el spec, y también los demás del módulo, para que
 * se puedan seguir sus llamadas internas (sin pisar los del spec).
 */
function ayudantesConImportados(ruta, escaneo, relativos, modulos) {
  const propios = ayudantesLocales(escaneo)
  const todos = new Map(propios)
  for (const { local, original, modulo } of relativos) {
    const fuente = modulos.get(posix.join(posix.dirname(ruta), modulo))
    if (fuente === undefined) continue
    const ajenos = ayudantesLocales(escanear(fuente))
    for (const [nombre, cuerpo] of ajenos) if (!todos.has(nombre)) todos.set(nombre, cuerpo)
    if (ajenos.has(original)) todos.set(local, ajenos.get(original))
  }
  return { propios, todos }
}

const cuenta = (texto, re) => (texto.match(re) ?? []).length
const RE = {
  goto: /\.goto\s*\(/g,
  evaluate: /\.(?:evaluate|evaluateHandle|evaluateAll|waitForFunction|\$eval|\$\$eval)\s*\(/g,
  lab: /window\.lab\??\.([A-Za-z_$][\w$]*)/g,
  webgl: /\bcanvas\b|webgl|getContext\s*\(|readPixels|toDataURL|drawingBuffer|\brenderer\b|pedirCuadro|\bshader/i,
  cuadros: /\bU\.u[A-Z]\w*|\.uniforms\b|\buOla\w*|requestAnimationFrame|\blevantar\s*\(|\bcam(?:era)?\.\w/,
  workers: /\.on\s*\(\s*['"]worker['"]|sintrabajador/,
  capturas: /\.screenshot\s*\(|toHaveScreenshot|toMatchSnapshot/,
  interaccion: /\.(?:click|dblclick|fill|press|pressSequentially|type|hover|tap|check|uncheck|selectOption|dragTo|setInputFiles|dispatchEvent|focus|blur)\s*\(|\b(?:keyboard|mouse|touchscreen)\.\w+\s*\(/,
  dom: /\b(?:locator|frameLocator|getBy(?:Role|Text|Label|TestId|Placeholder|AltText|Title))\s*\(|\bpage\.\$\$?\s*\(|\.frames?\s*\(/,
  red: /waitForRequest|waitForResponse|waitForEvent\s*\(\s*['"](?:request|response)|\.on\s*\(\s*['"](?:request|response|requestfailed|requestfinished)['"]/,
  leeDatos: /\brequest\.(?:get|post|fetch|head)\s*\(|\bfetch\s*\(|readFileSync|readFile\s*\(/,
  intercepta: /\.route\s*\(|routeFromHAR|\.unroute\s*\(/,
  erroresDePagina: /\.on\s*\(\s*['"](?:pageerror|console)['"]/,
  asercionWeb: /\bawait\s+expect(?:\.soft)?\s*\(/g,
  expect: /(?<![\w$.])expect(?:\.soft)?\s*\(/g,
  poll: /(?<![\w$.])expect\.poll\s*\(/g,
  espera: /\.waitForTimeout\s*\(/g,
  esperaMs: /\.waitForTimeout\s*\(\s*([\d_]+)\s*\)/g,
  skip: /(?<![\w$.])test\.(?:skip|fixme|fail|slow)\s*\(/,
  pagina: /\b(?:page|context|browser|request)\b/,
}

/** Las señales de un texto (el cuerpo de la prueba con sus ayudantes y ganchos). */
export function senales(texto, { cuerpo, usaPagina, ayudantes, src, relativos }) {
  const asercionesNavegador = cuenta(texto, RE.asercionWeb)
  return {
    usaPagina,
    goto: cuenta(texto, RE.goto),
    evaluate: cuenta(texto, RE.evaluate),
    lab: [...new Set([...texto.matchAll(RE.lab)].map((m) => m[1]))].sort(),
    funcionesNode: src.filter((n) => menciona(texto, n)).sort(),
    externos: relativos.map((n) => n.local).filter((n) => menciona(texto, n)).sort(),
    ayudantes,
    webgl: RE.webgl.test(texto),
    cuadros: RE.cuadros.test(texto),
    workers: RE.workers.test(texto),
    capturas: RE.capturas.test(texto),
    interaccion: RE.interaccion.test(texto),
    dom: RE.dom.test(texto),
    red: RE.red.test(texto),
    leeDatos: RE.leeDatos.test(texto),
    intercepta: RE.intercepta.test(texto),
    erroresDePagina: RE.erroresDePagina.test(texto),
    asercionesNavegador,
    asercionesValor: cuenta(texto, RE.expect) - asercionesNavegador + cuenta(texto, RE.poll),
    waitForTimeout: cuenta(texto, RE.espera),
    msEsperados: [...texto.matchAll(RE.esperaMs)].reduce((s, m) => s + Number(m[1].replace(/_/g, '')), 0),
    skipCondicional: RE.skip.test(cuerpo),
  }
}

/** Grupo a, b o c y por qué, según las señales. */
export function clasificar(s) {
  const navegador = [
    [s.webgl, 'WebGL'], [s.cuadros, 'ciclo de render'], [s.capturas, 'capturas'], [s.interaccion, 'interacción'],
    [s.dom, 'DOM'], [s.asercionesNavegador > 0, 'aserciones web'], [s.workers, 'workers'],
    [s.red || s.intercepta, 'red'],
  ].filter(([si]) => si).map(([, motivo]) => motivo)
  const conValores = s.asercionesValor > 0
  const logica = [
    [conValores && s.evaluate > 0, s.lab.length ? 'valores de window.lab' : 'valores de page.evaluate'],
    [conValores && s.funcionesNode.length > 0, 'funciones de src/tools en Node'],
    [conValores && s.leeDatos, 'datos servidos'],
    [!s.usaPagina, 'sin página'],
  ].filter(([si]) => si).map(([, motivo]) => motivo)
  if (navegador.length) return { grupo: logica.length ? 'c' : 'a', motivos: [...navegador, ...logica] }
  if (logica.length) return { grupo: 'b', motivos: logica }
  return { grupo: 'a', motivos: ['sin aserciones de lógica'] }
}

/** Las pruebas de un archivo con sus señales y grupo. */
function pruebasDe({ ruta, fuente }, modulos) {
  const escaneo = escanear(fuente)
  const { src, relativos } = importados(escaneo.limpio)
  const { propios, todos } = ayudantesConImportados(ruta, escaneo, relativos, modulos)
  const ganchos = [...escaneo.mascara.matchAll(GANCHO)].map((m) => {
    const abre = m.index + m[0].length - 1
    return escaneo.limpio.slice(abre, cierre(escaneo.mascara, abre) + 1)
  })
  const ganchosConPagina = ganchos.some((g) => RE.pagina.test(g.slice(0, g.search(/=>|\)\s*\{/) + 1)))
  return extraerPruebas(fuente, escaneo).map((p) => {
    const directo = [p.cuerpo, ...ganchos].join('\n')
    const usados = alcanzados(directo, todos)
    const texto = [directo, ...usados.map((n) => todos.get(n))].join('\n')
    const usaPagina = RE.pagina.test(p.parametros) || ganchosConPagina
    const ayudantes = usados.filter((n) => propios.has(n))
    const s = senales(texto, { cuerpo: p.cuerpo, usaPagina, ayudantes, src, relativos })
    return { archivo: ruta, titulo: p.titulo, linea: p.linea, modo: p.modo, enBucle: p.enBucle, senales: s, ...clasificar(s) }
  })
}

const redondeo = (x) => Math.round(x * 10) / 10

/** Una ruta en su forma canónica (sin ./, barras dobles ni barra final), la misma para specs, módulos y duraciones. */
export const rutaCanonica = (ruta) => posix.normalize(ruta.replace(/\\/g, '/')).replace(/^\.\//, '').replace(/(.)\/$/, '$1')
const canonico = (f) => ({ ...f, ruta: rutaCanonica(f.ruta) })

/** El inventario de una lista de specs ({ ruta, fuente }), con la duración por archivo si se conoce. */
export function inventariar(specs, duraciones = {}, { otros = [] } = {}) {
  const porRuta = Object.fromEntries(Object.entries(duraciones).map(([r, s]) => [rutaCanonica(r), s]))
  const ordenados = specs.map(canonico).sort((x, y) => (x.ruta < y.ruta ? -1 : x.ruta > y.ruta ? 1 : 0))
  const modulos = new Map(otros.map(canonico).map(({ ruta, fuente }) => [ruta, fuente]))
  const pruebas = []
  const archivos = {}
  for (const spec of ordenados) {
    const propias = pruebasDe(spec, modulos)
    const porGrupo = (g) => propias.filter((p) => p.grupo === g).length
    const segundos = porRuta[spec.ruta] ?? null
    archivos[spec.ruta] = {
      pruebas: propias.length, a: porGrupo('a'), b: porGrupo('b'), c: porGrupo('c'),
      waitForTimeout: cuenta(sinComentarios(spec.fuente), RE.espera), segundos,
    }
    const estimado = segundos === null || !propias.length ? null : redondeo(segundos / propias.length)
    pruebas.push(...propias.map((p) => ({ ...p, segundosEstimados: estimado })))
  }
  const suma = (k) => Object.values(archivos).reduce((s, a) => s + a[k], 0)
  const totales = {
    archivos: ordenados.length, pruebas: pruebas.length, a: suma('a'), b: suma('b'), c: suma('c'),
    waitForTimeout: suma('waitForTimeout'), enBucle: pruebas.filter((p) => p.enBucle).length,
  }
  const candidatas = pruebas
    .filter((p) => p.grupo === 'b')
    .sort((x, y) => (y.segundosEstimados ?? 0) - (x.segundosEstimados ?? 0) || (x.archivo < y.archivo ? -1 : x.archivo > y.archivo ? 1 : x.linea - y.linea))
    .map(({ archivo, titulo, linea, segundosEstimados, motivos }) => ({ archivo, titulo, linea, segundosEstimados, motivos }))
  return { totales, fueraDeSpecs: esperasFuera(otros.map(canonico)), archivos, pruebas, candidatas }
}

/** waitForTimeout en los demás archivos de la carpeta (scripts de capturas, mediciones, ayudantes). */
function esperasFuera(otros) {
  const porArchivo = Object.fromEntries(
    [...otros]
      .sort((x, y) => (x.ruta < y.ruta ? -1 : 1))
      .map(({ ruta, fuente }) => [ruta, cuenta(sinComentarios(fuente), RE.espera)])
      .filter(([, n]) => n > 0),
  )
  return { archivos: otros.length, waitForTimeout: Object.values(porArchivo).reduce((s, n) => s + n, 0), porArchivo }
}

/** Resumen legible: totales, una línea por archivo y las candidatas. */
export function resumen(inv) {
  const t = inv.totales
  const ancho = Math.max(7, ...Object.keys(inv.archivos).map((r) => r.length))
  const fila = (cols) => cols.map((c, i) => (i ? String(c).padStart(i === 5 ? 15 : 8) : String(c).padEnd(ancho))).join(' ')
  const lineas = [
    `Inventario E2E (#672): ${t.pruebas} pruebas en ${t.archivos} archivos`,
    `a (navegador): ${t.a} · b (lógica pura): ${t.b} · c (mixtas): ${t.c} · waitForTimeout en specs: ${t.waitForTimeout}`,
  ]
  if (inv.fueraDeSpecs.archivos) {
    lineas.push(`waitForTimeout fuera de los specs: ${inv.fueraDeSpecs.waitForTimeout} en ${Object.keys(inv.fueraDeSpecs.porArchivo).length} de ${inv.fueraDeSpecs.archivos} archivos`)
  }
  lineas.push('', fila(['archivo', 'pruebas', 'a', 'b', 'c', 'waitForTimeout', 's']))
  for (const [ruta, a] of Object.entries(inv.archivos)) lineas.push(fila([ruta, a.pruebas, a.a, a.b, a.c, a.waitForTimeout, a.segundos ?? '—']))
  lineas.push('', `Candidatas (grupo b, por segundos estimados por prueba): ${inv.candidatas.length}`)
  for (const c of inv.candidatas) lineas.push(`  ${c.archivo}:${c.linea}  ${c.titulo}  (${c.segundosEstimados ?? '—'} s; ${c.motivos.join(', ')})`)
  return lineas.join('\n')
}

function argumento(args, nombre, porDefecto) {
  const i = args.indexOf(nombre)
  return i >= 0 ? args[i + 1] : porDefecto
}

function main(args) {
  const dir = rutaCanonica(argumento(args, '--dir', 'tests/e2e'))
  const rutaDuraciones = argumento(args, '--duraciones', 'tools/ci/duraciones.json')
  const json = argumento(args, '--json', null)
  const leer = (nombre) => ({ ruta: `${dir}/${nombre}`, fuente: readFileSync(`${dir}/${nombre}`, 'utf8') })
  const nombres = readdirSync(dir).filter((n) => /\.m?js$/.test(n)).sort()
  const specs = nombres.filter((n) => n.endsWith('.spec.js')).map(leer)
  const otros = nombres.filter((n) => !n.endsWith('.spec.js')).map(leer)
  const duraciones = existsSync(rutaDuraciones) ? JSON.parse(readFileSync(rutaDuraciones, 'utf8')) : {}
  const inv = inventariar(specs, duraciones, { otros })
  const texto = JSON.stringify(inv, null, 2) + '\n'
  if (json === '-') return process.stdout.write(texto)
  if (json) writeFileSync(json, texto)
  console.log(resumen(inv))
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main(process.argv.slice(2))
