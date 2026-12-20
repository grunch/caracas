// Lo que las E2E leían de `window.lab` (las marcas del mapa y los rangos de la malla de hitos), calculado en Node con
// las mismas funciones y los mismos datos que usa src/main.js (#672, fase 3). Sustituye las pruebas de lógica pura de
// santa-capilla, plaza-19-de-abril, plaza-republica-paraiso y casas-coloniales-centro (docs/inventario-e2e-672.md
// § Migraciones). Lo que pide navegador (abrir la ficha, cambiar de época con la ola) sigue en Playwright.
import { MARCAS } from '../../src/marcas-datos.js'
import { HITOS_LIVIANOS } from '../../src/hitos/livianos.js'
import { HITOS_GEOMETRIA } from '../../src/hitos/datos/index.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'
import { datosDeHitos } from '../../src/hitos-pedido.js'

export const PLANO = Object.freeze({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })

// src/main.js: `marcasDelMapa = normalizarMarcas(MARCAS, { hitos: HITOS_LIVIANOS, coords })`
const MARCAS_DEL_MAPA = normalizarMarcas(MARCAS, { hitos: HITOS_LIVIANOS, coords: crearCoords(PLANO) })

/** Cada marca de `window.lab.marcasDelMapa` con ese id, como la leían las E2E: `[id, hito, nace, muere]`. */
export const marcasDelMapa = (id) => MARCAS_DEL_MAPA
  .filter((m) => m.id === id)
  .map((m) => [m.id, m.hito ?? null, m.nace, m.muere ?? 0])

/** La marca entera de `window.lab.marcasDelMapa` con ese id (la primera), para leer su posición. */
export const marcaDelMapa = (id) => MARCAS_DEL_MAPA.find((m) => m.id === id)

/**
 * Plazo de la prueba que arma la escena: aquí tarda unos 4 s y en el CI pasa de los 5 s por omisión de vitest (como en
 * tests/unit/maternidad.test.js); 20 s deja margen sin tapar una regresión grande.
 */
export const PLAZO_ESCENA_MS = 20_000

let escena = null
/**
 * Los arrays que el worker le manda a `window.lab.hitos` (src/main.js: `pedirHitos({ plano })`, sin `soloSilencio`),
 * de donde sale `userData.rangos`. Se arman una sola vez por archivo de test; la prueba que los pide lleva
 * `PLAZO_ESCENA_MS`.
 */
export const hitosDeLaEscena = () => (escena ??= datosDeHitos(PLANO))

/** Los ids de `window.lab.hitos.userData.rangos`. */
export const idsDeLaEscena = () => hitosDeLaEscena().rangos.map((r) => r.id)

/**
 * Lo que medía la E2E de un hito en `window.lab.hitos`: cuántos vértices tiene su rango y en qué épocas nacen (la
 * primera componente de `aVida`, que es `vidas[2i]`). `null` si el hito no está en la escena.
 */
export function vidaEnLaEscena(id) {
  const { rangos, vidas } = hitosDeLaEscena()
  const rango = rangos.find((r) => r.id === id)
  if (!rango) return null
  const nace = new Set()
  for (let i = rango.desde; i < rango.hasta; i++) nace.add(vidas[i * 2])
  return { vertices: rango.hasta - rango.desde, nace: [...nace] }
}

/**
 * Si algún hito con geometría lleva ese id. Los rangos de toda malla de hitos (la de la escena y la de 1946) salen de
 * HITOS_GEOMETRIA (src/hitos-pedido.js), así que un id que no está acá no tiene rango en ninguna: para comprobar que
 * algo no suma geometría no hace falta armar la escena.
 */
export const tieneGeometria = (id) => HITOS_GEOMETRIA.some((h) => h.id === id)
