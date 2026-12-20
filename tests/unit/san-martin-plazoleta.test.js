import { expect, test } from 'vitest'
import { plazoletas, salidas } from '../../src/corredores.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { registroDelProyecto } from '../../tools/red-vial.mjs'

// docs/san-martin-plazoleta-275.md: perfiles del plano DCN de 1936 entre x 5150 y x 4950, frente al Instituto Luis
// Razetti. [x, línea norte de la calle, línea sur] en píxeles del mosaico (0,5 m por píxel). Al norte se toma la línea
// de dentro de las dos que dibuja el plano desde x 5190 (la de fuera es el frente de los jardines).
const PERFILES = [
  [5150, 9104.5, 9129.5],
  [5140, 9108.5, 9133.5],
  [5130, 9112.5, 9138.5],
  [5120, 9116.5, 9142.5],
  [5110, 9121, 9146.5],
  [5100, 9125.5, 9150.5],
  [5090, 9129.5, 9155],
  [5080, 9133.5, 9159.5],
  [5070, 9138, 9163.5],
  [5060, 9142, 9168],
  [5050, 9146.5, 9172.5],
  [5040, 9150.5, 9176.5],
  [5030, 9154.5, 9180.5],
  [5020, 9159, 9185],
  [5010, 9163.5, 9189.5],
  [5000, 9167.5, 9193.5],
  [4990, 9171.5, 9197.5],
  [4980, 9175.5, 9202],
  [4970, 9179.5, 9206],
  [4960, 9184, 9211.5],
  [4950, 9188.5, 9215.5],
]
const tramo = (id) => salidas.find(([i]) => i === id)
const ejeEn = (eje, x) => {
  for (let i = 1; i < eje.length; i++) {
    const [a, b] = eje[i - 1],
      [c, d] = eje[i]
    if (x <= a && x >= c) return { y: b + ((d - b) * (x - a)) / (c - a), pendiente: (d - b) / (c - a) }
  }
  throw new Error(`x ${x} fuera del eje`)
}
const anchoNormal = (eje, [x, norte, sur]) => (sur - norte) * 0.5 * Math.cos(Math.atan(ejeEn(eje, x).pendiente))
// Área (m²) de un anillo de puntos en píxeles (0,5 m por píxel).
const area = (anillo) =>
  (Math.abs(anillo.reduce((s, [x, y], i) => {
    const [u, v] = anillo[(i + 1) % anillo.length]
    return s + x * v - u * y
  }, 0)) / 2) * 0.25
const dentro = ([x, y], anillo) => {
  let si = false
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, yi] = anillo[i],
      [xj, yj] = anillo[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) si = !si
  }
  return si
}

test('frente al Instituto Luis Razetti la San Martín de 1936 tiene su franja de 12 m, de x 5200 a la plazoleta', () => {
  const razetti = tramo('san-martin-razetti')
  expect(razetti?.slice(1, 4)).toEqual(['Avenida San Martín (Instituto Luis Razetti)', 1936, 12])
  expect(razetti[4]).toEqual([
    [5200, 9096.5],
    [5100, 9138],
    [5000, 9180.5],
    [4950, 9202],
  ])
})

test('cada perfil medido cabe en ±2 m de 12 m y el eje va por el punto medio, a menos de 0,75 m', () => {
  const [, , , ancho, eje] = tramo('san-martin-razetti')
  for (const p of PERFILES) {
    expect(Math.abs(anchoNormal(eje, p) - ancho), `x ${p[0]}`).toBeLessThanOrEqual(2)
    const desvio = (ejeEn(eje, p[0]).y - (p[1] + p[2]) / 2) * 0.5
    expect(Math.abs(desvio), `x ${p[0]}`).toBeLessThanOrEqual(0.75)
  }
})

test('la franja que viene de Alcabala termina en x 5200 y ya no cruza la plazoleta en diagonal', () => {
  const eje = tramo('san-martin')[4]
  // Termina donde empieza la de 12 m (docs/san-martin-alcabala-275.md).
  expect(eje.at(-1)).toEqual(tramo('san-martin-razetti')[4][0])
  expect(Math.min(...eje.map(([x]) => x))).toBe(5200)
  // Ninguna franja tiene un vértice dentro de la plazoleta: ahí manda su contorno.
  for (const [id, , , , puntos] of salidas.filter(([id]) => id.startsWith('san-martin')))
    for (const [x] of puntos) expect(x > 4790 && x < 4950, `${id} en x ${x}`).toBe(false)
})

test('la plazoleta es el contorno que dibuja el plano, con el cuadrado del medio fuera, y empalma con las dos franjas', () => {
  const plaza = plazoletas.find(([id]) => id === 'san-martin')
  expect(plaza?.slice(1, 3)).toEqual(['Plazoleta de la avenida San Martín', 1936])
  const [contorno, cuadrado] = plaza[3]
  expect(plaza[3]).toHaveLength(2)
  // Del cuello del oeste (x 4790, donde empieza la franja de 11 m) al del este (x 4950, donde termina la de 12 m).
  expect(Math.min(...contorno.map(([x]) => x))).toBe(4790)
  expect(Math.max(...contorno.map(([x]) => x))).toBe(4950)
  expect(contorno).toContainEqual([4790, 9261])
  expect(contorno).toContainEqual([4790, 9284])
  expect(contorno).toContainEqual([4950, 9188.5])
  expect(contorno).toContainEqual([4950, 9215.5])
  // El eje de las dos franjas llega a la plazoleta por dentro de su cuello.
  const oeste = tramo('san-martin-suroeste')[4][0]
  const este = tramo('san-martin-razetti')[4].at(-1)
  expect(oeste[1]).toBeGreaterThan(9261)
  expect(oeste[1]).toBeLessThan(9284)
  expect(este[1]).toBeGreaterThan(9188.5)
  expect(este[1]).toBeLessThan(9215.5)
  // El cuadrado queda dentro, entero; la plaza mide unos 2.630 m² y el cuadrado, unos 80.
  for (const p of cuadrado) expect(dentro(p, contorno), `${p}`).toBe(true)
  expect(area(contorno)).toBeGreaterThan(2500)
  expect(area(contorno)).toBeLessThan(2750)
  expect(area(cuadrado)).toBeGreaterThan(60)
  expect(area(cuadrado)).toBeLessThan(100)
})

test('la franja nueva y la plazoleta salen en 1936, siguen en 1946 y se recorren a pie', async () => {
  for (const id of ['salida-san-martin-razetti', 'plazoleta-san-martin']) {
    const hito = HITOS.find((h) => h.id === id)
    expect([hito?.nace, hito?.muere, hito?.transitable], id).toEqual([5, 0, true])
  }
  const { tramos } = await registroDelProyecto()
  expect(tramos.find((t) => t.id === 'salida:san-martin-razetti')?.etapas.map((e) => [e.anio, e.ancho_m])).toEqual([
    [1936, 12],
    [1946, 12],
  ])
})
