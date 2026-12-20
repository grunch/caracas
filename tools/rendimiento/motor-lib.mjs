/**
 * La auditoría del motor gráfico (T82.G00.1, #820), en números y sin navegador: los mínimos de WebGL2, los
 * muestreadores y uniforms activos de un programa, las salidas del vértice, el reparto de un cuadro en pases y el
 * margen para un atlas. Lo usa tests/e2e/auditar-motor.mjs, que recoge los datos en la página.
 */

/**
 * Los valores mínimos que la especificación de OpenGL ES 3.0 (la base de WebGL2) exige a toda implementación
 * (§ 6.2, tablas de valores dependientes de la implementación): lo que se puede dar por seguro en cualquier equipo.
 * https://registry.khronos.org/OpenGL/specs/es/3.0/es_spec_3.0.pdf
 */
export const MINIMOS_WEBGL2 = Object.freeze({
  MAX_TEXTURE_IMAGE_UNITS: 16, // unidades de textura del fragment
  MAX_VERTEX_TEXTURE_IMAGE_UNITS: 16,
  MAX_COMBINED_TEXTURE_IMAGE_UNITS: 32,
  MAX_TEXTURE_SIZE: 2048,
  MAX_CUBE_MAP_TEXTURE_SIZE: 2048,
  MAX_ARRAY_TEXTURE_LAYERS: 256,
  MAX_3D_TEXTURE_SIZE: 256,
  MAX_RENDERBUFFER_SIZE: 2048,
  MAX_VERTEX_ATTRIBS: 16,
  MAX_VARYING_VECTORS: 15,
  MAX_VERTEX_UNIFORM_VECTORS: 256,
  MAX_FRAGMENT_UNIFORM_VECTORS: 224,
  MAX_DRAW_BUFFERS: 4,
  MAX_COLOR_ATTACHMENTS: 4,
  MAX_SAMPLES: 4,
  MAX_UNIFORM_BUFFER_BINDINGS: 24,
  MAX_UNIFORM_BLOCK_SIZE: 16384,
})

/** Cada mínimo con lo medido (`medidos`: { NOMBRE: valor }) y cuánto lo pasa; lo no medido, en null. */
export function compararLimites(medidos) {
  return Object.entries(MINIMOS_WEBGL2).map(([nombre, minimo]) => {
    const medido = Number.isFinite(medidos?.[nombre]) ? medidos[nombre] : null
    return { nombre, minimo, medido, sobreElMinimo: medido === null ? null : medido - minimo }
  })
}

// los tipos de sampler de WebGL2 (getActiveUniform): cada elemento ocupa una unidad de textura
const MUESTREADORES = new Set([
  0x8b5e, 0x8b5f, 0x8b60, 0x8b62, // 2D, 3D, CUBE, 2D_SHADOW
  0x8dc1, 0x8dc4, 0x8dc5, // 2D_ARRAY, 2D_ARRAY_SHADOW, CUBE_SHADOW
  0x8dca, 0x8dcb, 0x8dcc, 0x8dcf, // INT_SAMPLER_2D, 3D, CUBE, 2D_ARRAY
  0x8dd2, 0x8dd3, 0x8dd4, 0x8dd7, // UNSIGNED_INT_SAMPLER_2D, 3D, CUBE, 2D_ARRAY
])
const sinIndice = (nombre) => nombre.replace(/\[0\]$/, '')

/** Las unidades de textura que ocupan los samplers activos (`uniforms`: { nombre, tipo, tamaño }) y sus nombres. */
export function contarMuestreadores(uniforms) {
  const samplers = uniforms.filter((u) => MUESTREADORES.has(u.tipo))
  return {
    unidades: samplers.reduce((s, u) => s + u.tamaño, 0),
    nombres: samplers.map((u) => sinIndice(u.nombre)).sort(),
  }
}

// columnas de cada matriz (cada columna, una fila vec4 sin empaquetar)
const COLUMNAS = new Map([
  [0x8b5a, 2], [0x8b5b, 3], [0x8b5c, 4], // MAT2, MAT3, MAT4
  [0x8b65, 2], [0x8b66, 2], [0x8b67, 3], [0x8b68, 3], [0x8b69, 4], [0x8b6a, 4], // MAT2x3 … MAT4x3
])

