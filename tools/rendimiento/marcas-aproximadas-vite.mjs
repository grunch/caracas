// Plugin de Vite (#979): en el build, src/marcas-aproximadas.js se reemplaza por la lista ya calculada desde
// specs/reglas/limites-<año>.json, para no bajar al navegador la prosa de los límites. En desarrollo y en los tests el
// módulo se usa tal cual.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { aproximadasDeLimites, codigoDeAproximadas } from '../../src/marcas-aproximadas-lib.js'

const MODULO = fileURLToPath(new URL('../../src/marcas-aproximadas.js', import.meta.url))
const REGLAS = new URL('../../specs/reglas/', import.meta.url)

/** { [año]: [límite] } de todos los archivos de límites del repo. */
function leerLimites() {
  const años = readdirSync(REGLAS).map((nombre) => nombre.match(/^limites-(\d+)\.json$/)?.[1]).filter(Boolean)
  return Object.fromEntries(años.map((año) => [año, JSON.parse(readFileSync(new URL(`limites-${año}.json`, REGLAS), 'utf8')).marcas]))
}

export function marcasAproximadasVite() {
  return {
    name: 'marcas-aproximadas',
    apply: 'build',
    load(id) {
      return id.split('?')[0] === MODULO ? codigoDeAproximadas(aproximadasDeLimites(leerLimites())) : null
    },
  }
}
