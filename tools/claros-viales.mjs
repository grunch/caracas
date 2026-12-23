// Las calles, caminos y claros que el plano de una época dibuja y que una manzana heredada tapa (#269, #270, #275):
// tools/geo/referencias/claros-viales.json, leídos a mano uno por uno. Lógica pura.
import { readFileSync } from 'node:fs'
import { contornoDeEje } from '../src/hitos/datos/caminos-1889.js'
import { reservasDeRamal } from './ramal-palo-grande.mjs'

const { claros } = JSON.parse(readFileSync(new URL('./geo/referencias/claros-viales.json', import.meta.url), 'utf8'))

const contornoDe = (c) => c.poligono ?? contornoDeEje(c.eje, c.ancho_m / 2)

/** Los claros que rigen en la época `epoca` (1 a 6). */
export const clarosDeEpoca = (epoca) => claros.filter((c) => c.epocas.includes(epoca))

/** Los claros como unidades para abrirPlazas; `via`: abren aunque pisen menos de un décimo de la manzana. */
export const unidadesDeClaros = (epoca) =>
  clarosDeEpoca(epoca).map((c) => ({ id: c.id, poligono: contornoDe(c), via: true }))

/** El suelo donde no va ninguna casa ni árbol generado: los claros y el ramal de Palo Grande (#1034). */
export const reservasDeEpoca = (epoca) => [
  ...reservasDeRamal(epoca),
  ...clarosDeEpoca(epoca).map((c) => ({ nace: epoca, muere: 0, planta: [contornoDe(c)] })),
]