/**
 * Las filas vec4 que ocupa un uniform sin empaquetar: una por escalar o vector, una por columna de matriz, por
 * cada elemento. Los samplers no ocupan vectores de uniform. Es una cota alta: el compilador puede empaquetar.
 */
export function filasDeUniform(tipo, tamaño) {
  if (MUESTREADORES.has(tipo)) return 0
  return (COLUMNAS.get(tipo) ?? 1) * tamaño
}

/** Las filas de todos los uniforms activos de un programa, sin las variables propias de GLSL (gl_…). */
export function contarFilasDeUniforms(uniforms) {
  return uniforms.filter((u) => !u.nombre.startsWith('gl_')).reduce((s, u) => s + filasDeUniform(u.tipo, u.tamaño), 0)
}

const sinComentarios = (fuente) => fuente.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')

// `varying` (o `out`) con su calificador de interpolación y su precisión; los nombres terminan en `;`, así que
// un parámetro `out` de una función (que termina en `)`) no entra
const SALIDA = /\b(?:(flat|smooth|centroid)\s+)?(?:varying|out)\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+([\w\s,[\]]+?);/g

/**
 * Las salidas que declara el vértice (`fuente`, el GLSL final): { calificador, tipo, nombres }. Primero se quitan los
 * bloques #if apagados (preprocesar): three.js declara ahí las salidas de lo que el material no usa.
 */
export function salidasDelVertice(fuente) {
  // (un arreglo de tamaño cero solo vive en un bloque #if apagado: three.js declara así las luces que no hay)
  return [...preprocesar(sinComentarios(fuente)).matchAll(SALIDA)]
    .map(([, calificador = '', tipo, nombres]) => ({
      calificador, tipo, nombres: nombres.split(',').map((n) => n.replace(/\s+/g, '')).filter((n) => !/\[0\]$/.test(n)),
    }))
    .filter((s) => s.nombres.length > 0)
}

// componentes y filas de cada tipo (una matriz, una fila por columna)
const FORMA = (tipo) => {
  const m = /^(?:[biu]?vec([234])|mat([234])(?:x([234]))?)$/.exec(tipo)
  if (!m) return { componentes: 1, filas: 1 }
  if (m[1]) return { componentes: Number(m[1]), filas: 1 }
  const columnas = Number(m[2]), alto = Number(m[3] ?? m[2])
  return { componentes: columnas * alto, filas: columnas }
}
const elementos = (nombre) => Number(/\[(\d+)\]$/.exec(nombre)?.[1] ?? 1)

/**
 * Cuántas salidas, componentes y filas vec4 ocupan: sin empaquetar (una fila por variable o columna) y con el
 * empaquetado ideal (⌈componentes / 4⌉). Lo real está entre las dos; el límite es MAX_VARYING_VECTORS.
 */
export function estimarVaryings(salidas) {
  let variables = 0, componentes = 0, filasSinEmpaquetar = 0
  for (const { tipo, nombres } of salidas) {
    const forma = FORMA(tipo)
    for (const nombre of nombres) {
      const n = elementos(nombre)
      variables++
      componentes += forma.componentes * n
      filasSinEmpaquetar += forma.filas * n
    }
  }
  return { variables, componentes, filasSinEmpaquetar, filasMinimas: Math.ceil(componentes / 4) }
}

/**
 * Un vértice que solo declara las salidas de `fuente`: enlazado con el fragment de verdad, los uniforms activos
 * del programa son los del fragment solo (GLSL ES 3.00 exige que cada entrada del fragment tenga su salida).
 */
export function verticeMinimo(fuente) {
  const salidas = salidasDelVertice(fuente)
    .map(({ calificador, tipo, nombres }) => `${calificador ? `${calificador} ` : ''}out ${tipo} ${nombres.join(', ')};`)
  return ['#version 300 es', 'precision highp float;', 'precision highp int;', ...salidas, 'void main() { gl_Position = vec4(0.0); }', ''].join('\n')
}

