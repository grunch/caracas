// Tiempos de performance.now() de la misma página. La marca final se toma en
// el último rAF. Cada intervalo pertenece al tramo donde empezó, una sola vez.
export function resumirCambio(cuadros, { inicio, elegido, finOla, camara, fin }) {
  const orden = [inicio, elegido, finOla, camara ?? fin, fin]
  if (!orden.every((t, i) => Number.isFinite(t) && (!i || t >= orden[i - 1])) ||
      cuadros.length < 2 || cuadros[0] !== inicio || cuadros.at(-1) !== fin ||
      !cuadros.every((t, i) => Number.isFinite(t) && (!i || t >= cuadros[i - 1]))) {
    throw new Error('Intervalos o marcas incompletos en el cambio de época')
  }
  const pausas = []
  let maximoMs = 0
  for (let i = 1; i < cuadros.length; i++) {
    const t = cuadros[i - 1]
    const ms = cuadros[i] - t
    maximoMs = Math.max(maximoMs, ms)
    if (ms <= 250) continue
    const tramo = t < elegido ? 'preparación' : t < finOla ? 'ola'
      : camara != null && t >= camara ? 'cámara' : 'estabilización'
    pausas.push({ desdeMs: t - inicio, ms, tramo })
  }
  return { hastaOlaMs: elegido - inicio, hastaFinOlaMs: finOla - inicio, maximoMs, pausas }
}
