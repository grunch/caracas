import { caja, TONO } from './piezas.js'

// Ménsula lateral. Cada vano se apoya sobre la rasante entre sus extremos.
export function hiloTranvia(p, { puntos }) {
  const barra = (q, ancho, alto, fondo) => caja(q, { ancho, alto, fondo, color: TONO.HIERRO, flota: true })
  for (let i = 1; i < puntos.length; i++) {
    const [a, b] = puntos[i - 1],
      da = puntos[i][0] - a,
      db = puntos[i][1] - b
    const distancia = Math.hypot(da, db),
      n = Math.ceil(distancia / 30)
    if (!n) continue
    const largo = distancia / n
    for (let j = 0; j < n; j++) {
      const q = p.en(a + (da * j) / n, 0, b + (db * j) / n, -Math.atan2(db, da)).rasante([0, 0], [largo, 0])
      barra(q.en(largo / 2, 5.4, 0), largo, 0.04, 0.04)
      for (const x of i === puntos.length - 1 && j === n - 1 ? [0, largo] : [0]) {
        barra(q.en(x, -0.6, 3), 0.16, 6.2, 0.16)
        barra(q.en(x, 5.44, 1.5), 0.09, 0.09, 3.1)
      }
    }
  }
}
