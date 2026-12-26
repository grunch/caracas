import { CALLE, CAMPOS_MARCO } from '../alas.js'
import { NUNCA } from '../hitos/suprimir.js'
import { areaConSigno, rectanguloMinimo } from '../poligono.js'
import { desempacarVida } from '../vida.js'

// Mismo mínimo inferido que usa casasDeManzana1772 al dividir una manzana.
export const SOLAR_MINIMO_M2 = 180
const AISLADA = CALLE.IZQ | CALLE.DER | CALLE.FONDO // además del frente
const LLENO_MINIMO = .75 // como las alas en punta de tools/geo/casas_1772.py

/** El recorte de una parcela aislada puede dejar solo una cuña. Usamos el
 * rectángulo de la huella final, no el marco que tenía antes de recortarla. */
export function esCuna1772(huella, calles, metro) {
  if (calles !== AISLADA || huella.length < 3) return false
  const area = Math.abs(areaConSigno(huella))
  if (!area || area * metro * metro >= SOLAR_MINIMO_M2) return false
  const rect = rectanguloMinimo(huella)
  return !!rect && area < LLENO_MINIMO * rect.area
}

// En el paquete anterior no se conserva la procedencia de cada manzana.
// Cruzar la semilla con el origen del marco (px) limita la compatibilidad a
// los cuatro recortes inferidos y auditados en docs/casas-1772.md.
const MARCOS_ANTERIORES = new Map([
  [34538, [7834, 7636]], [58812, [9506, 6039]],
  [9709, [8760, 5452]], [53133, [9048, 6970]],
])

/** Compatibilidad con los paquetes publicados antes de la depuración.
 * El centro y la ciudad entera numeran distinto. Se conserva cada índice y
 * se retira la vida antes de generar geometría, frentes y colisiones. */
export function depurarCunas1772(datos, metro) {
  const { vida, marcos, vertices, techos } = datos
  const patios = []
  if (!vida || !marcos) return { datos, patios }
  let filtrada
  for (let k = 0; k < marcos.length; k += CAMPOS_MARCO) {
    const i = marcos[k], calles = marcos[k + 7]
    if (calles !== AISLADA) continue
    const origen = MARCOS_ANTERIORES.get(techos[4*i + 3])
    if (!origen || Math.round(marcos[k+1]) !== origen[0] || Math.round(marcos[k+2]) !== origen[1]) continue
    const { nace, muere } = desempacarVida(vida[i])
    if (nace !== 1) continue
    const inicio = techos[4*i], n = techos[4*i + 1]
    const huella = Array.from({ length:n }, (_, j) => [vertices[2*(inicio+j)], vertices[2*(inicio+j)+1]])
    if (!esCuna1772(huella, calles, metro)) continue
    filtrada ??= vida.slice()
    filtrada[i] = NUNCA
    patios.push({ nace, muere, sinArboles:[huella] })
  }
  return { datos: filtrada ? { ...datos, vida: filtrada } : datos, patios }
}
