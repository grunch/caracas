// Memoria de los procesos de Chromium mientras el service worker guarda lo bajado (#663, fase 2): la usa
// tests/e2e/medir-memoria-sw.mjs. Lógica pura: hablar con el navegador queda en el script.

/**
 * Lo que ocupa un contexto de JS según `Runtime.getHeapUsage` de CDP, en MB: el heap de V8 y los
 * ArrayBuffer (`backingStorageSize`, donde quedan los bytes de una respuesta leída con arrayBuffer()).
 */
export function usoEnMB({ usedSize = 0, backingStorageSize = 0 } = {}) {
  const mb = (b) => Math.round(b / 104857.6) / 10
  return { heapMB: mb(usedSize), buffersMB: mb(backingStorageSize), totalMB: mb(usedSize + backingStorageSize) }
}

/** Suma campo a campo varias mediciones ({ campo: MB }), por ejemplo los workers de una página. */
export function sumar(mediciones) {
  const suma = {}
  for (const m of mediciones) for (const [k, v] of Object.entries(m)) suma[k] = Math.round(((suma[k] ?? 0) + v) * 10) / 10
  return suma
}

/** El pico de cada campo en una serie de muestras (el del total se toma muestra a muestra). */
export function picos(muestras) {
  const pico = {}
  for (const m of muestras) for (const [k, v] of Object.entries(m)) pico[k] = Math.max(pico[k] ?? -Infinity, v)
  return pico
}

const mediana = (v) => {
  const o = [...v].sort((a, b) => a - b)
  const k = o.length >> 1
  return o.length % 2 ? o[k] : (o[k - 1] + o[k]) / 2
}

/** De varias corridas ({ campo: número }), la mediana y el rango de cada campo. */
export function resumirCorridas(corridas) {
  const campos = new Set(corridas.flatMap((c) => Object.keys(c)))
  return Object.fromEntries([...campos].map((campo) => {
    const v = corridas.map((c) => c[campo]).filter(Number.isFinite)
    return [campo, { n: v.length, mediana: mediana(v), min: Math.min(...v), max: Math.max(...v) }]
  }))
}
