/**
 * Los hitos livianos (#422, Fase A4): lo único que el hilo de la página lee de cada hito. La geometría (`partes`,
 * `planta`) la arma el worker (src/hitos-trabajador.js) con los módulos de src/hitos/datos/, y las fichas tienen
 * sus propios datos; acá quedan las huellas que suprimen techos y árboles, las terrazas, los suelos propios del
 * shader, y la posición, el nombre y la vida que usan las marcas y el buscador.
 *
 * Se reparten en dos módulos. src/hitos/livianos.js, en el JS de entrada, lleva lo que hace falta al abrir
 * (`CAMPOS_AL_ABRIR`: el terreno, el shader del suelo, las marcas y el buscador). src/hitos/huellas.js lleva las
 * huellas (`CAMPOS_HUELLAS`: qué techos y árboles quita cada hito, con el id y la vida del hito), que solo se leen
 * cuando llegan las casas y los árboles; la página lo pide con import() al arrancar, así baja mientras tanto sin
 * frenar la entrada.
 *
 * En el build, tools/rendimiento/hitos-livianos-vite.mjs reemplaza los dos por sus campos ya calculados en JSON
 * (`codigoDeHitosLivianos`), así el JS de la página no arrastra los datos de la geometría.
 */

/** Los campos de un hito que se leen fuera del worker. Uno nuevo que lea la página va acá. */
export const CAMPOS_LIVIANOS = Object.freeze([
  'id', 'nombre', 'x', 'y', 'eje', 'nace', 'muere', 'terraza', 'enBuscador',
  'suprime', 'suprimePorEpoca', 'solarCompleto', 'poligonoConcavo',
  'sinArboles', 'sinArbolesPorEpoca', 'sueloPropio', 'sueloPropioPorEpoca',
])

/** Las huellas: lo que quita techos (src/hitos/suprimir.js) y árboles (src/hitos/suprimir-arboles.js). */
export const CAMPOS_HUELLAS = Object.freeze([
  'suprime', 'suprimePorEpoca', 'solarCompleto', 'poligonoConcavo', 'sinArboles', 'sinArbolesPorEpoca',
])

/** Lo que la página lee antes de que lleguen las casas: todo lo liviano menos las huellas. */
export const CAMPOS_AL_ABRIR = Object.freeze(CAMPOS_LIVIANOS.filter((c) => !CAMPOS_HUELLAS.includes(c)))

/** Lo que lleva src/hitos/huellas.js: cada hito con su id, su vida (la de las huellas que no traen la suya) y sus huellas. */
export const CAMPOS_CON_HUELLAS = Object.freeze(['id', 'nace', 'muere', ...CAMPOS_HUELLAS])

/** Los dos módulos de los livianos: qué campos lleva cada uno y con qué nombre los exporta. */
export const LIVIANOS_AL_ABRIR = Object.freeze({ campos: CAMPOS_AL_ABRIR, nombre: 'HITOS_LIVIANOS' })
export const LIVIANOS_CON_HUELLAS = Object.freeze({ campos: CAMPOS_CON_HUELLAS, nombre: 'HITOS_CON_HUELLAS' })

/** Un hito → sus `campos` livianos (los que trae), en un objeto nuevo y congelado. */
export function livianoDe(hito, campos = CAMPOS_LIVIANOS) {
  return Object.freeze(Object.fromEntries(campos.filter((c) => c in hito).map((c) => [c, hito[c]])))
}

const CAMPOS_DEL_TERRENO = Object.freeze(['terraza', 'sueloPropio', 'sueloPropioPorEpoca'])

/**
 * Si la página lee el hito al abrir. Una pieza que no es un lugar (`enBuscador: []`) y no cambia el terreno no le
 * dice nada: solo la dibuja el worker. Una marca no puede apuntar a ella.
 */
export const seLeeAlAbrir = (hito) => hito.enBuscador?.length !== 0 || CAMPOS_DEL_TERRENO.some((c) => c in hito)

/** El JSON de `hitos.map(livianoDe)` → los hitos livianos, congelados como los de src/hitos/livianos.js. */
export function hitosLivianosDeJSON(texto) {
  const datos = JSON.parse(texto)
  if (Array.isArray(datos)) return Object.freeze(datos.map(Object.freeze))
  const hitos = Array.from({ length: datos.n }, () => ({}))
  for (const [campo, valores] of Object.entries(datos.columnas)) {
    for (const [i, valor] of Object.entries(valores)) hitos[i][campo] = valor
  }
  return Object.freeze(hitos.map(Object.freeze))
}

/** Un número que JSON vuelve `null` (NaN, ±Infinity) cambiaría el dato: mejor que el build falle. */
function comprobarNumeros(valor, id) {
  if (typeof valor === 'number' && !Number.isFinite(valor)) throw new Error(`hito ${id}: ${valor} no cabe en el JSON de los livianos`)
  if (valor && typeof valor === 'object') for (const v of Object.values(valor)) comprobarNumeros(v, id)
}

/**
 * El módulo que el build pone en lugar de src/hitos/livianos.js (`LIVIANOS_AL_ABRIR`, sin opciones) o de
 * src/hitos/huellas.js (`LIVIANOS_CON_HUELLAS`): los livianos de `hitos` ya calculados.
 */
export function codigoDeHitosLivianos(hitos, { campos, nombre } = LIVIANOS_AL_ABRIR) {
  const livianos = (campos === CAMPOS_AL_ABRIR ? hitos.filter(seLeeAlAbrir) : hitos).map((h) => livianoDe(h, campos))
  for (const h of livianos) comprobarNumeros(h, h.id)
  // En la entrada, agrupar campos iguales comprime mejor. Las columnas
  // incompletas usan índices explícitos para distinguir ausente de null.
  const datos = campos === CAMPOS_AL_ABRIR ? {
    n: livianos.length,
    columnas: Object.fromEntries(campos.map(campo => {
      const valores = livianos.map(h => h[campo])
      return [campo, valores.includes(undefined) ? { ...valores } : valores]
    })),
  } : livianos
  return `import { hitosLivianosDeJSON } from './livianos-lib.js'\n`
    + `export const ${nombre} = hitosLivianosDeJSON(${JSON.stringify(JSON.stringify(datos))})\n`
}
