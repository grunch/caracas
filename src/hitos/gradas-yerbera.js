// El frente local (+z) mira al campo. Las cotas son de representación, no de mensura.
import { caja, TONO } from './piezas.js'

export function gradasYerbera(p, { a, b, angulo, ancho, fondo, filas, cubiertaDesde, balcon }) {
  let q = p.en(a, 0, b, angulo).sobreTerreno()
  const pieza = (x, y, z, largo, alto, profundidad, color) =>
    caja(q.en(x, y, z), { ancho: largo, alto, fondo: profundidad, color })
  const tramo = fondo / filas
  const bancos = (inicio, n, desde) => {
    for (let i = 0; i < n; i++) {
      const z = fondo / 2 - (inicio + i + 0.5) * tramo
      pieza(0, desde, z, ancho, 0.9 + i * 0.55, tramo, i % 2 ? TONO.MADERA : TONO.TEJA_VIEJA)
    }
  }
  bancos(0, filas, 0)
  if (!cubiertaDesde) return
  q = q.con({ nace: cubiertaDesde })

  const techo = balcon ? 10 : 7
  const borde = fondo / 2 - 0.3
  for (const x of [-ancho / 2 + 0.3, 0, ancho / 2 - 0.3]) {
    pieza(x, 0, borde, 0.32, techo, 0.32, TONO.MADERA)
  }
  pieza(0, 0, -borde, ancho, techo, 0.3, TONO.MADERA)
  if (balcon) {
    pieza(0, 5, 0, ancho, 0.35, fondo, TONO.MADERA)
    bancos(1, filas - 1, 5.35)
    pieza(0, 5.35, borde, ancho, 0.9, 0.16, TONO.LONA)
  }
  pieza(0, techo, 0, ancho + 0.6, 0.32, fondo + 1, TONO.ZINC)
  pieza(0, techo - 0.36, fondo / 2 + 0.35, ancho + 0.6, 0.36, 0.3, TONO.CAL)
}