/** Un fragment sin uniforms ni entradas: enlazado con el vértice de verdad, quedan los uniforms del vértice solo. */
export const FRAGMENTO_MINIMO = '#version 300 es\nprecision highp float;\nlayout(location = 0) out vec4 color;\nvoid main() { color = vec4(1.0); }\n'

const pasoVacio = (destino) => ({ destino, dibujos: 0, instanciados: 0, programas: new Set(), cambiosDePrograma: 0, texturas: 0, uniforms: 0 })
const cerrarPaso = ({ programas, ...resto }) => ({ ...resto, programas: programas.size })

/**
 * El cuadro, en pases: los eventos que registró la página ({ tipo: 'destino', id } al cambiar de framebuffer,
 * 'programa' { id } en cada useProgram, 'dibujo' { instancias }, 'textura' y 'uniform'), agrupados por destino.
 * `nombres`: { id: nombre } de cada destino; null es la pantalla. Un pase sin dibujos (un clear) no cuenta.
 */
export function resumirTraza(eventos, nombres = {}) {
  const pases = []
  let actual = pasoVacio('pantalla'), idActual = null, programa = null
  const nombreDe = (id) => (id === null ? 'pantalla' : nombres[id] ?? `destino ${id}`)
  for (const e of eventos) {
    if (e.tipo === 'destino') {
      if (e.id === idActual) continue
      if (actual.dibujos) pases.push(cerrarPaso(actual))
      idActual = e.id
      actual = pasoVacio(nombreDe(e.id))
    } else if (e.tipo === 'programa') {
      if (e.id !== programa) actual.cambiosDePrograma++
      programa = e.id
      actual.programas.add(e.id)
    } else if (e.tipo === 'dibujo') {
      actual.dibujos++
      if (e.instancias > 0) actual.instanciados++
      actual.programas.add(programa)
    } else if (e.tipo === 'textura') actual.texturas++
    else if (e.tipo === 'uniform') actual.uniforms++
  }
  if (actual.dibujos) pases.push(cerrarPaso(actual))
  const todos = new Set(eventos.filter((e) => e.tipo === 'programa').map((e) => e.id))
  const suma = (k) => pases.reduce((s, p) => s + p[k], 0)
  return {
    pases,
    total: { dibujos: suma('dibujos'), instanciados: suma('instanciados'), programas: todos.size, cambiosDePrograma: suma('cambiosDePrograma'), texturas: suma('texturas'), uniforms: suma('uniforms') },
  }
}

/** Las unidades de textura que le quedan al fragment de cada programa ({ nombre, fragmento }) contra `maximo`. */
export function margenDeAtlas(programas, maximo) {
  const porPrograma = programas.map(({ nombre, fragmento }) => ({ nombre, fragmento, libres: maximo - fragmento }))
  const elMasCargado = porPrograma.reduce((a, b) => (a === null || b.libres < a.libres ? b : a), null)
  return { porPrograma, elMasCargado }
}

const largo = (v) => Math.hypot(...v)

/** El ángulo entre dos direcciones, en grados. */
export function anguloEntre(a, b) {
  const coseno = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (largo(a) * largo(b))
  return (Math.acos(Math.min(1, Math.max(-1, coseno))) * 180) / Math.PI
}

/** La dirección fija de luz de un GLSL (`normalize(vec3(x, y, z))`), unitaria; null si no tiene. */
export function direccionDeLaPaleta(glsl) {
  const m = /normalize\(\s*vec3\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)\s*\)/.exec(glsl)
  if (!m) return null
  const v = m.slice(1, 4).map(Number)
  const l = largo(v)
  return v.map((x) => x / l)
}

// --- un preprocesador mínimo de GLSL: lo justo para leer las salidas activas de un shader de three.js ---

const FICHAS = /\s*(\d+\.?\d*u?|\w+|\|\||&&|==|!=|<=|>=|[<>+\-*/%!()])/y

