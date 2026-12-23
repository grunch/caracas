// Mismas cuatro baldosas que el centro, trasladadas a cada cuadrado de 1024 m.
export function baldosasDeZona(id) {
  const [i, j] = id.split(',').map(Number)
  return [-1, 0].flatMap(dx => [-1, 0].map(dy => [2 * i + dx, 2 * j + dy].join(',')))
}

export function ordenarZonas(zonas) {
  const distancia = z => Math.hypot(...z.id.split(',').map(Number))
  return [...zonas].sort((a, b) => distancia(a) - distancia(b))
}

export function compararPaquetes(referencia, candidato) {
  const mapa = new Map(referencia)
  if (!mapa.size || mapa.size !== referencia.length) throw Error('Referencia vacía o duplicada')
  for (const [clave, firma] of candidato) {
    if (!mapa.has(clave) || mapa.get(clave) !== firma) throw Error('Malla distinta o repetida: ' + clave)
    mapa.delete(clave)
  }
  if (mapa.size) throw Error('Faltan mallas: ' + [...mapa.keys()].join(' '))
}
