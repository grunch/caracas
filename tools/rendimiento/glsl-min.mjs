// El GLSL de los shaders sin comentarios ni sangría (#422). Los literales marcados con /* glsl */ en src/ llevan
// explicaciones largas en español, que son para quien lee el código y no para la GPU, pero viajaban enteras en el
// JS de entrada. El plugin las quita al servir y al construir; lo que queda compila igual:
// - los comentarios (// y /* */) se van, y con ellos las líneas que quedan vacías;
// - cada línea se recorta y sus espacios seguidos quedan en uno, pero los saltos de línea se conservan
//   (una directiva #define o #ifdef termina en el suyo), también los de los bordes: los trozos se pegan entre sí;
// - las interpolaciones ${…} quedan todas, en orden. Un comentario que encierra una queda tal cual: su valor
//   podría traer un salto de línea o un */, y lo que sigue ya no sería comentario.
// Se trabaja sobre el texto crudo del literal: los escapes (\`, \\, la barra antes de un salto) quedan como están.

const MARCA = '/* glsl */'
const HUECO = (i) => `\u0000${i}\u0000` // el lugar de una interpolación mientras se limpia el texto
const COMENTARIO = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g

/**
 * El borde de un trozo de GLSL, sin comentarios: '' si no tenía espacio, '\n' si tenía un salto de línea, ' ' si no.
 * Los trozos se pegan unos con otros (y con los #include de three.js): un literal que empezaba en su propia línea
 * tiene que seguir así, o su primera línea quedaría pegada a un #endif.
 */
const borde = (espacio) => (espacio === '' ? '' : espacio.includes('\n') ? '\n' : ' ')

// Un operador entre operandos no puede formar otro signo (++ o --) al perder los espacios.
// Las directivas y los comentarios conservados se dejan tal cual. Los huecos de interpolación
// no cuentan como operandos: solo al ejecutar el módulo se sabrá qué contienen.
function compactarLinea(linea) {
  const s = linea.replace(/[ \t]+/g, ' ').trim()
  if (s.startsWith('#') || s.includes('//') || s.includes('/*')) return s
  return s.replace(/, /g, ',').replace(/([\w)\]]) ([-+*/=]) (?=[\w(])/g, '$1$2')
}

/**
 * El texto GLSL sin comentarios, cada línea recortada, sin líneas vacías, con sus bordes. Quedan los comentarios
 * que encierran un hueco y uno de línea que llega al final sin salto (comentaría lo que se pegue después).
 */
export function minificarGlsl(glsl) {
  const limpio = glsl.replace(COMENTARIO, (c, desde) =>
    c.includes('\u0000') || (c.startsWith('//') && desde + c.length === glsl.length) ? c : '')
  const cuerpo = limpio.split('\n')
    .map(compactarLinea)
    .filter((linea) => linea !== '')
    .join('\n')
  if (cuerpo === '') return borde(limpio)
  return borde(limpio.match(/^\s*/)[0]) + cuerpo + borde(limpio.match(/\s*$/)[0])
}

/** El índice del cierre de una cadena entre `comilla` que se abre en `i`. */
function finDeCadena(codigo, i, comilla) {
  for (let j = i + 1; j < codigo.length; j++) {
    if (codigo[j] === '\\') j++
    else if (codigo[j] === comilla) return j
  }
  throw new Error(`cadena sin cerrar en ${i}`)
}

/** El índice de la llave que cierra una interpolación cuyo contenido empieza en `i`. */
function finDeExpresion(codigo, i) {
  let hondura = 0
  for (let j = i; j < codigo.length; j++) {
    const c = codigo[j]
    if (c === "'" || c === '"') j = finDeCadena(codigo, j, c)
    else if (c === '`') j = leerLiteral(codigo, j).fin
    else if (c === '{') hondura++
    else if (c === '}') {
      if (hondura === 0) return j
      hondura--
    }
  }
  throw new Error(`interpolación sin cerrar en ${i}`)
}

/**
 * El literal de plantilla que abre la comilla invertida en `inicio`: sus trozos de texto crudo, sus
 * interpolaciones (el código entre `${` y `}`) y el índice de la comilla que lo cierra.
 */
function leerLiteral(codigo, inicio) {
  const textos = []
  const expresiones = []
  let desde = inicio + 1
  for (let j = desde; j < codigo.length; j++) {
    const c = codigo[j]
    if (c === '\\') j++
    else if (c === '`') {
      textos.push(codigo.slice(desde, j))
      return { textos, expresiones, fin: j }
    } else if (c === '$' && codigo[j + 1] === '{') {
      textos.push(codigo.slice(desde, j))
      const cierre = finDeExpresion(codigo, j + 2)
      expresiones.push(codigo.slice(j + 2, cierre))
      desde = cierre + 1
      j = cierre
    }
  }
  throw new Error(`literal /* glsl */ sin cerrar en ${inicio}`)
}

/** El cuerpo nuevo de un literal, sin las comillas. */
function cuerpoMinificado({ textos, expresiones }) {
  const conHuecos = textos.map((t, i) => (i < expresiones.length ? t + HUECO(i) : t)).join('')
  return minificarGlsl(conHuecos).replace(/\u0000(\d+)\u0000/g, (_, i) => '${' + expresiones[Number(i)] + '}')
}

/** El código de un módulo con cada literal /* glsl *\/ minificado; el resto, intacto. */
export function minificarGlslDelModulo(codigo) {
  let salida = ''
  let desde = 0
  let i = codigo.indexOf(MARCA)
  while (i !== -1) {
    const comilla = codigo.slice(i + MARCA.length).search(/\S/) + i + MARCA.length
    if (codigo[comilla] === '`') {
      const literal = leerLiteral(codigo, comilla)
      salida += codigo.slice(desde, comilla + 1) + cuerpoMinificado(literal)
      desde = literal.fin
      i = codigo.indexOf(MARCA, literal.fin)
    } else {
      i = codigo.indexOf(MARCA, i + MARCA.length)
    }
  }
  return salida + codigo.slice(desde)
}

/** Plugin de Vite: minifica el GLSL de los módulos .js de src/ que lo traen. */
export function glslMinVite() {
  return {
    name: 'glsl-min',
    transform(codigo, id) {
      const ruta = id.split('?')[0]
      if (!ruta.endsWith('.js') || !ruta.includes('/src/') || !codigo.includes(MARCA)) return null
      return { code: minificarGlslDelModulo(codigo), map: null }
    },
  }
}