/** Las fichas de una condición, con `defined(X)` y los nombres ya cambiados por su valor (0 si no tienen). */
function fichasDe(expresion, definidos) {
  const fichas = []
  FICHAS.lastIndex = 0
  let m
  while (FICHAS.lastIndex < expresion.length && (m = FICHAS.exec(expresion))) fichas.push(m[1])
  const salida = []
  for (let i = 0; i < fichas.length; i++) {
    const f = fichas[i]
    if (f === 'defined') {
      const nombre = fichas[i + 1] === '(' ? fichas[i + 2] : fichas[i + 1]
      i += fichas[i + 1] === '(' ? 3 : 1
      salida.push(definidos.has(nombre) ? 1 : 0)
    } else if (/^\d/.test(f)) salida.push(parseFloat(f))
    else if (/^\w+$/.test(f)) salida.push(parseFloat(definidos.get(f)) || 0)
    else salida.push(f)
  }
  return salida
}

// precedencia de los operadores binarios del preprocesador (de menor a mayor)
const NIVELES = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']]
const OPERAR = {
  '||': (a, b) => +(a || b), '&&': (a, b) => +(a && b), '==': (a, b) => +(a === b), '!=': (a, b) => +(a !== b),
  '<': (a, b) => +(a < b), '>': (a, b) => +(a > b), '<=': (a, b) => +(a <= b), '>=': (a, b) => +(a >= b),
  '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => Math.trunc(a / b), '%': (a, b) => a % b,
}

/** El valor de una condición de #if o #elif (sin evaluar código: un análisis recursivo de las fichas). */
function evaluar(expresion, definidos) {
  const fichas = fichasDe(expresion, definidos)
  let i = 0
  const unario = () => {
    const f = fichas[i++]
    if (f === '!') return +!unario()
    if (f === '-') return -unario()
    if (f === '(') { const v = binario(0); i++; return v }
    return typeof f === 'number' ? f : 0
  }
  const binario = (nivel) => {
    if (nivel === NIVELES.length) return unario()
    let v = binario(nivel + 1)
    while (NIVELES[nivel].includes(fichas[i])) { const op = fichas[i++]; v = OPERAR[op](v, binario(nivel + 1)) }
    return v
  }
  return binario(0)
}

/**
 * El GLSL sin los bloques #if/#ifdef/#ifndef apagados ni las directivas que los deciden (#define, #undef, #if…):
 * los #define del propio texto mandan. Se conservan #version, #extension y #pragma.
 */
export function preprocesar(fuente) {
  const definidos = new Map()
  const pila = [] // { activo, tomado, padre }
  const activo = () => pila.length === 0 || pila.at(-1).activo
  const salida = []
  for (const linea of fuente.split('\n')) {
    const d = /^\s*#\s*(\w+)\s*(.*)$/.exec(linea)
    if (!d) { if (activo()) salida.push(linea); continue }
    const [, directiva, resto] = d
    if (directiva === 'if' || directiva === 'ifdef' || directiva === 'ifndef') {
      const padre = activo()
      const nombre = resto.trim().split(/\s+/)[0]
      const si = directiva === 'if' ? Boolean(evaluar(resto, definidos)) : directiva === 'ifdef' ? definidos.has(nombre) : !definidos.has(nombre)
      pila.push({ activo: padre && si, tomado: si, padre })
    } else if (directiva === 'elif') {
      const b = pila.at(-1)
      const si = !b.tomado && Boolean(evaluar(resto, definidos))
      b.activo = b.padre && si
      b.tomado ||= si
    } else if (directiva === 'else') {
      const b = pila.at(-1)
      b.activo = b.padre && !b.tomado
      b.tomado = true
    } else if (directiva === 'endif') pila.pop()
    else if (!activo()) continue
    else if (directiva === 'define') {
      const [, nombre, valor = ''] = /^(\w+)(?:\([^)]*\))?\s*(.*)$/.exec(resto) ?? []
      if (nombre) definidos.set(nombre, valor.trim())
    } else if (directiva === 'undef') definidos.delete(resto.trim())
    else salida.push(linea)
  }
  return salida.join('\n')
}
