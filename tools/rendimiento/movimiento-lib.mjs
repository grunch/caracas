import { percentil } from './rendimiento-lib.mjs'

const valido = n => Number.isFinite(n) && n >= 0
const par = valores => [.50, .95].map(p => +percentil(valores, p).toFixed(2))

// Los intervalos separan dibujos observados. No se imputan cuadros a los callbacks sin dibujo.
export function resumirMovimiento(cuadros, tareas) {
  if (cuadros.length < 2 || !tareas.every(valido)) throw Error('Muestra de movimiento incompleta')
  const intervalos = cuadros.slice(1).map((c, i) => c.instante - cuadros[i].instante)
  if (intervalos.some(t => !valido(t) || t === 0)) throw Error('Intervalo inválido')
  const resultado = {
    dibujos: cuadros.length, intervalo: par(intervalos),
    intervalosMs: { n: intervalos.length, p50: +percentil(intervalos,.5).toFixed(2),
      p90: +percentil(intervalos,.9).toFixed(2), p99: +percentil(intervalos,.99).toFixed(2) },
    fps: +(1000 / percentil(intervalos, .5)).toFixed(1),
    tareasLargas: { cantidad: tareas.length, maxMs: Math.max(0, ...tareas) },
  }
  for (const clave of ['antes', 'dibujar', 'subir', 'llamadas', 'triangulos', 'escala']) {
    const valores = cuadros.map(c => c[clave])
    if (!valores.every(valido)) throw Error('Falta la medición de ' + clave)
    resultado[clave] = par(valores)
  }
  return resultado
}
