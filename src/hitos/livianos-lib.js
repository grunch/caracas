/**
 * Los hitos livianos (#422, Fase A4): lo único que el hilo de la página lee de cada hito. La geometría (`partes`,
 * `planta`) la arma el worker (src/hitos-trabajador.js) con los módulos de src/hitos/datos/, y las fichas tienen
 * sus propios datos; acá quedan las huellas que suprimen techos y árboles, las terrazas, los suelos propios del
 * shader, y la posición, el nombre y la vida que usan las marcas y el buscador.
 *
 * En el build, tools/rendimiento/hitos-livianos-vite.mjs reemplaza src/hitos/livianos.js por estos campos ya
 * calculados en JSON (`codigoDeHitosLivianos`), así el JS de entrada no arrastra los datos de la geometría.
 */

/** Los campos de un hito que se leen fuera del worker. Uno nuevo que lea la página va acá. */
export const CAMPOS_LIVIANOS = Object.freeze([
  'id', 'nombre', 'x', 'y', 'eje', 'nace', 'muere', 'terraza',
  'suprime', 'suprimePorEpoca', 'solarCompleto', 'poligonoConcavo',
  'sinArboles', 'sinArbolesPorEpoca', 'sueloPropio', 'sueloPropioPorEpoca',
])

/** Un hito → sus campos livianos (los que trae), en un objeto nuevo y congelado. */
export function livianoDe(hito) {
  return Object.freeze(Object.fromEntries(CAMPOS_LIVIANOS.filter((c) => c in hito).map((c) => [c, hito[c]])))
}

/** El JSON de `hitos.map(livianoDe)` → los hitos livianos, congelados como los de src/hitos/livianos.js. */
export function hitosLivianosDeJSON(texto) {
  return Object.freeze(JSON.parse(texto).map((h) => Object.freeze(h)))
}

/** Un número que JSON vuelve `null` (NaN, ±Infinity) cambiaría el dato: mejor que el build falle. */
function comprobarNumeros(valor, id) {
  if (typeof valor === 'number' && !Number.isFinite(valor)) throw new Error(`hito ${id}: ${valor} no cabe en el JSON de los livianos`)
  if (valor && typeof valor === 'object') for (const v of Object.values(valor)) comprobarNumeros(v, id)
}

/** El módulo que el build pone en lugar de src/hitos/livianos.js: los livianos de `hitos` ya calculados. */
export function codigoDeHitosLivianos(hitos) {
  const livianos = hitos.map(livianoDe)
  for (const h of livianos) comprobarNumeros(h, h.id)
  return `import { hitosLivianosDeJSON } from './livianos-lib.js'\n`
    + `export const HITOS_LIVIANOS = hitosLivianosDeJSON(${JSON.stringify(JSON.stringify(livianos))})\n`
}
