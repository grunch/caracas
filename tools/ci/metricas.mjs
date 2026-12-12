export function percentil(valores, p) {
  const orden = [...valores].sort((a, b) => a - b)
  return orden.length ? orden[Math.ceil(orden.length * p) - 1] : null
}

export function resumen(intentos) {
  const tiempos = new Map()
  let omitidas = 0, reintentos = 0, primerFallo = null
  for (const { archivo, inicio, ms, estado, intento } of intentos) {
    if (intento > 0) reintentos++
    if (estado === 'skipped') { omitidas++; continue }
    const fin = inicio + ms
    if (estado === 'failed' || estado === 'timedOut') primerFallo = Math.min(primerFallo ?? fin, fin)
    const [a, b] = tiempos.get(archivo) ?? [inicio, fin]
    tiempos.set(archivo, [Math.min(a, inicio), Math.max(b, fin)])
  }
  const archivos = [...tiempos].map(([archivo, [a, b]]) => [archivo, b - a]).sort((a, b) => b[1] - a[1])
  return { archivos, omitidas, reintentos, primerFallo }
}
