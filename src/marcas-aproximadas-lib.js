/**
 * Qué rótulos son aproximados en cada época (#979): los que tienen un límite de R9 en `specs/reglas/limites-<año>.json`
 * (specs/13), porque su punto no cae sobre un edificio dibujado que los represente. Lógica pura.
 */
import { AÑOS_DE_EPOCA } from './fichas.js'

const SIN_EDIFICIO = (año) => `Ubicación aproximada: en ${año} no dibujamos el edificio. El punto te indica la zona, y si ves casas debajo, son genéricas.`
const EDIFICIO_APARTE = (año) => `Ubicación aproximada: en ${año} el edificio está dibujado cerca, no justo bajo el punto.`

/** De cada tipo de límite R9 (tests/unit/limites-r9.test.js), lo que el rótulo y la ficha le dicen a quien mira. */
const AVISO_DEL_TIPO = Object.freeze({
  'hito pendiente': SIN_EDIFICIO,
  'solar vacío': SIN_EDIFICIO,
  'punto fuera del antecedente': EDIFICIO_APARTE,
})

/** `limites`: { [año]: [límite] } → { [id de marca]: { [época]: aviso } }. El aviso viaja con los datos y no en el JS de entrada. */
export function aproximadasDeLimites(limites) {
  const aproximadas = {}
  for (const [año, lista] of Object.entries(limites)) {
    const epoca = AÑOS_DE_EPOCA.indexOf(Number(año))
    if (epoca < 0) throw new Error(`límites R9: ${año} no está en la línea de tiempo`)
    for (const { regla, elemento, tipo } of lista) {
      if (regla !== 'R9') continue
      const aviso = AVISO_DEL_TIPO[tipo]
      if (!aviso) throw new Error(`límites R9: ${año}, ${elemento}: tipo desconocido "${tipo}"`)
      aproximadas[elemento] = { ...aproximadas[elemento], [epoca]: aviso(año) }
    }
  }
  return aproximadas
}

/** El módulo ya calculado que lleva el build (tools/rendimiento/marcas-aproximadas-vite.mjs), sin la prosa de los límites. */
export const codigoDeAproximadas = (aproximadas) => `export const APROXIMADAS = ${JSON.stringify(aproximadas)}\n`
