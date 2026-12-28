import { percentil } from './metricas.mjs'

// Cuántos trabajos E2E lleva la suite completa. La matriz de ci.yml sale de aquí por el plan (docs/ci-colas.md).
export const TANDAS = 6
export const numeros = cantidad => Array.from({ length: cantidad }, (_, i) => i + 1)

// Un archivo es indivisible. Asignar primero el más costoso al grupo de menor carga.
export function repartir(rutas, pesos, cantidad) {
  const archivos = [...new Set(rutas)].sort()
  if (!archivos.length || !Number.isInteger(cantidad) || cantidad < 1) throw Error('Inventario o cantidad inválida')
  if (!pesos || typeof pesos !== 'object' || Array.isArray(pesos)) return null
  const valores = Object.values(pesos)
  if (!valores.length || valores.some(n => !Number.isFinite(n) || n <= 0)) return null
  const reserva = percentil(valores, 0.75)
  const coste = f => Object.hasOwn(pesos, f) ? pesos[f] : reserva
  const grupos = Array.from({ length: Math.min(cantidad, archivos.length) },
    () => ({ archivos: [], segundos: 0, nuevos: [] }))
  for (const f of archivos.sort((a, b) => coste(b) - coste(a))) {
    const grupo = grupos.reduce((a, b) => a.segundos <= b.segundos ? a : b)
    grupo.archivos.push(f)
    grupo.segundos += coste(f)
    if (!Object.hasOwn(pesos, f)) grupo.nuevos.push(f)
  }
  return grupos
}

export function comprobarIds(esperados, reales) {
  const ids = new Set(esperados)
  if (!ids.size || ids.size !== esperados.length || reales.length !== ids.size ||
      reales.some(id => !ids.delete(id))) throw Error('Inventario E2E vacío, incompleto o duplicado')
}

// Argumentos individuales sin shell. Playwright interpreta cada argumento como regex.
export const parametros = archivos => archivos.map(f => '/' + Array.from(f, c =>
  '^$.*+?()[]{}|\\'.includes(c) ? '\\' + c : c).join('') + '$')
