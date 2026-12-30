import { FILAS_FIRME } from '../../src/shader/firmes.js'

/** empedradoEn del shader, con las mismas cuentas sobre las mismas filas; sin el filo suave. */
export const esDePiedra = (filas) => ([x, y]) => {
  const f = (i, k) => filas[4 * i + k]
  const borde = (k) => {
    let en = f(0, k)
    for (let i = 1; i < FILAS_FIRME; i++) {
      en += (f(i, k) - f(i - 1, k)) * Math.min(1, Math.max(0, (y - f(i - 1, k + 1)) / Math.max(f(i, k + 1) - f(i - 1, k + 1), 1)))
    }
    return en
  }
  return Math.min(y - f(0, 3), x - borde(0), borde(2) - x) > 0
}
